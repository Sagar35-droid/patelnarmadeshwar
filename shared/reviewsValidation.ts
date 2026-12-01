export const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB
export const MAX_PHOTO_BYTES = 10 * 1024 * 1024; // 10 MB

export const ALLOWED_VIDEO_MIMES = new Set(['video/mp4']);
export const ALLOWED_PHOTO_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export const SAFE_IMAGEKIT_FILE_ID_REGEX = /^[A-Za-z0-9_-]{6,128}$/;

export type ModerationStatus = 'pending' | 'approved' | 'rejected';

export type PurchaseWebsite = 'authentic_narmadeshwar' | 'sagar_narmadeshwar_shivling';

export const PURCHASE_WEBSITE_OPTIONS: ReadonlyArray<{
  id: PurchaseWebsite;
  label: string;
  domain: string;
  url: string;
}> = [
  {
    id: 'authentic_narmadeshwar',
    label: 'Authentic Narmadeshwar',
    domain: 'authenticnarmadeshwar.com',
    url: 'https://authenticnarmadeshwar.com/',
  },
  {
    id: 'sagar_narmadeshwar_shivling',
    label: 'Sagar Narmadeshwar Shivling',
    domain: 'sagarnarmadeshwarshivling.in',
    url: 'https://sagarnarmadeshwarshivling.in/',
  },
];

export const ASSOCIATED_WEBSITE_DISCLOSURE =
  "Authentic Narmadeshwar and Sagar Narmadeshwar Shivling are two websites managed by the same business owner, Keshrilal Patel. Customer experiences from either official website may be shared here with the customer's permission.";

export function isValidPurchaseWebsite(val: unknown): val is PurchaseWebsite {
  return val === 'authentic_narmadeshwar' || val === 'sagar_narmadeshwar_shivling';
}

export function getPurchaseWebsiteLabel(website?: string | null): string {
  if (website === 'sagar_narmadeshwar_shivling') return 'Sagar Narmadeshwar Shivling';
  return 'Authentic Narmadeshwar';
}

export function isValidImageKitUrl(raw: unknown): raw is string {
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 500) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return false;
    return parsed.hostname === 'ik.imagekit.io' || parsed.hostname.endsWith('.imagekit.io');
  } catch {
    return false;
  }
}

export function isValidImageKitFileId(raw: unknown): raw is string {
  return typeof raw === 'string' && SAFE_IMAGEKIT_FILE_ID_REGEX.test(raw.trim());
}

