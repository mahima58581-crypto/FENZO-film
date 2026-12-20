import { useCallback, useEffect, useState } from 'react';
import {
  MovieRatingRecord,
  MovieReviewRecord,
  RatingSummary,
  RatingsReviewsServiceInterface,
  ReviewFormInput,
  ReviewReportReason,
  ReviewSortOption,
} from '../models/ratingReviewModel';
import { createEmptyDistribution } from '../utils/ratingReviewValidation';
import { ratingsReviewsService } from '../services/ratingsReviewsService';
import { extractErrorStatusCode } from '../../../utils/serverError';

interface UseRatingsReviewsOptions {
  movieId: string;
  userId: string;
  authorName: string;
  service?: RatingsReviewsServiceInterface;
  onRatingChanged?: (movieId: string, score: number | null) => void;
}

export function useRatingsReviews({
  movieId,
  userId,
  authorName,
  service = ratingsReviewsService,
  onRatingChanged,
}: UseRatingsReviewsOptions) {
  const [summary, setSummary] = useState<RatingSummary>({
    movieId,
    averageRating: null,
    totalRatings: 0,
    distribution: createEmptyDistribution(),
  });
  const [userRating, setUserRating] = useState<MovieRatingRecord | null>(null);
  const [reviews, setReviews] = useState<MovieReviewRecord[]>([]);
  const [userReview, setUserReview] = useState<MovieReviewRecord | null>(null);
  const [sortBy, setSortBy] = useState<ReviewSortOption>('newest');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorStatus, setErrorStatus] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!movieId) return;
    setLoading(true);
    setError(null);
    setErrorStatus(null);
    try {
      const [nextSummary, nextUserRating, nextReviews, nextUserReview] = await Promise.all([
        service.getRatingSummary(movieId),
        service.getUserRatingForMovie(movieId, userId),
        service.getReviewsForMovie(movieId, sortBy),
        service.getUserReviewForMovie(movieId, userId),
      ]);
      setSummary(nextSummary);
      setUserRating(nextUserRating);
      setReviews(nextReviews);
      setUserReview(nextUserReview);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load ratings and reviews.');
      setErrorStatus(extractErrorStatusCode(err));
    } finally {
      setLoading(false);
    }
  }, [movieId, userId, sortBy, service]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const submitRating = useCallback(
    async (score: number) => {
      setSubmitting(true);
      setActionError(null);
      try {
        const res = await service.upsertUserRating(movieId, userId, score);
        setUserRating(res.rating);
        setSummary(res.summary);
        onRatingChanged?.(movieId, res.rating.score);
        return true;
      } catch (err) {
        setActionError(err instanceof Error ? err.message : 'Could not save rating.');
        return false;
      } finally {
        setSubmitting(false);
      }
    },
    [movieId, userId, service, onRatingChanged]
  );

  const removeRating = useCallback(async () => {
    setSubmitting(true);
    setActionError(null);
    try {
      const nextSummary = await service.removeUserRating(movieId, userId);
      setUserRating(null);
      setSummary(nextSummary);
      onRatingChanged?.(movieId, null);
      return true;
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not remove rating.');
      return false;
    } finally {
      setSubmitting(false);
    }
  }, [movieId, userId, service, onRatingChanged]);

  const createReview = useCallback(
    async (input: ReviewFormInput) => {
      setSubmitting(true);
      setActionError(null);
      try {
        const created = await service.createReview(movieId, userId, authorName, input);
        onRatingChanged?.(movieId, created.rating);
        await loadData();
        return created;
      } catch (err) {
        setActionError(err instanceof Error ? err.message : 'Could not publish review.');
        return null;
      } finally {
        setSubmitting(false);
      }
    },
    [movieId, userId, authorName, service, loadData, onRatingChanged]
  );

  const updateReview = useCallback(
    async (reviewId: string, input: ReviewFormInput) => {
      setSubmitting(true);
      setActionError(null);
      try {
        const updated = await service.updateReview(reviewId, userId, input);
        onRatingChanged?.(movieId, updated.rating);
        await loadData();
        return updated;
      } catch (err) {
        setActionError(err instanceof Error ? err.message : 'Could not update review.');
        return null;
      } finally {
        setSubmitting(false);
      }
    },
    [movieId, userId, service, loadData, onRatingChanged]
  );

  const deleteReview = useCallback(
    async (reviewId: string) => {
      setSubmitting(true);
      setActionError(null);
      try {
        await service.deleteReview(reviewId, userId);
        await loadData();
        return true;
      } catch (err) {
        setActionError(err instanceof Error ? err.message : 'Could not delete review.');
        return false;
      } finally {
        setSubmitting(false);
      }
    },
    [userId, service, loadData]
  );

  const toggleHelpful = useCallback(
    async (reviewId: string) => {
      setActionError(null);
      try {
        await service.toggleHelpfulVote(reviewId, userId);
        await loadData();
      } catch (err) {
        setActionError(err instanceof Error ? err.message : 'Could not record vote.');
      }
    },
    [userId, service, loadData]
  );

  const reportReview = useCallback(
    async (reviewId: string, reason: ReviewReportReason, details?: string) => {
      setActionError(null);
      try {
        await service.reportReview(reviewId, userId, reason, details);
        await loadData();
        return true;
      } catch (err) {
        setActionError(err instanceof Error ? err.message : 'Could not submit report.');
        return false;
      }
    },
    [userId, service, loadData]
  );

  return {
    summary,
    userRating,
    reviews,
    userReview,
    sortBy,
    setSortBy,
    loading,
    submitting,
    error,
    errorStatus,
    actionError,
    clearActionError: () => setActionError(null),
    reload: loadData,
    submitRating,
    removeRating,
    createReview,
    updateReview,
    deleteReview,
    toggleHelpful,
    reportReview,
  };
}
