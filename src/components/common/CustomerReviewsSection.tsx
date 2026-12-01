import React, { useEffect, useState } from 'react';
import { ArrowRight, MessageCircle, ShieldCheck, Video } from 'lucide-react';
import type { CustomerReviewItem } from '../../data/reviewsData';
import { fetchPublishedReviews } from '../../utils/reviewsApi';
import { useRouter } from '../../context/RouterContext';
import { BUSINESS_CONFIG } from '../../config/businessConfig';
import { getCanonicalUrl } from '../../config/seoConfig';
import { trackWhatsAppConversion } from '../../utils/whatsapp';
import { ReviewCard } from '../reviews/ReviewCard';
import { ReviewMediaModal } from '../reviews/ReviewMediaModal';

interface CustomerReviewsSectionProps {
  productName?: string;
  className?: string;
  limit?: number;
}

export const CustomerReviewsSection: React.FC<CustomerReviewsSectionProps> = ({
  productName,
  className = '',
  limit = 4,
}) => {
  const { navigate } = useRouter();
  const [reviews, setReviews] = useState<CustomerReviewItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [selectedReview, setSelectedReview] = useState<CustomerReviewItem | null>(null);
  const [modalTab, setModalTab] = useState<'video' | 'photo'>('video');

  useEffect(() => {
    let active = true;
    setFetchError(null);
    fetchPublishedReviews()
      .then((res) => {
        if (!active) return;
        setReviews(res.reviews);
        setLoaded(true);
      })
      .catch((err) => {
        if (!active) return;
        setFetchError(err instanceof Error ? err.message : 'Unable to load customer reviews.');
        setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, [reloadNonce]);

  const visibleReviews = React.useMemo(() => {
    if (!reviews.length) return [];
    if (productName) {
      const needle = productName.toLowerCase().trim();
      const matching = reviews.filter((r) =>
        (r.productName || '').toLowerCase().includes(needle)
      );
      if (matching.length > 0) return matching.slice(0, limit);
    }
    return reviews.slice(0, limit);
  }, [reviews, productName, limit]);

  const handleOpenMedia = (review: CustomerReviewItem, tab: 'video' | 'photo') => {
    setModalTab(tab);
    setSelectedReview(review);
  };

  return (
    <section
      id="customer-reviews-section"
      className={`py-16 sm:py-20 bg-[#1A1A1A] text-white border-y border-[#C5A059]/35 relative overflow-hidden ${className}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-12 border-b border-[#C5A059]/20 pb-8">
          <div className="space-y-2.5 max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#C5A059]">
              Authentic Devotee Proof · Bakawan Origin
            </p>

            <h2 className="text-2xl sm:text-4xl font-serif font-bold text-white tracking-tight text-balance">
              Real Customer Reviews &amp; Videos
            </h2>

            <p className="text-sm sm:text-base text-stone-300 leading-relaxed">
              Verified unboxing videos, temple installation photos, and genuine feedback shared with permission by devotees across India &amp; worldwide.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={getCanonicalUrl('/customer-reviews')}
              onClick={(e) => {
                e.preventDefault();
                navigate('/customer-reviews');
              }}
              className="px-5 py-3 rounded-xl bg-[#C5A059] hover:bg-[#d4b06a] text-[#1A1A1A] font-bold text-xs sm:text-sm shadow-lg transition-all inline-flex items-center gap-2 cursor-pointer"
            >
              <span>View All Reviews</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Dynamic Verified Content */}
        {!loaded ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-80 rounded-2xl bg-[#242424] border border-[#C5A059]/20 animate-pulse"
              />
            ))}
          </div>
        ) : visibleReviews.length > 0 ? (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {visibleReviews.map((review) => (
                <ReviewCard
                  key={review.id}
                  review={review}
                  onOpenMedia={handleOpenMedia}
                />
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <div className="inline-flex items-center gap-2 text-xs text-stone-300">
                <ShieldCheck className="w-4 h-4 text-[#C5A059] shrink-0" />
                <span>Every review &amp; video is verified and published directly with customer permission.</span>
              </div>

              <a
                href={getCanonicalUrl('/customer-reviews')}
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/customer-reviews');
                }}
                className="text-xs sm:text-sm font-bold text-[#C5A059] hover:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>View All {reviews.length} Customer Reviews</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        ) : fetchError ? (
          <div className="bg-[#232323] border border-[#C5A059]/30 rounded-2xl p-6 sm:p-10 text-center space-y-4">
            <h3 className="text-lg sm:text-xl font-serif font-bold text-white">
              Unable to Load Customer Reviews Right Now
            </h3>
            <p className="text-xs sm:text-sm text-stone-300 max-w-xl mx-auto">
              {fetchError}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setLoaded(false);
                  setReloadNonce((n) => n + 1);
                }}
                className="px-5 py-2.5 rounded-xl bg-[#C5A059] hover:bg-[#d4b06a] text-[#1A1A1A] font-bold text-xs sm:text-sm cursor-pointer"
              >
                Retry Loading Reviews
              </button>
              <a
                href={getCanonicalUrl('/customer-reviews')}
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/customer-reviews');
                }}
                className="px-5 py-2.5 rounded-xl bg-transparent hover:bg-[#C5A059]/15 text-[#C5A059] border border-[#C5A059]/60 font-bold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Open Customer Reviews Page</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        ) : (
          <div className="bg-[#232323] border border-[#C5A059]/30 rounded-2xl p-6 sm:p-10 text-center space-y-5">
            <div className="w-12 h-12 rounded-full bg-[#C5A059]/15 border border-[#C5A059]/40 flex items-center justify-center mx-auto text-[#C5A059]">
              <Video className="w-6 h-6" />
            </div>

            <div className="space-y-2 max-w-2xl mx-auto">
              <h3 className="text-xl sm:text-2xl font-serif font-bold text-white">
                Direct Photo &amp; Video Inspection Before Every Order
              </h3>
              <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
                We only publish authentic customer photos and unboxing videos approved directly by buyers. Before ordering, ask{' '}
                <strong className="text-white">{BUSINESS_CONFIG.ownerName}</strong> ({BUSINESS_CONFIG.phoneDisplay}) on WhatsApp for live video inspection of your exact Narmadeshwar Shivling from Bakawan.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <a
                href={`https://wa.me/${BUSINESS_CONFIG.whatsappNumber}?text=${encodeURIComponent(
                  'Namaste, mujhe Authentic Narmadeshwar ke liye apna customer review / experience share karna hai.'
                )}`}
                onClick={() => trackWhatsAppConversion()}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3 rounded-xl bg-[#25D366] hover:bg-[#128C7E] text-white font-bold text-xs sm:text-sm shadow-md transition-all inline-flex items-center gap-2"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>Share Your Experience on WhatsApp</span>
              </a>

              <a
                href={getCanonicalUrl('/customer-reviews')}
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/customer-reviews');
                }}
                className="px-5 py-3 rounded-xl bg-transparent hover:bg-[#C5A059]/15 text-[#C5A059] border border-[#C5A059]/60 font-bold text-xs sm:text-sm transition-all inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Open Customer Reviews Page</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        )}
      </div>

      <ReviewMediaModal
        review={selectedReview}
        activeTab={modalTab}
        onTabChange={setModalTab}
        onClose={() => setSelectedReview(null)}
      />
    </section>
  );
};
