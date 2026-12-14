import { GenreId, LocalizedText } from '../../../types/streaming';
import { GENRE_LABELS } from '../../../i18n/translations';
import { RatingScore } from '../../ratings-reviews/models/ratingReviewModel';
import {
  COUNTRY_LABELS,
  LANGUAGE_LABELS,
  TAG_LABELS,
} from '../../smart-discovery/data/movieMetadata';
import {
  MOOD_LABELS,
  STORY_CHARACTERISTIC_LABELS,
} from '../utils/metadataNormalizer';
import {
  RankedTasteItem,
  RatedTitleSummary,
  RecommendationSignalInput,
  RichMovieRecord,
  UserTasteProfileModel,
} from '../models/recommendationModel';

interface ScoreBucketEntry {
  label: LocalizedText;
  score: number;
}

const WEIGHTS = {
  explicitFavoriteGenre: 3.2,
  explicitFavoriteActor: 2.6,
  explicitFavoriteDirector: 2.8,
  explicitFavoriteMovie: 3.0,
  explicitExcludedGenre: -5.0,
  ratingHigh: 3.8, // 9-10
  ratingPositive: 2.4, // 7-8
  ratingNeutral: 0.35, // 5-6
  ratingNegative: -2.8, // 3-4
  ratingStrongNegative: -4.0, // 1-2
  watchlist: 1.8,
  completedMovie: 1.6,
  partiallyWatchedMax: 0.75,
  weakBrowsing: 0.35,
};

function addBucketScore(
  bucket: Map<string, ScoreBucketEntry>,
  key: string,
  label: LocalizedText,
  delta: number
): void {
  if (!Number.isFinite(delta) || delta === 0) return;
  const existing = bucket.get(key);
  if (existing) {
    existing.score += delta;
  } else {
    bucket.set(key, { label, score: delta });
  }
}

function toRankedItems(bucket: Map<string, ScoreBucketEntry>, limit = 6): RankedTasteItem[] {
  const positives = Array.from(bucket.entries())
    .filter(([, entry]) => entry.score > 0.1)
    .sort((a, b) => b[1].score - a[1].score)
    .slice(0, limit);

  if (positives.length === 0) return [];
  const topScore = positives[0][1].score || 1;

  return positives.map(([id, entry]) => ({
    id,
    label: entry.label,
    score: Number(entry.score.toFixed(2)),
    strength: Math.min(1, Math.max(0.1, Number((entry.score / topScore).toFixed(3)))),
  }));
}

function normalizeWeights(bucket: Map<string, ScoreBucketEntry>): Record<string, number> {
  let maxAbs = 0;
  for (const entry of bucket.values()) {
    maxAbs = Math.max(maxAbs, Math.abs(entry.score));
  }
  const divisor = maxAbs > 0 ? maxAbs : 1;
  const result: Record<string, number> = {};
  for (const [key, entry] of bucket.entries()) {
    result[key] = Number((entry.score / divisor).toFixed(4));
  }
  return result;
}

function ratingToSignalWeight(score: RatingScore): number {
  if (score >= 9) return WEIGHTS.ratingHigh;
  if (score >= 7) return WEIGHTS.ratingPositive;
  if (score >= 5) return WEIGHTS.ratingNeutral;
  if (score >= 3) return WEIGHTS.ratingNegative;
  return WEIGHTS.ratingStrongNegative;
}

function applyMovieAttributesToBuckets(
  movie: RichMovieRecord,
  weight: number,
  buckets: {
    genres: Map<string, ScoreBucketEntry>;
    actors: Map<string, ScoreBucketEntry>;
    directors: Map<string, ScoreBucketEntry>;
    themes: Map<string, ScoreBucketEntry>;
    moods: Map<string, ScoreBucketEntry>;
    tags: Map<string, ScoreBucketEntry>;
    languages: Map<string, ScoreBucketEntry>;
    countries: Map<string, ScoreBucketEntry>;
  }
): void {
  for (const genreId of movie.genres) {
    const g = GENRE_LABELS[genreId];
    if (g) {
      addBucketScore(buckets.genres, genreId, { en: g.en, ar: g.ar, fa: g.fa }, weight);
    }
  }

  for (const member of movie.cast) {
    addBucketScore(buckets.actors, member.name.en.toLowerCase(), member.name, weight * 0.75);
  }

  if (movie.director?.en) {
    addBucketScore(buckets.directors, movie.director.en.toLowerCase(), movie.director, weight * 0.9);
  }

  for (const theme of movie.storyCharacteristics) {
    const label = STORY_CHARACTERISTIC_LABELS[theme] ?? { en: theme, ar: theme, fa: theme };
    addBucketScore(buckets.themes, theme, label, weight * 0.85);
  }

  for (const mood of movie.moods) {
    const label = MOOD_LABELS[mood] ?? { en: mood, ar: mood, fa: mood };
    addBucketScore(buckets.moods, mood, label, weight * 0.85);
  }

  for (const tag of movie.tags) {
    const label = TAG_LABELS[tag] ?? { en: tag, ar: tag, fa: tag };
    addBucketScore(buckets.tags, tag, label, weight * 0.7);
  }

  for (const lang of movie.languages) {
    const label = LANGUAGE_LABELS[lang] ?? { en: lang, ar: lang, fa: lang };
    addBucketScore(buckets.languages, lang.toLowerCase(), label, weight * 0.6);
  }

  for (const country of movie.countries) {
    const label = COUNTRY_LABELS[country] ?? { en: country, ar: country, fa: country };
    addBucketScore(buckets.countries, country.toLowerCase(), label, weight * 0.55);
  }
}

