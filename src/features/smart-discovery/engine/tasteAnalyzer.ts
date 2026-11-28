import { LocalizedText, WatchProgress } from '../../../types/streaming';
import { GENRE_LABELS } from '../../../i18n/translations';
import { COUNTRY_LABELS, LANGUAGE_LABELS, TAG_LABELS } from '../data/movieMetadata';
import {
  AffinityEntry,
  DiscoveryPreferences,
  EnrichedMovie,
  UserActivity,
  UserTasteProfile,
} from '../types';
import {
  BEHAVIOR_WEIGHTS,
  MINIMUM_SIGNALS_FOR_TASTE_PROFILE,
  ONBOARDING_WEIGHTS,
  RECENCY_HALF_LIFE_DAYS,
} from './config';

interface WeightedMapEntry {
  label: LocalizedText;
  score: number;
}

function addWeight(
  bucket: Map<string, WeightedMapEntry>,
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

function toSortedAffinities(bucket: Map<string, WeightedMapEntry>, limit = 6): AffinityEntry[] {
  const positives = Array.from(bucket.entries())
    .filter(([, entry]) => entry.score > 0.05)
    .sort((a, b) => b[1].score - a[1].score)
    .slice(0, limit);

  if (positives.length === 0) return [];
  const maxScore = positives[0][1].score || 1;

  return positives.map(([id, entry]) => ({
    id,
    label: entry.label,
    rawScore: Number(entry.score.toFixed(3)),
    normalizedStrength: Math.min(1, Math.max(0.08, entry.score / maxScore)),
  }));
}

function toWeightRecord(bucket: Map<string, WeightedMapEntry>): Record<string, number> {
  const result: Record<string, number> = {};
  let maxAbs = 0;
  for (const entry of bucket.values()) {
    maxAbs = Math.max(maxAbs, Math.abs(entry.score));
  }
  const normalizer = maxAbs > 0 ? maxAbs : 1;
  for (const [key, entry] of bucket.entries()) {
    result[key] = Number((entry.score / normalizer).toFixed(4));
  }
  return result;
}

function computeRecencyMultiplier(timestamp: number, now: number): number {
  const ageDays = Math.max(0, (now - timestamp) / (1000 * 60 * 60 * 24));
  return Math.pow(0.5, ageDays / RECENCY_HALF_LIFE_DAYS) * 0.55 + 0.45;
}

export function buildUserTasteProfile(
  userId: string,
  movies: EnrichedMovie[],
  activities: UserActivity[],
  preferences: DiscoveryPreferences,
  watchlistIds: string[] = [],
  progressMap: Record<string, WatchProgress> = {},
  now: number = Date.now()
): UserTasteProfile {
  const movieById = new Map<string, EnrichedMovie>(movies.map((m) => [m.id, m]));

  const genreBucket = new Map<string, WeightedMapEntry>();
  const actorBucket = new Map<string, WeightedMapEntry>();
  const directorBucket = new Map<string, WeightedMapEntry>();
  const tagBucket = new Map<string, WeightedMapEntry>();
  const languageBucket = new Map<string, WeightedMapEntry>();
  const countryBucket = new Map<string, WeightedMapEntry>();
  const recentGenreTagBucket = new Map<string, WeightedMapEntry>();

  const completedSet = new Set<string>();
  const dislikedSet = new Set<string>();
  const notInterestedSet = new Set<string>();
  const skippedSet = new Set<string>();
  const likedSet = new Set<string>();
  const positiveAnchorScores = new Map<string, number>();

  let signalCount = 0;

  // 1. Explicit onboarding preferences
  for (const genreId of preferences.favoriteGenres) {
    const gLabel = GENRE_LABELS[genreId];
    addWeight(
      genreBucket,
      genreId,
      { en: gLabel.en, ar: gLabel.ar, fa: gLabel.fa },
      ONBOARDING_WEIGHTS.genre
    );
    signalCount += 1;
  }

  for (const actorName of preferences.favoriteActors) {
    // Match localized actor label if found in catalog
    let matchedLabel: LocalizedText = { en: actorName, ar: actorName, fa: actorName };
    for (const m of movies) {
      const found = m.cast.find((c) => c.name.en.toLowerCase() === actorName.toLowerCase());
      if (found) {
        matchedLabel = found.name;
        break;
      }
    }
    addWeight(actorBucket, actorName.toLowerCase(), matchedLabel, ONBOARDING_WEIGHTS.actor);
    signalCount += 1;
  }

  for (const langName of preferences.preferredLanguages) {
    const label = LANGUAGE_LABELS[langName] ?? { en: langName, ar: langName, fa: langName };
    addWeight(languageBucket, langName.toLowerCase(), label, ONBOARDING_WEIGHTS.language);
    signalCount += 1;
  }

  // 2. Tracked user activities (with behavior + recency weighting)
  const recordedMovieSignalPairs = new Set<string>();

  for (const activity of activities) {
    const movie = movieById.get(activity.movieId);
    if (!movie) continue;

    recordedMovieSignalPairs.add(`${activity.actionType}:${activity.movieId}`);

    let baseWeight = BEHAVIOR_WEIGHTS[activity.actionType] ?? 0;
    if (activity.actionType === 'watch_progress' && activity.metadata?.progressPercent) {
      baseWeight *= Math.max(0.25, Math.min(1, activity.metadata.progressPercent / 100));
    }

    const recency = computeRecencyMultiplier(activity.timestamp, now);
    const effectiveWeight = baseWeight * recency;

    if (activity.actionType === 'completed') completedSet.add(movie.id);
    if (activity.actionType === 'rated_negative') dislikedSet.add(movie.id);
    if (activity.actionType === 'not_interested') notInterestedSet.add(movie.id);
    if (activity.actionType === 'skipped') skippedSet.add(movie.id);
    if (activity.actionType === 'rated_positive' || activity.actionType === 'favorite_added') {
      likedSet.add(movie.id);
    }

    if (effectiveWeight > 0) {
      positiveAnchorScores.set(
        movie.id,
        (positiveAnchorScores.get(movie.id) ?? 0) + effectiveWeight
      );
    }

    signalCount += 1;

    for (const genreId of movie.genres) {
      const gLabel = GENRE_LABELS[genreId];
      addWeight(
        genreBucket,
        genreId,
        { en: gLabel.en, ar: gLabel.ar, fa: gLabel.fa },
        effectiveWeight
      );
      if (now - activity.timestamp < 7 * 24 * 60 * 60 * 1000 && effectiveWeight > 0) {
        addWeight(
          recentGenreTagBucket,
          `genre:${genreId}`,
          { en: gLabel.en, ar: gLabel.ar, fa: gLabel.fa },
          effectiveWeight
        );
      }
    }

    for (const actor of movie.cast) {
      addWeight(actorBucket, actor.name.en.toLowerCase(), actor.name, effectiveWeight * 0.9);
    }

    addWeight(directorBucket, movie.director.en.toLowerCase(), movie.director, effectiveWeight);

    for (const tag of movie.tags) {
      const tLabel = TAG_LABELS[tag] ?? { en: tag, ar: tag, fa: tag };
      addWeight(tagBucket, tag, tLabel, effectiveWeight * 0.85);
      if (now - activity.timestamp < 7 * 24 * 60 * 60 * 1000 && effectiveWeight > 0) {
        addWeight(recentGenreTagBucket, `tag:${tag}`, tLabel, effectiveWeight * 0.85);
      }
    }

    for (const lang of movie.languages) {
      const lLabel = LANGUAGE_LABELS[lang] ?? { en: lang, ar: lang, fa: lang };
      addWeight(languageBucket, lang.toLowerCase(), lLabel, effectiveWeight * 0.75);
    }

    for (const country of movie.countries) {
      const cLabel = COUNTRY_LABELS[country] ?? { en: country, ar: country, fa: country };
      addWeight(countryBucket, country.toLowerCase(), cLabel, effectiveWeight * 0.65);
    }
  }

  // 3. Synchronize current app watchlist & playback progress if not already duplicated in activities
  for (const id of watchlistIds) {
    if (
      recordedMovieSignalPairs.has(`watchlist_added:${id}`) ||
      dislikedSet.has(id) ||
      notInterestedSet.has(id)
    ) {
      continue;
    }
    const movie = movieById.get(id);
    if (!movie) continue;

    const w = BEHAVIOR_WEIGHTS.watchlist_added * 0.85;
    signalCount += 1;
    positiveAnchorScores.set(movie.id, (positiveAnchorScores.get(movie.id) ?? 0) + w);

    for (const genreId of movie.genres) {
      const gLabel = GENRE_LABELS[genreId];
      addWeight(genreBucket, genreId, { en: gLabel.en, ar: gLabel.ar, fa: gLabel.fa }, w);
    }
    for (const actor of movie.cast) {
      addWeight(actorBucket, actor.name.en.toLowerCase(), actor.name, w * 0.8);
    }
    addWeight(directorBucket, movie.director.en.toLowerCase(), movie.director, w);
    for (const tag of movie.tags) {
      const tLabel = TAG_LABELS[tag] ?? { en: tag, ar: tag, fa: tag };
      addWeight(tagBucket, tag, tLabel, w * 0.8);
    }
    for (const lang of movie.languages) {
      const lLabel = LANGUAGE_LABELS[lang] ?? { en: lang, ar: lang, fa: lang };
      addWeight(languageBucket, lang.toLowerCase(), lLabel, w * 0.7);
    }
    for (const country of movie.countries) {
      const cLabel = COUNTRY_LABELS[country] ?? { en: country, ar: country, fa: country };
      addWeight(countryBucket, country.toLowerCase(), cLabel, w * 0.6);
    }
  }

  for (const progress of Object.values(progressMap)) {
    const movie = movieById.get(progress.mediaId);
    if (!movie) continue;
    if (progress.progressPercent >= 90) {
      completedSet.add(movie.id);
    }
    if (
      recordedMovieSignalPairs.has(`watch_progress:${movie.id}`) ||
      recordedMovieSignalPairs.has(`completed:${movie.id}`)
    ) {
      continue;
    }

    const w =
      BEHAVIOR_WEIGHTS.watch_progress *
      Math.max(0.3, Math.min(1, progress.progressPercent / 100));
    signalCount += 1;
    positiveAnchorScores.set(movie.id, (positiveAnchorScores.get(movie.id) ?? 0) + w);

    for (const genreId of movie.genres) {
      const gLabel = GENRE_LABELS[genreId];
      addWeight(genreBucket, genreId, { en: gLabel.en, ar: gLabel.ar, fa: gLabel.fa }, w);
    }
    for (const actor of movie.cast) {
      addWeight(actorBucket, actor.name.en.toLowerCase(), actor.name, w * 0.7);
    }
    addWeight(directorBucket, movie.director.en.toLowerCase(), movie.director, w * 0.85);
    for (const tag of movie.tags) {
      const tLabel = TAG_LABELS[tag] ?? { en: tag, ar: tag, fa: tag };
      addWeight(tagBucket, tag, tLabel, w * 0.75);
    }
    for (const lang of movie.languages) {
      const lLabel = LANGUAGE_LABELS[lang] ?? { en: lang, ar: lang, fa: lang };
      addWeight(languageBucket, lang.toLowerCase(), lLabel, w * 0.65);
    }
  }

  const positiveAnchorIds = Array.from(positiveAnchorScores.entries())
    .filter(([id]) => !dislikedSet.has(id) && !notInterestedSet.has(id))
    .sort((a, b) => b[1] - a[1])
    .map(([id]) => id);

  return {
    userId,
    signalCount,
    hasSufficientActivity: signalCount >= MINIMUM_SIGNALS_FOR_TASTE_PROFILE,
    onboardingCompleted: preferences.onboardingCompleted,
    topGenres: toSortedAffinities(genreBucket, 6),
    topActors: toSortedAffinities(actorBucket, 5),
    topDirectors: toSortedAffinities(directorBucket, 4),
    preferredLanguages: toSortedAffinities(languageBucket, 4),
    preferredCountries: toSortedAffinities(countryBucket, 4),
    topTags: toSortedAffinities(tagBucket, 6),
    recentInterests: toSortedAffinities(recentGenreTagBucket, 5),
    genreWeights: toWeightRecord(genreBucket),
    actorWeights: toWeightRecord(actorBucket),
    directorWeights: toWeightRecord(directorBucket),
    tagWeights: toWeightRecord(tagBucket),
    languageWeights: toWeightRecord(languageBucket),
    countryWeights: toWeightRecord(countryBucket),
    completedMovieIds: Array.from(completedSet),
    dislikedMovieIds: Array.from(dislikedSet),
    notInterestedMovieIds: Array.from(notInterestedSet),
    skippedMovieIds: Array.from(skippedSet),
    likedMovieIds: Array.from(likedSet),
    positiveAnchorIds,
  };
}
