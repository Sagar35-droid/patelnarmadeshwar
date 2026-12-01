import React, { useEffect, useMemo, useState } from 'react';
import { Sparkles, Video, Image as ImageIcon, Search, Star, MessageCircle, ArrowLeft, ShieldCheck, PenSquare, CheckCircle2 } from 'lucide-react';
import type { CustomerReviewItem } from '../data/reviewsData';
import { fetchPublishedReviews } from '../utils/reviewsApi';
import { updatePageSEO } from '../utils/seo';
import { useRouter } from '../context/RouterContext';
import { BUSINESS_CONFIG } from '../config/businessConfig';
import { trackWhatsAppConversion } from '../utils/whatsapp';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { CustomerSupportAssuranceSection } from '../components/common/CustomerSupportAssuranceSection';
import { AssociatedWebsiteSection } from '../components/common/AssociatedWebsiteSection';
import { ReviewCard } from '../components/reviews/ReviewCard';
import { ReviewMediaModal } from '../components/reviews/ReviewMediaModal';
import { CustomerReviewSubmitModal } from '../components/reviews/CustomerReviewSubmitModal';

type MediaFilter = 'all' | 'video' | 'photo';

export const CustomerReviewsPage: React.FC = () => {
  const { navigate } = useRouter();
  const [reviews, setReviews] = useState<CustomerReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<MediaFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedReview, setSelectedReview] = useState<CustomerReviewItem | null>(null);
  const [modalTab, setModalTab] = useState<'video' | 'photo'>('video');
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState<string | null>(null);

  useEffect(() => {
    updatePageSEO({
      title: 'Real Customer Reviews & Videos | Authentic Narmadeshwar',
      description:
        'Watch genuine devotee video reviews, unboxing photos, and written experiences for Authentic Narmadeshwar Shivlings sourced directly from Bakawan, Madhya Pradesh.',
      canonicalPath: '/customer-reviews',
      webPageType: 'CollectionPage',
      breadcrumbs: [
        { name: 'Home', url: '/' },
        { name: 'Customer Reviews & Videos', url: '/customer-reviews' },
      ],
    });

    let active = true;
    fetchPublishedReviews()
      .then((res) => {
        if (!active) return;
        setReviews(res.reviews);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load customer reviews.');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredReviews = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reviews.filter((r) => {
      const hasVideo = Boolean(r.videoUrl);
      const hasPhoto = Boolean(r.photoUrl || r.image || r.remoteImage);
      if (filter === 'video' && !hasVideo) return false;
      if (filter === 'photo' && !hasPhoto) return false;
      if (q) {
        const hay = `${r.customerName} ${r.productName || ''} ${r.location || ''} ${r.reviewText || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [reviews, filter, searchQuery]);

  const videoCount = useMemo(() => reviews.filter((r) => Boolean(r.videoUrl)).length, [reviews]);
  const photoCount = useMemo(() => reviews.filter((r) => Boolean(r.photoUrl || r.image || r.remoteImage)).length, [reviews]);

  return (
    <main className="min-h-screen bg-[#1A1A1A] text-white pb-20">
      {/* Hero Banner */}
      <section className="bg-[#121212] border-b border-[#C5A059]/30 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <Breadcrumbs
            variant="dark"
            items={[
              { name: 'Home', url: '/' },
              { name: 'Customer Reviews & Videos', url: '/customer-reviews' },
            ]}
          />

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#C5A059]/15 border border-[#C5A059]/45 text-[#C5A059] text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-[#C5A059]" />
                <span>Verified Devotee Experiences • Bakawan, MP</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-serif font-bold text-white tracking-tight">
                Real Customer Reviews &amp; Videos
              </h1>

              <p className="text-sm sm:text-base text-stone-300 leading-relaxed">
                Authentic unboxing videos, temple installation photos, and written reviews shared with permission by our devotees. Every entry is personally verified by {BUSINESS_CONFIG.ownerName}.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setSubmitModalOpen(true)}
                className="px-5 py-3 rounded-xl bg-[#C5A059] hover:bg-[#d4b06a] text-[#1A1A1A] font-bold text-xs sm:text-sm shadow-lg transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                <PenSquare className="w-4 h-4" />
                <span>Write a Review</span>
              </button>

              <button
                type="button"
                onClick={() => navigate('/products')}
                className="px-5 py-3 rounded-xl bg-[#242424] hover:bg-[#2d2d2d] text-white font-bold text-xs sm:text-sm border border-[#C5A059]/40 transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 text-[#C5A059]" />
                <span>Browse Shivlings</span>
              </button>

              <a
                href={`https://wa.me/${BUSINESS_CONFIG.whatsappNumber}?text=${encodeURIComponent(
                  'Namaste, main apna Narmadeshwar Shivling customer review / photo / video share karna chahta hoon.'
                )}`}
                onClick={() => trackWhatsAppConversion()}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3 rounded-xl bg-[#25D366] hover:bg-[#128C7E] text-white font-bold text-xs sm:text-sm shadow-lg transition-all inline-flex items-center gap-2"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>Share via WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {submittedNotice && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
          <div className="p-4 rounded-2xl bg-emerald-950/60 border border-emerald-500/45 text-emerald-200 text-sm flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{submittedNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => setSubmittedNotice(null)}
              className="text-xs font-bold text-emerald-300 hover:text-white cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </section>
      )}

      {/* Filter & Search Bar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="bg-[#232323] border border-[#C5A059]/25 rounded-2xl p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                filter === 'all'
                  ? 'bg-[#C5A059] text-[#1A1A1A]'
                  : 'bg-[#1A1A1A] text-stone-300 border border-[#C5A059]/25 hover:border-[#C5A059]/60'
              }`}
            >
              All Reviews ({reviews.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('video')}
              className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                filter === 'video'
                  ? 'bg-[#C5A059] text-[#1A1A1A]'
                  : 'bg-[#1A1A1A] text-stone-300 border border-[#C5A059]/25 hover:border-[#C5A059]/60'
              }`}
            >
              <Video className="w-3.5 h-3.5" />
              <span>Videos ({videoCount})</span>
            </button>
            <button
              type="button"
              onClick={() => setFilter('photo')}
              className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                filter === 'photo'
                  ? 'bg-[#C5A059] text-[#1A1A1A]'
                  : 'bg-[#1A1A1A] text-stone-300 border border-[#C5A059]/25 hover:border-[#C5A059]/60'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Photos ({photoCount})</span>
            </button>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[#C5A059] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search product or customer..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#141414] border border-[#C5A059]/30 text-sm text-white placeholder:text-stone-500 focus:outline-none focus:border-[#C5A059]"
            />
          </div>
        </div>
      </section>

      {/* Reviews Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-96 rounded-2xl bg-[#242424] border border-[#C5A059]/20 animate-pulse"
              />
            ))}
          </div>
        ) : error ? (
          <div className="bg-[#232323] border border-red-500/40 rounded-2xl p-8 text-center space-y-3">
            <p className="text-red-300 font-semibold text-sm">{error}</p>
            <p className="text-xs text-stone-400">
              Please verify your network connection or review backend configuration.
            </p>
          </div>
        ) : filteredReviews.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredReviews.map((review) => (
              <ReviewCard
                key={review.id}
                review={review}
                onOpenMedia={(item, tab) => {
                  setModalTab(tab);
                  setSelectedReview(item);
                }}
              />
            ))}
          </div>
        ) : (
          <div className="bg-[#232323] border border-[#C5A059]/30 rounded-2xl p-8 sm:p-14 text-center space-y-5 max-w-3xl mx-auto">
            <div className="w-14 h-14 rounded-full bg-[#C5A059]/15 border border-[#C5A059]/40 flex items-center justify-center mx-auto text-[#C5A059]">
              <Star className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-serif font-bold text-white">
              {reviews.length === 0 ? 'No Published Reviews Yet' : 'No Matching Reviews Found'}
            </h2>
            <p className="text-sm text-stone-300 leading-relaxed max-w-xl mx-auto">
              {reviews.length === 0
                ? 'We never display synthetic or unverified testimonials. Verified customer photos and videos approved by buyers appear here directly after review.'
                : 'Try clearing your search filter to view all published customer reviews.'}
            </p>
            {reviews.length === 0 ? (
              <button
                type="button"
                onClick={() => setSubmitModalOpen(true)}
                className="px-5 py-2.5 rounded-xl bg-[#C5A059] hover:bg-[#d4b06a] text-[#1A1A1A] font-bold text-xs inline-flex items-center gap-2 cursor-pointer"
              >
                <PenSquare className="w-4 h-4" />
                <span>Be the First to Write a Review</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setFilter('all');
                  setSearchQuery('');
                }}
                className="px-5 py-2.5 rounded-xl bg-[#C5A059] text-[#1A1A1A] font-bold text-xs cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>
        )}

        <div className="mt-12 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#232323] border border-[#C5A059]/25 text-xs text-stone-300">
            <ShieldCheck className="w-4 h-4 text-[#C5A059] shrink-0" />
            <span>
              Customer privacy protected: phone numbers are never stored or displayed publicly.
            </span>
          </div>
        </div>
      </section>

      {/* Customer Support & After-Sales Assurance */}
      <CustomerSupportAssuranceSection variant="dark" className="mt-12" />

      {/* Our Associated Website Section */}
      <AssociatedWebsiteSection variant="dark" />

      <ReviewMediaModal
        review={selectedReview}
        activeTab={modalTab}
        onTabChange={setModalTab}
        onClose={() => setSelectedReview(null)}
      />

      <CustomerReviewSubmitModal
        isOpen={submitModalOpen}
        onClose={() => setSubmitModalOpen(false)}
        onSubmitted={(msg) => setSubmittedNotice(msg)}
      />
    </main>
  );
};
