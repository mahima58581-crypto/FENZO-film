import {
  MovieRatingRecord,
  MovieReviewRecord,
  RatingScore,
  RatingSummary,
  RatingsReviewsServiceInterface,
  ReviewFormInput,
  ReviewReportReason,
  ReviewReportRecord,
  ReviewSortOption,
} from '../models/ratingReviewModel';
import {
  computeRatingSummary,
  isValidRatingScore,
  sanitizePlainText,
  sortReviews,
  validateRatingScore,
  validateReviewInput,
} from '../utils/ratingReviewValidation';

export const RATINGS_STORAGE_KEY = 'fenzo_movie_ratings_v1';
export const REVIEWS_STORAGE_KEY = 'fenzo_movie_reviews_v1';
export const REVIEW_REPORTS_STORAGE_KEY = 'fenzo_review_reports_v1';

function readJsonArray<T>(key: string): T[] {
  if (typeof window === 'undefined') return [];
  const raw = window.localStorage.getItem(key);
  if (!raw) return [];
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    throw new Error('Corrupted ratings/reviews storage format.');
  }
  return parsed as T[];
}

function writeJsonArray<T>(key: string, items: T[]): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(key, JSON.stringify(items));
}

function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${rand}`;
}

export class LocalRatingsReviewsService implements RatingsReviewsServiceInterface {
  private readRatingsSafe(): MovieRatingRecord[] {
    try {
      return readJsonArray<MovieRatingRecord>(RATINGS_STORAGE_KEY);
    } catch {
      return [];
    }
  }

  private readReviewsSafe(): MovieReviewRecord[] {
    try {
      return readJsonArray<MovieReviewRecord>(REVIEWS_STORAGE_KEY);
    } catch {
      return [];
    }
  }

  getAllUserRatingsSync(userId: string): Record<string, RatingScore> {
    if (!userId) return {};
    const ratings = this.readRatingsSafe();
    const map: Record<string, RatingScore> = {};
    for (const r of ratings) {
      if (r.userId === userId && isValidRatingScore(r.score)) {
        map[r.movieId] = r.score;
      }
    }
    return map;
  }

  async getRatingSummary(movieId: string): Promise<RatingSummary> {
    const ratings = readJsonArray<MovieRatingRecord>(RATINGS_STORAGE_KEY);
    return computeRatingSummary(movieId, ratings);
  }

  async getUserRatingForMovie(movieId: string, userId: string): Promise<MovieRatingRecord | null> {
    if (!userId) return null;
    const ratings = this.readRatingsSafe();
    return ratings.find((r) => r.movieId === movieId && r.userId === userId) ?? null;
  }

  async getAllUserRatings(userId: string): Promise<Record<string, RatingScore>> {
    return this.getAllUserRatingsSync(userId);
  }

  async upsertUserRating(
    movieId: string,
    userId: string,
    score: number
  ): Promise<{ rating: MovieRatingRecord; summary: RatingSummary }> {
    if (!movieId || !userId) {
      throw new Error('Movie ID and user identity are required to rate a title.');
    }
    const validation = validateRatingScore(score);
    if (!validation.valid || !validation.value) {
      throw new Error(validation.error?.en || 'Invalid rating score.');
    }

    const ratings = this.readRatingsSafe();
    const now = Date.now();
    const existingIndex = ratings.findIndex((r) => r.movieId === movieId && r.userId === userId);

    let updatedRecord: MovieRatingRecord;
    let nextRatings: MovieRatingRecord[];

    if (existingIndex >= 0) {
      updatedRecord = {
        ...ratings[existingIndex],
        score: validation.value,
        updatedAt: now,
      };
      nextRatings = [
        updatedRecord,
        ...ratings.filter((r) => !(r.movieId === movieId && r.userId === userId)),
      ];
    } else {
      updatedRecord = {
        id: generateId('rat'),
        movieId,
        userId,
        score: validation.value,
        createdAt: now,
        updatedAt: now,
      };
      nextRatings = [updatedRecord, ...ratings];
    }

    writeJsonArray(RATINGS_STORAGE_KEY, nextRatings);

    return {
      rating: updatedRecord,
      summary: computeRatingSummary(movieId, nextRatings),
    };
  }

  async removeUserRating(movieId: string, userId: string): Promise<RatingSummary> {
    if (!movieId || !userId) {
      throw new Error('Movie ID and user identity are required.');
    }
    const ratings = this.readRatingsSafe();
    const nextRatings = ratings.filter((r) => !(r.movieId === movieId && r.userId === userId));
    writeJsonArray(RATINGS_STORAGE_KEY, nextRatings);
    return computeRatingSummary(movieId, nextRatings);
  }

  async getReviewsForMovie(
    movieId: string,
    sortBy: ReviewSortOption = 'newest'
  ): Promise<MovieReviewRecord[]> {
    const reviews = readJsonArray<MovieReviewRecord>(REVIEWS_STORAGE_KEY);
    const matching = reviews.filter((r) => r.movieId === movieId && r.status === 'published');
    return sortReviews(matching, sortBy);
  }

  async getUserReviewForMovie(movieId: string, userId: string): Promise<MovieReviewRecord | null> {
    if (!userId) return null;
    const reviews = this.readReviewsSafe();
    return reviews.find((r) => r.movieId === movieId && r.userId === userId) ?? null;
  }

  async getAllUserReviews(userId: string): Promise<MovieReviewRecord[]> {
    if (!userId) return [];
    const reviews = this.readReviewsSafe();
    return reviews
      .filter((r) => r.userId === userId)
      .sort((a, b) => b.createdAt - a.createdAt);
  }

  async createReview(
    movieId: string,
    userId: string,
    authorName: string,
    input: ReviewFormInput
  ): Promise<MovieReviewRecord> {
    if (!movieId || !userId) {
      throw new Error('Movie ID and user identity are required to publish a review.');
    }

    const validation = validateReviewInput(input);
    if (!validation.valid || !validation.sanitized) {
      const firstErr =
        validation.errors.rating?.en ||
        validation.errors.title?.en ||
        validation.errors.text?.en ||
        validation.errors.spoilers?.en ||
        'Review validation failed.';
      throw new Error(firstErr);
    }

    const reviews = this.readReviewsSafe();
    const duplicate = reviews.find((r) => r.movieId === movieId && r.userId === userId);
    if (duplicate) {
      throw new Error('You already have an active review for this title. Please edit your existing review.');
    }

    const cleanAuthor = sanitizePlainText(authorName, false) || 'FENZO Member';
    const now = Date.now();
    const record: MovieReviewRecord = {
      id: generateId('rev'),
      movieId,
      userId,
      authorName: cleanAuthor,
      rating: validation.sanitized.rating,
      title: validation.sanitized.title,
      text: validation.sanitized.text,
      containsSpoilers: validation.sanitized.containsSpoilers,
      createdAt: now,
      updatedAt: null,
      helpfulCount: 0,
      helpfulVoterIds: [],
      reportCount: 0,
      reportedByUserIds: [],
      status: 'published',
    };

    const nextReviews = [record, ...reviews];
    writeJsonArray(REVIEWS_STORAGE_KEY, nextReviews);

    await this.upsertUserRating(movieId, userId, validation.sanitized.rating);

    return record;
  }

  async updateReview(
    reviewId: string,
    userId: string,
    input: ReviewFormInput
  ): Promise<MovieReviewRecord> {
    const validation = validateReviewInput(input);
    if (!validation.valid || !validation.sanitized) {
      const firstErr =
        validation.errors.rating?.en ||
        validation.errors.title?.en ||
        validation.errors.text?.en ||
        validation.errors.spoilers?.en ||
        'Review validation failed.';
      throw new Error(firstErr);
    }

    const reviews = this.readReviewsSafe();
    const target = reviews.find((r) => r.id === reviewId);
    if (!target) {
      throw new Error('Review not found.');
    }
    if (target.userId !== userId) {
      throw new Error('You can only edit your own reviews.');
    }

    const updated: MovieReviewRecord = {
      ...target,
      title: validation.sanitized.title,
      text: validation.sanitized.text,
      rating: validation.sanitized.rating,
      containsSpoilers: validation.sanitized.containsSpoilers,
      updatedAt: Date.now(),
    };

    const nextReviews = reviews.map((r) => (r.id === reviewId ? updated : r));
    writeJsonArray(REVIEWS_STORAGE_KEY, nextReviews);

    await this.upsertUserRating(target.movieId, userId, validation.sanitized.rating);

    return updated;
  }

  async deleteReview(reviewId: string, userId: string): Promise<void> {
    const reviews = this.readReviewsSafe();
    const target = reviews.find((r) => r.id === reviewId);
    if (!target) {
      throw new Error('Review not found.');
    }
    if (target.userId !== userId) {
      throw new Error('You can only delete your own reviews.');
    }

    const nextReviews = reviews.filter((r) => r.id !== reviewId);
    writeJsonArray(REVIEWS_STORAGE_KEY, nextReviews);
  }

  async toggleHelpfulVote(reviewId: string, userId: string): Promise<MovieReviewRecord> {
    if (!userId) {
      throw new Error('User identity is required to mark a review as helpful.');
    }
    const reviews = this.readReviewsSafe();
    const target = reviews.find((r) => r.id === reviewId);
    if (!target) {
      throw new Error('Review not found.');
    }

    const alreadyVoted = target.helpfulVoterIds.includes(userId);
    const nextVoterIds = alreadyVoted
      ? target.helpfulVoterIds.filter((id) => id !== userId)
      : [...target.helpfulVoterIds, userId];

    const updated: MovieReviewRecord = {
      ...target,
      helpfulVoterIds: nextVoterIds,
      helpfulCount: nextVoterIds.length,
    };

    writeJsonArray(
      REVIEWS_STORAGE_KEY,
      reviews.map((r) => (r.id === reviewId ? updated : r))
    );
    return updated;
  }

  async reportReview(
    reviewId: string,
    reporterUserId: string,
    reason: ReviewReportReason,
    details?: string
  ): Promise<MovieReviewRecord> {
    if (!reporterUserId) {
      throw new Error('User identity is required to report a review.');
    }
    const reviews = this.readReviewsSafe();
    const target = reviews.find((r) => r.id === reviewId);
    if (!target) {
      throw new Error('Review not found.');
    }
    if (target.reportedByUserIds.includes(reporterUserId)) {
      return target;
    }

    const existingReports = (() => {
      try {
        return readJsonArray<ReviewReportRecord>(REVIEW_REPORTS_STORAGE_KEY);
      } catch {
        return [];
      }
    })();

    const reportRecord: ReviewReportRecord = {
      id: generateId('rep'),
      reviewId,
      movieId: target.movieId,
      reporterUserId,
      reason,
      details: details ? sanitizePlainText(details, false).slice(0, 300) : undefined,
      createdAt: Date.now(),
    };
    writeJsonArray(REVIEW_REPORTS_STORAGE_KEY, [reportRecord, ...existingReports].slice(0, 200));

    const nextReportedBy = [...target.reportedByUserIds, reporterUserId];
    const updated: MovieReviewRecord = {
      ...target,
      reportedByUserIds: nextReportedBy,
      reportCount: nextReportedBy.length,
    };

    writeJsonArray(
      REVIEWS_STORAGE_KEY,
      reviews.map((r) => (r.id === reviewId ? updated : r))
    );
    return updated;
  }
}

export const ratingsReviewsService = new LocalRatingsReviewsService();
