import { GenreId } from '../../../types/streaming';
import { MOOD_DEFINITIONS } from '../data/moods';
import {
  DiscoverySectionsResult,
  EnrichedMovie,
  MoodId,
  RecommendationWeights,
  ScoreBreakdown,
  ScoredRecommendation,
  UserActivity,
  UserTasteProfile,
} from '../types';
import { RECOMMENDATION_WEIGHTS } from './config';
import { buildRecommendationExplanation } from './explanations';

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function computeFreshnessScore(movie: EnrichedMovie): number {
  const yearFactor = clamp01((movie.year - 1995) / (2026 - 1995));
  const recentBonus = movie.recentlyAdded ? 0.15 : 0;
  return clamp01(movie.popularityScore * 0.6 + yearFactor * 0.3 + recentBonus);
}

/**
 * Scores a single movie against a user's taste profile using configurable weights.
 */
export function scoreMovieForProfile(
  movie: EnrichedMovie,
  profile: UserTasteProfile,
  weights: RecommendationWeights = RECOMMENDATION_WEIGHTS
): ScoredRecommendation {
  const matchedGenres: GenreId[] = [];
  let genreSum = 0;

  for (const genreId of movie.genres) {
    const w = profile.genreWeights[genreId] ?? 0;
    if (w > 0.08) {
      matchedGenres.push(genreId);
    }
    genreSum += Math.max(-0.5, w);
  }
  const genreScore = movie.genres.length > 0 ? clamp01(genreSum / Math.max(1.5, movie.genres.length)) : 0;

  const matchedActors: string[] = [];
  let actorSum = 0;
  for (const castMember of movie.cast) {
    const key = castMember.name.en.toLowerCase();
    const w = profile.actorWeights[key] ?? 0;
    if (w > 0.12) {
      matchedActors.push(castMember.name.en);
    }
    actorSum += Math.max(0, w);
  }
  const actorScore = clamp01(actorSum / 1.25);

  const matchedDirectors: string[] = [];
  const dirKey = movie.director.en.toLowerCase();
  const dirWeight = profile.directorWeights[dirKey] ?? 0;
  if (dirWeight > 0.12) {
    matchedDirectors.push(movie.director.en);
  }
  const directorScore = clamp01(dirWeight);

  const matchedTags: string[] = [];
  let tagSum = 0;
  for (const tag of movie.tags) {
    const w = profile.tagWeights[tag] ?? 0;
    if (w > 0.12) {
      matchedTags.push(tag);
    }
    tagSum += Math.max(0, w);
  }
  const tagScore = movie.tags.length > 0 ? clamp01(tagSum / Math.min(3, movie.tags.length)) : 0;

  const matchedLanguages: string[] = [];
  let clSum = 0;
  let clCount = 0;
  for (const lang of movie.languages) {
    const w = profile.languageWeights[lang.toLowerCase()] ?? 0;
    if (w > 0.1) matchedLanguages.push(lang);
    clSum += Math.max(0, w);
    clCount += 1;
  }
  for (const country of movie.countries) {
    const w = profile.countryWeights[country.toLowerCase()] ?? 0;
    clSum += Math.max(0, w);
    clCount += 1;
  }
  const countryLanguageScore = clCount > 0 ? clamp01(clSum / Math.max(1.5, clCount)) : 0;

  const popularityFreshnessScore = computeFreshnessScore(movie);

  let total =
    genreScore * weights.genreSimilarity +
    actorScore * weights.actorSimilarity +
    directorScore * weights.directorSimilarity +
    tagScore * weights.tagSimilarity +
    countryLanguageScore * weights.countryLanguageSimilarity +
    popularityFreshnessScore * weights.popularityFreshness;

  // Apply explicit behavioral penalties / completion adjustments
  if (profile.notInterestedMovieIds.includes(movie.id)) {
    total -= 1.0;
  } else if (profile.dislikedMovieIds.includes(movie.id)) {
    total -= 0.75;
  } else if (profile.skippedMovieIds.includes(movie.id)) {
    total -= 0.35;
  }

  if (profile.completedMovieIds.includes(movie.id)) {
    total -= 0.30;
  }

  // Gentle quality tie-breaker
  const imdbNormalized = clamp01((Number.parseFloat(movie.imdbScore) - 6.5) / 3.0);
  total += imdbNormalized * 0.04;

  const breakdown: ScoreBreakdown = {
    genre: Number(genreScore.toFixed(3)),
    actor: Number(actorScore.toFixed(3)),
    director: Number(directorScore.toFixed(3)),
    tag: Number(tagScore.toFixed(3)),
    countryLanguage: Number(countryLanguageScore.toFixed(3)),
    popularityFreshness: Number(popularityFreshnessScore.toFixed(3)),
    total: Number(total.toFixed(4)),
    matchedGenres,
    matchedActors,
    matchedDirectors,
    matchedTags,
    matchedLanguages,
  };

  return {
    movie,
    score: breakdown.total,
    breakdown,
    explanation: buildRecommendationExplanation(movie, breakdown),
  };
}