export function buildUserTasteProfileModel(
  movies: RichMovieRecord[],
  signals: RecommendationSignalInput
): UserTasteProfileModel {
  const movieMap = new Map(movies.map((m) => [m.id, m]));
  const { explicitPreferences } = signals;

  const buckets = {
    genres: new Map<string, ScoreBucketEntry>(),
    actors: new Map<string, ScoreBucketEntry>(),
    directors: new Map<string, ScoreBucketEntry>(),
    themes: new Map<string, ScoreBucketEntry>(),
    moods: new Map<string, ScoreBucketEntry>(),
    tags: new Map<string, ScoreBucketEntry>(),
    languages: new Map<string, ScoreBucketEntry>(),
    countries: new Map<string, ScoreBucketEntry>(),
  };

  let signalCount = 0;

  const positiveRatings: RatedTitleSummary[] = [];
  const negativeRatings: RatedTitleSummary[] = [];
  const neutralRatings: RatedTitleSummary[] = [];
  const dislikedSet = new Set<string>(signals.dislikedMovieIds ?? []);
  const excludedMovieSet = new Set<string>(explicitPreferences.excludedMovieIds);
  const excludedGenreSet = new Set<GenreId>(explicitPreferences.excludedGenres);
  const completedSet = new Set<string>();
  const partialSet = new Set<string>();
  const anchorScores = new Map<string, number>();

  // 1. Explicit user genre, actor, director preferences (highest authority)
  for (const genreId of explicitPreferences.favoriteGenres) {
    const g = GENRE_LABELS[genreId];
    if (g) {
      addBucketScore(
        buckets.genres,
        genreId,
        { en: g.en, ar: g.ar, fa: g.fa },
        WEIGHTS.explicitFavoriteGenre
      );
      signalCount += 1;
    }
  }

  for (const genreId of explicitPreferences.excludedGenres) {
    const g = GENRE_LABELS[genreId];
    if (g) {
      addBucketScore(
        buckets.genres,
        genreId,
        { en: g.en, ar: g.ar, fa: g.fa },
        WEIGHTS.explicitExcludedGenre
      );
      signalCount += 1;
    }
  }

  for (const actorName of explicitPreferences.preferredActors) {
    addBucketScore(
      buckets.actors,
      actorName.toLowerCase(),
      { en: actorName, ar: actorName, fa: actorName },
      WEIGHTS.explicitFavoriteActor
    );
    signalCount += 1;
  }

  for (const directorName of explicitPreferences.preferredDirectors) {
    addBucketScore(
      buckets.directors,
      directorName.toLowerCase(),
      { en: directorName, ar: directorName, fa: directorName },
      WEIGHTS.explicitFavoriteDirector
    );
    signalCount += 1;
  }

  // 2. Explicit 1–10 User Ratings
  for (const [movieId, score] of Object.entries(signals.userRatings)) {
    const movie = movieMap.get(movieId);
    if (score >= 7) {
      positiveRatings.push({ movieId, score });
    } else if (score <= 4) {
      negativeRatings.push({ movieId, score });
      dislikedSet.add(movieId);
    } else {
      neutralRatings.push({ movieId, score });
    }

    if (!movie) continue;
    const weight = ratingToSignalWeight(score);
    applyMovieAttributesToBuckets(movie, weight, buckets);
    if (weight > 0) {
      anchorScores.set(movie.id, (anchorScores.get(movie.id) ?? 0) + weight);
    }
    signalCount += 1;
  }

  // 3. Explicit favorite movies
  for (const movieId of explicitPreferences.favoriteMovieIds) {
    if (dislikedSet.has(movieId) || excludedMovieSet.has(movieId)) continue;
    const movie = movieMap.get(movieId);
    if (!movie) continue;
    applyMovieAttributesToBuckets(movie, WEIGHTS.explicitFavoriteMovie, buckets);
    anchorScores.set(movie.id, (anchorScores.get(movie.id) ?? 0) + WEIGHTS.explicitFavoriteMovie);
    signalCount += 1;
  }

  // 4. Watchlist signals
  for (const movieId of signals.watchlistIds) {
    if (dislikedSet.has(movieId) || excludedMovieSet.has(movieId)) continue;
    const movie = movieMap.get(movieId);
    if (!movie) continue;
    applyMovieAttributesToBuckets(movie, WEIGHTS.watchlist, buckets);
    anchorScores.set(movie.id, (anchorScores.get(movie.id) ?? 0) + WEIGHTS.watchlist);
    signalCount += 1;
  }

  // 5. Completed vs partially watched playback signals
  for (const progress of Object.values(signals.progressMap)) {
    const movie = movieMap.get(progress.mediaId);
    if (!movie) continue;

    if (progress.progressPercent >= 90) {
      completedSet.add(movie.id);
      if (!dislikedSet.has(movie.id) && !excludedMovieSet.has(movie.id)) {
        applyMovieAttributesToBuckets(movie, WEIGHTS.completedMovie, buckets);
        anchorScores.set(movie.id, (anchorScores.get(movie.id) ?? 0) + WEIGHTS.completedMovie);
      }
      signalCount += 1;
    } else if (progress.progressPercent > 0) {
      partialSet.add(movie.id);
      if (!dislikedSet.has(movie.id) && !excludedMovieSet.has(movie.id)) {
        const w = WEIGHTS.partiallyWatchedMax * Math.max(0.25, progress.progressPercent / 100);
        applyMovieAttributesToBuckets(movie, w, buckets);
        anchorScores.set(movie.id, (anchorScores.get(movie.id) ?? 0) + w);
      }
      signalCount += 1;
    }
  }

  // 6. Watch history entries without detailed progress + weak browsing signals
  for (const movieId of signals.watchHistoryIds) {
    if (completedSet.has(movieId) || partialSet.has(movieId)) continue;
    if (dislikedSet.has(movieId) || excludedMovieSet.has(movieId)) continue;
    const movie = movieMap.get(movieId);
    if (!movie) continue;
    applyMovieAttributesToBuckets(movie, WEIGHTS.weakBrowsing * 1.5, buckets);
    anchorScores.set(movie.id, (anchorScores.get(movie.id) ?? 0) + WEIGHTS.weakBrowsing * 1.5);
    signalCount += 1;
  }

  for (const movieId of signals.browsedMovieIds ?? []) {
    if (dislikedSet.has(movieId) || excludedMovieSet.has(movieId)) continue;
    const movie = movieMap.get(movieId);
    if (!movie) continue;
    applyMovieAttributesToBuckets(movie, WEIGHTS.weakBrowsing, buckets);
    signalCount += 1;
  }

  // Re-assert explicit genre exclusions at the end so positive signals never override explicit exclusions
  for (const excludedGenre of excludedGenreSet) {
    const g = GENRE_LABELS[excludedGenre];
    if (g) {
      buckets.genres.set(excludedGenre, {
        label: { en: g.en, ar: g.ar, fa: g.fa },
        score: WEIGHTS.explicitExcludedGenre,
      });
    }
  }

  const positiveAnchorIds = Array.from(anchorScores.entries())
    .filter(([id]) => !dislikedSet.has(id) && !excludedMovieSet.has(id))
    .sort((a, b) => b[1] - a[1])
    .map(([id]) => id);

  const watchHistoryUnique = new Set([
    ...signals.watchHistoryIds,
    ...Array.from(completedSet),
    ...Array.from(partialSet),
  ]);

  return {
    userId: signals.userId,
    signalCount,
    hasPreferences: signalCount > 0,
    preferredGenres: toRankedItems(buckets.genres, 6),
    favoriteMovieIds: explicitPreferences.favoriteMovieIds.filter((id) => movieMap.has(id)),
    positiveRatings: positiveRatings.sort((a, b) => b.score - a.score),
    negativeRatings: negativeRatings.sort((a, b) => a.score - b.score),
    neutralRatings,
    preferredActors: toRankedItems(buckets.actors, 5),
    preferredDirectors: toRankedItems(buckets.directors, 5),
    preferredThemes: toRankedItems(buckets.themes, 5),
    preferredMoods: toRankedItems(buckets.moods, 5),
    completedMovieIds: Array.from(completedSet),
    partiallyWatchedIds: Array.from(partialSet),
    watchHistoryCount: watchHistoryUnique.size,
    excludedMovieIds: Array.from(excludedMovieSet),
    excludedGenres: Array.from(excludedGenreSet),
    genreWeights: normalizeWeights(buckets.genres),
    actorWeights: normalizeWeights(buckets.actors),
    directorWeights: normalizeWeights(buckets.directors),
    themeWeights: normalizeWeights(buckets.themes),
    moodWeights: normalizeWeights(buckets.moods),
    tagWeights: normalizeWeights(buckets.tags),
    languageWeights: normalizeWeights(buckets.languages),
    countryWeights: normalizeWeights(buckets.countries),
    positiveAnchorIds,
    dislikedMovieIds: Array.from(dislikedSet),
  };
}
