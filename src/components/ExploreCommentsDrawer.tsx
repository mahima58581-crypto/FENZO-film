import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AppIcon } from './icons';
import { Language, MediaItem, UserAccount, isRtlLanguage, tText } from '../types/streaming';
import { USER_AVATAR_URL } from '../data/catalog';
import { MediaImage } from './MediaImage';
import { useRatingsReviews } from '../features/ratings-reviews/hooks/useRatingsReviews';
import { RATINGS_REVIEWS_COPY } from '../features/ratings-reviews/utils/ratingsReviewsCopy';
import { ReviewCard } from '../features/ratings-reviews/components/ReviewCard';
import { ReviewForm } from '../features/ratings-reviews/components/ReviewForm';
import { MovieReviewRecord } from '../features/ratings-reviews/models/ratingReviewModel';
import { DISCOVER_COPY } from '../features/discover/utils/discoverCopy';

interface ExploreCommentsDrawerProps {
  media: MediaItem | null;
  language: Language;
  account: UserAccount;
  onClose: () => void;
  onReviewsUpdated?: (movieId: string, count: number) => void;
}

export const ExploreCommentsDrawer: React.FC<ExploreCommentsDrawerProps> = ({
  media,
  language,
  account,
  onClose,
  onReviewsUpdated,
}) => {
  const copy = RATINGS_REVIEWS_COPY[language];
  const discoverCopy = DISCOVER_COPY[language];
  const prefersReducedMotion = useReducedMotion();
  const isRtl = isRtlLanguage(language);

  const movieId = media?.id ?? '';
  const userId = account.isSignedIn ? account.email || 'active-member' : 'guest-viewer';
  const authorName = account.isSignedIn
    ? account.name
    : language === 'fa'
      ? 'کاربر مهمان'
      : language === 'ar'
        ? 'زائر'
        : 'Guest Viewer';

  const {
    userRating,
    reviews,
    userReview,
    loading,
    submitting,
    error,
    actionError,
    clearActionError,
    reload,
    createReview,
    updateReview,
    deleteReview,
    toggleHelpful,
    reportReview,
  } = useRatingsReviews({
    movieId,
    userId,
    authorName,
  });

  const [editingReview, setEditingReview] = useState<MovieReviewRecord | null>(null);
  const [composerOpen, setComposerOpen] = useState(false);

  useEffect(() => {
    setEditingReview(null);
    setComposerOpen(false);
  }, [movieId]);

  useEffect(() => {
    if (movieId && !loading && onReviewsUpdated) {
      onReviewsUpdated(movieId, reviews.length);
    }
  }, [movieId, loading, reviews.length, onReviewsUpdated]);

  useEffect(() => {
    if (!media) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [media, onClose]);

  const userInitial = (authorName.trim()[0] || 'F').toUpperCase();

  return (
    <AnimatePresence>
      {media && (
        <motion.div
          key="discover-comments-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`${copy.reviewsHeading} — ${tText(media.title, language)}`}
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex items-end md:items-stretch md:justify-end bg-[#141815]/35 dark:bg-[#0B0D0E]/78 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            key="discover-comments-panel"
            onClick={(e) => e.stopPropagation()}
            initial={
              prefersReducedMotion
                ? false
                : { opacity: 0, x: isRtl ? -36 : 36, y: 18 }
            }
            animate={{ opacity: 1, x: 0, y: 0 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, x: isRtl ? -28 : 28, y: 14 }
            }
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex h-[84dvh] md:h-full w-full md:max-w-[470px] flex-col rounded-t-[26px] md:rounded-none md:border-s border-t md:border-t-0 border-[#111412]/12 dark:border-white/12 bg-[#F4F6F5] dark:bg-[#111416] text-[#141815] dark:text-[#F5F7F5] shadow-[0_-20px_60px_rgba(0,0,0,0.92)]"
          >
            {/* Mobile Sheet Drag Indicator */}
            <div className="flex justify-center pt-2.5 pb-1 md:hidden" aria-hidden="true">
              <span className="h-1 w-10 rounded-full bg-white/18" />
            </div>

            {/* Header with Movie Poster & Clear Hierarchy */}
            <div className="flex items-center justify-between gap-3 border-b border-[#111412]/[0.08] dark:border-white/[0.08] bg-white/75 dark:bg-[#181C1E]/75 px-5 py-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-12 w-8.5 shrink-0 overflow-hidden rounded-[7px] border border-[#111412]/12 dark:border-white/12 bg-[#F4F6F5] dark:bg-[#0B0D0E]">
                  <MediaImage
                    src={media.poster}
                    alt={tText(media.title, language)}
                    contentId={media.id}
                    titleFallback={tText(media.title, language)}
                    loading="eager"
                    className="h-full w-full"
                  />
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <AppIcon name="academy.tutor" size="xs" className="text-[#2D6200] dark:text-[#70E000] shrink-0" />
                    <h2 className="text-sm sm:text-base font-black text-[#141815] dark:text-[#F5F7F5] truncate">
                      {copy.reviewsHeading} ({reviews.length})
                    </h2>
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 text-xs text-[#555E58] dark:text-[#92999A] truncate">
                    <span className="truncate">{tText(media.title, language)}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">{media.year}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-0.5 font-mono-tabular font-bold text-[#2D6200] dark:text-[#70E000]">
                      <AppIcon name="media.rating" size={12} filled className="text-[#2D6200] dark:text-[#70E000]" />
                      {media.imdbScore}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label={discoverCopy.closeLabel}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] border border-[#111412]/12 dark:border-white/12 bg-[#ECEFED] dark:bg-[#202426] text-[#141815] dark:text-[#F5F7F5] hover:border-[#70E000]/55 hover:text-[#2D6200] dark:hover:text-[#70E000] transition-colors cursor-pointer"
              >
                <AppIcon name="ui.close" size="xs" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 space-y-4 no-scrollbar pb-safe">
              {actionError && (
                <div
                  role="alert"
                  className="flex items-center justify-between gap-2 rounded-[14px] bg-white dark:bg-[#181C1E] px-3.5 py-2.5 text-xs text-[#141815] dark:text-[#F5F7F5] border border-[#70E000]/45"
                >
                  <span>{actionError}</span>
                  <button
                    type="button"
                    onClick={clearActionError}
                    className="text-[#2D6200] dark:text-[#70E000] font-semibold hover:underline cursor-pointer"
                  >
                    {copy.cancelEdit}
                  </button>
                </div>
              )}

              {/* User Avatar + Write / Edit Comment Trigger */}
              {!composerOpen && !editingReview ? (
                <button
                  type="button"
                  onClick={() => setComposerOpen(true)}
                  className="flex w-full items-center gap-3 rounded-[16px] border border-[#111412]/10 dark:border-white/10 bg-white dark:bg-[#181C1E] p-3.5 text-start transition-colors hover:border-[#70E000]/50 hover:bg-[#ECEFED] dark:hover:bg-[#202426] cursor-pointer"
                >
                  <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full border border-[#70E000]/40 bg-[#F4F6F5] dark:bg-[#0B0D0E] flex items-center justify-center text-xs font-bold text-[#2D6200] dark:text-[#70E000]">
                    {account.isSignedIn ? (
                      <MediaImage
                        src={USER_AVATAR_URL}
                        alt={authorName}
                        contentId="user-avatar"
                        titleFallback={authorName}
                        loading="eager"
                        className="h-full w-full"
                      />
                    ) : (
                      <span>{userInitial}</span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-[#141815] dark:text-[#F5F7F5]">
                      {userReview ? copy.editReviewTitle : copy.writeReviewTitle}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#555E58] dark:text-[#92999A] truncate">
                      {authorName}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-[9px] bg-[#70E000] px-3 py-1.5 text-[11px] font-black text-[#0B0D0E]">
                    {userReview ? copy.edit : copy.publishReview}
                  </span>
                </button>
              ) : (
                <div className="space-y-2">
                  <ReviewForm
                    language={language}
                    authorName={authorName}
                    initialRating={userRating?.score}
                    editingReview={editingReview || userReview}
                    submitting={submitting}
                    onSubmit={async (input): Promise<boolean> => {
                      const target = editingReview || userReview;
                      if (target) {
                        const updated = await updateReview(target.id, input);
                        if (updated !== null) {
                          setEditingReview(null);
                          setComposerOpen(false);
                        }
                        return updated !== null;
                      }
                      const created = await createReview(input);
                      if (created !== null) {
                        setComposerOpen(false);
                      }
                      return created !== null;
                    }}
                    onCancelEdit={() => {
                      setEditingReview(null);
                      setComposerOpen(false);
                    }}
                  />
                </div>
              )}

              {/* Reviews List */}
              {loading ? (
                <div className="space-y-3">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className="rounded-[18px] bg-white dark:bg-[#181C1E] border border-[#111412]/[0.07] dark:border-white/[0.07] p-4 space-y-2.5"
                    >
                      <div className="fenzo-discover-skeleton h-3.5 w-2/5 rounded" />
                      <div className="fenzo-discover-skeleton h-3 w-4/5 rounded" />
                      <div className="fenzo-discover-skeleton h-3 w-3/5 rounded" />
                    </div>
                  ))}
                </div>
              ) : error ? (
                <div className="rounded-[18px] bg-white dark:bg-[#181C1E] border border-[#111412]/10 dark:border-white/10 p-5 text-center space-y-3">
                  <p className="text-xs text-[#555E58] dark:text-[#92999A]">{error}</p>
                  <button
                    type="button"
                    onClick={() => void reload()}
                    className="inline-flex min-h-[38px] items-center justify-center rounded-[10px] border border-[#111412]/15 dark:border-white/15 bg-[#ECEFED] dark:bg-[#202426] px-4 text-xs font-bold text-[#141815] dark:text-[#F5F7F5] hover:border-[#70E000]/55 cursor-pointer"
                  >
                    {copy.retryButton}
                  </button>
                </div>
              ) : reviews.length === 0 ? (
                <div className="rounded-[18px] bg-white/75 dark:bg-[#181C1E]/75 border border-[#111412]/[0.08] dark:border-white/[0.08] p-6 text-center space-y-1.5">
                  <p className="text-sm font-bold text-[#141815] dark:text-[#F5F7F5]">{copy.emptyReviewsTitle}</p>
                  <p className="text-xs text-[#555E58] dark:text-[#92999A] leading-relaxed">{copy.emptyReviewsDesc}</p>
                </div>
              ) : (
                <div className="space-y-3 pb-4">
                  {reviews.map((review) => (
                    <ReviewCard
                      key={review.id}
                      review={review}
                      language={language}
                      currentUserId={userId}
                      onEdit={(rev) => {
                        setEditingReview(rev);
                        setComposerOpen(true);
                      }}
                      onDelete={deleteReview}
                      onToggleHelpful={toggleHelpful}
                      onReport={reportReview}
                    />
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