/**
 * Computes direct item-to-item metadata similarity (used for "Because You Watched" and "Show Similar Movies").
 */
export function scoreMovieSimilarity(
  candidate: EnrichedMovie,
  anchor: EnrichedMovie,
  profile?: UserTasteProfile,
  weights: RecommendationWeights = RECOMMENDATION_WEIGHTS
): ScoredRecommendation {
  const matchedGenres = candidate.genres.filter((g) => anchor.genres.includes(g));
  const genreUnionSize = new Set([...candidate.genres, ...anchor.genres]).size || 1;
  const genreScore = matchedGenres.length / Math.min(3, genreUnionSize);

  const anchorActors = new Set(anchor.cast.map((c) => c.name.en.toLowerCase()));
  const matchedActors = candidate.cast
    .filter((c) => anchorActors.has(c.name.en.toLowerCase()))
    .map((c) => c.name.en);
  const actorScore = matchedActors.length > 0 ? clamp01(matchedActors.length / 2) : 0;

  const sameDirector = candidate.director.en.toLowerCase() === anchor.director.en.toLowerCase();
  const matchedDirectors = sameDirector ? [candidate.director.en] : [];
  const directorScore = sameDirector ? 1 : 0;

  const anchorTags = new Set(anchor.tags);
  const matchedTags = candidate.tags.filter((t) => anchorTags.has(t));
  const tagScore = matchedTags.length / Math.max(2, Math.min(anchor.tags.length, 4));

  const sharedLangs = candidate.languages.filter((l) => anchor.languages.includes(l));
  const sharedCountries = candidate.countries.filter((c) => anchor.countries.includes(c));
  const countryLanguageScore = clamp01((sharedLangs.length * 0.65 + sharedCountries.length * 0.35) / 1.2);

  const popularityFreshnessScore = computeFreshnessScore(candidate);

  let total =
    clamp01(genreScore) * weights.genreSimilarity +
    actorScore * weights.actorSimilarity +
    directorScore * weights.directorSimilarity +
    clamp01(tagScore) * weights.tagSimilarity +
    countryLanguageScore * weights.countryLanguageSimilarity +
    popularityFreshnessScore * weights.popularityFreshness;

  if (profile) {
    if (profile.notInterestedMovieIds.includes(candidate.id) || profile.dislikedMovieIds.includes(candidate.id)) {
      total -= 0.85;
    }
    if (profile.completedMovieIds.includes(candidate.id)) {
      total -= 0.22;
    }
  }

  const breakdown: ScoreBreakdown = {
    genre: Number(clamp01(genreScore).toFixed(3)),
    actor: Number(actorScore.toFixed(3)),
    director: Number(directorScore.toFixed(3)),
    tag: Number(clamp01(tagScore).toFixed(3)),
    countryLanguage: Number(countryLanguageScore.toFixed(3)),
    popularityFreshness: Number(popularityFreshnessScore.toFixed(3)),
    total: Number(total.toFixed(4)),
    matchedGenres,
    matchedActors,
    matchedDirectors,
    matchedTags,
    matchedLanguages: sharedLangs,
  };

  return {
    movie: candidate,
    score: breakdown.total,
    breakdown,
    explanation: buildRecommendationExplanation(candidate, breakdown, anchor),
    anchorMovie: anchor,
  };
}

