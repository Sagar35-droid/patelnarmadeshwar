import type { D1Database, R2Bucket, Fetcher, ExecutionContext } from '@cloudflare/workers-types';
import {
  ALLOWED_PHOTO_MIMES,
  ALLOWED_VIDEO_MIMES,
  MAX_PHOTO_BYTES,
  MAX_VIDEO_BYTES,
  SAFE_MEDIA_KEY_REGEX,
  deriveMediaType,
  extForMime,
  mimeForKey,
  validatePublicReviewInput,
  validateReviewInput,
  verifyMediaMagicBytes,
} from '../shared/reviewsValidation';

export interface Env {
  ASSETS: Fetcher;
  DB?: D1Database;
  MEDIA_BUCKET?: R2Bucket;
  ADMIN_PASSWORD?: string;
  ADMIN_SESSION_SECRET?: string;
}

interface ReviewRow {
  id: string;
  customer_name: string;
  product_name: string;
  location: string;
  review_text: string;
  rating: number;
  media_type: 'video' | 'photo' | 'both' | 'text';
  video_key: string | null;
  photo_key: string | null;
  video_mime: string | null;
  photo_mime: string | null;
  video_size: number | null;
  photo_size: number | null;
  status?: 'pending' | 'approved' | 'rejected';
  source?: 'admin' | 'customer';
  is_published: number;
  permission_confirmed: number;
  display_order: number;
  created_at: string;
  updated_at: string;
}

const SESSION_COOKIE_NAME = 'an_admin_session';
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

// Ephemeral fallback key when ADMIN_SESSION_SECRET is not provisioned in Worker secrets yet.
let runtimeEphemeralSecret: string | null = null;
const loginFailures = new Map<string, { count: number; resetAt: number }>();
const publicRateTracker = new Map<string, { count: number; resetAt: number }>();

function checkPublicRateLimit(ip: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = publicRateTracker.get(ip);
  if (!entry || entry.resetAt <= now) {
    publicRateTracker.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= limit) return false;
  entry.count += 1;
  return true;
}

function getSessionSecret(env: Env): string {
  const configured = env.ADMIN_SESSION_SECRET?.trim();
  if (configured && configured.length >= 16) return configured;
  if (!runtimeEphemeralSecret) {
    const bytes = new Uint8Array(32);
    crypto.getRandomValues(bytes);
    runtimeEphemeralSecret = toBase64Url(bytes);
  }
  return runtimeEphemeralSecret;
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(str: string): Uint8Array | null {
  try {
    const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
    const binary = atob(padded);
    const out = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      out[i] = binary.charCodeAt(i);
    }
    return out;
  } catch {
    return null;
  }
}

async function sha256(text: string): Promise<Uint8Array> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return new Uint8Array(buf);
}

function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

async function hashPasswordPbkdf2(password: string, existingSalt?: Uint8Array): Promise<string> {
  const salt = existingSalt || crypto.getRandomValues(new Uint8Array(16));
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const derived = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
    keyMaterial,
    256
  );
  return `${toBase64Url(salt)}:${toBase64Url(new Uint8Array(derived))}`;
}

async function verifyPbkdf2Password(password: string, stored: string): Promise<boolean> {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const salt = fromBase64Url(parts[0]);
  const expectedHash = fromBase64Url(parts[1]);
  if (!salt || !expectedHash) return false;
  const computed = await hashPasswordPbkdf2(password, salt);
  const computedParts = computed.split(':');
  const computedHash = fromBase64Url(computedParts[1]);
  if (!computedHash) return false;
  return constantTimeEqual(expectedHash, computedHash);
}

async function signSessionToken(secret: string): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const nonceBytes = crypto.getRandomValues(new Uint8Array(12));
  const payloadObj = { role: 'admin', exp, nonce: toBase64Url(nonceBytes) };
  const payloadB64 = toBase64Url(new TextEncoder().encode(JSON.stringify(payloadObj)));
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payloadB64)));
  return `${payloadB64}.${toBase64Url(sig)}`;
}

