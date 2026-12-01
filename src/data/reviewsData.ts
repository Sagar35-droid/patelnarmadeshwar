import type { ModerationStatus, PurchaseWebsite } from '../../shared/reviewsValidation';

export type ReviewMediaType = 'image' | 'video' | 'photo' | 'both' | 'text';
export type ReviewStatus = ModerationStatus;
export type ReviewSource = 'admin' | 'customer';

export interface CustomerReviewItem {
  id: string;
  customerName: string;
  productName?: string;
  location: string;
  mediaType?: ReviewMediaType;
  image?: string;
  photoUrl?: string;
  remoteImage?: string;
  videoUrl?: string;
  videoThumbnail?: string;
  videoFileId?: string | null;
  photoFileId?: string | null;
  videoMime?: string | null;
  photoMime?: string | null;
  videoSize?: number | null;
  photoSize?: number | null;
  imageAlt?: string;
  reviewText?: string;
  rating?: number; // 1 to 5
  purchaseWebsite?: PurchaseWebsite;
  purchaseWebsiteLabel?: string;
  websiteVerified?: boolean;
  displayOrder?: number;
  isPublished?: boolean;
  permissionConfirmed?: boolean;
  isEnabled?: boolean;
  createdAt?: string;
  updatedAt?: string;
  isCustomUploaded?: boolean;
  status?: ReviewStatus;
  source?: ReviewSource;
}

/**
 * Only verified, approved & published reviews stored in persistent backend storage
 * are displayed on the website. No fabricated testimonials are stored here.
 */
export const GENUINE_CUSTOMER_REVIEWS: CustomerReviewItem[] = [];
