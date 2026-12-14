import { LocalizedText } from '../../../types/streaming';
import {
  MovieRatingRecord,
  MovieReviewRecord,
  RatingScore,
  RatingSummary,
  ReviewFormInput,
  ReviewSortOption,
  ReviewValidationResult,
} from '../models/ratingReviewModel';

export const RATING_SCORES: RatingScore[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
export const REVIEW_TITLE_MIN = 3;
export const REVIEW_TITLE_MAX = 120;
export const REVIEW_TEXT_MIN = 10;
export const REVIEW_TEXT_MAX = 2000;

export function createEmptyDistribution(): Record<RatingScore, number> {
  return {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
    6: 0,
    7: 0,
    8: 0,
    9: 0,
    10: 0,
  };
}

export function sanitizePlainText(raw: string, allowNewlines = false): string {
  if (typeof raw !== 'string') return '';
  const withoutControls = raw
    .replace(/\r\n/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');

  if (allowNewlines) {
    return withoutControls
      .replace(/[ \t]+/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  return withoutControls.replace(/\s+/g, ' ').trim();
}

export function isValidRatingScore(score: unknown): score is RatingScore {
  return (
    typeof score === 'number' &&
    Number.isInteger(score) &&
    score >= 1 &&
    score <= 10
  );
}

export function validateRatingScore(score: unknown): {
  valid: boolean;
  value?: RatingScore;
  error?: LocalizedText;
} {
  if (!isValidRatingScore(score)) {
    return {
      valid: false,
      error: {
        en: 'Please choose a whole rating between 1 and 10.',
        ar: 'يرجى اختيار تقييم صحيح بين ١ و ١٠.',
        fa: 'لطفاً یک امتیاز عددی بین ۱ تا ۱۰ انتخاب کنید.',
      },
    };
  }
  return { valid: true, value: score };
}

export function validateReviewInput(input: ReviewFormInput): ReviewValidationResult {
  const errors: ReviewValidationResult['errors'] = {};
  const cleanTitle = sanitizePlainText(input.title, false);
  const cleanText = sanitizePlainText(input.text, true);
  const ratingCheck = validateRatingScore(input.rating);

  if (!ratingCheck.valid) {
    errors.rating = ratingCheck.error;
  }

  if (cleanTitle.length < REVIEW_TITLE_MIN) {
    errors.title = {
      en: `Review title must be at least ${REVIEW_TITLE_MIN} characters.`,
      ar: `يجب أن يكون عنوان المراجعة ${REVIEW_TITLE_MIN} أحرف على الأقل.`,
      fa: `عنوان نقد باید حداقل ${REVIEW_TITLE_MIN} کاراکتر باشد.`,
    };
  } else if (cleanTitle.length > REVIEW_TITLE_MAX) {
    errors.title = {
      en: `Review title must not exceed ${REVIEW_TITLE_MAX} characters.`,
      ar: `يجب ألا يتجاوز عنوان المراجعة ${REVIEW_TITLE_MAX} حرفاً.`,
      fa: `عنوان نقد نباید بیشتر از ${REVIEW_TITLE_MAX} کاراکتر باشد.`,
    };
  }

  if (cleanText.length < REVIEW_TEXT_MIN) {
    errors.text = {
      en: `Review text must be at least ${REVIEW_TEXT_MIN} characters.`,
      ar: `يجب أن يحتوي نص المراجعة على ${REVIEW_TEXT_MIN} أحرف على الأقل.`,
      fa: `متن نقد باید حداقل ${REVIEW_TEXT_MIN} کاراکتر باشد.`,
    };
  } else if (cleanText.length > REVIEW_TEXT_MAX) {
    errors.text = {
      en: `Review text must not exceed ${REVIEW_TEXT_MAX} characters.`,
      ar: `يجب ألا يتجاوز نص المراجعة ${REVIEW_TEXT_MAX} حرفاً.`,
      fa: `متن نقد نباید بیشتر از ${REVIEW_TEXT_MAX} کاراکتر باشد.`,
    };
  }

  if (typeof input.containsSpoilers !== 'boolean') {
    errors.spoilers = {
      en: 'Please specify whether your review contains spoilers.',
      ar: 'يرجى تحديد ما كانت مراجعتك تحتوي على حرق للأحداث.',
      fa: 'لطفاً مشخص کنید که آیا نقد شما حاوی لو رفتن داستان (اسپویل) است یا خیر.',
    };
  }

  if (errors.title || errors.text || errors.rating || errors.spoilers || !ratingCheck.value) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    sanitized: {
      title: cleanTitle,
      text: cleanText,
      rating: ratingCheck.value,
      containsSpoilers: Boolean(input.containsSpoilers),
    },
    errors: {},
  };
}

export function computeRatingSummary(
  movieId: string,
  ratings: MovieRatingRecord[]
): RatingSummary {
  const distribution = createEmptyDistribution();
  const movieRatings = ratings.filter(
    (r) => r.movieId === movieId && isValidRatingScore(r.score)
  );

  if (movieRatings.length === 0) {
    return {
      movieId,
      averageRating: null,
      totalRatings: 0,
      distribution,
    };
  }

  let sum = 0;
  for (const record of movieRatings) {
    distribution[record.score] += 1;
    sum += record.score;
  }

  return {
    movieId,
    averageRating: Number((sum / movieRatings.length).toFixed(1)),
    totalRatings: movieRatings.length,
    distribution,
  };
}

export function sortReviews(
  reviews: MovieReviewRecord[],
  sortBy: ReviewSortOption
): MovieReviewRecord[] {
  const copy = [...reviews];
  switch (sortBy) {
    case 'most_helpful':
      return copy.sort((a, b) => b.helpfulCount - a.helpfulCount || b.createdAt - a.createdAt);
    case 'highest_rated':
      return copy.sort((a, b) => b.rating - a.rating || b.helpfulCount - a.helpfulCount || b.createdAt - a.createdAt);
    case 'lowest_rated':
      return copy.sort((a, b) => a.rating - b.rating || b.helpfulCount - a.helpfulCount || b.createdAt - a.createdAt);
    case 'newest':
    default:
      return copy.sort((a, b) => b.createdAt - a.createdAt);
  }
}
