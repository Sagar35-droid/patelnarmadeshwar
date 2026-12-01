import React, { useRef, useState } from 'react';
import {
  X,
  Star,
  Upload,
  Image as ImageIcon,
  Video,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ShieldCheck,
  Globe,
} from 'lucide-react';
import { PRODUCTS } from '../../data/products';
import {
  MAX_PHOTO_BYTES,
  MAX_VIDEO_BYTES,
  PURCHASE_WEBSITE_OPTIONS,
  PurchaseWebsite,
} from '../../../shared/reviewsValidation';
import { submitPublicReview, uploadPublicReviewMedia } from '../../utils/reviewsApi';

interface CustomerReviewSubmitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitted?: (message: string) => void;
}

export const CustomerReviewSubmitModal: React.FC<CustomerReviewSubmitModalProps> = ({
  isOpen,
  onClose,
  onSubmitted,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [productName, setProductName] = useState('');
  const [location, setLocation] = useState('');
  const [purchaseWebsite, setPurchaseWebsite] = useState<PurchaseWebsite>('authentic_narmadeshwar');
  const [rating, setRating] = useState<number>(5);
  const [reviewText, setReviewText] = useState('');
  const [permissionConfirmed, setPermissionConfirmed] = useState(false);

  const [photoFileId, setPhotoFileId] = useState<string | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [photoSize, setPhotoSize] = useState<number | null>(null);
  const [photoProgress, setPhotoProgress] = useState<number | null>(null);

  const [videoFileId, setVideoFileId] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [videoSize, setVideoSize] = useState<number | null>(null);
  const [videoProgress, setVideoProgress] = useState<number | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  function resetForm() {
    setCustomerName('');
    setProductName('');
    setLocation('');
    setPurchaseWebsite('authentic_narmadeshwar');
    setRating(5);
    setReviewText('');
    setPermissionConfirmed(false);
    setPhotoFileId(null);
    setPhotoUrl(null);
    setPhotoSize(null);
    setPhotoProgress(null);
    setVideoFileId(null);
    setVideoUrl(null);
    setVideoSize(null);
    setVideoProgress(null);
    setError(null);
    if (photoInputRef.current) photoInputRef.current.value = '';
    if (videoInputRef.current) videoInputRef.current.value = '';
  }

  function handleClose() {
    setSuccessMessage(null);
    setError(null);
    onClose();
  }

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);

    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      setError('Only JPG, PNG, or WebP photos are supported.');
      e.target.value = '';
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setError('Photo size must be 10 MB or smaller.');
      e.target.value = '';
      return;
    }

    setPhotoProgress(0);
    try {
      const uploaded = await uploadPublicReviewMedia(file, 'photo', (pct) => setPhotoProgress(pct));
      setPhotoFileId(uploaded.fileId);
      setPhotoUrl(uploaded.url);
      setPhotoSize(uploaded.size);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Photo upload failed.');
    } finally {
      setPhotoProgress(null);
    }
  }

  async function handleVideoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);

    if (file.type !== 'video/mp4' && !file.name.toLowerCase().endsWith('.mp4')) {
      setError('Only MP4 video files (.mp4) are accepted.');
      e.target.value = '';
      return;
    }
    if (file.size > MAX_VIDEO_BYTES) {
      setError('Video size must be 50 MB or smaller.');
      e.target.value = '';
      return;
    }

    setVideoProgress(0);
    try {
      const uploaded = await uploadPublicReviewMedia(file, 'video', (pct) => setVideoProgress(pct));
      setVideoFileId(uploaded.fileId);
      setVideoUrl(uploaded.url);
      setVideoSize(uploaded.size);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Video upload failed.');
    } finally {
      setVideoProgress(null);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (customerName.trim().length < 2) {
      setError('Please enter your name (at least 2 characters).');
      return;
    }
    if (productName.trim().length < 2) {
      setError('Please enter or select the Narmadeshwar product name.');
      return;
    }
    if (reviewText.trim().length < 5) {
      setError('Please write your review (at least 5 characters).');
      return;
    }
    if (!permissionConfirmed) {
      setError('Please check the consent box to allow publishing your review after approval.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitPublicReview({
        customerName: customerName.trim(),
        productName: productName.trim(),
        location: location.trim(),
        purchaseWebsite,
        reviewText: reviewText.trim(),
        rating,
        photoFileId,
        photoUrl,
        videoFileId,
        videoUrl,
        photoSize,
        videoSize,
        permissionConfirmed,
      });
      resetForm();
      setSuccessMessage(res.message);
      onSubmitted?.(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit review. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  const uploadsInFlight = photoProgress !== null || videoProgress !== null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="write-review-modal-title"
    >
      <div className="relative w-full max-w-2xl bg-[#1A1A1A] border border-[#C5A059]/45 rounded-2xl shadow-2xl overflow-hidden my-8">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#121212] border-b border-[#C5A059]/25">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#C5A059]">
              Authentic Narmadeshwar Devotee Feedback
            </p>
            <h2 id="write-review-modal-title" className="text-xl font-serif font-bold text-white">
              Write a Customer Review
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-2 rounded-lg text-stone-400 hover:text-white hover:bg-[#242424] transition-colors cursor-pointer"
            aria-label="Close review form"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {successMessage ? (
          <div className="p-8 text-center space-y-5">
            <div className="w-14 h-14 rounded-full bg-emerald-950/70 border border-emerald-500/45 flex items-center justify-center mx-auto text-emerald-400">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div className="space-y-2 max-w-md mx-auto">
              <h3 className="text-xl font-serif font-bold text-white">
                Review Submitted for Moderation
              </h3>
              <p className="text-sm text-stone-300 leading-relaxed">{successMessage}</p>
              <p className="text-xs text-[#C5A059]">
                Your review and purchase website selection are saved as Pending and will appear publicly once verified and approved by our team.
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setSuccessMessage(null)}
                className="px-4 py-2.5 rounded-xl bg-[#242424] hover:bg-[#303030] text-white border border-[#C5A059]/35 text-xs font-bold cursor-pointer"
              >
                Submit Another Review
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="px-5 py-2.5 rounded-xl bg-[#C5A059] hover:bg-[#d4b06a] text-[#1A1A1A] text-xs font-bold cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[82vh] overflow-y-auto">
            {error && (
              <div className="p-3.5 rounded-xl bg-red-950/60 border border-red-500/50 text-xs text-red-200 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-stone-300 mb-1.5">
                  Your Name * <span className="text-stone-500 font-normal">(No phone numbers)</span>
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g., Suresh Tiwari"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#121212] border border-[#C5A059]/30 text-sm text-white placeholder:text-stone-500 focus:outline-none focus:border-[#C5A059]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-300 mb-1.5">
                  City / State (Optional)
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g., Bhopal, MP"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#121212] border border-[#C5A059]/30 text-sm text-white placeholder:text-stone-500 focus:outline-none focus:border-[#C5A059]"
                />
              </div>
            </div>

            {/* Required Purchase Website Selector */}
            <div>
              <label className="block text-xs font-semibold text-stone-300 mb-2">
                Which official website did you purchase from? *
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PURCHASE_WEBSITE_OPTIONS.map((site) => {
                  const selected = purchaseWebsite === site.id;
                  return (
                    <button
                      key={site.id}
                      type="button"
                      onClick={() => setPurchaseWebsite(site.id)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-2.5 ${
                        selected
                          ? 'bg-[#C5A059]/15 border-[#C5A059] text-white'
                          : 'bg-[#121212] border-[#C5A059]/25 text-stone-300 hover:border-[#C5A059]/60'
                      }`}
                    >
                      <Globe
                        className={`w-4 h-4 mt-0.5 shrink-0 ${
                          selected ? 'text-[#C5A059]' : 'text-stone-500'
                        }`}
                      />
                      <div>
                        <div className="text-xs font-bold">{site.label}</div>
                        <div className="text-[11px] text-stone-400">{site.domain}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-stone-300 mb-1.5">
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  list="public-review-products-list"
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  placeholder="Select or type product name..."
                  className="w-full px-4 py-2.5 rounded-xl bg-[#121212] border border-[#C5A059]/30 text-sm text-white placeholder:text-stone-500 focus:outline-none focus:border-[#C5A059]"
                />
                <datalist id="public-review-products-list">
                  {PRODUCTS.map((p) => (
                    <option key={p.id} value={p.name} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-300 mb-1.5">
                  Your Star Rating (1–5) *
                </label>
                <div className="flex items-center gap-1.5 h-[42px] px-3 rounded-xl bg-[#121212] border border-[#C5A059]/30">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-1 cursor-pointer transition-transform hover:scale-110"
                      aria-label={`Rate ${star} out of 5 stars`}
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= rating ? 'fill-[#C5A059] text-[#C5A059]' : 'text-stone-600'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-auto text-xs font-bold text-[#C5A059]">{rating} / 5</span>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-300 mb-1.5">
                Written Review *
              </label>
              <textarea
                required
                rows={4}
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="Share your honest experience with the stone quality, packaging, and delivery..."
                className="w-full px-4 py-2.5 rounded-xl bg-[#121212] border border-[#C5A059]/30 text-sm text-white placeholder:text-stone-500 focus:outline-none focus:border-[#C5A059]"
              />
            </div>

            {/* Optional Media Uploads (ImageKit CDN) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Optional Photo Upload */}
              <div className="p-3.5 rounded-xl bg-[#121212] border border-[#C5A059]/25 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#C5A059] flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4" />
                    <span>Photo (Optional, max 10 MB)</span>
                  </span>
                  {photoUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setPhotoFileId(null);
                        setPhotoUrl(null);
                        setPhotoSize(null);
                        if (photoInputRef.current) photoInputRef.current.value = '';
                      }}
                      className="text-[11px] text-red-400 hover:text-red-300 cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>

                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoUpload}
                  className="hidden"
                  id="public-review-photo-input"
                />

                <label
                  htmlFor="public-review-photo-input"
                  className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[#1F1F1F] hover:bg-[#2A2A2A] border border-dashed border-[#C5A059]/45 text-xs font-semibold text-stone-200 cursor-pointer transition-colors"
                >
                  <Upload className="w-3.5 h-3.5 text-[#C5A059]" />
                  <span>{photoUrl ? 'Replace Photo' : 'Upload Photo (JPG/PNG/WebP)'}</span>
                </label>

                {photoProgress !== null && (
                  <div className="space-y-1">
                    <div className="h-1.5 rounded-full bg-stone-800 overflow-hidden">
                      <div
                        className="h-full bg-[#C5A059] transition-all"
                        style={{ width: `${photoProgress}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-[#C5A059]">Uploading photo: {photoProgress}%</p>
                  </div>
                )}

                {photoUrl && (
                  <div className="rounded-lg overflow-hidden border border-[#C5A059]/25 bg-black flex items-center justify-center">
                    <img
                      src={photoUrl}
                      alt="Uploaded preview"
                      className="max-h-36 w-auto object-contain"
                    />
                  </div>
                )}
              </div>

              {/* Optional Video Upload */}
              <div className="p-3.5 rounded-xl bg-[#121212] border border-[#C5A059]/25 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#C5A059] flex items-center gap-1.5">
                    <Video className="w-4 h-4" />
                    <span>Video (Optional MP4, max 50 MB)</span>
                  </span>
                  {videoUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setVideoFileId(null);
                        setVideoUrl(null);
                        setVideoSize(null);
                        if (videoInputRef.current) videoInputRef.current.value = '';
                      }}
                      className="text-[11px] text-red-400 hover:text-red-300 cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>

                <input
                  ref={videoInputRef}
                  type="file"
                  accept="video/mp4"
                  onChange={handleVideoUpload}
                  className="hidden"
                  id="public-review-video-input"
                />

                <label
                  htmlFor="public-review-video-input"
                  className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[#1F1F1F] hover:bg-[#2A2A2A] border border-dashed border-[#C5A059]/45 text-xs font-semibold text-stone-200 cursor-pointer transition-colors"
                >
                  <Upload className="w-3.5 h-3.5 text-[#C5A059]" />
                  <span>{videoUrl ? 'Replace MP4 Video' : 'Upload MP4 Video'}</span>
                </label>

                {videoProgress !== null && (
                  <div className="space-y-1">
                    <div className="h-1.5 rounded-full bg-stone-800 overflow-hidden">
                      <div
                        className="h-full bg-[#C5A059] transition-all"
                        style={{ width: `${videoProgress}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-[#C5A059]">Uploading video: {videoProgress}%</p>
                  </div>
                )}

                {videoUrl && (
                  <div className="rounded-lg overflow-hidden border border-[#C5A059]/25 bg-black">
                    <video
                      src={videoUrl}
                      controls
                      playsInline
                      preload="metadata"
                      className="w-full max-h-36 object-contain"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Required Customer Consent Checkbox */}
            <div className="p-4 rounded-xl bg-[#121212] border border-[#C5A059]/30 space-y-2">
              <label className="flex items-start gap-2.5 text-xs text-stone-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={permissionConfirmed}
                  onChange={(e) => setPermissionConfirmed(e.target.checked)}
                  required
                  className="mt-0.5 accent-[#C5A059]"
                />
                <span>
                  I confirm that this review and any uploaded photo/video are genuine, contain no personal phone numbers, and I grant permission to Keshrilal Patel (Authentic Narmadeshwar &amp; Sagar Narmadeshwar Shivling) to publish my submission after admin verification. *
                </span>
              </label>
              <div className="flex items-center gap-1.5 text-[11px] text-stone-400 pl-6">
                <ShieldCheck className="w-3.5 h-3.5 text-[#C5A059] shrink-0" />
                <span>All customer submissions enter moderation as Pending before appearing live.</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2.5 rounded-xl bg-[#242424] hover:bg-[#303030] text-stone-300 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting || uploadsInFlight}
                className="px-6 py-2.5 rounded-xl bg-[#C5A059] hover:bg-[#d4b06a] text-[#1A1A1A] font-bold text-sm transition-colors cursor-pointer disabled:opacity-50 inline-flex items-center gap-2"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Submitting...</span>
                  </>
                ) : (
                  <span>Submit Review</span>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
