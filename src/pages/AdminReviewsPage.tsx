import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Lock,
  LogOut,
  Upload,
  Video,
  Image as ImageIcon,
  Star,
  CheckCircle2,
  Eye,
  EyeOff,
  Edit3,
  Trash2,
  Plus,
  ExternalLink,
  ShieldCheck,
  AlertCircle,
  Loader2,
  X,
  Clock,
  XCircle,
  Check,
  Globe,
} from 'lucide-react';
import type { CustomerReviewItem } from '../data/reviewsData';
import { PRODUCTS } from '../data/products';
import { updatePageSEO } from '../utils/seo';
import { useRouter } from '../context/RouterContext';
import {
  AdminSessionStatus,
  createAdminReview,
  deleteAdminReview,
  fetchAdminReviews,
  fetchAdminSession,
  loginAdmin,
  logoutAdmin,
  moderateAdminReview,
  setupAdminPassword,
  toggleReviewPublish,
  updateAdminReview,
  uploadAdminMedia,
} from '../utils/reviewsApi';
import {
  MAX_PHOTO_BYTES,
  MAX_VIDEO_BYTES,
  PURCHASE_WEBSITE_OPTIONS,
  PurchaseWebsite,
  getPurchaseWebsiteLabel,
} from '../../shared/reviewsValidation';
import { ReviewCard } from '../components/reviews/ReviewCard';
import { ReviewMediaModal } from '../components/reviews/ReviewMediaModal';

type AdminFilter = 'all' | 'pending' | 'published' | 'rejected' | 'draft';

