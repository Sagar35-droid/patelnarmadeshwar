import type { CustomerReviewItem } from '../data/reviewsData';
import type { PurchaseWebsite } from '../../shared/reviewsValidation';

// Held strictly in JS memory — never persisted to localStorage or sessionStorage.
let inMemoryAdminToken: string | null = null;

export function setAdminSessionToken(token: string | null): void {
  inMemoryAdminToken = token;
}

export function getAdminSessionToken(): string | null {
  return inMemoryAdminToken;
}

export interface AdminSessionStatus {
  authenticated: boolean;
  setupRequired: boolean;
  authMode: 'worker-secret' | 'env-secret' | 'db-bootstrap';
  storageProvider: string;
  storageConfigured: boolean;
  dbConfigured: boolean;
  mediaConfigured: boolean;
  imagekitConfigured: boolean;
}

export interface UploadedMediaResult {
  fileId: string;
  url: string;
  mimeType: string;
  size: number;
}

export interface ReviewSavePayload {
  customerName: string;
  productName: string;
  location: string;
  reviewText: string;
  rating: number;
  videoUrl: string | null;
  photoUrl: string | null;
  videoFileId: string | null;
  photoFileId: string | null;
  videoSize: number | null;
  photoSize: number | null;
  purchaseWebsite: PurchaseWebsite;
  websiteVerified: boolean;
  isPublished: boolean;
  permissionConfirmed: boolean;
  displayOrder: number;
  status?: 'pending' | 'approved' | 'rejected';
}

export interface PublicReviewSubmitPayload {
  customerName: string;
  productName: string;
  location?: string;
  reviewText: string;
  rating: number;
  purchaseWebsite: PurchaseWebsite;
  videoUrl: string | null;
  photoUrl: string | null;
  videoFileId: string | null;
  photoFileId: string | null;
  videoSize: number | null;
  photoSize: number | null;
  permissionConfirmed: boolean;
}

export interface PublicReviewSubmitResponse {
  ok: boolean;
  status: 'pending';
  message: string;
}

export type ModerationAction = 'approve' | 'reject' | 'pending' | 'publish' | 'unpublish';

function buildHeaders(extra?: Record<string, string>): HeadersInit {
  const headers: Record<string, string> = { ...(extra || {}) };
  if (inMemoryAdminToken) {
    headers['Authorization'] = `Bearer ${inMemoryAdminToken}`;
  }
  return headers;
}

async function parseJsonSafe(res: Response): Promise<Record<string, unknown>> {
  const ct = res.headers.get('content-type') || '';
  if (!ct.includes('application/json')) {
    return {};
  }
  try {
    return (await res.json()) as Record<string, unknown>;
  } catch {
    return {};
  }
}

export function getPlayableVideoUrl(url?: string | null): string | undefined {
  if (!url || !url.trim()) return undefined;
  const trimmed = url.trim();
  try {
    const parsed = new URL(trimmed);
    if (
      (parsed.hostname === 'ik.imagekit.io' || parsed.hostname.endsWith('.imagekit.io')) &&
      !parsed.searchParams.has('tr')
    ) {
      parsed.searchParams.set('tr', 'orig-true');
      return parsed.toString();
    }
  } catch {
    // Keep non-URL/relative paths as-is
  }
  return trimmed;
}

export async function fetchPublishedReviews(): Promise<{
  reviews: CustomerReviewItem[];
  configured: boolean;
}> {
  const res = await fetch('/api/reviews', { credentials: 'same-origin' });
  const ct = res.headers.get('content-type') || '';
  if (!ct.includes('application/json')) {
    throw new Error(`Reviews API returned unexpected content (${res.status}).`);
  }
  const data = await parseJsonSafe(res);
  if (!res.ok) {
    throw new Error(String(data.error || 'Failed to load customer reviews.'));
  }
  return {
    reviews: Array.isArray(data.reviews) ? (data.reviews as CustomerReviewItem[]) : [],
    configured: Boolean(data.configured),
  };
}

export async function fetchAdminSession(): Promise<AdminSessionStatus> {
  const res = await fetch('/api/admin/session', {
    credentials: 'include',
    headers: buildHeaders(),
  });
  const data = await parseJsonSafe(res);
  if (!res.ok) {
    throw new Error(String(data.error || 'Unable to verify admin session.'));
  }
  return {
    authenticated: Boolean(data.authenticated),
    setupRequired: Boolean(data.setupRequired),
    authMode: (data.authMode as AdminSessionStatus['authMode']) || 'db-bootstrap',
    storageProvider: String(data.storageProvider || 'cloudflare-d1-imagekit'),
    storageConfigured: Boolean(data.storageConfigured),
    dbConfigured: Boolean(data.dbConfigured),
    mediaConfigured: Boolean(data.mediaConfigured),
    imagekitConfigured: Boolean(data.imagekitConfigured ?? data.mediaConfigured),
  };
}

