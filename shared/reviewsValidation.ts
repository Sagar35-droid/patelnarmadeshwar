export const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB
export const MAX_PHOTO_BYTES = 10 * 1024 * 1024; // 10 MB

export const ALLOWED_VIDEO_MIMES = new Set(['video/mp4']);
export const ALLOWED_PHOTO_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export const SAFE_MEDIA_KEY_REGEX = /^(videos|photos)\/[a-f0-9-]{36}\.(mp4|jpg|jpeg|png|webp)$/i;

export type ModerationStatus = 'pending' | 'approved' | 'rejected';

export interface ReviewInputPayload {
  customerName: string;
  productName: string;
  location: string;
  reviewText: string;
  rating: number;
  videoKey: string | null;
  photoKey: string | null;
  videoMime: string | null;
  photoMime: string | null;
  videoSize: number | null;
  photoSize: number | null;
  isPublished: boolean;
  permissionConfirmed: boolean;
  displayOrder: number;
  status: ModerationStatus;
}

export function extForMime(mime: string): string | null {
  switch (mime.toLowerCase()) {
    case 'video/mp4':
      return 'mp4';
    case 'image/jpeg':
      return 'jpg';
    case 'image/png':
      return 'png';
    case 'image/webp':
      return 'webp';
    default:
      return null;
  }
}

export function mimeForKey(key: string): string {
  const lower = key.toLowerCase();
  if (lower.endsWith('.mp4')) return 'video/mp4';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  return 'application/octet-stream';
}

