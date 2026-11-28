import { BehaviorWeights, RecommendationWeights } from '../types';

/**
 * Configurable content-based recommendation scoring weights.
 * Must sum to 1.0 across similarity dimensions.
 */
export const RECOMMENDATION_WEIGHTS: RecommendationWeights = {
  genreSimilarity: 0.30,
  actorSimilarity: 0.20,
  directorSimilarity: 0.15,
  tagSimilarity: 0.15,
  countryLanguageSimilarity: 0.10,
  popularityFreshness: 0.10,
};

/**
 * Configurable user behavior weights.
 * Positive signals elevate matching metadata attributes;
 * negative signals penalize matching patterns and suppress specific titles.
 */
export const BEHAVIOR_WEIGHTS: BehaviorWeights = {
  favorite_added: 1.0,
  rated_positive: 0.95,
  watchlist_added: 0.78,
  completed: 0.72,
  watch_progress: 0.45,
  details_opened: 0.20,
  watchlist_removed: -0.25,
  skipped: -0.60,
  rated_negative: -0.95,
  not_interested: -1.15,
};

/**
 * Minimum distinct signals (recorded interactions or onboarding selections)
 * required before the Taste Profile unlocks personalized visual bars.
 */
export const MINIMUM_SIGNALS_FOR_TASTE_PROFILE = 3;

/**
 * Explicit onboarding preference boost per selected genre / actor / language.
 */
export const ONBOARDING_WEIGHTS = {
  genre: 0.85,
  actor: 0.90,
  language: 0.70,
};

/**
 * Half-life in days for recency emphasis on evolving interests.
 */
export const RECENCY_HALF_LIFE_DAYS = 14;