async function verifySessionToken(token: string | null, secret: string): Promise<boolean> {
  if (!token || !token.includes('.')) return false;
  const [payloadB64, sigB64] = token.split('.');
  if (!payloadB64 || !sigB64) return false;
  const sigBytes = fromBase64Url(sigB64);
  if (!sigBytes) return false;
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const expectedSig = new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payloadB64)));
  if (!constantTimeEqual(sigBytes, expectedSig)) return false;

  const payloadRaw = fromBase64Url(payloadB64);
  if (!payloadRaw) return false;
  try {
    const parsed = JSON.parse(new TextDecoder().decode(payloadRaw)) as { role?: string; exp?: number };
    if (parsed.role !== 'admin') return false;
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) return false;
    return true;
  } catch {
    return false;
  }
}

function getCookie(request: Request, name: string): string | null {
  const header = request.headers.get('Cookie');
  if (!header) return null;
  for (const part of header.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return decodeURIComponent(v.join('='));
  }
  return null;
}

function extractToken(request: Request): { token: string | null; fromCookie: boolean } {
  const auth = request.headers.get('Authorization');
  if (auth && auth.startsWith('Bearer ')) {
    const bearer = auth.slice(7).trim();
    if (bearer) return { token: bearer, fromCookie: false };
  }
  const cookieToken = getCookie(request, SESSION_COOKIE_NAME);
  return { token: cookieToken, fromCookie: Boolean(cookieToken) };
}

function isSameOriginMutation(request: Request): boolean {
  const origin = request.headers.get('Origin');
  if (!origin) return true;
  try {
    const originHost = new URL(origin).host;
    const reqHost = request.headers.get('X-Forwarded-Host') || request.headers.get('Host') || new URL(request.url).host;
    return originHost === reqHost;
  } catch {
    return false;
  }
}

function jsonResponse(data: unknown, status = 200, extraHeaders?: Record<string, string>): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...(extraHeaders || {}),
    },
  });
}

function buildSessionSetCookie(request: Request, token: string | null): string {
  const url = new URL(request.url);
  const isHttps = url.protocol === 'https:' || request.headers.get('X-Forwarded-Proto') === 'https';
  const base = token
    ? `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; Max-Age=${SESSION_TTL_SECONDS}; HttpOnly`
    : `${SESSION_COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly`;
  return isHttps ? `${base}; Secure; SameSite=None; Partitioned` : `${base}; SameSite=Lax`;
}

async function ensureSchema(db: D1Database): Promise<void> {
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS customer_reviews (
        id TEXT PRIMARY KEY,
        customer_name TEXT NOT NULL,
        product_name TEXT NOT NULL,
        location TEXT NOT NULL DEFAULT '',
        review_text TEXT NOT NULL,
        rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
        media_type TEXT NOT NULL CHECK (media_type IN ('video', 'photo', 'both', 'text')),
        video_key TEXT,
        photo_key TEXT,
        video_mime TEXT,
        photo_mime TEXT,
        video_size INTEGER,
        photo_size INTEGER,
        is_published INTEGER NOT NULL DEFAULT 0 CHECK (is_published IN (0, 1)),
        permission_confirmed INTEGER NOT NULL DEFAULT 1 CHECK (permission_confirmed IN (0, 1)),
        display_order INTEGER NOT NULL DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'pending',
        source TEXT NOT NULL DEFAULT 'admin',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )`
    )
    .run();

  // Safely add moderation columns to pre-existing D1 databases if upgraded
  const cols = await db.prepare(`PRAGMA table_info(customer_reviews)`).all<{ name: string }>();
  const colNames = new Set((cols.results || []).map((c) => c.name));
  if (!colNames.has('status')) {
    await db
      .prepare(`ALTER TABLE customer_reviews ADD COLUMN status TEXT NOT NULL DEFAULT 'approved'`)
      .run();
  }
  if (!colNames.has('source')) {
    await db
      .prepare(`ALTER TABLE customer_reviews ADD COLUMN source TEXT NOT NULL DEFAULT 'admin'`)
      .run();
  }

  await db
    .prepare(
      `CREATE INDEX IF NOT EXISTS idx_customer_reviews_published_order
       ON customer_reviews (is_published, status, display_order, created_at DESC)`
    )
    .run();

  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS admin_auth (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        password_hash TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )`
    )
    .run();
}