export interface ReviewInputPayload {
  customerName: string;
  productName: string;
  location: string;
  reviewText: string;
  rating: number;
  videoUrl: string | null;
  photoUrl: string | null;
  videoFileId: string | null;
  photoFileId: string | null;
  videoMime: string | null;
  photoMime: string | null;
  videoSize: number | null;
  photoSize: number | null;
  isPublished: boolean;
  permissionConfirmed: boolean;
  websiteVerified: boolean;
  purchaseWebsite: PurchaseWebsite;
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

export function mimeForUrl(urlOrPath: string): string {
  const lower = urlOrPath.split('?')[0].toLowerCase();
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

function normalizeMediaPair(
  urlVal: unknown,
  fileIdVal: unknown,
  kind: 'video' | 'photo'
): { ok: true; url: string | null; fileId: string | null } | { ok: false; error: string } {
  const urlRaw = typeof urlVal === 'string' && urlVal.trim() ? urlVal.trim() : null;
  const fileIdRaw = typeof fileIdVal === 'string' && fileIdVal.trim() ? fileIdVal.trim() : null;

  if (!urlRaw && !fileIdRaw) {
    return { ok: true, url: null, fileId: null };
  }
  if (urlRaw && !isValidImageKitUrl(urlRaw)) {
    return { ok: false, error: `Invalid ${kind} ImageKit URL.` };
  }
  if (fileIdRaw && !isValidImageKitFileId(fileIdRaw)) {
    return { ok: false, error: `Invalid ${kind} ImageKit file reference.` };
  }
  return { ok: true, url: urlRaw, fileId: fileIdRaw };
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
  if (!isValidPurchaseWebsite(body.purchaseWebsite)) {
    return {
      ok: false,
      error: 'Please select a valid purchase website (Authentic Narmadeshwar or Sagar Narmadeshwar Shivling).',
    };
  }

  const videoMedia = normalizeMediaPair(body.videoUrl, body.videoFileId, 'video');
  if (videoMedia.ok === false) return { ok: false, error: videoMedia.error };
  const photoMedia = normalizeMediaPair(body.photoUrl, body.photoFileId, 'photo');
  if (photoMedia.ok === false) return { ok: false, error: photoMedia.error };

  if (!reviewText && !videoMedia.url && !photoMedia.url) {
    return { ok: false, error: 'Provide written feedback or upload a customer photo/video.' };
  }

  const isPublished = Boolean(body.isPublished);
  const permissionConfirmed = Boolean(body.permissionConfirmed);
  const websiteVerified = Boolean(body.websiteVerified);

  if (isPublished && !permissionConfirmed) {
    return {
      ok: false,
      error: 'Customer consent must be confirmed before publishing a review.',
    };
  }
  if (isPublished && !websiteVerified) {
    return {
      ok: false,
      error: 'Please verify the selected purchase website before publishing this review.',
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
      videoUrl: videoMedia.url,
      photoUrl: photoMedia.url,
      videoFileId: videoMedia.fileId,
      photoFileId: photoMedia.fileId,
      videoMime: videoMedia.url ? (typeof body.videoMime === 'string' ? body.videoMime : 'video/mp4') : null,
      photoMime: photoMedia.url ? (typeof body.photoMime === 'string' ? body.photoMime : mimeForUrl(photoMedia.url)) : null,
      videoSize: typeof body.videoSize === 'number' && Number.isFinite(body.videoSize) ? Math.max(0, Math.trunc(body.videoSize)) : null,
      photoSize: typeof body.photoSize === 'number' && Number.isFinite(body.photoSize) ? Math.max(0, Math.trunc(body.photoSize)) : null,
      isPublished: normalizedPublished,
      permissionConfirmed,
      websiteVerified,
      purchaseWebsite: body.purchaseWebsite,
      displayOrder,
      status,
    },
  };
}

/**
 * Strictly validates public customer review submissions.
 * Forces status = 'pending', isPublished = false, websiteVerified = false so submissions never auto-publish.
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
  if (!isValidPurchaseWebsite(body.purchaseWebsite)) {
    return {
      ok: false,
      error: 'Please select which official website you purchased from.',
    };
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

  const videoMedia = normalizeMediaPair(body.videoUrl, body.videoFileId, 'video');
  if (videoMedia.ok === false) return { ok: false, error: videoMedia.error };
  const photoMedia = normalizeMediaPair(body.photoUrl, body.photoFileId, 'photo');
  if (photoMedia.ok === false) return { ok: false, error: photoMedia.error };

  return {
    ok: true,
    data: {
      customerName,
      productName,
      location,
      reviewText,
      rating,
      videoUrl: videoMedia.url,
      photoUrl: photoMedia.url,
      videoFileId: videoMedia.fileId,
      photoFileId: photoMedia.fileId,
      videoMime: videoMedia.url ? (typeof body.videoMime === 'string' ? body.videoMime : 'video/mp4') : null,
      photoMime: photoMedia.url ? (typeof body.photoMime === 'string' ? body.photoMime : mimeForUrl(photoMedia.url)) : null,
      videoSize: typeof body.videoSize === 'number' && Number.isFinite(body.videoSize) ? Math.max(0, Math.trunc(body.videoSize)) : null,
      photoSize: typeof body.photoSize === 'number' && Number.isFinite(body.photoSize) ? Math.max(0, Math.trunc(body.photoSize)) : null,
      isPublished: false,
      permissionConfirmed: true,
      websiteVerified: false,
      purchaseWebsite: body.purchaseWebsite,
      displayOrder: 0,
      status: 'pending',
    },
  };
}

export function deriveMediaType(videoUrl: string | null, photoUrl: string | null): 'video' | 'photo' | 'both' | 'text' {
  if (videoUrl && photoUrl) return 'both';
  if (videoUrl) return 'video';
  if (photoUrl) return 'photo';
  return 'text';
}
