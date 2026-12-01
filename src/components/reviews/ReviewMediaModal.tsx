import React from 'react';
import { X, MapPin, Package, Video, Image as ImageIcon, Star, Globe } from 'lucide-react';
import type { CustomerReviewItem } from '../../data/reviewsData';
import { getPurchaseWebsiteLabel } from '../../../shared/reviewsValidation';
import { getPlayableVideoUrl } from '../../utils/reviewsApi';

interface ReviewMediaModalProps {
  review: CustomerReviewItem | null;
  activeTab: 'video' | 'photo';
  onTabChange: (tab: 'video' | 'photo') => void;
  onClose: () => void;
}

export const ReviewMediaModal: React.FC<ReviewMediaModalProps> = ({
  review,
  activeTab,
  onTabChange,
  onClose,
}) => {
  if (!review) return null;

  const photoSrc = review.photoUrl || review.image || review.remoteImage;
  const playableVideoUrl = getPlayableVideoUrl(review.videoUrl);
  const hasVideo = Boolean(playableVideoUrl);
  const hasPhoto = Boolean(photoSrc);
  const rating = Math.min(5, Math.max(1, Math.round(review.rating || 5)));

  return (
    <div
      className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Customer review by ${review.customerName}`}
    >
      <div
        className="bg-[#1A1A1A] text-white border border-[#C5A059]/40 rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 sm:p-5 flex items-start justify-between gap-4 border-b border-[#C5A059]/25 bg-[#121212]">
          <div className="space-y-1">
            <h4 className="font-serif font-bold text-white text-base sm:text-lg">
              {review.customerName}
            </h4>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-300">
              {review.productName ? (
                <span className="inline-flex items-center gap-1.5 text-[#C5A059] font-medium">
                  <Package className="w-3.5 h-3.5" />
                  {review.productName}
                </span>
              ) : null}
              {review.location ? (
                <span className="inline-flex items-center gap-1 text-stone-400">
                  <MapPin className="w-3.5 h-3.5 text-[#C5A059]" />
                  {review.location}
                </span>
              ) : null}
              <span className="inline-flex items-center gap-0.5 text-[#C5A059]">
                {Array.from({ length: rating }).map((_, i) => (
                  <Star key={i} className="w-3 h-3 fill-[#C5A059] text-[#C5A059]" />
                ))}
              </span>
              <span className="inline-flex items-center gap-1 text-stone-300 font-medium">
                <Globe className="w-3 h-3 text-[#C5A059]" />
                Purchased from{' '}
                {review.purchaseWebsiteLabel || getPurchaseWebsiteLabel(review.purchaseWebsite)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {hasVideo && hasPhoto && (
              <div className="flex rounded-lg overflow-hidden border border-[#C5A059]/40 text-xs">
                <button
                  type="button"
                  onClick={() => onTabChange('video')}
                  className={`px-2.5 py-1.5 flex items-center gap-1 cursor-pointer transition-colors ${
                    activeTab === 'video' ? 'bg-[#C5A059] text-[#1A1A1A] font-bold' : 'bg-[#1A1A1A] text-stone-300 hover:text-white'
                  }`}
                >
                  <Video className="w-3.5 h-3.5" />
                  <span>Video</span>
                </button>
                <button
                  type="button"
                  onClick={() => onTabChange('photo')}
                  className={`px-2.5 py-1.5 flex items-center gap-1 cursor-pointer transition-colors ${
                    activeTab === 'photo' ? 'bg-[#C5A059] text-[#1A1A1A] font-bold' : 'bg-[#1A1A1A] text-stone-300 hover:text-white'
                  }`}
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Photo</span>
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-stone-800 hover:bg-stone-700 text-stone-200 flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-3 bg-black flex items-center justify-center max-h-[68vh] overflow-hidden">
          {hasVideo && playableVideoUrl && (activeTab === 'video' || !hasPhoto) ? (
            <video
              src={playableVideoUrl}
              poster={photoSrc || undefined}
              controls
              playsInline
              autoPlay
              className="max-h-[64vh] w-full object-contain rounded-lg"
            />
          ) : photoSrc ? (
            <img
              src={photoSrc}
              alt={review.imageAlt || review.customerName}
              className="max-h-[64vh] max-w-full w-auto h-auto object-contain rounded-lg mx-auto"
            />
          ) : null}
        </div>

        {review.reviewText ? (
          <div className="px-5 py-4 bg-[#141414] border-t border-[#C5A059]/20">
            <p className="text-sm text-stone-200 italic leading-relaxed">
              "{review.reviewText}"
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
};