function serializeReviewRow(row: ReviewRow, includeAdminFields: boolean) {
  const base = {
    id: row.id,
    customerName: row.customer_name,
    productName: row.product_name,
    location: row.location,
    reviewText: row.review_text,
    rating: row.rating,
    mediaType: row.media_type,
    videoUrl: row.video_key ? `/media/${row.video_key}` : undefined,
    image: row.photo_key ? `/media/${row.photo_key}` : undefined,
    photoUrl: row.photo_key ? `/media/${row.photo_key}` : undefined,
    createdAt: row.created_at,
  };

  if (!includeAdminFields) return base;

  const resolvedStatus =
    row.status === 'pending' || row.status === 'approved' || row.status === 'rejected'
      ? row.status
      : row.is_published === 1
        ? 'approved'
        : 'pending';

  return {
    ...base,
    videoKey: row.video_key,
    photoKey: row.photo_key,
    videoMime: row.video_mime,
    photoMime: row.photo_mime,
    videoSize: row.video_size,
    photoSize: row.photo_size,
    status: resolvedStatus,
    source: row.source === 'customer' ? 'customer' : 'admin',
    isPublished: row.is_published === 1,
    permissionConfirmed: row.permission_confirmed === 1,
    displayOrder: row.display_order,
    updatedAt: row.updated_at,
  };
}

async function isAdminAuthorized(request: Request, env: Env): Promise<boolean> {
  const { token, fromCookie } = extractToken(request);
  if (fromCookie && request.method !== 'GET' && request.method !== 'HEAD') {
    if (!isSameOriginMutation(request)) return false;
  }
  return verifySessionToken(token, getSessionSecret(env));
}