function isHiddenOrNegative(movieId: string, profile: UserTasteProfile): boolean {
  return (
    profile.notInterestedMovieIds.includes(movieId) ||
    profile.dislikedMovieIds.includes(movieId)
  );
}

/**
 * Produces all 7 independently curated, deduplicated discovery shelves.
 */
export function generateDiscoverySections(
  movies: EnrichedMovie[],
  profile: UserTasteProfile,
  activities: UserActivity[],
  weights: RecommendationWeights = RECOMMENDATION_WEIGHTS
): DiscoverySectionsResult {
  const eligible = movies.filter((m) => !isHiddenOrNegative(m.id, profile));
  const allScored = eligible
    .map((movie) => scoreMovieForProfile(movie, profile, weights))
    .sort((a, b) => b.score - a.score);

  // A. PICKED FOR YOU (exclude completed titles when enough uncompleted titles exist)
  const uncompletedScored = allScored.filter(
    (rec) => !profile.completedMovieIds.includes(rec.movie.id)
  );
  const pickedForYou = (uncompletedScored.length >= 6 ? uncompletedScored : allScored).slice(0, 8);
  const pickedIds = new Set(pickedForYou.slice(0, 4).map((r) => r.movie.id));

  // B. BECAUSE YOU WATCHED
  let anchorMovie: EnrichedMovie | null = null;
  const movieMap = new Map(movies.map((m) => [m.id, m]));

  // Prefer the most recent completed or positively rated/watched title as anchor
  const anchorActivity = activities.find(
    (a) =>
      (a.actionType === 'completed' ||
        a.actionType === 'rated_positive' ||
        a.actionType === 'favorite_added' ||
        a.actionType === 'watch_progress') &&
      movieMap.has(a.movieId) &&
      !isHiddenOrNegative(a.movieId, profile)
  );

  if (anchorActivity) {
    anchorMovie = movieMap.get(anchorActivity.movieId) ?? null;
  } else if (profile.positiveAnchorIds.length > 0) {
    anchorMovie = movieMap.get(profile.positiveAnchorIds[0]) ?? null;
  } else {
    anchorMovie = allScored[0]?.movie ?? eligible[0] ?? null;
  }

  const becauseYouWatchedItems = anchorMovie
    ? eligible
        .filter((m) => m.id !== anchorMovie!.id && !profile.completedMovieIds.includes(m.id))
        .map((m) => scoreMovieSimilarity(m, anchorMovie!, profile, weights))
        .sort((a, b) => b.score - a.score)
        .slice(0, 7)
    : [];

  // C. HIDDEN GEMS — strictly lower-popularity titles that still align with user preferences
  const hiddenGems = allScored
    .filter(
      (rec) =>
        rec.movie.popularityScore <= 0.74 &&
        !profile.completedMovieIds.includes(rec.movie.id)
    )
    .sort((a, b) => {
      const tasteA = a.score - a.breakdown.popularityFreshness * weights.popularityFreshness;
      const tasteB = b.score - b.breakdown.popularityFreshness * weights.popularityFreshness;
      return tasteB - tasteA;
    })
    .slice(0, 6);

  // D. YOUR FAVORITE GENRES
  const topGenreIds = profile.topGenres.slice(0, 2).map((g) => g.id as GenreId);
  const effectiveGenreIds: GenreId[] =
    topGenreIds.length > 0 ? topGenreIds : ['drama', 'thriller'];

  const favoriteGenreItems = allScored
    .filter((rec) => rec.movie.genres.some((g) => effectiveGenreIds.includes(g)))
    .sort((a, b) => {
      // Slightly prefer items not already leading Picked For You if plenty exist
      const dupPenaltyA = pickedIds.has(a.movie.id) ? 0.06 : 0;
      const dupPenaltyB = pickedIds.has(b.movie.id) ? 0.06 : 0;
      return b.score - dupPenaltyB - (a.score - dupPenaltyA);
    })
    .slice(0, 8);

  // E. TRENDING FOR YOU — blend catalog popularity/trending with personal match
  const trendingForYou = allScored
    .map((rec) => {
      const trendingBoost = rec.movie.trending ? 0.14 : 0;
      const blended = rec.movie.popularityScore * 0.45 + rec.score * 0.55 + trendingBoost;
      return { rec, blended };
    })
    .sort((a, b) => b.blended - a.blended)
    .map((entry) => entry.rec)
    .slice(0, 8);

  // F. NEW FOR YOUR TASTE — newer releases / recently added ranked by taste match
  const newForYourTaste = allScored
    .filter((rec) => rec.movie.year >= 2022 || rec.movie.recentlyAdded)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8);

  // G. DISCOVER SOMETHING DIFFERENT — outside user's top 2 genres, bridged by secondary tags/acclaim
  const dominantGenres = new Set<GenreId>(profile.topGenres.slice(0, 2).map((g) => g.id as GenreId));
  const differentCandidates = allScored.filter((rec) => {
    if (profile.completedMovieIds.includes(rec.movie.id)) return false;
    if (dominantGenres.size === 0) {
      return rec.movie.region !== 'international' || rec.movie.genres.includes('documentary');
    }
    return !rec.movie.genres.some((g) => dominantGenres.has(g));
  });

  const discoverSomethingDifferent = (
    differentCandidates.length >= 2
      ? differentCandidates
      : allScored.filter((rec) => !dominantGenres.has(rec.movie.genres[0]))
  )
    .sort((a, b) => {
      const bridgeA =
        a.breakdown.tag * 0.45 +
        a.breakdown.countryLanguage * 0.25 +
        Number.parseFloat(a.movie.imdbScore) / 10 * 0.3;
      const bridgeB =
        b.breakdown.tag * 0.45 +
        b.breakdown.countryLanguage * 0.25 +
        Number.parseFloat(b.movie.imdbScore) / 10 * 0.3;
      return bridgeB - bridgeA;
    })
    .slice(0, 7);

  return {
    pickedForYou,
    becauseYouWatched: {
      anchorMovie,
      items: becauseYouWatchedItems,
    },
    hiddenGems,
    favoriteGenres: {
      genres: effectiveGenreIds,
      items: favoriteGenreItems,
    },
    trendingForYou,
    newForYourTaste,
    discoverSomethingDifferent,
  };
}

