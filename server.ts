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
  ModerationStatus,
  PurchaseWebsite,
  deriveMediaType,
  extForMime,
  getPurchaseWebsiteLabel,
  isValidImageKitFileId,
  isValidImageKitUrl,
  isValidPurchaseWebsite,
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

const SESSION_COOKIE_NAME = 'an_admin_session';
const SESSION_TTL_SECONDS = 60 * 60 * 12;
const IMAGEKIT_UPLOAD_URL = 'https://upload.imagekit.io/api/v1/files/upload';
const IMAGEKIT_FILES_API_URL = 'https://api.imagekit.io/v1/files';

interface StoredReview {
  id: string;
  customerName: string;
  productName: string;
  location: string;
  reviewText: string;
  rating: number;
  mediaType: 'video' | 'photo' | 'both' | 'text';
  videoUrl: string | null;
  photoUrl: string | null;
  videoFileId: string | null;
  photoFileId: string | null;
  videoMime: string | null;
  photoMime: string | null;
  videoSize: number | null;
  photoSize: number | null;
  purchaseWebsite?: PurchaseWebsite;
  websiteVerified?: boolean;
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

function ensureLocalStorageDir(): void {
  fs.mkdirSync(LOCAL_DB_DIR, { recursive: true });
  if (!fs.existsSync(LOCAL_DB_FILE)) {
    const initial: LocalStoreData = { adminPasswordHash: null, reviews: [] };
    fs.writeFileSync(LOCAL_DB_FILE, JSON.stringify(initial, null, 2), 'utf8');
  }
}

function readLocalStore(): LocalStoreData {
  ensureLocalStorageDir();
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
  ensureLocalStorageDir();
  const tmpFile = `${LOCAL_DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpFile, LOCAL_DB_FILE);
}

const EPHEMERAL_SESSION_SECRET = crypto.randomBytes(32).toString('base64url');
function getSessionSecret(): string {
  const configured = process.env.ADMIN_SESSION_SECRET?.trim();
  return configured && configured.length >= 16 ? configured : EPHEMERAL_SESSION_SECRET;
}

function getImageKitPrivateKey(): string | null {
  const key = process.env.IMAGEKIT_PRIVATE_KEY?.trim();
  return key && key.length > 0 ? key : null;
}

function buildImageKitBasicAuth(privateKey: string): string {
  return `Basic ${Buffer.from(`${privateKey}:`).toString('base64')}`;
}

async function deleteImageKitFile(fileId: string | null | undefined): Promise<void> {
  const privateKey = getImageKitPrivateKey();
  if (!fileId || !privateKey) return;
  const trimmed = fileId.trim();
  if (!isValidImageKitFileId(trimmed)) return;
  try {
    const res = await fetch(`${IMAGEKIT_FILES_API_URL}/${encodeURIComponent(trimmed)}`, {
      method: 'DELETE',
      headers: { Authorization: buildImageKitBasicAuth(privateKey) },
    });
    if (!res.ok && res.status !== 404) {
      console.warn(`ImageKit file deletion warning for ${trimmed}: HTTP ${res.status}`);
    }
  } catch (err) {
    console.warn(`ImageKit file deletion error for ${trimmed}:`, err);
  }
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

function resolveStatus(r: StoredReview): ModerationStatus {
  if (r.status === 'pending' || r.status === 'approved' || r.status === 'rejected') {
    return r.status;
  }
  return r.isPublished ? 'approved' : 'pending';
}

function resolveWebsite(r: StoredReview): PurchaseWebsite {
  return isValidPurchaseWebsite(r.purchaseWebsite) ? r.purchaseWebsite : 'authentic_narmadeshwar';
}

function serializePublicReview(r: StoredReview) {
  const videoUrl = r.videoUrl && r.videoUrl.trim() ? r.videoUrl.trim() : undefined;
  const photoUrl = r.photoUrl && r.photoUrl.trim() ? r.photoUrl.trim() : undefined;
  const purchaseWebsite = resolveWebsite(r);

  return {
    id: r.id,
    customerName: r.customerName,
    productName: r.productName,
    location: r.location,
    reviewText: r.reviewText,
    rating: r.rating,
    mediaType: r.mediaType,
    videoUrl,
    image: photoUrl,
    photoUrl,
    purchaseWebsite,
    purchaseWebsiteLabel: getPurchaseWebsiteLabel(purchaseWebsite),
    createdAt: r.createdAt,
  };
}

function serializeAdminReview(r: StoredReview) {
  return {
    ...serializePublicReview(r),
    videoFileId: r.videoFileId || null,
    photoFileId: r.photoFileId || null,
    videoMime: r.videoMime,
    photoMime: r.photoMime,
    videoSize: r.videoSize,
    photoSize: r.photoSize,
    websiteVerified: typeof r.websiteVerified === 'boolean' ? r.websiteVerified : r.isPublished,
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

async function handleImageKitUpload(req: Request, res: Response) {
  const privateKey = getImageKitPrivateKey();
  if (!privateKey) {
    return res.status(503).json({
      error: 'ImageKit media storage (IMAGEKIT_PRIVATE_KEY) is not configured.',
    });
  }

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

  const bytes = new Uint8Array(buf);
  if (!verifyMediaMagicBytes(bytes, contentType)) {
    return res.status(400).json({ error: 'File contents do not match declared format.' });
  }

  const ext = extForMime(contentType);
  if (!ext) {
    return res.status(400).json({ error: 'Unsupported media file type.' });
  }

  const folder = `/authentic-narmadeshwar/reviews/${kind === 'video' ? 'videos' : 'photos'}`;
  const fileName = `review-${crypto.randomUUID()}.${ext}`;
  const formData = new FormData();
  formData.append('file', new Blob([bytes], { type: contentType }), fileName);
  formData.append('fileName', fileName);
  formData.append('folder', folder);
  formData.append('useUniqueFileName', 'true');

  try {
    const ikRes = await fetch(IMAGEKIT_UPLOAD_URL, {
      method: 'POST',
      headers: { Authorization: buildImageKitBasicAuth(privateKey) },
      body: formData,
    });
    const ikBody = (await ikRes.json().catch(() => ({}))) as {
      fileId?: string;
      url?: string;
      message?: string;
    };

    if (!ikRes.ok || !ikBody.fileId || !ikBody.url || !isValidImageKitUrl(ikBody.url)) {
      const errMsg = ikBody.message || `ImageKit upload failed (HTTP ${ikRes.status}).`;
      return res.status(ikRes.status >= 400 && ikRes.status < 500 ? 400 : 502).json({ error: errMsg });
    }

    return res.json({
      fileId: ikBody.fileId,
      url: ikBody.url,
      mimeType: contentType,
      size: buf.length,
    });
  } catch (err) {
    console.error('ImageKit upload failed:', err);
    return res.status(502).json({ error: 'Unable to upload media to ImageKit.' });
  }
}

async function startServer() {
  ensureLocalStorageDir();
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    next();
  });

  const rawMediaMiddleware = express.raw({
    type: ['video/mp4', 'image/jpeg', 'image/png', 'image/webp'],
    limit: MAX_VIDEO_BYTES + 1024,
  });

  app.post('/api/admin/upload', rawMediaMiddleware, async (req: Request, res: Response) => {
    const { token, fromCookie } = extractAuthToken(req);
    if ((fromCookie && !isSameOriginMutation(req)) || !verifySessionToken(token, getSessionSecret())) {
      return res.status(401).json({ error: 'Unauthorized. Please sign in.' });
    }
    return handleImageKitUpload(req, res);
  });

  app.post('/api/reviews/upload', rawMediaMiddleware, async (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    if (!checkPublicRateLimit(`upload:${ip}`, 12, 15 * 60 * 1000)) {
      return res.status(429).json({ error: 'Too many uploads. Please wait a few minutes.' });
    }
    return handleImageKitUpload(req, res);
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
    res.json({
      ok: true,
      runtime: 'local-preview-server',
      dbBound: true,
      imagekitConfigured: Boolean(getImageKitPrivateKey()),
      mediaProvider: 'imagekit',
    });
  });

  const LIVE_PUBLIC_REVIEWS_URL = 'https://authenticnarmadeshwar.com/api/reviews';
  const LIVE_CACHE_TTL_MS = 5 * 60 * 1000;
  let liveReviewsCache: { fetchedAt: number; reviews: ReturnType<typeof serializePublicReview>[] } | null = null;

  async function fetchLivePublishedReviewsReadOnly(): Promise<ReturnType<typeof serializePublicReview>[]> {
    const now = Date.now();
    if (liveReviewsCache && now - liveReviewsCache.fetchedAt < LIVE_CACHE_TTL_MS) {
      return liveReviewsCache.reviews;
    }
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3500);
      const res = await fetch(LIVE_PUBLIC_REVIEWS_URL, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      }).finally(() => clearTimeout(timer));
      if (!res.ok) return liveReviewsCache?.reviews || [];
      const data = (await res.json()) as { reviews?: ReturnType<typeof serializePublicReview>[] };
      const list = Array.isArray(data.reviews) ? data.reviews : [];
      liveReviewsCache = { fetchedAt: now, reviews: list };
      return list;
    } catch {
      return liveReviewsCache?.reviews || [];
    }
  }

  app.get('/api/reviews', async (_req: Request, res: Response) => {
    const store = readLocalStore();
    const localPublished = store.reviews
      .filter((r) => Boolean(r.isPublished) && resolveStatus(r) !== 'rejected')
      .sort(
        (a, b) =>
          (Number(a.displayOrder) || 0) - (Number(b.displayOrder) || 0) ||
          String(b.createdAt || '').localeCompare(String(a.createdAt || ''))
      )
      .map(serializePublicReview);

    const localIds = new Set(localPublished.map((r) => r.id));
    const livePublished = await fetchLivePublishedReviewsReadOnly();
    const merged = [
      ...localPublished,
      ...livePublished.filter((r) => r && r.id && !localIds.has(r.id)),
    ];

    res.json({
      reviews: merged,
      configured: true,
      storageProvider: merged.length > localPublished.length ? 'live-d1-readonly-preview' : 'local-d1-imagekit',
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
      mediaType: deriveMediaType(d.videoUrl, d.photoUrl),
      videoUrl: d.videoUrl,
      photoUrl: d.photoUrl,
      videoFileId: d.videoFileId,
      photoFileId: d.photoFileId,
      videoMime: d.videoMime,
      photoMime: d.photoMime,
      videoSize: d.videoSize,
      photoSize: d.photoSize,
      purchaseWebsite: d.purchaseWebsite,
      websiteVerified: false,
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
      message:
        'Thank you! Your review and purchase website selection have been submitted and are pending admin verification & approval.',
    });
  });

  app.get('/api/admin/session', (req: Request, res: Response) => {
    const store = readLocalStore();
    const hasEnvPass = Boolean(process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.trim().length > 0);
    const hasDbHash = Boolean(store.adminPasswordHash);
    const { token } = extractAuthToken(req);
    const imagekitConfigured = Boolean(getImageKitPrivateKey());
    res.json({
      authenticated: verifySessionToken(token, getSessionSecret()),
      setupRequired: !hasEnvPass && !hasDbHash,
      authMode: hasEnvPass ? 'env-secret' : 'db-bootstrap',
      storageProvider: 'local-d1-imagekit',
      storageConfigured: imagekitConfigured,
      dbConfigured: true,
      mediaConfigured: imagekitConfigured,
      imagekitConfigured,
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
      mediaType: deriveMediaType(d.videoUrl, d.photoUrl),
      videoUrl: d.videoUrl,
      photoUrl: d.photoUrl,
      videoFileId: d.videoFileId,
      photoFileId: d.photoFileId,
      videoMime: d.videoMime,
      photoMime: d.photoMime,
      videoSize: d.videoSize,
      photoSize: d.photoSize,
      purchaseWebsite: d.purchaseWebsite,
      websiteVerified: d.websiteVerified,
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

  app.put('/api/admin/reviews/:id', requireAdmin, async (req: Request, res: Response) => {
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
      mediaType: deriveMediaType(d.videoUrl, d.photoUrl),
      videoUrl: d.videoUrl,
      photoUrl: d.photoUrl,
      videoFileId: d.videoFileId,
      photoFileId: d.photoFileId,
      videoMime: d.videoMime,
      photoMime: d.photoMime,
      videoSize: d.videoSize,
      photoSize: d.photoSize,
      purchaseWebsite: d.purchaseWebsite,
      websiteVerified: d.websiteVerified,
      status: d.status,
      source: existing.source === 'customer' ? 'customer' : 'admin',
      isPublished: d.isPublished,
      permissionConfirmed: d.permissionConfirmed,
      displayOrder: d.displayOrder,
      updatedAt: new Date().toISOString(),
    };

    store.reviews[idx] = updated;
    writeLocalStore(store);

    if (existing.videoFileId && existing.videoFileId !== d.videoFileId) {
      await deleteImageKitFile(existing.videoFileId);
    }
    if (existing.photoFileId && existing.photoFileId !== d.photoFileId) {
      await deleteImageKitFile(existing.photoFileId);
    }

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
    let nextWebsite = resolveWebsite(existing);
    let nextWebsiteVerified = Boolean(existing.websiteVerified);

    if (isValidPurchaseWebsite(req.body?.purchaseWebsite)) {
      nextWebsite = req.body.purchaseWebsite;
    }
    if (typeof req.body?.websiteVerified === 'boolean') {
      nextWebsiteVerified = req.body.websiteVerified;
    }

    if (action === 'approve' || action === 'publish') {
      if (!existing.permissionConfirmed) {
        return res.status(400).json({ error: 'Confirm customer permission before publishing this review.' });
      }
      if (!nextWebsiteVerified) {
        return res.status(400).json({
          error: 'Please verify the customer purchase website before approving and publishing.',
        });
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
      return jsonError(res, 400, 'Invalid moderation action.');
    }

    existing.status = nextStatus;
    existing.isPublished = nextPublished;
    existing.purchaseWebsite = nextWebsite;
    existing.websiteVerified = nextWebsiteVerified;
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
    const nextWebsiteVerified =
      typeof req.body?.websiteVerified === 'boolean'
        ? req.body.websiteVerified
        : Boolean(existing.websiteVerified);

    if (nextPublished && !existing.permissionConfirmed) {
      return res.status(400).json({ error: 'Confirm customer permission before publishing this review.' });
    }
    if (nextPublished && !nextWebsiteVerified) {
      return res.status(400).json({
        error: 'Verify the selected purchase website before publishing this review.',
      });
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
    existing.websiteVerified = nextWebsiteVerified;
    existing.updatedAt = new Date().toISOString();
    store.reviews[idx] = existing;
    writeLocalStore(store);

    return res.json({ review: serializeAdminReview(existing) });
  });

  app.delete('/api/admin/reviews/:id', requireAdmin, async (req: Request, res: Response) => {
    const id = req.params.id;
    const store = readLocalStore();
    const idx = store.reviews.findIndex((r) => r.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Review not found.' });

    const [removed] = store.reviews.splice(idx, 1);
    writeLocalStore(store);

    await deleteImageKitFile(removed.videoFileId);
    await deleteImageKitFile(removed.photoFileId);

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

function jsonError(res: Response, status: number, message: string) {
  return res.status(status).json({ error: message });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