export async function setupAdminPassword(password: string): Promise<void> {
  const res = await fetch('/api/admin/setup', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  const data = await parseJsonSafe(res);
  if (!res.ok) {
    throw new Error(String(data.error || 'Failed to configure admin password.'));
  }
  if (typeof data.token === 'string') {
    setAdminSessionToken(data.token);
  }
}

export async function loginAdmin(password: string): Promise<void> {
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  const data = await parseJsonSafe(res);
  if (!res.ok) {
    throw new Error(String(data.error || 'Invalid password.'));
  }
  if (typeof data.token === 'string') {
    setAdminSessionToken(data.token);
  }
}

export async function logoutAdmin(): Promise<void> {
  try {
    await fetch('/api/admin/logout', {
      method: 'POST',
      credentials: 'include',
      headers: buildHeaders(),
    });
  } finally {
    setAdminSessionToken(null);
  }
}

export async function fetchAdminReviews(): Promise<CustomerReviewItem[]> {
  const res = await fetch('/api/admin/reviews', {
    credentials: 'include',
    headers: buildHeaders(),
  });
  const data = await parseJsonSafe(res);
  if (!res.ok) {
    throw new Error(String(data.error || 'Failed to load reviews.'));
  }
  return Array.isArray(data.reviews) ? (data.reviews as CustomerReviewItem[]) : [];
}

export function uploadAdminMedia(
  file: File,
  kind: 'video' | 'photo',
  onProgress?: (percent: number) => void
): Promise<UploadedMediaResult> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `/api/admin/upload?kind=${kind}`, true);
    xhr.withCredentials = true;
    xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream');
    if (inMemoryAdminToken) {
      xhr.setRequestHeader('Authorization', `Bearer ${inMemoryAdminToken}`);
    }

    xhr.upload.onprogress = (evt) => {
      if (evt.lengthComputable && onProgress) {
        onProgress(Math.min(100, Math.round((evt.loaded / evt.total) * 100)));
      }
    };

    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText || '{}') as Record<string, unknown>;
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(data as unknown as UploadedMediaResult);
        } else {
          reject(new Error(String(data.error || `Upload failed (${xhr.status}).`)));
        }
      } catch {
        reject(new Error(`Upload failed (${xhr.status}).`));
      }
    };

    xhr.onerror = () => reject(new Error('Network error during upload. Please try again.'));
    xhr.send(file);
  });
}

export function uploadPublicReviewMedia(
  file: File,
  kind: 'video' | 'photo',
  onProgress?: (percent: number) => void
): Promise<UploadedMediaResult> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `/api/reviews/upload?kind=${kind}`, true);
    xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream');

    xhr.upload.onprogress = (evt) => {
      if (evt.lengthComputable && onProgress) {
        onProgress(Math.min(100, Math.round((evt.loaded / evt.total) * 100)));
      }
    };

    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText || '{}') as Record<string, unknown>;
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(data as unknown as UploadedMediaResult);
        } else {
          reject(new Error(String(data.error || `Upload failed (${xhr.status}).`)));
        }
      } catch {
        reject(new Error(`Upload failed (${xhr.status}).`));
      }
    };

    xhr.onerror = () => reject(new Error('Network error during upload. Please try again.'));
    xhr.send(file);
  });
}

export async function submitPublicReview(
  payload: PublicReviewSubmitPayload
): Promise<PublicReviewSubmitResponse> {
  const res = await fetch('/api/reviews', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await parseJsonSafe(res);
  if (!res.ok) {
    throw new Error(String(data.error || 'Failed to submit review. Please try again.'));
  }
  return {
    ok: Boolean(data.ok),
    status: 'pending',
    message: String(
      data.message ||
        'Thank you! Your review has been submitted and is pending admin verification & approval.'
    ),
  };
}

export async function createAdminReview(payload: ReviewSavePayload): Promise<CustomerReviewItem> {
  const res = await fetch('/api/admin/reviews', {
    method: 'POST',
    credentials: 'include',
    headers: buildHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  });
  const data = await parseJsonSafe(res);
  if (!res.ok || !data.review) {
    throw new Error(String(data.error || 'Failed to save review.'));
  }
  return data.review as CustomerReviewItem;
}

export async function updateAdminReview(id: string, payload: ReviewSavePayload): Promise<CustomerReviewItem> {
  const res = await fetch(`/api/admin/reviews/${encodeURIComponent(id)}`, {
    method: 'PUT',
    credentials: 'include',
    headers: buildHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  });
  const data = await parseJsonSafe(res);
  if (!res.ok || !data.review) {
    throw new Error(String(data.error || 'Failed to update review.'));
  }
  return data.review as CustomerReviewItem;
}

export async function moderateAdminReview(
  id: string,
  action: ModerationAction,
  options?: { purchaseWebsite?: PurchaseWebsite; websiteVerified?: boolean }
): Promise<CustomerReviewItem> {
  const res = await fetch(`/api/admin/reviews/${encodeURIComponent(id)}/moderate`, {
    method: 'PATCH',
    credentials: 'include',
    headers: buildHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ action, ...(options || {}) }),
  });
  const data = await parseJsonSafe(res);
  if (!res.ok || !data.review) {
    throw new Error(String(data.error || 'Failed to moderate review.'));
  }
  return data.review as CustomerReviewItem;
}

export async function toggleReviewPublish(
  id: string,
  isPublished: boolean,
  websiteVerified?: boolean
): Promise<CustomerReviewItem> {
  const res = await fetch(`/api/admin/reviews/${encodeURIComponent(id)}/publish`, {
    method: 'PATCH',
    credentials: 'include',
    headers: buildHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ isPublished, websiteVerified }),
  });
  const data = await parseJsonSafe(res);
  if (!res.ok || !data.review) {
    throw new Error(String(data.error || 'Failed to update publish status.'));
  }
  return data.review as CustomerReviewItem;
}

export async function deleteAdminReview(id: string): Promise<void> {
  const res = await fetch(`/api/admin/reviews/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    credentials: 'include',
    headers: buildHeaders(),
  });
  const data = await parseJsonSafe(res);
  if (!res.ok) {
    throw new Error(String(data.error || 'Failed to delete review.'));
  }
}
