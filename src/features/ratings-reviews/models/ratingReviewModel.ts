import { LocalizedText } from '../../../types/streaming';

export type RatingScore = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export type ReviewSortOption = 'newest' | 'most_helpful' | 'highest_rated' | 'lowest_rated';

export type ReviewFilterOption = 'all' | 'no_spoilers' | 'spoilers';

export type ReviewReportReason =
  | 'spoilers'
  | 'harassment'
  | 'spam'
  | 'inappropriate'
  | 'misleading';

export interface MovieRatingRecord {
  id: string;
  movieId: string;
  userId: string;
  score: RatingScore;
  createdAt: number;
  updatedAt: number;
}

export interface RatingSummary {
  movieId: string;
  averageRating: number | null;
  totalRatings: number;
  distribution: Record<RatingScore, number>;
}

export interface MovieReviewRecord {
  id: string;
  movieId: string;
  userId: string;
  authorName: string;
  rating: RatingScore;
  title: string;
  text: string;
  containsSpoilers: boolean;
  createdAt: number;
  updatedAt: number | null;
  helpfulCount: number;
  helpfulVoterIds: string[];
  reportCount: number;
  reportedByUserIds: string[];
  status: 'published' | 'pending' | 'hidden';
}

export interface ReviewReportRecord {
  id: string;
  reviewId: string;
  movieId: string;
  reporterUserId: string;
  reason: ReviewReportReason;
  details?: string;
  createdAt: number;
}

export interface ReviewFormInput {
  title: string;
  text: string;
  rating: number;
  containsSpoilers: boolean;
}

export interface ReviewValidationResult {
  valid: boolean;
  sanitized?: {
    title: string;
    text: string;
    rating: RatingScore;
    containsSpoilers: boolean;
  };
  errors: {
    title?: LocalizedText;
    text?: LocalizedText;
    rating?: LocalizedText;
    spoilers?: LocalizedText;
  };
}

export interface RatingsReviewsServiceInterface {
  getRatingSummary(movieId: string): Promise<RatingSummary>;
  getUserRatingForMovie(movieId: string, userId: string): Promise<MovieRatingRecord | null>;
  getAllUserRatings(userId: string): Promise<Record<string, RatingScore>>;
  upsertUserRating(
    movieId: string,
    userId: string,
    score: number
  ): Promise<{
    rating: MovieRatingRecord;
    summary: RatingSummary;
  }>;
  removeUserRating(movieId: string, userId: string): Promise<RatingSummary>;

  getReviewsForMovie(movieId: string, sortBy?: ReviewSortOption): Promise<MovieReviewRecord[]>;
  getUserReviewForMovie(movieId: string, userId: string): Promise<MovieReviewRecord | null>;
  getAllUserReviews(userId: string): Promise<MovieReviewRecord[]>;
  createReview(
    movieId: string,
    userId: string,
    authorName: string,
    input: ReviewFormInput
  ): Promise<MovieReviewRecord>;
  updateReview(
    reviewId: string,
    userId: string,
    input: ReviewFormInput
  ): Promise<MovieReviewRecord>;
  deleteReview(reviewId: string, userId: string): Promise<void>;
  toggleHelpfulVote(reviewId: string, userId: string): Promise<MovieReviewRecord>;
  reportReview(
    reviewId: string,
    reporterUserId: string,
    reason: ReviewReportReason,
    details?: string
  ): Promise<MovieReviewRecord>;
}
