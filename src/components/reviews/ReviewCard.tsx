import React, { useEffect, useRef, useState } from 'react';
import { Video, Image as ImageIcon, Maximize2, MapPin, Package, Quote, Star, Globe } from 'lucide-react';
import type { CustomerReviewItem } from '../../data/reviewsData';
import { getPurchaseWebsiteLabel } from '../../../shared/reviewsValidation';
import { getPlayableVideoUrl } from '../../utils/reviewsApi';

interface ReviewCardProps {
  review: CustomerReviewItem;
  onOpenMedia?: (review: CustomerReviewItem, tab: 'video' | 'photo') => void;
}

export const ReviewCard: React.FC<ReviewCardProps> = ({ review, onOpenMedia }) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [isNearViewport, setIsNearViewport] = useState(false);

  const photoSrc = review.photoUrl || review.image || review.remoteImage;
  const playableVideoUrl = getPlayableVideoUrl(review.videoUrl);
  const hasVideo = Boolean(playableVideoUrl);
  const hasPhoto = Boolean(photoSrc);
  const hasBoth = hasVideo && hasPhoto;
  const rating = Math.min(5, Math.max(1, Math.round(review.rating || 5)));

  useEffect(() => {
    const el = cardRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsNearViewport(true);
      return;
    }
    const rect = el.getBoundingClientRect();
    if (typeof window !== 'undefined' && rect.top <= window.innerHeight + 300) {
      setIsNearViewport(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsNearViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: '300px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <article
      ref={cardRef}
      className="bg-[#1A1A1A] text-white rounded-2xl border border-[#C5A059]/35 overflow-hidden shadow-lg hover:border-[#C5A059] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group"
    >
      {/* Media Container (Lazy-loaded Video & Thumbnail) */}
      {(hasVideo || hasPhoto) ? (
        <div className="relative aspect-[4/3] bg-black overflow-hidden border-b border-[#C5A059]/20 flex items-center justify-center">
          {hasVideo && playableVideoUrl ? (
            <div className="w-full h-full relative bg-black flex items-center justify-center">
              {isNearViewport ? (
                <video
                  src={playableVideoUrl}
                  poster={photoSrc || undefined}
                  controls
                  playsInline
                  preload="metadata"
                  className="w-full h-full object-contain bg-black"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-[#121212] text-stone-400 gap-2">
                  <Video className="w-8 h-8 text-[#C5A059]/70" />
                  <span className="text-xs">Loading Video...</span>
                </div>
              )}

              <div className="absolute top-2.5 left-2.5 pointer-events-none z-10 flex items-center gap-1.5">
                <span className="px-2.5 py-1 rounded-md bg-[#1A1A1A]/90 text-[#C5A059] text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 border border-[#C5A059]/40">
                  <Video className="w-3 h-3" />
                  <span>{hasBoth ? 'Video + Photo' : 'Customer Video'}</span>
                </span>
              </div>

              {onOpenMedia && (
                <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5 z-10">
                  {hasBoth && (
                    <button
                      type="button"
                      onClick={() => onOpenMedia(review, 'photo')}
                      className="px-2 py-1 rounded-md bg-[#1A1A1A]/85 hover:bg-black text-white text-[10px] font-semibold border border-[#C5A059]/40 cursor-pointer flex items-center gap-1"
                      title="View Customer Photo"
                    >
                      <ImageIcon className="w-3 h-3 text-[#C5A059]" />
                      <span>Photo</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onOpenMedia(review, 'video')}
                    className="p-1.5 rounded-md bg-[#1A1A1A]/85 hover:bg-black text-white border border-[#C5A059]/40 cursor-pointer"
                    title="Expand Video"
                    aria-label="Expand customer video"
                  >
                    <Maximize2 className="w-3.5 h-3.5 text-[#C5A059]" />
                  </button>
                </div>
              )}
            </div>
          ) : photoSrc ? (
            <button
              type="button"
              onClick={() => onOpenMedia?.(review, 'photo')}
              className="w-full h-full relative overflow-hidden flex items-center justify-center bg-black cursor-pointer group/img"
              aria-label={`View photo uploaded by ${review.customerName}`}
            >
              <img
                src={photoSrc}
                alt={review.imageAlt || `${review.customerName} — ${review.productName || 'Authentic Narmadeshwar Shivling'}`}
                loading="lazy"
                decoding="async"
                className="max-h-full max-w-full w-auto h-auto object-contain group-hover/img:scale-105 transition-transform duration-500"
              />
              <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-md bg-[#1A1A1A]/90 text-[#C5A059] text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 border border-[#C5A059]/40">
                <ImageIcon className="w-3 h-3" />
                <span>Photo</span>
              </span>
              {onOpenMedia && (
                <span className="absolute top-2.5 right-2.5 p-1.5 rounded-md bg-[#1A1A1A]/85 text-[#C5A059] border border-[#C5A059]/40 opacity-85 group-hover/img:opacity-100">
                  <Maximize2 className="w-3.5 h-3.5" />
                </span>
              )}
            </button>
          ) : null}
        </div>
      ) : (
        <div className="px-5 py-3.5 bg-[#222222] border-b border-[#C5A059]/20 flex items-center justify-between">
          <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#C5A059]">
            <Quote className="w-4 h-4" />
            <span>Verified Devotee Feedback</span>
          </span>
        </div>
      )}

      {/* Card Body */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-3">
          {/* Star Rating */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1" aria-label={`${rating} out of 5 stars`}>
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`w-4 h-4 ${
                    i < rating ? 'fill-[#C5A059] text-[#C5A059]' : 'text-stone-600'
                  }`}
                />
              ))}
              <span className="text-xs font-semibold text-[#C5A059] ml-1.5">{rating}.0 / 5</span>
            </div>
          </div>

          {/* Written Review */}
          {review.reviewText ? (
            <p className="text-sm text-stone-200 leading-relaxed italic line-clamp-4">
              "{review.reviewText}"
            </p>
          ) : null}
        </div>

        {/* Customer, Product & Purchase Website Details (Phone numbers strictly excluded) */}
        <div className="pt-3 border-t border-[#C5A059]/20 space-y-1.5">
          <h3 className="font-serif font-bold text-base text-white leading-snug">
            {review.customerName}
          </h3>

          {review.productName ? (
            <p className="text-xs text-[#C5A059] font-medium flex items-center gap-1.5">
              <Package className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{review.productName}</span>
            </p>
          ) : null}

          {review.location ? (
            <p className="text-xs text-stone-400 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#C5A059]/80 shrink-0" />
              <span>{review.location}</span>
            </p>
          ) : null}

          <div className="pt-1">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold border ${
                review.purchaseWebsite === 'sagar_narmadeshwar_shivling'
                  ? 'bg-[#C5A059]/15 text-[#C5A059] border-[#C5A059]/45'
                  : 'bg-[#242424] text-stone-200 border-[#C5A059]/25'
              }`}
            >
              <Globe className="w-3 h-3 text-[#C5A059] shrink-0" />
              <span>
                Purchased from{' '}
                {review.purchaseWebsiteLabel || getPurchaseWebsiteLabel(review.purchaseWebsite)}
              </span>
            </span>
          </div>
        </div>
      </div>
    </article>
  );
};