async function handleMediaGet(request: Request, env: Env, key: string): Promise<Response> {
  if (!SAFE_MEDIA_KEY_REGEX.test(key)) {
    return jsonResponse({ error: 'Invalid media key' }, 400);
  }
  if (!env.MEDIA_BUCKET) {
    return jsonResponse({ error: 'R2 media storage bucket is not configured.' }, 503);
  }

  const rangeHeader = request.headers.get('Range');
  if (rangeHeader) {
    const headObj = await env.MEDIA_BUCKET.head(key);
    if (!headObj) {
      return new Response('Not Found', { status: 404 });
    }
    const size = headObj.size;
    const match = rangeHeader.match(/^bytes=(\d+)-(\d*)$/);
    if (!match) {
      return new Response('Requested Range Not Satisfiable', {
        status: 416,
        headers: { 'Content-Range': `bytes */${size}` },
      });
    }
    const start = parseInt(match[1], 10);
    const requestedEnd = match[2] ? parseInt(match[2], 10) : size - 1;
    const end = Math.min(requestedEnd, size - 1);
    if (start >= size || start > end) {
      return new Response('Requested Range Not Satisfiable', {
        status: 416,
        headers: { 'Content-Range': `bytes */${size}` },
      });
    }
    const length = end - start + 1;
    const r2Obj = await env.MEDIA_BUCKET.get(key, { range: { offset: start, length } });
    if (!r2Obj) {
      return new Response('Not Found', { status: 404 });
    }
    const contentType = r2Obj.httpMetadata?.contentType || mimeForKey(key);
    return new Response(r2Obj.body as unknown as BodyInit, {
      status: 206,
      headers: {
        'Content-Type': contentType,
        'Content-Length': String(length),
        'Content-Range': `bytes ${start}-${end}/${size}`,
        'Accept-Ranges': 'bytes',
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  }

  const object = await env.MEDIA_BUCKET.get(key);
  if (!object) {
    return new Response('Not Found', { status: 404 });
  }
  const contentType = object.httpMetadata?.contentType || mimeForKey(key);
  return new Response(object.body as unknown as BodyInit, {
    status: 200,
    headers: {
      'Content-Type': contentType,
      'Content-Length': String(object.size),
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

export default {
  async fetch(request: Request, env: Env, _ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const { pathname } = url;

    // 1. Persistent R2 Media Delivery with Range Support
    if (pathname.startsWith('/media/')) {
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        return new Response('Method Not Allowed', { status: 405 });
      }
      const key = decodeURIComponent(pathname.slice('/media/'.length));
      return handleMediaGet(request, env, key);
    }

    // 2. Backend API Routes
    if (pathname.startsWith('/api/')) {
      try {
        if (pathname === '/api/health') {
          return jsonResponse({
            ok: true,
            runtime: 'cloudflare-workers',
            dbBound: Boolean(env.DB),
            r2Bound: Boolean(env.MEDIA_BUCKET),
          });
        }

        if (pathname === '/api/reviews' && request.method === 'GET') {
          if (!env.DB) {
            return jsonResponse({ reviews: [], configured: false, storageProvider: 'cloudflare-d1-r2' });
          }
          await ensureSchema(env.DB);
          const result = await env.DB.prepare(
            `SELECT * FROM customer_reviews
             WHERE is_published = 1 AND status = 'approved'
             ORDER BY display_order ASC, created_at DESC`
          ).all<ReviewRow>();
          const rows = result.results || [];
          return jsonResponse({
            reviews: rows.map((r) => serializeReviewRow(r, false)),
            configured: true,
            storageProvider: 'cloudflare-d1-r2',
          });
        }

        // Public customer media upload for pending review submission (strictly validated + rate-limited)
        if (pathname === '/api/reviews/upload' && request.method === 'POST') {
          const clientIp = request.headers.get('CF-Connecting-IP') || 'unknown';
          if (!checkPublicRateLimit(`upload:${clientIp}`, 12, 15 * 60 * 1000)) {
            return jsonResponse({ error: 'Too many uploads. Please wait a few minutes.' }, 429);
          }
          if (!env.MEDIA_BUCKET) {
            return jsonResponse({ error: 'Cloudflare R2 storage bucket binding (MEDIA_BUCKET) is missing.' }, 503);
          }
          const kind = url.searchParams.get('kind') === 'video' ? 'video' : 'photo';
          const contentType = (request.headers.get('Content-Type') || '').split(';')[0].trim().toLowerCase();

          if (kind === 'video' && !ALLOWED_VIDEO_MIMES.has(contentType)) {
            return jsonResponse({ error: 'Only MP4 video files are supported (video/mp4).' }, 400);
          }
          if (kind === 'photo' && !ALLOWED_PHOTO_MIMES.has(contentType)) {
            return jsonResponse({ error: 'Only JPG, PNG, and WebP photos are supported.' }, 400);
          }

          const maxBytes = kind === 'video' ? MAX_VIDEO_BYTES : MAX_PHOTO_BYTES;
          const declaredLen = Number(request.headers.get('Content-Length') || 0);
          if (declaredLen > maxBytes) {
            return jsonResponse(
              { error: `${kind === 'video' ? 'Video' : 'Photo'} exceeds maximum allowed size (${kind === 'video' ? '50 MB' : '10 MB'}).` },
              413
            );
          }

          const buffer = await request.arrayBuffer();
          if (buffer.byteLength === 0) {
            return jsonResponse({ error: 'Uploaded file is empty.' }, 400);
          }
          if (buffer.byteLength > maxBytes) {
            return jsonResponse(
              { error: `${kind === 'video' ? 'Video' : 'Photo'} exceeds maximum allowed size (${kind === 'video' ? '50 MB' : '10 MB'}).` },
              413
            );
          }

          const bytes = new Uint8Array(buffer);
          if (!verifyMediaMagicBytes(bytes, contentType)) {
            return jsonResponse({ error: 'File contents do not match declared format.' }, 400);
          }

          const ext = extForMime(contentType);
          if (!ext) {
            return jsonResponse({ error: 'Unsupported media file type.' }, 400);
          }

          const folder = kind === 'video' ? 'videos' : 'photos';
          const key = `${folder}/${crypto.randomUUID()}.${ext}`;

          await env.MEDIA_BUCKET.put(key, buffer, {
            httpMetadata: {
              contentType,
              cacheControl: 'public, max-age=31536000, immutable',
            },
          });

          return jsonResponse({
            key,
            url: `/media/${key}`,
            mimeType: contentType,
            size: buffer.byteLength,
          });
        }

        // Public customer review submission — ALWAYS forced to status = 'pending', is_published = 0
        if (pathname === '/api/reviews' && request.method === 'POST') {
          const clientIp = request.headers.get('CF-Connecting-IP') || 'unknown';
          if (!checkPublicRateLimit(`submit:${clientIp}`, 6, 15 * 60 * 1000)) {
            return jsonResponse({ error: 'Too many submissions. Please try again later.' }, 429);
          }
          if (!env.DB) {
            return jsonResponse({ error: 'Cloudflare D1 database binding (DB) is missing.' }, 503);
          }
          await ensureSchema(env.DB);

          const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
          if (!body) return jsonResponse({ error: 'Invalid JSON payload.' }, 400);

          const validated = validatePublicReviewInput(body);
          if (validated.ok === false) return jsonResponse({ error: validated.error }, 400);

          const d = validated.data;
          const id = crypto.randomUUID();
          const now = new Date().toISOString();
          const mediaType = deriveMediaType(d.videoKey, d.photoKey);

          await env.DB.prepare(
            `INSERT INTO customer_reviews (
              id, customer_name, product_name, location, review_text, rating,
              media_type, video_key, photo_key, video_mime, photo_mime, video_size, photo_size,
              status, source, is_published, permission_confirmed, display_order, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', 'customer', 0, 1, 0, ?, ?)`
          )
            .bind(
              id,
              d.customerName,
              d.productName,
              d.location,
              d.reviewText,
              d.rating,
              mediaType,
              d.videoKey,
              d.photoKey,
              d.videoMime,
              d.photoMime,
              d.videoSize,
              d.photoSize,
              now,
              now
            )
            .run();

          return jsonResponse(
            {
              ok: true,
              status: 'pending',
              message: 'Thank you! Your review has been submitted and is pending admin approval.',
            },
            201
          );
        }

        if (pathname === '/api/admin/session' && request.method === 'GET') {
          const hasEnvPass = Boolean(env.ADMIN_PASSWORD && env.ADMIN_PASSWORD.trim().length > 0);
          let hasDbHash = false;
          if (env.DB) {
            await ensureSchema(env.DB);
            const row = await env.DB.prepare('SELECT id FROM admin_auth WHERE id = 1').first<{ id: number }>();
            hasDbHash = Boolean(row);
          }
          const setupRequired = !hasEnvPass && !hasDbHash && Boolean(env.DB);
          const authenticated = await isAdminAuthorized(request, env);
          return jsonResponse({
            authenticated,
            setupRequired,
            authMode: hasEnvPass ? 'worker-secret' : 'db-bootstrap',
            storageProvider: 'cloudflare-d1-r2',
            storageConfigured: Boolean(env.DB && env.MEDIA_BUCKET),
            dbConfigured: Boolean(env.DB),
            mediaConfigured: Boolean(env.MEDIA_BUCKET),
          });
        }

        if (pathname === '/api/admin/setup' && request.method === 'POST') {
          if (!env.DB) {
            return jsonResponse({ error: 'Cloudflare D1 database is not bound yet.' }, 503);
          }
          if (env.ADMIN_PASSWORD && env.ADMIN_PASSWORD.trim().length > 0) {
            return jsonResponse({ error: 'Admin password is already managed by Worker secret.' }, 403);
          }
          await ensureSchema(env.DB);
          const existing = await env.DB.prepare('SELECT id FROM admin_auth WHERE id = 1').first<{ id: number }>();
          if (existing) {
            return jsonResponse({ error: 'Admin password has already been claimed.' }, 403);
          }

          const body = (await request.json().catch(() => ({}))) as { password?: unknown };
          const password = typeof body.password === 'string' ? body.password : '';
          if (password.length < 8) {
            return jsonResponse({ error: 'Admin password must be at least 8 characters.' }, 400);
          }

          const hash = await hashPasswordPbkdf2(password);
          const now = new Date().toISOString();
          await env.DB.prepare(
            `INSERT INTO admin_auth (id, password_hash, updated_at) VALUES (1, ?, ?)`
          )
            .bind(hash, now)
            .run();

          const token = await signSessionToken(getSessionSecret(env));
          return jsonResponse(
            { ok: true, token },
            200,
            { 'Set-Cookie': buildSessionSetCookie(request, token) }
          );
        }

        if (pathname === '/api/admin/login' && request.method === 'POST') {
          const clientIp = request.headers.get('CF-Connecting-IP') || 'unknown';
          const nowMs = Date.now();
          const tracker = loginFailures.get(clientIp);
          if (tracker && tracker.resetAt > nowMs && tracker.count >= 8) {
            return jsonResponse({ error: 'Too many failed attempts. Try again in a few minutes.' }, 429);
          }

          const body = (await request.json().catch(() => ({}))) as { password?: unknown };
          const password = typeof body.password === 'string' ? body.password : '';
          if (!password) {
            return jsonResponse({ error: 'Password is required.' }, 400);
          }

          let valid = false;
          const envPass = env.ADMIN_PASSWORD?.trim();
          if (envPass) {
            const a = await sha256(password);
            const b = await sha256(envPass);
            valid = constantTimeEqual(a, b);
          } else if (env.DB) {
            await ensureSchema(env.DB);
            const row = await env.DB.prepare('SELECT password_hash FROM admin_auth WHERE id = 1').first<{
              password_hash: string;
            }>();
            if (row?.password_hash) {
              valid = await verifyPbkdf2Password(password, row.password_hash);
            }
          }

          if (!valid) {
            const current = tracker && tracker.resetAt > nowMs ? tracker : { count: 0, resetAt: nowMs + 10 * 60 * 1000 };
            current.count += 1;
            loginFailures.set(clientIp, current);
            return jsonResponse({ error: 'Invalid admin password.' }, 401);
          }

          loginFailures.delete(clientIp);
          const token = await signSessionToken(getSessionSecret(env));
          return jsonResponse(
            { ok: true, token },
            200,
            { 'Set-Cookie': buildSessionSetCookie(request, token) }
          );
        }

        if (pathname === '/api/admin/logout' && request.method === 'POST') {
          return jsonResponse(
            { ok: true },
            200,
            { 'Set-Cookie': buildSessionSetCookie(request, null) }
          );
        }

        // Protected Admin Endpoints Below
        const authorized = await isAdminAuthorized(request, env);
        if (!authorized) {
          return jsonResponse({ error: 'Unauthorized. Please sign in.' }, 401);
        }

        if (!env.DB) {
          return jsonResponse({ error: 'Cloudflare D1 database binding (DB) is missing.' }, 503);
        }
        await ensureSchema(env.DB);

        if (pathname === '/api/admin/reviews' && request.method === 'GET') {
          const result = await env.DB.prepare(
            `SELECT * FROM customer_reviews ORDER BY display_order ASC, created_at DESC`
          ).all<ReviewRow>();
          const rows = result.results || [];
          return jsonResponse({ reviews: rows.map((r) => serializeReviewRow(r, true)) });
        }

        if (pathname === '/api/admin/upload' && request.method === 'POST') {
          if (!env.MEDIA_BUCKET) {
            return jsonResponse({ error: 'Cloudflare R2 storage bucket binding (MEDIA_BUCKET) is missing.' }, 503);
          }
          const kind = url.searchParams.get('kind') === 'video' ? 'video' : 'photo';
          const contentType = (request.headers.get('Content-Type') || '').split(';')[0].trim().toLowerCase();

          if (kind === 'video' && !ALLOWED_VIDEO_MIMES.has(contentType)) {
            return jsonResponse({ error: 'Only MP4 video files are supported (video/mp4).' }, 400);
          }
          if (kind === 'photo' && !ALLOWED_PHOTO_MIMES.has(contentType)) {
            return jsonResponse({ error: 'Only JPG, PNG, and WebP photos are supported.' }, 400);
          }

          const maxBytes = kind === 'video' ? MAX_VIDEO_BYTES : MAX_PHOTO_BYTES;
          const declaredLen = Number(request.headers.get('Content-Length') || 0);
          if (declaredLen > maxBytes) {
            return jsonResponse(
              { error: `${kind === 'video' ? 'Video' : 'Photo'} exceeds maximum allowed size (${kind === 'video' ? '50 MB' : '10 MB'}).` },
              413
            );
          }

          const buffer = await request.arrayBuffer();
          if (buffer.byteLength === 0) {
            return jsonResponse({ error: 'Uploaded file is empty.' }, 400);
          }
          if (buffer.byteLength > maxBytes) {
            return jsonResponse(
              { error: `${kind === 'video' ? 'Video' : 'Photo'} exceeds maximum allowed size (${kind === 'video' ? '50 MB' : '10 MB'}).` },
              413
            );
          }

          const bytes = new Uint8Array(buffer);
          if (!verifyMediaMagicBytes(bytes, contentType)) {
            return jsonResponse({ error: 'File contents do not match declared format.' }, 400);
          }

          const ext = extForMime(contentType);
          if (!ext) {
            return jsonResponse({ error: 'Unsupported media file type.' }, 400);
          }

          const folder = kind === 'video' ? 'videos' : 'photos';
          const key = `${folder}/${crypto.randomUUID()}.${ext}`;

          await env.MEDIA_BUCKET.put(key, buffer, {
            httpMetadata: {
              contentType,
              cacheControl: 'public, max-age=31536000, immutable',
            },
          });

          return jsonResponse({
            key,
            url: `/media/${key}`,
            mimeType: contentType,
            size: buffer.byteLength,
          });
        }

        if (pathname === '/api/admin/reviews' && request.method === 'POST') {
          const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
          if (!body) return jsonResponse({ error: 'Invalid JSON payload.' }, 400);

          const validated = validateReviewInput(body);
          if (validated.ok === false) return jsonResponse({ error: validated.error }, 400);

          const d = validated.data;
          const id = crypto.randomUUID();
          const now = new Date().toISOString();
          const mediaType = deriveMediaType(d.videoKey, d.photoKey);

          await env.DB.prepare(
            `INSERT INTO customer_reviews (
              id, customer_name, product_name, location, review_text, rating,
              media_type, video_key, photo_key, video_mime, photo_mime, video_size, photo_size,
              status, source, is_published, permission_confirmed, display_order, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'admin', ?, ?, ?, ?, ?)`
          )
            .bind(
              id,
              d.customerName,
              d.productName,
              d.location,
              d.reviewText,
              d.rating,
              mediaType,
              d.videoKey,
              d.photoKey,
              d.videoMime,
              d.photoMime,
              d.videoSize,
              d.photoSize,
              d.status,
              d.isPublished ? 1 : 0,
              d.permissionConfirmed ? 1 : 0,
              d.displayOrder,
              now,
              now
            )
            .run();

          const created = await env.DB.prepare('SELECT * FROM customer_reviews WHERE id = ?')
            .bind(id)
            .first<ReviewRow>();
          return jsonResponse({ review: created ? serializeReviewRow(created, true) : null }, 201);
        }

        const reviewIdMatch = pathname.match(/^\/api\/admin\/reviews\/([a-f0-9-]{36})$/i);
        if (reviewIdMatch) {
          const id = reviewIdMatch[1];
          const existing = await env.DB.prepare('SELECT * FROM customer_reviews WHERE id = ?')
            .bind(id)
            .first<ReviewRow>();
          if (!existing) {
            return jsonResponse({ error: 'Review not found.' }, 404);
          }

          if (request.method === 'PUT') {
            const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
            if (!body) return jsonResponse({ error: 'Invalid JSON payload.' }, 400);

            const validated = validateReviewInput(body);
            if (validated.ok === false) return jsonResponse({ error: validated.error }, 400);

            const d = validated.data;
            const mediaType = deriveMediaType(d.videoKey, d.photoKey);
            const now = new Date().toISOString();

            await env.DB.prepare(
              `UPDATE customer_reviews
               SET customer_name = ?, product_name = ?, location = ?, review_text = ?, rating = ?,
                   media_type = ?, video_key = ?, photo_key = ?, video_mime = ?, photo_mime = ?,
                   video_size = ?, photo_size = ?, status = ?, is_published = ?, permission_confirmed = ?,
                   display_order = ?, updated_at = ?
               WHERE id = ?`
            )
              .bind(
                d.customerName,
                d.productName,
                d.location,
                d.reviewText,
                d.rating,
                mediaType,
                d.videoKey,
                d.photoKey,
                d.videoMime,
                d.photoMime,
                d.videoSize,
                d.photoSize,
                d.status,
                d.isPublished ? 1 : 0,
                d.permissionConfirmed ? 1 : 0,
                d.displayOrder,
                now,
                id
              )
              .run();

            if (env.MEDIA_BUCKET) {
              if (existing.video_key && existing.video_key !== d.videoKey) {
                await env.MEDIA_BUCKET.delete(existing.video_key);
              }
              if (existing.photo_key && existing.photo_key !== d.photoKey) {
                await env.MEDIA_BUCKET.delete(existing.photo_key);
              }
            }

            const updated = await env.DB.prepare('SELECT * FROM customer_reviews WHERE id = ?')
              .bind(id)
              .first<ReviewRow>();
            return jsonResponse({ review: updated ? serializeReviewRow(updated, true) : null });
          }

          if (request.method === 'DELETE') {
            await env.DB.prepare('DELETE FROM customer_reviews WHERE id = ?').bind(id).run();
            if (env.MEDIA_BUCKET) {
              if (existing.video_key) await env.MEDIA_BUCKET.delete(existing.video_key);
              if (existing.photo_key) await env.MEDIA_BUCKET.delete(existing.photo_key);
            }
            return jsonResponse({ ok: true });
          }
        }

        const moderateMatch = pathname.match(/^\/api\/admin\/reviews\/([a-f0-9-]{36})\/moderate$/i);
        if (moderateMatch && request.method === 'PATCH') {
          const id = moderateMatch[1];
          const existing = await env.DB.prepare('SELECT * FROM customer_reviews WHERE id = ?')
            .bind(id)
            .first<ReviewRow>();
          if (!existing) {
            return jsonResponse({ error: 'Review not found.' }, 404);
          }

          const body = (await request.json().catch(() => ({}))) as { action?: unknown };
          const action = typeof body.action === 'string' ? body.action : '';
          let nextStatus: 'pending' | 'approved' | 'rejected' = existing.status || 'pending';
          let nextPublished = existing.is_published === 1;

          if (action === 'approve' || action === 'publish') {
            if (existing.permission_confirmed !== 1) {
              return jsonResponse({ error: 'Confirm customer permission before publishing this review.' }, 400);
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
            return jsonResponse({ error: 'Invalid moderation action.' }, 400);
          }

          const now = new Date().toISOString();
          await env.DB.prepare(
            `UPDATE customer_reviews SET status = ?, is_published = ?, updated_at = ? WHERE id = ?`
          )
            .bind(nextStatus, nextPublished ? 1 : 0, now, id)
            .run();

          const updated = await env.DB.prepare('SELECT * FROM customer_reviews WHERE id = ?')
            .bind(id)
            .first<ReviewRow>();
          return jsonResponse({ review: updated ? serializeReviewRow(updated, true) : null });
        }

        const publishMatch = pathname.match(/^\/api\/admin\/reviews\/([a-f0-9-]{36})\/publish$/i);
        if (publishMatch && request.method === 'PATCH') {
          const id = publishMatch[1];
          const existing = await env.DB.prepare('SELECT * FROM customer_reviews WHERE id = ?')
            .bind(id)
            .first<ReviewRow>();
          if (!existing) {
            return jsonResponse({ error: 'Review not found.' }, 404);
          }

          const body = (await request.json().catch(() => ({}))) as { isPublished?: unknown };
          const nextPublished = Boolean(body.isPublished);
          if (nextPublished && existing.permission_confirmed !== 1) {
            return jsonResponse(
              { error: 'Confirm customer permission before publishing this review.' },
              400
            );
          }

          const nextStatus = nextPublished
            ? 'approved'
            : existing.status === 'rejected'
              ? 'rejected'
              : existing.status === 'pending'
                ? 'pending'
                : 'approved';

          const now = new Date().toISOString();
          await env.DB.prepare(
            `UPDATE customer_reviews SET status = ?, is_published = ?, updated_at = ? WHERE id = ?`
          )
            .bind(nextStatus, nextPublished ? 1 : 0, now, id)
            .run();

          const updated = await env.DB.prepare('SELECT * FROM customer_reviews WHERE id = ?')
            .bind(id)
            .first<ReviewRow>();
          return jsonResponse({ review: updated ? serializeReviewRow(updated, true) : null });
        }

        return jsonResponse({ error: 'API route not found.' }, 404);
      } catch (err) {
        console.error('Worker API error:', err);
        return jsonResponse({ error: 'Internal server error.' }, 500);
      }
    }

    // 3. Static Assets Fallback (serves ./dist and SPA fallbacks)
    return env.ASSETS.fetch(request as unknown as Parameters<Fetcher['fetch']>[0]) as unknown as Promise<Response>;
  },
};