export function verifyMediaMagicBytes(bytes: Uint8Array, mime: string): boolean {
  if (bytes.byteLength < 12) return false;
  const lower = mime.toLowerCase();

  if (lower === 'video/mp4') {
    return (
      bytes[4] === 0x66 && // f
      bytes[5] === 0x74 && // t
      bytes[6] === 0x79 && // y
      bytes[7] === 0x70    // p
    );
  }

  if (lower === 'image/jpeg') {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }

  if (lower === 'image/png') {
    return (
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }

  if (lower === 'image/webp') {
    return (
      bytes[0] === 0x52 && // R
      bytes[1] === 0x49 && // I
      bytes[2] === 0x46 && // F
      bytes[3] === 0x46 && // F
      bytes[8] === 0x57 && // W
      bytes[9] === 0x45 && // E
      bytes[10] === 0x42 && // B
      bytes[11] === 0x50   // P
    );
  }

  return false;
}

export function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

export function validateReviewInput(body: Record<string, unknown>): {
  ok: true;
  data: ReviewInputPayload;
} | {
  ok: false;
  error: string;
} {
  const customerName = sanitizeText(body.customerName, 120);
  const productName = sanitizeText(body.productName, 180);
  const location = sanitizeText(body.location, 120);
  const reviewText = sanitizeText(body.reviewText, 2000);
  const ratingRaw = Number(body.rating);
  const rating = Number.isInteger(ratingRaw) ? ratingRaw : Math.round(ratingRaw);

  if (!customerName || customerName.length < 2) {
    return { ok: false, error: 'Customer name must be at least 2 characters.' };
  }
  if (!productName || productName.length < 2) {
    return { ok: false, error: 'Product name is required.' };
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { ok: false, error: 'Rating must be an integer between 1 and 5.' };
  }

  const videoKeyRaw = typeof body.videoKey === 'string' && body.videoKey.trim() ? body.videoKey.trim() : null;
  const photoKeyRaw = typeof body.photoKey === 'string' && body.photoKey.trim() ? body.photoKey.trim() : null;

  if (videoKeyRaw && !SAFE_MEDIA_KEY_REGEX.test(videoKeyRaw)) {
    return { ok: false, error: 'Invalid video media reference.' };
  }
  if (photoKeyRaw && !SAFE_MEDIA_KEY_REGEX.test(photoKeyRaw)) {
    return { ok: false, error: 'Invalid photo media reference.' };
  }

  if (!reviewText && !videoKeyRaw && !photoKeyRaw) {
    return { ok: false, error: 'Provide written feedback or upload a customer photo/video.' };
  }

  const isPublished = Boolean(body.isPublished);
  const permissionConfirmed = Boolean(body.permissionConfirmed);
  if (isPublished && !permissionConfirmed) {
    return {
      ok: false,
      error: 'Customer consent must be confirmed before publishing a review.',
    };
  }

  const rawStatus = body.status;
  let status: ModerationStatus =
    rawStatus === 'approved' || rawStatus === 'rejected' || rawStatus === 'pending'
      ? rawStatus
      : isPublished
        ? 'approved'
        : 'pending';

  const normalizedPublished = status === 'rejected' ? false : isPublished;
  if (normalizedPublished && status === 'pending') {
    status = 'approved';
  }

  const displayOrder = Number.isFinite(Number(body.displayOrder))
    ? Math.max(0, Math.min(999999, Math.trunc(Number(body.displayOrder))))
    : 0;

  return {
    ok: true,
    data: {
      customerName,
      productName,
      location,
      reviewText,
      rating,
      videoKey: videoKeyRaw,
      photoKey: photoKeyRaw,
      videoMime: videoKeyRaw ? mimeForKey(videoKeyRaw) : null,
      photoMime: photoKeyRaw ? mimeForKey(photoKeyRaw) : null,
      videoSize: typeof body.videoSize === 'number' && Number.isFinite(body.videoSize) ? Math.max(0, Math.trunc(body.videoSize)) : null,
      photoSize: typeof body.photoSize === 'number' && Number.isFinite(body.photoSize) ? Math.max(0, Math.trunc(body.photoSize)) : null,
      isPublished: normalizedPublished,
      permissionConfirmed,
      displayOrder,
      status,
    },
  };
}

/**
 * Strictly validates public customer review submissions.
 * Forces status = 'pending' and isPublished = false so customer submissions never auto-publish.
 */
export function validatePublicReviewInput(body: Record<string, unknown>): {
  ok: true;
  data: ReviewInputPayload;
} | {
  ok: false;
  error: string;
} {
  const customerName = sanitizeText(body.customerName, 120);
  const productName = sanitizeText(body.productName, 180);
  const location = sanitizeText(body.location, 120);
  const reviewText = sanitizeText(body.reviewText, 2000);
  const ratingRaw = Number(body.rating);
  const rating = Number.isInteger(ratingRaw) ? ratingRaw : Math.round(ratingRaw);

  if (!customerName || customerName.length < 2) {
    return { ok: false, error: 'Please enter your name (at least 2 characters).' };
  }
  if (!productName || productName.length < 2) {
    return { ok: false, error: 'Please enter or select the product name.' };
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { ok: false, error: 'Please choose a star rating from 1 to 5.' };
  }
  if (!reviewText || reviewText.length < 5) {
    return { ok: false, error: 'Please write your review (at least 5 characters).' };
  }
  if (!Boolean(body.permissionConfirmed)) {
    return {
      ok: false,
      error: 'Please check the consent box to allow publishing your submitted review.',
    };
  }

  const videoKeyRaw = typeof body.videoKey === 'string' && body.videoKey.trim() ? body.videoKey.trim() : null;
  const photoKeyRaw = typeof body.photoKey === 'string' && body.photoKey.trim() ? body.photoKey.trim() : null;

  if (videoKeyRaw && !SAFE_MEDIA_KEY_REGEX.test(videoKeyRaw)) {
    return { ok: false, error: 'Invalid uploaded video reference.' };
  }
  if (photoKeyRaw && !SAFE_MEDIA_KEY_REGEX.test(photoKeyRaw)) {
    return { ok: false, error: 'Invalid uploaded photo reference.' };
  }

  return {
    ok: true,
    data: {
      customerName,
      productName,
      location,
      reviewText,
      rating,
      videoKey: videoKeyRaw,
      photoKey: photoKeyRaw,
      videoMime: videoKeyRaw ? mimeForKey(videoKeyRaw) : null,
      photoMime: photoKeyRaw ? mimeForKey(photoKeyRaw) : null,
      videoSize: typeof body.videoSize === 'number' && Number.isFinite(body.videoSize) ? Math.max(0, Math.trunc(body.videoSize)) : null,
      photoSize: typeof body.photoSize === 'number' && Number.isFinite(body.photoSize) ? Math.max(0, Math.trunc(body.photoSize)) : null,
      isPublished: false,
      permissionConfirmed: true,
      displayOrder: 0,
      status: 'pending',
    },
  };
}

export function deriveMediaType(videoKey: string | null, photoKey: string | null): 'video' | 'photo' | 'both' | 'text' {
  if (videoKey && photoKey) return 'both';
  if (videoKey) return 'video';
  if (photoKey) return 'photo';
  return 'text';
}
