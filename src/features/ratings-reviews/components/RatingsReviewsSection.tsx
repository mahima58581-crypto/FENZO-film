import React, { useState, useMemo } from 'react';
import { Language, UserAccount } from '../../../types/streaming';
import { AppIcon } from '../../../components/icons';
import { MovieReviewRecord, ReviewFilterOption } from '../models/ratingReviewModel';
import { useRatingsReviews } from '../hooks/useRatingsReviews';
import { RATINGS_REVIEWS_COPY } from '../utils/ratingsReviewsCopy';
import { RatingSummaryPanel } from './RatingSummaryPanel';
import { RatingSelector } from './RatingSelector';
import { ReviewForm } from './ReviewForm';
import { ReviewCard } from './ReviewCard';

interface RatingsReviewsSectionProps {
  movieId: string;
  language: Language;
  account: UserAccount;
  onRatingChanged?: (movieId: string, score: number | null) => void;
}

export const RatingsReviewsSection: React.FC<RatingsReviewsSectionProps> = ({
  movieId,
  language,
  account,
  onRatingChanged,
}) => {
  const copy = RATINGS_REVIEWS_COPY[language];
  const userId = account.isSignedIn ? account.email || 'active-member' : 'guest-viewer';
  const authorName = account.isSignedIn
    ? account.name
    : language === 'fa'
    ? 'کاربر مهمان'
    : language === 'ar'
    ? 'زائر'
    : 'Guest Viewer';

  const {
    summary,
    userRating,
    reviews,
    userReview,
    loading,
    submitting,
    error,
    actionError,
    clearActionError,
    reload,
    submitRating,
    removeRating,
    createReview,
    updateReview,
    deleteReview,
    toggleHelpful,
    reportReview,
  } = useRatingsReviews({
    movieId,
    userId,
    authorName,
    onRatingChanged,
  });

  const [editingReview, setEditingReview] = useState<MovieReviewRecord | null>(null);
  const [filterOption, setFilterOption] = useState<ReviewFilterOption>('all');

  const filteredReviews = useMemo(() => {
    return reviews.filter((rev) => {
      if (filterOption === 'no_spoilers') return !rev.containsSpoilers;
      if (filterOption === 'spoilers') return rev.containsSpoilers;
      return true;
    });
  }, [reviews, filterOption]);

  const filterOptions: { id: ReviewFilterOption; label: string }[] = [
    { id: 'no_spoilers', label: copy.filterNoSpoilers },
    { id: 'spoilers', label: copy.filterSpoilers },
  ];

  return (
    <section aria-labelledby="ratings-reviews-heading" className="w-full px-3 sm:px-5 lg:px-6 space-y-8">
      <div className="border-b border-[#9D9FA8]/22 pb-6">
        <div className="flex items-center gap-2.5">
          <span aria-hidden="true" className="h-5 w-1 rounded-full bg-[#3E414A] dark:bg-[#70E000]" />
          <h2
            id="ratings-reviews-heading"
            className="text-xl sm:text-2xl font-bold tracking-tight text-[#101114] dark:text-[#F5F5F7]"
          >
            {copy.reviewsHeading}
          </h2>
        </div>
        <p className="mt-1.5 text-xs sm:text-sm text-[#191A1F]/75 dark:text-[#9D9FA8] w-full">
          {copy.sectionSubtitle}
        </p>
      </div>

      {actionError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-2xl bg-white dark:bg-[#191A1F] px-4 py-3 text-xs sm:text-sm text-[#141815] dark:text-[#F5F5F7] ring-1 ring-[#70E000]/60"
        >
          <div className="flex items-center gap-2">
            <AppIcon name="ui.error" size="xs" className="shrink-0 text-[#2D6200] dark:text-[#70E000]" />
            <span>{actionError}</span>
          </div>
          <button
            type="button"
            onClick={clearActionError}
            className="fenzo-btn fenzo-btn-ghost fenzo-btn-on-dark min-h-[30px] px-2.5 text-xs"
          >
            {copy.cancelEdit}
          </button>
        </div>
      )}

      {loading ? (
        <div className="fenzo-surface rounded-3xl p-12 flex flex-col items-center justify-center gap-3 text-sm text-[#191A1F]/75 dark:text-[#9D9FA8]">
          <AppIcon name="ui.loading" size="xl" className="animate-spin text-[#3E414A] dark:text-[#70E000]" />
          <span>{copy.loadingText}</span>
        </div>
      ) : error ? (
        <div className="fenzo-surface rounded-3xl p-10 text-center space-y-3">
          <AppIcon name="ui.error" size={28} className="mx-auto text-[#2D6200] dark:text-[#70E000]" />
          <h3 className="text-base font-bold text-[#101114] dark:text-[#F5F5F7]">
            {copy.errorTitle}
          </h3>
          <p className="text-xs sm:text-sm text-[#191A1F]/75 dark:text-[#9D9FA8]">{error}</p>
          <button
            type="button"
            onClick={() => void reload()}
            className="fenzo-btn fenzo-btn-primary min-h-[40px] px-4 py-2 text-xs"
          >
            <AppIcon name="party.sync" size={14} />
            <span>{copy.retryButton}</span>
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 space-y-6">
              <RatingSummaryPanel summary={summary} language={language} />
              <RatingSelector
                language={language}
                currentScore={userRating?.score ?? null}
                disabled={submitting}
                onSelectScore={(score) => void submitRating(score)}
                onRemoveScore={() => void removeRating()}
              />
            </div>

            <div className="lg:col-span-7 space-y-6">
              <ReviewForm
                language={language}
                authorName={authorName}
                initialRating={userRating?.score}
                editingReview={editingReview || userReview}
                submitting={submitting}
                onSubmit={async (input): Promise<boolean> => {
                  const targetReview = editingReview || userReview;
                  if (targetReview) {
                    const updated = await updateReview(targetReview.id, input);
                    if (updated !== null) setEditingReview(null);
                    return updated !== null;
                  }
                  const res = await createReview(input);
                  return res !== null;
                }}
                onCancelEdit={editingReview ? () => setEditingReview(null) : undefined}
              />
            </div>
          </div>

          {/* Reviews Controls: Sorting & Spoiler Filtering */}
          <div className="space-y-4 pt-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#9D9FA8]/22 pb-4">
              <div className="flex items-center gap-2">
                <AppIcon name="academy.tutor" size="md" className="text-[#3E414A] dark:text-[#70E000]" />
                <h3 className="text-base sm:text-lg font-bold text-[#101114] dark:text-[#F5F5F7]">
                  {copy.reviewsHeading} ({reviews.length})
                </h3>
              </div>

              {/* Filter Bar */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-1 rounded-[6px] bg-[#111412]/10 dark:bg-[#101114] p-1 border border-[#9D9FA8]/28">
                  {filterOptions.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={filterOption === opt.id}
                      onClick={() =>
                        setFilterOption((prev) => (prev === opt.id ? 'all' : opt.id))
                      }
                      className={`fenzo-btn fenzo-btn-chip min-h-[36px] px-3 text-xs ${
                        filterOption === opt.id
                          ? 'is-active'
                          : 'border-transparent bg-transparent'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {filteredReviews.length === 0 ? (
              <div className="fenzo-surface rounded-3xl p-12 text-center space-y-2">
                <h4 className="text-base font-bold text-[#101114] dark:text-[#F5F5F7]">
                  {copy.emptyReviewsTitle}
                </h4>
                <p className="text-xs sm:text-sm text-[#191A1F]/75 dark:text-[#9D9FA8] max-w-md mx-auto">
                  {copy.emptyReviewsDesc}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredReviews.map((review) => (
                  <ReviewCard
                    key={review.id}
                    review={review}
                    language={language}
                    currentUserId={userId}
                    onEdit={(rev) => setEditingReview(rev)}
                    onDelete={deleteReview}
                    onToggleHelpful={toggleHelpful}
                    onReport={reportReview}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
