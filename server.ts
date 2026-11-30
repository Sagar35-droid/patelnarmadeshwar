import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { Request, Response, NextFunction } from 'express';
import { createServer as createViteServer } from 'vite';
import {
  ALLOWED_PHOTO_MIMES,
  ALLOWED_VIDEO_MIMES,
  MAX_PHOTO_BYTES,
  MAX_VIDEO_BYTES,
  SAFE_MEDIA_KEY_REGEX,
  ModerationStatus,
  deriveMediaType,
  extForMime,
  mimeForKey,
  validatePublicReviewInput,
  validateReviewInput,
  verifyMediaMagicBytes,
} from './shared/reviewsValidation';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const LOCAL_WRANGLER_DIR = path.resolve(__dirname, '.wrangler');
const LOCAL_DB_DIR = path.resolve(LOCAL_WRANGLER_DIR, 'local-d1');
const LOCAL_DB_FILE = path.resolve(LOCAL_DB_DIR, 'reviews-store.json');
const LOCAL_MEDIA_DIR = path.resolve(LOCAL_WRANGLER_DIR, 'local-r2');

const SESSION_COOKIE_NAME = 'an_admin_session';
const SESSION_TTL_SECONDS = 60 * 60 * 12;

interface StoredReview {
  id: string;
  customerName: string;
  productName: string;
  location: string;
  reviewText: string;
  rating: number;
  mediaType: 'video' | 'photo' | 'both' | 'text';
  videoKey: string | null;
  photoKey: string | null;
  videoMime: string | null;
  photoMime: string | null;
  videoSize: number | null;
  photoSize: number | null;
  isPublished: boolean;
  permissionConfirmed: boolean;
  displayOrder: number;
  status?: ModerationStatus;
  source?: 'admin' | 'customer';
  createdAt: string;
  updatedAt: string;
}

interface LocalStoreData {
  adminPasswordHash: string | null;
  reviews: StoredReview[];
}

function ensureLocalStorageDirs(): void {
  fs.mkdirSync(LOCAL_DB_DIR, { recursive: true });
  fs.mkdirSync(path.resolve(LOCAL_MEDIA_DIR, 'videos'), { recursive: true });
  fs.mkdirSync(path.resolve(LOCAL_MEDIA_DIR, 'photos'), { recursive: true });
  if (!fs.existsSync(LOCAL_DB_FILE)) {
    const initial: LocalStoreData = { adminPasswordHash: null, reviews: [] };
    fs.writeFileSync(LOCAL_DB_FILE, JSON.stringify(initial, null, 2), 'utf8');
  }
}