export const AdminReviewsPage: React.FC = () => {
  const { navigate } = useRouter();

  const [session, setSession] = useState<AdminSessionStatus | null>(null);
  const [loadingSession, setLoadingSession] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');

  const [reviews, setReviews] = useState<CustomerReviewItem[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [bannerMessage, setBannerMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Create / Edit Form State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [productName, setProductName] = useState('');
  const [location, setLocation] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [rating, setRating] = useState<number>(5);
  const [purchaseWebsite, setPurchaseWebsite] = useState<PurchaseWebsite>('authentic_narmadeshwar');
  const [websiteVerified, setWebsiteVerified] = useState<boolean>(false);
  const [isPublished, setIsPublished] = useState<boolean>(false);
  const [permissionConfirmed, setPermissionConfirmed] = useState<boolean>(false);

  const [videoFileId, setVideoFileId] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | undefined>(undefined);
  const [videoSize, setVideoSize] = useState<number | null>(null);
  const [videoProgress, setVideoProgress] = useState<number | null>(null);

  const [photoFileId, setPhotoFileId] = useState<string | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string | undefined>(undefined);
  const [photoSize, setPhotoSize] = useState<number | null>(null);
  const [photoProgress, setPhotoProgress] = useState<number | null>(null);

  const [savingReview, setSavingReview] = useState(false);
  const [showLivePreview, setShowLivePreview] = useState(false);

  // List Controls
  const [filter, setFilter] = useState<AdminFilter>('all');
  const [websiteOverrides, setWebsiteOverrides] = useState<Record<string, PurchaseWebsite>>({});
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [modalReview, setModalReview] = useState<CustomerReviewItem | null>(null);
  const [modalTab, setModalTab] = useState<'video' | 'photo'>('video');

  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const formTopRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    updatePageSEO({
      title: 'Customer Reviews Admin | Authentic Narmadeshwar',
      description: 'Private admin management dashboard for customer videos, photos, and reviews.',
      canonicalPath: '/admin',
      noindex: true,
    });

    void refreshSessionAndReviews();
  }, []);

  async function refreshSessionAndReviews() {
    setLoadingSession(true);
    try {
      const s = await fetchAdminSession();
      setSession(s);
      if (s.authenticated) {
        await loadReviews();
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to reach admin backend.');
    } finally {
      setLoadingSession(false);
    }
  }

  async function loadReviews() {
    setLoadingReviews(true);
    try {
      const list = await fetchAdminReviews();
      setReviews(list);
    } catch (err) {
      setBannerMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to load reviews.',
      });
    } finally {
      setLoadingReviews(false);
    }
  }

  async function handleSetupSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    if (passwordInput.length < 8) {
      setAuthError('Password must be at least 8 characters long.');
      return;
    }
    if (passwordInput !== confirmPasswordInput) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthLoading(true);
    try {
      await setupAdminPassword(passwordInput);
      setPasswordInput('');
      setConfirmPasswordInput('');
      await refreshSessionAndReviews();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Setup failed.');
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleLoginSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    if (!passwordInput) {
      setAuthError('Please enter your admin password.');
      return;
    }
    setAuthLoading(true);
    try {
      await loginAdmin(passwordInput);
      setPasswordInput('');
      await refreshSessionAndReviews();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleLogout() {
    await logoutAdmin();
    setReviews([]);
    resetForm();
    await refreshSessionAndReviews();
  }

  function resetForm() {
    setEditingId(null);
    setCustomerName('');
    setProductName('');
    setLocation('');
    setReviewText('');
    setRating(5);
    setPurchaseWebsite('authentic_narmadeshwar');
    setWebsiteVerified(false);
    setIsPublished(false);
    setPermissionConfirmed(false);
    setVideoFileId(null);
    setVideoUrl(undefined);
    setVideoSize(null);
    setVideoProgress(null);
    setPhotoFileId(null);
    setPhotoUrl(undefined);
    setPhotoSize(null);
    setPhotoProgress(null);
    setShowLivePreview(false);
    if (videoInputRef.current) videoInputRef.current.value = '';
    if (photoInputRef.current) photoInputRef.current.value = '';
  }

  function startEditing(item: CustomerReviewItem) {
    setEditingId(item.id);
    setCustomerName(item.customerName || '');
    setProductName(item.productName || '');
    setLocation(item.location || '');
    setReviewText(item.reviewText || '');
    setRating(item.rating || 5);
    setPurchaseWebsite(
      item.purchaseWebsite === 'sagar_narmadeshwar_shivling'
        ? 'sagar_narmadeshwar_shivling'
        : 'authentic_narmadeshwar'
    );
    setWebsiteVerified(Boolean(item.websiteVerified));
    setIsPublished(Boolean(item.isPublished));
    setPermissionConfirmed(Boolean(item.permissionConfirmed));
    setVideoFileId(item.videoFileId || null);
    setVideoUrl(item.videoUrl);
    setVideoSize(item.videoSize ?? null);
    setPhotoFileId(item.photoFileId || null);
    setPhotoUrl(item.photoUrl || item.image);
    setPhotoSize(item.photoSize ?? null);
    setShowLivePreview(true);
    setBannerMessage(null);
    formTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function handleVideoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBannerMessage(null);

    if (file.type !== 'video/mp4' && !file.name.toLowerCase().endsWith('.mp4')) {
      setBannerMessage({ type: 'error', text: 'Only MP4 video files (.mp4) are accepted.' });
      e.target.value = '';
      return;
    }
    if (file.size > MAX_VIDEO_BYTES) {
      setBannerMessage({ type: 'error', text: 'Video size must be 50 MB or smaller.' });
      e.target.value = '';
      return;
    }

    setVideoProgress(0);
    try {
      const uploaded = await uploadAdminMedia(file, 'video', (pct) => setVideoProgress(pct));
      setVideoFileId(uploaded.fileId);
      setVideoUrl(uploaded.url);
      setVideoSize(uploaded.size);
      setBannerMessage({ type: 'success', text: 'Customer MP4 video uploaded to ImageKit.' });
    } catch (err) {
      setBannerMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Video upload failed.',
      });
    } finally {
      setVideoProgress(null);
    }
  }

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBannerMessage(null);

    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      setBannerMessage({ type: 'error', text: 'Only JPG, PNG, or WebP images are accepted.' });
      e.target.value = '';
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setBannerMessage({ type: 'error', text: 'Photo size must be 10 MB or smaller.' });
      e.target.value = '';
      return;
    }

    setPhotoProgress(0);
    try {
      const uploaded = await uploadAdminMedia(file, 'photo', (pct) => setPhotoProgress(pct));
      setPhotoFileId(uploaded.fileId);
      setPhotoUrl(uploaded.url);
      setPhotoSize(uploaded.size);
      setBannerMessage({ type: 'success', text: 'Customer photo uploaded to ImageKit.' });
    } catch (err) {
      setBannerMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Photo upload failed.',
      });
    } finally {
      setPhotoProgress(null);
    }
  }

  async function handleSaveReview(publishOverride?: boolean) {
    setBannerMessage(null);
    const targetPublish = typeof publishOverride === 'boolean' ? publishOverride : isPublished;

    if (customerName.trim().length < 2) {
      setBannerMessage({ type: 'error', text: 'Please enter the customer name.' });
      return;
    }
    if (productName.trim().length < 2) {
      setBannerMessage({ type: 'error', text: 'Please enter the purchased product name.' });
      return;
    }
    if (!reviewText.trim() && !videoUrl && !photoUrl) {
      setBannerMessage({
        type: 'error',
        text: 'Add written review feedback or upload a customer video/photo.',
      });
      return;
    }
    if (targetPublish && !permissionConfirmed) {
      setBannerMessage({
        type: 'error',
        text: 'Please confirm that the customer gave permission before publishing.',
      });
      return;
    }
    if (targetPublish && !websiteVerified) {
      setBannerMessage({
        type: 'error',
        text: 'Please verify the selected purchase website before publishing this review.',
      });
      return;
    }

    setSavingReview(true);
    try {
      const payload = {
        customerName: customerName.trim(),
        productName: productName.trim(),
        location: location.trim(),
        reviewText: reviewText.trim(),
        rating,
        purchaseWebsite,
        websiteVerified,
        videoUrl: videoUrl || null,
        photoUrl: photoUrl || null,
        videoFileId,
        photoFileId,
        videoSize,
        photoSize,
        isPublished: targetPublish,
        permissionConfirmed,
        displayOrder: 0,
      };

      if (editingId) {
        await updateAdminReview(editingId, payload);
        setBannerMessage({
          type: 'success',
          text: targetPublish ? 'Review updated and published.' : 'Review saved as draft.',
        });
      } else {
        await createAdminReview(payload);
        setBannerMessage({
          type: 'success',
          text: targetPublish ? 'Customer review published successfully!' : 'Review saved as unpublished draft.',
        });
      }
      resetForm();
      await loadReviews();
    } catch (err) {
      setBannerMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to save review.',
      });
    } finally {
      setSavingReview(false);
    }
  }

  async function handleModerationAction(
    item: CustomerReviewItem,
    action: 'approve' | 'reject'
  ) {
    setBannerMessage(null);
    setBusyId(item.id);
    const chosenWebsite: PurchaseWebsite =
      websiteOverrides[item.id] ||
      (item.purchaseWebsite === 'sagar_narmadeshwar_shivling'
        ? 'sagar_narmadeshwar_shivling'
        : 'authentic_narmadeshwar');
    try {
      await moderateAdminReview(
        item.id,
        action,
        action === 'approve'
          ? { purchaseWebsite: chosenWebsite, websiteVerified: true }
          : { purchaseWebsite: chosenWebsite }
      );
      await loadReviews();
      setBannerMessage({
        type: 'success',
        text:
          action === 'approve'
            ? `"${item.customerName}" (${getPurchaseWebsiteLabel(chosenWebsite)}) verified, approved & published.`
            : `"${item.customerName}" review marked as Rejected (hidden from public).`,
      });
    } catch (err) {
      setBannerMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to moderate review.',
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleTogglePublish(item: CustomerReviewItem) {
    setBannerMessage(null);
    setBusyId(item.id);
    try {
      const next = !item.isPublished;
      await toggleReviewPublish(item.id, next, next ? Boolean(item.websiteVerified) : undefined);
      await loadReviews();
      setBannerMessage({
        type: 'success',
        text: next
          ? `"${item.customerName}" review is now Approved & Published.`
          : `"${item.customerName}" review unpublished.`,
      });
    } catch (err) {
      setBannerMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to update status.',
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string) {
    setBannerMessage(null);
    setBusyId(id);
    try {
      await deleteAdminReview(id);
      if (editingId === id) resetForm();
      setConfirmDeleteId(null);
      await loadReviews();
      setBannerMessage({ type: 'success', text: 'Review and associated ImageKit media deleted permanently.' });
    } catch (err) {
      setBannerMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Delete failed.',
      });
    } finally {
      setBusyId(null);
    }
  }

  const previewCardItem: CustomerReviewItem = useMemo(
    () => ({
      id: editingId || 'preview-item',
      customerName: customerName.trim() || 'Customer Name',
      productName: productName.trim() || 'Natural Narmadeshwar Shivling',
      location: location.trim(),
      purchaseWebsite,
      purchaseWebsiteLabel: getPurchaseWebsiteLabel(purchaseWebsite),
      reviewText:
        reviewText.trim() || 'Customer written review preview will appear here.',
      rating,
      videoUrl,
      image: photoUrl,
      photoUrl,
    }),
    [editingId, customerName, productName, location, purchaseWebsite, reviewText, rating, videoUrl, photoUrl]
  );

  const getEffectiveStatus = (r: CustomerReviewItem) => {
    if (r.status === 'rejected') return 'rejected';
    if (r.isPublished) return 'approved';
    if (r.status === 'pending' || r.status === 'approved') {
      return r.status;
    }
    return 'pending';
  };

  const filteredReviews = useMemo(() => {
    if (filter === 'pending') return reviews.filter((r) => getEffectiveStatus(r) === 'pending');
    if (filter === 'published') return reviews.filter((r) => Boolean(r.isPublished) && getEffectiveStatus(r) === 'approved');
    if (filter === 'rejected') return reviews.filter((r) => getEffectiveStatus(r) === 'rejected');
    if (filter === 'draft') return reviews.filter((r) => !r.isPublished && getEffectiveStatus(r) !== 'rejected');
    return reviews;
  }, [reviews, filter]);

  const publishedCount = useMemo(
    () => reviews.filter((r) => Boolean(r.isPublished) && getEffectiveStatus(r) === 'approved').length,
    [reviews]
  );
  const pendingCount = useMemo(
    () => reviews.filter((r) => getEffectiveStatus(r) === 'pending').length,
    [reviews]
  );
  const rejectedCount = useMemo(
    () => reviews.filter((r) => getEffectiveStatus(r) === 'rejected').length,
    [reviews]
  );

  if (loadingSession) {
    return (
      <main className="min-h-[75vh] bg-[#1A1A1A] text-white flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3 text-[#C5A059]">
          <Loader2 className="w-8 h-8 animate-spin" />
          <p className="text-sm font-medium text-stone-300">Checking admin session...</p>
        </div>
      </main>
    );
  }

  // Unauthenticated View (Setup or Login)
  if (!session?.authenticated) {
    return (
      <main className="min-h-[80vh] bg-[#1A1A1A] text-white flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full bg-[#232323] border border-[#C5A059]/40 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-full bg-[#C5A059]/15 border border-[#C5A059]/45 flex items-center justify-center mx-auto text-[#C5A059]">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-serif font-bold text-white">
              {session?.setupRequired ? 'Set Admin Password' : 'Admin Reviews Login'}
            </h1>
            <p className="text-xs sm:text-sm text-stone-300">
              {session?.setupRequired
                ? 'Create your private admin password to unlock the Authentic Narmadeshwar Customer Reviews Dashboard.'
                : 'Sign in to upload, preview, approve, and manage customer review videos & photos.'}
            </p>
          </div>

          {session && !session.storageConfigured && (
            <div className="p-3.5 rounded-xl bg-amber-950/60 border border-[#C5A059]/50 text-xs text-amber-200 space-y-1">
              <p className="font-bold text-[#C5A059]">Cloudflare D1 / ImageKit Setup Notice</p>
              <p>
                {!session.dbConfigured
                  ? 'Cloudflare D1 database binding (DB) is not active yet.'
                  : 'IMAGEKIT_PRIVATE_KEY secret is not configured yet. Set it to enable photo & video uploads.'}
              </p>
            </div>
          )}

          {authError && (
            <div className="p-3 rounded-xl bg-red-950/60 border border-red-500/50 text-xs text-red-200 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
              <span>{authError}</span>
            </div>
          )}

          {session?.setupRequired ? (
            <form onSubmit={handleSetupSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-stone-300 mb-1.5">
                  New Admin Password (min 8 characters)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-[#141414] border border-[#C5A059]/35 text-sm text-white focus:outline-none focus:border-[#C5A059]"
                  placeholder="Enter strong password"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-300 mb-1.5">
                  Confirm Password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPasswordInput}
                  onChange={(e) => setConfirmPasswordInput(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-[#141414] border border-[#C5A059]/35 text-sm text-white focus:outline-none focus:border-[#C5A059]"
                  placeholder="Re-enter password"
                />
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3 rounded-xl bg-[#C5A059] hover:bg-[#d4b06a] text-[#1A1A1A] font-bold text-sm transition-colors cursor-pointer disabled:opacity-60"
              >
                {authLoading ? 'Configuring...' : 'Create Password & Sign In'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-stone-300 mb-1.5">
                  Admin Password
                </label>
                <input
                  type="password"
                  required
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-[#141414] border border-[#C5A059]/35 text-sm text-white focus:outline-none focus:border-[#C5A059]"
                  placeholder="Enter admin password"
                />
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3 rounded-xl bg-[#C5A059] hover:bg-[#d4b06a] text-[#1A1A1A] font-bold text-sm transition-colors cursor-pointer disabled:opacity-60"
              >
                {authLoading ? 'Signing in...' : 'Sign In to Dashboard'}
              </button>
            </form>
          )}
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#141414] text-white pb-20">
      {/* Admin Top Header */}
      <header className="bg-[#1A1A1A] border-b border-[#C5A059]/35 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-md bg-[#C5A059]/20 border border-[#C5A059]/45 text-[#C5A059] text-[11px] font-bold uppercase tracking-wider">
                Admin Only
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-md border text-[11px] font-semibold ${
                  session.imagekitConfigured
                    ? 'bg-emerald-950/70 border-emerald-500/40 text-emerald-300'
                    : 'bg-amber-950/70 border-amber-500/40 text-amber-300'
                }`}
              >
                {session.storageProvider === 'cloudflare-d1-imagekit'
                  ? `Cloudflare D1 + ImageKit${session.imagekitConfigured ? '' : ' (Key Missing)'}`
                  : `Local D1 + ImageKit${session.imagekitConfigured ? '' : ' (Key Missing)'}`}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white">
              Customer Reviews &amp; Media Manager
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/customer-reviews')}
              className="px-4 py-2.5 rounded-xl bg-[#242424] hover:bg-[#2f2f2f] text-[#C5A059] border border-[#C5A059]/40 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>Public Reviews Page</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="px-4 py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {!session.imagekitConfigured && (
          <div className="p-4 rounded-xl border bg-amber-950/60 border-amber-500/45 text-amber-200 text-xs sm:text-sm flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <span>
              <strong>ImageKit secret missing:</strong> Configure the <code>IMAGEKIT_PRIVATE_KEY</code> environment/Worker secret to enable photo &amp; MP4 video uploads and ImageKit deletion. Text review moderation remains active.
            </span>
          </div>
        )}
        {bannerMessage && (
          <div
            className={`p-4 rounded-xl border flex items-center justify-between gap-3 text-sm ${
              bannerMessage.type === 'success'
                ? 'bg-emerald-950/60 border-emerald-500/45 text-emerald-200'
                : 'bg-red-950/60 border-red-500/45 text-red-200'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {bannerMessage.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              )}
              <span>{bannerMessage.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setBannerMessage(null)}
              className="text-stone-400 hover:text-white cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Create / Edit Review Panel */}
        <section
          ref={formTopRef}
          className="bg-[#1A1A1A] border border-[#C5A059]/35 rounded-2xl p-6 sm:p-8 shadow-xl space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#C5A059]/20 pb-4">
            <h2 className="text-xl font-serif font-bold text-white flex items-center gap-2">
              {editingId ? <Edit3 className="w-5 h-5 text-[#C5A059]" /> : <Plus className="w-5 h-5 text-[#C5A059]" />}
              <span>{editingId ? 'Edit Customer Review' : 'Upload New Customer Review'}</span>
            </h2>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowLivePreview((prev) => !prev)}
                className="px-3.5 py-2 rounded-xl bg-[#242424] hover:bg-[#2d2d2d] text-[#C5A059] border border-[#C5A059]/40 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{showLivePreview ? 'Hide Preview' : 'Preview Before Publishing'}</span>
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-3.5 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-bold cursor-pointer"
                >
                  Cancel Edit
                </button>
              )}
            </div>
          </div>

          <div className={`grid grid-cols-1 ${showLivePreview ? 'lg:grid-cols-3' : ''} gap-8`}>
            {/* Form Columns */}
            <div className={`${showLivePreview ? 'lg:col-span-2' : ''} space-y-6`}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-300 mb-1.5">
                    Customer Name * <span className="text-stone-500 font-normal">(No phone numbers)</span>
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g., Rajesh Sharma"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#121212] border border-[#C5A059]/30 text-sm text-white focus:outline-none focus:border-[#C5A059]"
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
                    placeholder="e.g., Indore, Madhya Pradesh"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#121212] border border-[#C5A059]/30 text-sm text-white focus:outline-none focus:border-[#C5A059]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-300 mb-1.5">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    list="narmadeshwar-products-list"
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    placeholder="Select or type product name..."
                    className="w-full px-4 py-2.5 rounded-xl bg-[#121212] border border-[#C5A059]/30 text-sm text-white focus:outline-none focus:border-[#C5A059]"
                  />
                  <datalist id="narmadeshwar-products-list">
                    {PRODUCTS.map((p) => (
                      <option key={p.id} value={p.name} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-300 mb-1.5">
                    Customer Rating (1–5 Stars) *
                  </label>
                  <div className="flex items-center gap-2 h-[42px] px-3 rounded-xl bg-[#121212] border border-[#C5A059]/30">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="p-1 cursor-pointer transition-transform hover:scale-110"
                        aria-label={`Set rating to ${star} stars`}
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
                <label className="block text-xs font-semibold text-stone-300 mb-2">
                  Purchase Source Website *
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

              <div>
                <label className="block text-xs font-semibold text-stone-300 mb-1.5">
                  Customer Written Review
                </label>
                <textarea
                  rows={3}
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="Enter exact feedback shared by the customer..."
                  className="w-full px-4 py-2.5 rounded-xl bg-[#121212] border border-[#C5A059]/30 text-sm text-white focus:outline-none focus:border-[#C5A059]"
                />
              </div>

              {/* Direct File Uploads (ImageKit) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* MP4 Video Upload Box */}
                <div className="p-4 rounded-xl bg-[#121212] border border-[#C5A059]/30 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#C5A059] flex items-center gap-1.5">
                      <Video className="w-4 h-4" />
                      <span>Customer Video (MP4, max 50 MB)</span>
                    </span>
                    {videoUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setVideoFileId(null);
                          setVideoUrl(undefined);
                          setVideoSize(null);
                          if (videoInputRef.current) videoInputRef.current.value = '';
                        }}
                        className="text-xs text-red-400 hover:text-red-300 cursor-pointer"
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
                    id="admin-video-upload-input"
                  />

                  <label
                    htmlFor="admin-video-upload-input"
                    className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#1F1F1F] hover:bg-[#2A2A2A] border border-dashed border-[#C5A059]/50 text-xs font-semibold text-stone-200 cursor-pointer transition-colors"
                  >
                    <Upload className="w-4 h-4 text-[#C5A059]" />
                    <span>{videoUrl ? 'Replace MP4 Video' : 'Choose MP4 Video from Laptop'}</span>
                  </label>

                  {videoProgress !== null && (
                    <div className="space-y-1">
                      <div className="h-2 rounded-full bg-stone-800 overflow-hidden">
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
                        className="w-full max-h-44 object-contain"
                      />
                    </div>
                  )}
                </div>

                {/* Photo Upload Box */}
                <div className="p-4 rounded-xl bg-[#121212] border border-[#C5A059]/30 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#C5A059] flex items-center gap-1.5">
                      <ImageIcon className="w-4 h-4" />
                      <span>Customer Photo (JPG/PNG/WebP, max 10 MB)</span>
                    </span>
                    {photoUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setPhotoFileId(null);
                          setPhotoUrl(undefined);
                          setPhotoSize(null);
                          if (photoInputRef.current) photoInputRef.current.value = '';
                        }}
                        className="text-xs text-red-400 hover:text-red-300 cursor-pointer"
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
                    id="admin-photo-upload-input"
                  />

                  <label
                    htmlFor="admin-photo-upload-input"
                    className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#1F1F1F] hover:bg-[#2A2A2A] border border-dashed border-[#C5A059]/50 text-xs font-semibold text-stone-200 cursor-pointer transition-colors"
                  >
                    <Upload className="w-4 h-4 text-[#C5A059]" />
                    <span>{photoUrl ? 'Replace Photo' : 'Choose Photo from Laptop'}</span>
                  </label>

                  {photoProgress !== null && (
                    <div className="space-y-1">
                      <div className="h-2 rounded-full bg-stone-800 overflow-hidden">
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
                        alt="Uploaded customer preview"
                        className="max-h-44 w-auto object-contain"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Permission, Website Verification & Publish Controls */}
              <div className="p-4 rounded-xl bg-[#121212] border border-[#C5A059]/25 space-y-3">
                <label className="flex items-start gap-2.5 text-xs text-stone-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={permissionConfirmed}
                    onChange={(e) => setPermissionConfirmed(e.target.checked)}
                    className="mt-0.5 accent-[#C5A059]"
                  />
                  <span>
                    I confirm that the customer granted permission to publish their name, feedback, and uploaded photo/video (no customer phone numbers included).
                  </span>
                </label>

                <label className="flex items-start gap-2.5 text-xs text-stone-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={websiteVerified}
                    onChange={(e) => setWebsiteVerified(e.target.checked)}
                    className="mt-0.5 accent-[#C5A059]"
                  />
                  <span>
                    I verify that this purchase came from <strong className="text-[#C5A059]">{getPurchaseWebsiteLabel(purchaseWebsite)}</strong> and approve displaying that source publicly.
                  </span>
                </label>

                <label className="flex items-center gap-2.5 text-xs text-stone-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isPublished}
                    onChange={(e) => setIsPublished(e.target.checked)}
                    className="accent-[#C5A059]"
                  />
                  <span>Publish directly to homepage &amp; /customer-reviews upon saving</span>
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={savingReview || videoProgress !== null || photoProgress !== null}
                  onClick={() => handleSaveReview(true)}
                  className="px-6 py-3 rounded-xl bg-[#C5A059] hover:bg-[#d4b06a] text-[#1A1A1A] font-bold text-sm transition-colors cursor-pointer disabled:opacity-50 inline-flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{editingId ? 'Save & Publish' : 'Publish Review'}</span>
                </button>

                <button
                  type="button"
                  disabled={savingReview || videoProgress !== null || photoProgress !== null}
                  onClick={() => handleSaveReview(false)}
                  className="px-6 py-3 rounded-xl bg-[#242424] hover:bg-[#303030] text-white border border-[#C5A059]/40 font-bold text-sm transition-colors cursor-pointer disabled:opacity-50"
                >
                  Save as Draft (Unpublished)
                </button>
              </div>
            </div>

            {/* Live Card Preview Pane */}
            {showLivePreview && (
              <div className="space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-[#C5A059]">
                  Live Public Card Preview
                </p>
                <ReviewCard
                  review={previewCardItem}
                  onOpenMedia={(item, tab) => {
                    setModalTab(tab);
                    setModalReview(item);
                  }}
                />
              </div>
            )}
          </div>
        </section>

        {/* Manage Existing Reviews */}
        <section className="bg-[#1A1A1A] border border-[#C5A059]/35 rounded-2xl p-6 sm:p-8 shadow-xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#C5A059]/20 pb-4">
            <div>
              <h2 className="text-xl font-serif font-bold text-white">
                Manage &amp; Moderate Reviews ({reviews.length})
              </h2>
              <p className="text-xs text-stone-400">
                {pendingCount} pending moderation · {publishedCount} published · {rejectedCount} rejected
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'all', label: `All (${reviews.length})` },
                  { id: 'pending', label: `Pending Review (${pendingCount})` },
                  { id: 'published', label: `Published (${publishedCount})` },
                  { id: 'rejected', label: `Rejected (${rejectedCount})` },
                  { id: 'draft', label: 'Unpublished' },
                ] as { id: AdminFilter; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 ${
                    filter === tab.id
                      ? 'bg-[#C5A059] text-[#1A1A1A]'
                      : tab.id === 'pending' && pendingCount > 0
                        ? 'bg-amber-950/60 text-amber-300 border border-amber-500/45'
                        : 'bg-[#242424] text-stone-300 border border-[#C5A059]/25'
                  }`}
                >
                  {tab.id === 'pending' && <Clock className="w-3.5 h-3.5" />}
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>
          </div>

          {loadingReviews ? (
            <div className="py-12 text-center text-stone-400 text-sm">Loading reviews...</div>
          ) : filteredReviews.length === 0 ? (
            <div className="py-12 text-center text-stone-400 text-sm space-y-2">
              <ShieldCheck className="w-8 h-8 text-[#C5A059] mx-auto" />
              <p>No reviews in this view yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredReviews.map((item) => {
                const isBusy = busyId === item.id;
                const photo = item.photoUrl || item.image;
                const effectiveStatus = getEffectiveStatus(item);
                const isCustomer = item.source === 'customer';
                return (
                  <div
                    key={item.id}
                    className={`bg-[#121212] border rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
                      effectiveStatus === 'pending'
                        ? 'border-amber-500/45'
                        : effectiveStatus === 'rejected'
                          ? 'border-red-500/35'
                          : 'border-[#C5A059]/25'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      {/* Media Thumbnail Preview */}
                      <div className="w-24 h-20 rounded-lg bg-black border border-[#C5A059]/25 overflow-hidden shrink-0 flex items-center justify-center">
                        {item.videoUrl ? (
                          <video
                            src={item.videoUrl}
                            poster={photo || undefined}
                            preload="metadata"
                            className="w-full h-full object-cover"
                          />
                        ) : photo ? (
                          <img
                            src={photo}
                            alt={item.customerName}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-[11px] text-stone-500">Text Only</span>
                        )}
                      </div>

                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-serif font-bold text-white text-base">
                            {item.customerName}
                          </h3>

                          {effectiveStatus === 'pending' ? (
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-amber-950/80 text-amber-300 border border-amber-500/45 inline-flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              Pending Approval
                            </span>
                          ) : effectiveStatus === 'rejected' ? (
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-red-950/80 text-red-300 border border-red-500/45 inline-flex items-center gap-1">
                              <XCircle className="w-3 h-3" />
                              Rejected
                            </span>
                          ) : item.isPublished ? (
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-emerald-950/80 text-emerald-300 border border-emerald-500/40">
                              Approved · Published
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-stone-800 text-stone-300 border border-stone-600">
                              Approved · Draft
                            </span>
                          )}

                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase ${
                              isCustomer
                                ? 'bg-[#C5A059]/15 text-[#C5A059] border border-[#C5A059]/40'
                                : 'bg-stone-800/80 text-stone-400 border border-stone-700'
                            }`}
                          >
                            {isCustomer ? 'Customer Submission' : 'Admin Upload'}
                          </span>

                          <span className="text-xs text-[#C5A059] font-semibold">
                            {'★'.repeat(item.rating || 5)}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[#1D1D1D] text-stone-200 border border-[#C5A059]/30">
                            <Globe className="w-3 h-3 text-[#C5A059]" />
                            <span>
                              Website:{' '}
                              {getPurchaseWebsiteLabel(
                                websiteOverrides[item.id] || item.purchaseWebsite
                              )}
                            </span>
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                              item.websiteVerified
                                ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-500/35'
                                : 'bg-amber-950/60 text-amber-300 border border-amber-500/35'
                            }`}
                          >
                            {item.websiteVerified ? 'Source Verified' : 'Verify Source Before Publish'}
                          </span>
                        </div>

                        <p className="text-xs text-[#C5A059] font-medium">
                          {item.productName}
                          {item.location ? ` · ${item.location}` : ''}
                        </p>

                        {item.reviewText && (
                          <p className="text-xs text-stone-300 line-clamp-2 max-w-2xl">
                            "{item.reviewText}"
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {(effectiveStatus === 'pending' || effectiveStatus === 'rejected') && (
                        <select
                          aria-label={`Verify purchase website for ${item.customerName}`}
                          value={
                            websiteOverrides[item.id] ||
                            (item.purchaseWebsite === 'sagar_narmadeshwar_shivling'
                              ? 'sagar_narmadeshwar_shivling'
                              : 'authentic_narmadeshwar')
                          }
                          onChange={(e) =>
                            setWebsiteOverrides((prev) => ({
                              ...prev,
                              [item.id]: e.target.value as PurchaseWebsite,
                            }))
                          }
                          className="px-2.5 py-2 rounded-lg bg-[#1F1F1F] border border-[#C5A059]/40 text-xs text-white focus:outline-none focus:border-[#C5A059]"
                        >
                          {PURCHASE_WEBSITE_OPTIONS.map((site) => (
                            <option key={site.id} value={site.id}>
                              {site.label}
                            </option>
                          ))}
                        </select>
                      )}

                      {(item.videoUrl || photo) && (
                        <button
                          type="button"
                          onClick={() => {
                            setModalTab(item.videoUrl ? 'video' : 'photo');
                            setModalReview(item);
                          }}
                          className="px-3 py-2 rounded-lg bg-[#242424] hover:bg-[#303030] text-stone-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5 text-[#C5A059]" />
                          <span>Preview</span>
                        </button>
                      )}

                      {(effectiveStatus === 'pending' || effectiveStatus === 'rejected') && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleModerationAction(item, 'approve')}
                          className="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Verify Source &amp; Approve</span>
                        </button>
                      )}

                      {effectiveStatus !== 'rejected' && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleModerationAction(item, 'reject')}
                          className="px-3 py-2 rounded-lg bg-amber-950/70 hover:bg-amber-900/80 text-amber-200 border border-amber-500/35 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Reject</span>
                        </button>
                      )}

                      {effectiveStatus === 'approved' && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleTogglePublish(item)}
                          className={`px-3 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                            item.isPublished
                              ? 'bg-stone-800 hover:bg-stone-700 text-stone-200'
                              : 'bg-[#C5A059] hover:bg-[#d4b06a] text-[#1A1A1A]'
                          }`}
                        >
                          {item.isPublished ? (
                            <>
                              <EyeOff className="w-3.5 h-3.5" />
                              <span>Unpublish</span>
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Publish</span>
                            </>
                          )}
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => startEditing(item)}
                        className="px-3 py-2 rounded-lg bg-[#242424] hover:bg-[#303030] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-[#C5A059]" />
                        <span>Edit</span>
                      </button>

                      {confirmDeleteId === item.id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleDelete(item.id)}
                            className="px-3 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold cursor-pointer"
                          >
                            Confirm Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2.5 py-2 rounded-lg bg-stone-800 text-stone-300 text-xs cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => setConfirmDeleteId(item.id)}
                          className="px-3 py-2 rounded-lg bg-red-950/60 hover:bg-red-900/80 text-red-300 border border-red-500/35 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <ReviewMediaModal
        review={modalReview}
        activeTab={modalTab}
        onTabChange={setModalTab}
        onClose={() => setModalReview(null)}
      />
    </main>
  );
};