/**
 * Ranks catalog titles for a selected FENZO Mood blended with the user's personal taste profile.
 */
export function rankMoviesForMood(
  movies: EnrichedMovie[],
  profile: UserTasteProfile,
  moodId: MoodId,
  filterType: 'all' | 'movie' | 'series' = 'all',
  weights: RecommendationWeights = RECOMMENDATION_WEIGHTS
): ScoredRecommendation[] {
  const mood = MOOD_DEFINITIONS.find((m) => m.id === moodId);
  if (!mood) return [];

  return movies
    .filter((m) => !isHiddenOrNegative(m.id, profile))
    .filter((m) => (filterType === 'all' ? true : m.type === filterType))
    .map((movie) => {
      const baseRec = scoreMovieForProfile(movie, profile, weights);
      const moodGenreHits = movie.genres.filter((g) => mood.genres.includes(g)).length;
      const moodTagHits = movie.tags.filter((t) => mood.tags.includes(t)).length;

      const moodMatchScore = clamp01(
        (moodGenreHits / Math.max(1, Math.min(2, mood.genres.length))) * 0.6 +
          (moodTagHits / Math.max(1, Math.min(2, mood.tags.length))) * 0.4
      );

      const combinedScore = Number((moodMatchScore * 0.68 + clamp01(baseRec.score) * 0.32).toFixed(4));

      return {
        ...baseRec,
        score: combinedScore,
        explanation:
          moodGenreHits > 0 || moodTagHits > 0
            ? {
                en: `Matches ${mood.title.en} via ${movie.genres
                  .slice(0, 2)
                  .map((g) => g.toUpperCase())
                  .join(' / ')} tone.`,
                ar: `يتوافق مع مزاج ${mood.title.ar} عبر طابعه السينمائي.`,
                fa: `هماهنگ با حال‌وهوای ${mood.title.fa} و فضای اثر.`,
              }
            : baseRec.explanation,
      };
    })
    .filter((rec) => {
      const moodGenreHits = rec.movie.genres.some((g) => mood.genres.includes(g));
      const moodTagHits = rec.movie.tags.some((t) => mood.tags.includes(t));
      return moodGenreHits || moodTagHits;
    })
    .sort((a, b) => b.score - a.score);
}