function readLocalStore(): LocalStoreData {
  ensureLocalStorageDirs();
  try {
    const raw = fs.readFileSync(LOCAL_DB_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<LocalStoreData>;
    return {
      adminPasswordHash: typeof parsed.adminPasswordHash === 'string' ? parsed.adminPasswordHash : null,
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
    };
  } catch {
    return { adminPasswordHash: null, reviews: [] };
  }
}

function writeLocalStore(data: LocalStoreData): void {
  ensureLocalStorageDirs();
  const tmpFile = `${LOCAL_DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpFile, LOCAL_DB_FILE);
}

const EPHEMERAL_SESSION_SECRET = crypto.randomBytes(32).toString('base64url');
function getSessionSecret(): string {
  const configured = process.env.ADMIN_SESSION_SECRET?.trim();
  return configured && configured.length >= 16 ? configured : EPHEMERAL_SESSION_SECRET;
}

function hashScryptPassword(password: string, saltHex?: string): string {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyScryptPassword(password: string, stored: string): boolean {
  const [salt, expectedHex] = stored.split(':');
  if (!salt || !expectedHex) return false;
  const computedHex = crypto.scryptSync(password, salt, 64).toString('hex');
  const a = Buffer.from(expectedHex, 'hex');
  const b = Buffer.from(computedHex, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function signSessionToken(secret: string): string {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const nonce = crypto.randomBytes(12).toString('base64url');
  const payload = Buffer.from(JSON.stringify({ role: 'admin', exp, nonce }), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string | null, secret: string): boolean {
  if (!token || !token.includes('.')) return false;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return false;
  const expectedSig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { role?: string; exp?: number };
    return parsed.role === 'admin' && Boolean(parsed.exp && parsed.exp >= Math.floor(Date.now() / 1000));
  } catch {
    return false;
  }
}

function parseCookie(req: Request, name: string): string | null {
  const raw = req.headers.cookie;
  if (!raw) return null;
  for (const part of raw.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return decodeURIComponent(v.join('='));
  }
  return null;
}

function extractAuthToken(req: Request): { token: string | null; fromCookie: boolean } {
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) {
    const bearer = auth.slice(7).trim();
    if (bearer) return { token: bearer, fromCookie: false };
  }
  const cookieToken = parseCookie(req, SESSION_COOKIE_NAME);
  return { token: cookieToken, fromCookie: Boolean(cookieToken) };
}

function isSameOriginMutation(req: Request): boolean {
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    const originHost = new URL(origin).host;
    const reqHost = (req.headers['x-forwarded-host'] as string) || req.headers.host || '';
    return originHost === reqHost;
  } catch {
    return false;
  }
}

function setSessionCookieHeader(req: Request, res: Response, token: string | null): void {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  const base = token
    ? `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; Max-Age=${SESSION_TTL_SECONDS}; HttpOnly`
    : `${SESSION_COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly`;
  res.setHeader('Set-Cookie', isHttps ? `${base}; Secure; SameSite=None; Partitioned` : `${base}; SameSite=Lax`);
}

function resolveConfinedMediaPath(key: string): string | null {
  if (!SAFE_MEDIA_KEY_REGEX.test(key)) return null;
  const resolved = path.resolve(LOCAL_MEDIA_DIR, key);
  if (!resolved.startsWith(LOCAL_MEDIA_DIR + path.sep)) return null;
  return resolved;
}

function deleteLocalMediaFile(key: string | null): void {
  if (!key) return;
  const resolved = resolveConfinedMediaPath(key);
  if (resolved && fs.existsSync(resolved)) {
    try {
      fs.unlinkSync(resolved);
    } catch {
      // Ignore file removal failures during cleanup
    }
  }
}

function serializePublicReview(r: StoredReview) {
  return {
    id: r.id,
    customerName: r.customerName,
    productName: r.productName,
    location: r.location,
    reviewText: r.reviewText,
    rating: r.rating,
    mediaType: r.mediaType,
    videoUrl: r.videoKey ? `/media/${r.videoKey}` : undefined,
    image: r.photoKey ? `/media/${r.photoKey}` : undefined,
    photoUrl: r.photoKey ? `/media/${r.photoKey}` : undefined,
    createdAt: r.createdAt,
  };
}

function resolveStatus(r: StoredReview): ModerationStatus {
  if (r.status === 'pending' || r.status === 'approved' || r.status === 'rejected') {
    return r.status;
  }
  return r.isPublished ? 'approved' : 'pending';
}

function serializeAdminReview(r: StoredReview) {
  return {
    ...serializePublicReview(r),
    videoKey: r.videoKey,
    photoKey: r.photoKey,
    videoMime: r.videoMime,
    photoMime: r.photoMime,
    videoSize: r.videoSize,
    photoSize: r.photoSize,
    status: resolveStatus(r),
    source: r.source === 'customer' ? 'customer' : 'admin',
    isPublished: r.isPublished,
    permissionConfirmed: r.permissionConfirmed,
    displayOrder: r.displayOrder,
    updatedAt: r.updatedAt,
  };
}

const loginFailures = new Map<string, { count: number; resetAt: number }>();
const publicRateTracker = new Map<string, { count: number; resetAt: number }>();

function checkPublicRateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = publicRateTracker.get(key);
  if (!entry || entry.resetAt <= now) {
    publicRateTracker.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= limit) return false;
  entry.count += 1;
  return true;
}

function handleLocalUpload(req: Request, res: Response) {
  const kind = req.query.kind === 'video' ? 'video' : 'photo';
  const contentType = String(req.headers['content-type'] || '')
    .split(';')[0]
    .trim()
    .toLowerCase();

  if (kind === 'video' && !ALLOWED_VIDEO_MIMES.has(contentType)) {
    return res.status(400).json({ error: 'Only MP4 video files are supported (video/mp4).' });
  }
  if (kind === 'photo' && !ALLOWED_PHOTO_MIMES.has(contentType)) {
    return res.status(400).json({ error: 'Only JPG, PNG, and WebP photos are supported.' });
  }

  const buf = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
  if (buf.length === 0) {
    return res.status(400).json({ error: 'Uploaded file is empty.' });
  }

  const maxBytes = kind === 'video' ? MAX_VIDEO_BYTES : MAX_PHOTO_BYTES;
  if (buf.length > maxBytes) {
    return res.status(413).json({
      error: `${kind === 'video' ? 'Video' : 'Photo'} exceeds maximum allowed size (${kind === 'video' ? '50 MB' : '10 MB'}).`,
    });
  }

  if (!verifyMediaMagicBytes(new Uint8Array(buf), contentType)) {
    return res.status(400).json({ error: 'File contents do not match declared format.' });
  }

  const ext = extForMime(contentType);
  if (!ext) {
    return res.status(400).json({ error: 'Unsupported media file type.' });
  }

  const folder = kind === 'video' ? 'videos' : 'photos';
  const key = `${folder}/${crypto.randomUUID()}.${ext}`;
  const targetPath = resolveConfinedMediaPath(key);
  if (!targetPath) {
    return res.status(400).json({ error: 'Invalid upload destination.' });
  }

  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  fs.writeFileSync(targetPath, buf);
  return res.json({
    key,
    url: `/media/${key}`,
    mimeType: contentType,
    size: buf.length,
  });
}

async function startServer() {
  ensureLocalStorageDirs();
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Safe security headers
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    next();
  });

  // 1. Media Streaming Endpoint (supports HTTP 206 Partial Content Range requests for video playback)
  app.use('/media', (req: Request, res: Response) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      return res.status(405).send('Method Not Allowed');
    }
    const rawPath = req.path.replace(/^\/+/, '');
    const key = decodeURIComponent(rawPath);
    const filePath = resolveConfinedMediaPath(key);
    if (!filePath || !fs.existsSync(filePath)) {
      return res.status(404).send('Not Found');
    }

    const stat = fs.statSync(filePath);
    const contentType = mimeForKey(key);
    const range = req.headers.range;

    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');

    if (range) {
      const match = range.match(/^bytes=(\d+)-(\d*)$/);
      if (!match) {
        res.setHeader('Content-Range', `bytes */${stat.size}`);
        return res.status(416).end();
      }
      const start = parseInt(match[1], 10);
      const requestedEnd = match[2] ? parseInt(match[2], 10) : stat.size - 1;
      const end = Math.min(requestedEnd, stat.size - 1);
      if (start >= stat.size || start > end) {
        res.setHeader('Content-Range', `bytes */${stat.size}`);
        return res.status(416).end();
      }
      res.status(206);
      res.setHeader('Content-Range', `bytes ${start}-${end}/${stat.size}`);
      res.setHeader('Content-Length', String(end - start + 1));
      fs.createReadStream(filePath, { start, end }).pipe(res);
      return;
    }

    res.status(200);
    res.setHeader('Content-Length', String(stat.size));
    fs.createReadStream(filePath).pipe(res);
  });

  // Raw binary body parser for admin and public media upload endpoints
  const rawMediaMiddleware = express.raw({
    type: ['video/mp4', 'image/jpeg', 'image/png', 'image/webp'],
    limit: MAX_VIDEO_BYTES + 1024,
  });

  app.post('/api/admin/upload', rawMediaMiddleware, (req: Request, res: Response) => {
    const { token, fromCookie } = extractAuthToken(req);
    if ((fromCookie && !isSameOriginMutation(req)) || !verifySessionToken(token, getSessionSecret())) {
      return res.status(401).json({ error: 'Unauthorized. Please sign in.' });
    }
    return handleLocalUpload(req, res);
  });

  app.post('/api/reviews/upload', rawMediaMiddleware, (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    if (!checkPublicRateLimit(`upload:${ip}`, 12, 15 * 60 * 1000)) {
      return res.status(429).json({ error: 'Too many uploads. Please wait a few minutes.' });
    }
    return handleLocalUpload(req, res);
  });

  app.use('/api', express.json({ limit: '1mb' }));

  const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
    const { token, fromCookie } = extractAuthToken(req);
    if (fromCookie && req.method !== 'GET' && req.method !== 'HEAD' && !isSameOriginMutation(req)) {
      return res.status(401).json({ error: 'Unauthorized origin.' });
    }
    if (!verifySessionToken(token, getSessionSecret())) {
      return res.status(401).json({ error: 'Unauthorized. Please sign in.' });
    }
    next();
  };

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, runtime: 'local-preview-server', storageProvider: 'local-wrangler-store' });
  });

  app.get('/api/reviews', (_req: Request, res: Response) => {
    const store = readLocalStore();
    const published = store.reviews
      .filter((r) => r.isPublished && resolveStatus(r) === 'approved')
      .sort((a, b) => a.displayOrder - b.displayOrder || b.createdAt.localeCompare(a.createdAt));
    res.json({
      reviews: published.map(serializePublicReview),
      configured: true,
      storageProvider: 'local-wrangler-store',
    });
  });

  app.post('/api/reviews', (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    if (!checkPublicRateLimit(`submit:${ip}`, 6, 15 * 60 * 1000)) {
      return res.status(429).json({ error: 'Too many submissions. Please try again later.' });
    }

    const validated = validatePublicReviewInput((req.body || {}) as Record<string, unknown>);
    if (validated.ok === false) return res.status(400).json({ error: validated.error });

    const d = validated.data;
    const now = new Date().toISOString();
    const newReview: StoredReview = {
      id: crypto.randomUUID(),
      customerName: d.customerName,
      productName: d.productName,
      location: d.location,
      reviewText: d.reviewText,
      rating: d.rating,
      mediaType: deriveMediaType(d.videoKey, d.photoKey),
      videoKey: d.videoKey,
      photoKey: d.photoKey,
      videoMime: d.videoMime,
      photoMime: d.photoMime,
      videoSize: d.videoSize,
      photoSize: d.photoSize,
      status: 'pending',
      source: 'customer',
      isPublished: false,
      permissionConfirmed: true,
      displayOrder: 0,
      createdAt: now,
      updatedAt: now,
    };

    const store = readLocalStore();
    store.reviews.unshift(newReview);
    writeLocalStore(store);

    return res.status(201).json({
      ok: true,
      status: 'pending',
      message: 'Thank you! Your review has been submitted and is pending admin approval.',
    });
  });

  app.get('/api/admin/session', (req: Request, res: Response) => {
    const store = readLocalStore();
    const hasEnvPass = Boolean(process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.trim().length > 0);
    const hasDbHash = Boolean(store.adminPasswordHash);
    const { token } = extractAuthToken(req);
    res.json({
      authenticated: verifySessionToken(token, getSessionSecret()),
      setupRequired: !hasEnvPass && !hasDbHash,
      authMode: hasEnvPass ? 'env-secret' : 'db-bootstrap',
      storageProvider: 'local-wrangler-store',
      storageConfigured: true,
      dbConfigured: true,
      mediaConfigured: true,
    });
  });

  app.post('/api/admin/setup', (req: Request, res: Response) => {
    if (process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.trim().length > 0) {
      return res.status(403).json({ error: 'Admin password is already managed by environment secret.' });
    }
    const store = readLocalStore();
    if (store.adminPasswordHash) {
      return res.status(403).json({ error: 'Admin password has already been claimed.' });
    }
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.length < 8) {
      return res.status(400).json({ error: 'Admin password must be at least 8 characters.' });
    }
    store.adminPasswordHash = hashScryptPassword(password);
    writeLocalStore(store);

    const token = signSessionToken(getSessionSecret());
    setSessionCookieHeader(req, res, token);
    return res.json({ ok: true, token });
  });

  app.post('/api/admin/login', (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    const nowMs = Date.now();
    const tracker = loginFailures.get(ip);
    if (tracker && tracker.resetAt > nowMs && tracker.count >= 8) {
      return res.status(429).json({ error: 'Too many failed attempts. Please wait a few minutes.' });
    }

    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!password) {
      return res.status(400).json({ error: 'Password is required.' });
    }

    const store = readLocalStore();
    const envPass = process.env.ADMIN_PASSWORD?.trim();
    let valid = false;

    if (envPass) {
      const a = crypto.createHash('sha256').update(password).digest();
      const b = crypto.createHash('sha256').update(envPass).digest();
      valid = crypto.timingSafeEqual(a, b);
    } else if (store.adminPasswordHash) {
      valid = verifyScryptPassword(password, store.adminPasswordHash);
    }

    if (!valid) {
      const current = tracker && tracker.resetAt > nowMs ? tracker : { count: 0, resetAt: nowMs + 10 * 60 * 1000 };
      current.count += 1;
      loginFailures.set(ip, current);
      return res.status(401).json({ error: 'Invalid admin password.' });
    }

    loginFailures.delete(ip);
    const token = signSessionToken(getSessionSecret());
    setSessionCookieHeader(req, res, token);
    return res.json({ ok: true, token });
  });

  app.post('/api/admin/logout', (req: Request, res: Response) => {
    setSessionCookieHeader(req, res, null);
    res.json({ ok: true });
  });

  app.get('/api/admin/reviews', requireAdmin, (_req: Request, res: Response) => {
    const store = readLocalStore();
    const sorted = [...store.reviews].sort(
      (a, b) => a.displayOrder - b.displayOrder || b.createdAt.localeCompare(a.createdAt)
    );
    res.json({ reviews: sorted.map(serializeAdminReview) });
  });

  app.post('/api/admin/reviews', requireAdmin, (req: Request, res: Response) => {
    const validated = validateReviewInput((req.body || {}) as Record<string, unknown>);
    if (validated.ok === false) return res.status(400).json({ error: validated.error });

    const d = validated.data;
    const now = new Date().toISOString();
    const newReview: StoredReview = {
      id: crypto.randomUUID(),
      customerName: d.customerName,
      productName: d.productName,
      location: d.location,
      reviewText: d.reviewText,
      rating: d.rating,
      mediaType: deriveMediaType(d.videoKey, d.photoKey),
      videoKey: d.videoKey,
      photoKey: d.photoKey,
      videoMime: d.videoMime,
      photoMime: d.photoMime,
      videoSize: d.videoSize,
      photoSize: d.photoSize,
      isPublished: d.isPublished,
      permissionConfirmed: d.permissionConfirmed,
      displayOrder: d.displayOrder,
      status: d.status,
      source: 'admin',
      createdAt: now,
      updatedAt: now,
    };

    const store = readLocalStore();
    store.reviews.unshift(newReview);
    writeLocalStore(store);

    return res.status(201).json({ review: serializeAdminReview(newReview) });
  });

  app.put('/api/admin/reviews/:id', requireAdmin, (req: Request, res: Response) => {
    const id = req.params.id;
    const store = readLocalStore();
    const idx = store.reviews.findIndex((r) => r.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Review not found.' });

    const validated = validateReviewInput((req.body || {}) as Record<string, unknown>);
    if (validated.ok === false) return res.status(400).json({ error: validated.error });

    const existing = store.reviews[idx];
    const d = validated.data;
    const updated: StoredReview = {
      ...existing,
      customerName: d.customerName,
      productName: d.productName,
      location: d.location,
      reviewText: d.reviewText,
      rating: d.rating,
      mediaType: deriveMediaType(d.videoKey, d.photoKey),
      videoKey: d.videoKey,
      photoKey: d.photoKey,
      videoMime: d.videoMime,
      photoMime: d.photoMime,
      videoSize: d.videoSize,
      photoSize: d.photoSize,
      status: d.status,
      source: existing.source === 'customer' ? 'customer' : 'admin',
      isPublished: d.isPublished,
      permissionConfirmed: d.permissionConfirmed,
      displayOrder: d.displayOrder,
      updatedAt: new Date().toISOString(),
    };

    store.reviews[idx] = updated;
    writeLocalStore(store);

    if (existing.videoKey && existing.videoKey !== d.videoKey) deleteLocalMediaFile(existing.videoKey);
    if (existing.photoKey && existing.photoKey !== d.photoKey) deleteLocalMediaFile(existing.photoKey);

    return res.json({ review: serializeAdminReview(updated) });
  });

  app.patch('/api/admin/reviews/:id/moderate', requireAdmin, (req: Request, res: Response) => {
    const id = req.params.id;
    const store = readLocalStore();
    const idx = store.reviews.findIndex((r) => r.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Review not found.' });

    const existing = store.reviews[idx];
    const action = typeof req.body?.action === 'string' ? req.body.action : '';
    let nextStatus: ModerationStatus = resolveStatus(existing);
    let nextPublished = existing.isPublished;

    if (action === 'approve' || action === 'publish') {
      if (!existing.permissionConfirmed) {
        return res.status(400).json({ error: 'Confirm customer permission before publishing this review.' });
      }
      nextStatus = 'approved';
      nextPublished = true;
    } else if (action === 'reject') {
      nextStatus = 'rejected';
      nextPublished = false;
    } else if (action === 'unpublish') {
      nextStatus = existing.status === 'rejected' ? 'rejected' : 'approved';
      nextPublished = false;
    } else if (action === 'pending') {
      nextStatus = 'pending';
      nextPublished = false;
    } else {
      return res.status(400).json({ error: 'Invalid moderation action.' });
    }

    existing.status = nextStatus;
    existing.isPublished = nextPublished;
    existing.updatedAt = new Date().toISOString();
    store.reviews[idx] = existing;
    writeLocalStore(store);

    return res.json({ review: serializeAdminReview(existing) });
  });

  app.patch('/api/admin/reviews/:id/publish', requireAdmin, (req: Request, res: Response) => {
    const id = req.params.id;
    const store = readLocalStore();
    const idx = store.reviews.findIndex((r) => r.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Review not found.' });

    const existing = store.reviews[idx];
    const nextPublished = Boolean(req.body?.isPublished);
    if (nextPublished && !existing.permissionConfirmed) {
      return res.status(400).json({ error: 'Confirm customer permission before publishing this review.' });
    }

    const currentStatus = resolveStatus(existing);
    existing.status = nextPublished
      ? 'approved'
      : currentStatus === 'rejected'
        ? 'rejected'
        : currentStatus === 'pending'
          ? 'pending'
          : 'approved';
    existing.isPublished = nextPublished;
    existing.updatedAt = new Date().toISOString();
    store.reviews[idx] = existing;
    writeLocalStore(store);

    return res.json({ review: serializeAdminReview(existing) });
  });

  app.delete('/api/admin/reviews/:id', requireAdmin, (req: Request, res: Response) => {
    const id = req.params.id;
    const store = readLocalStore();
    const idx = store.reviews.findIndex((r) => r.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Review not found.' });

    const [removed] = store.reviews.splice(idx, 1);
    writeLocalStore(store);

    deleteLocalMediaFile(removed.videoKey);
    deleteLocalMediaFile(removed.photoKey);

    return res.json({ ok: true });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true, host: '0.0.0.0', port: PORT },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, { extensions: ['html'], redirect: false }));
    app.use((req: Request, res: Response) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        return res.status(404).end();
      }
      const clean = req.path.replace(/^\/+|\/+$/g, '');
      const candidate = clean ? path.resolve(distDir, clean, 'index.html') : path.resolve(distDir, 'index.html');
      if (candidate.startsWith(distDir + path.sep) && fs.existsSync(candidate)) {
        return res.sendFile(candidate);
      }
      return res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Authentic Narmadeshwar full-stack server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
