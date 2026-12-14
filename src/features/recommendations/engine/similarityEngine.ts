import { GenreId } from '../../../types/streaming';
import { MoodId, StoryCharacteristic } from '../../catalog/models/movieModel';
import {
  MatchedRecommendationFactors,
  RecommendedMovieItem,
  RichMovieRecord,
  UserTasteProfileModel,
} from '../models/recommendationModel';
import { isEligibleRecommendationCandidate } from '../utils/metadataNormalizer';
import { buildFactualExplanation } from './explanationBuilder';

function clamp01(val: number): number {
  return Math.max(0, Math.min(1, val));
}

/**
 * Content-based similarity scoring between two catalog items:
 * Considers genre, story themes, mood, tags, cast, director, language, country,
 * and optionally applies the user's preference/exclusion signals.
 */
export function scoreSimilarMovie(
  candidate: RichMovieRecord,
  anchor: RichMovieRecord,
  profile?: UserTasteProfileModel
): RecommendedMovieItem | null {
  if (candidate.id === anchor.id) return null;
  if (!isEligibleRecommendationCandidate(candidate)) return null;
  if (profile?.excludedMovieIds.includes(candidate.id)) return null;

  const matchedGenres: GenreId[] = candidate.genres.filter((g) => anchor.genres.includes(g));
  const genreScore =
    matchedGenres.length > 0
      ? clamp01(matchedGenres.length / Math.max(1, Math.min(3, new Set([...candidate.genres, ...anchor.genres]).size)))
      : 0;

  const matchedThemes: StoryCharacteristic[] = candidate.storyCharacteristics.filter((t) =>
    anchor.storyCharacteristics.includes(t)
  );
  const themeScore =
    matchedThemes.length > 0
      ? clamp01(matchedThemes.length / Math.max(1, anchor.storyCharacteristics.length))
      : 0;

  const matchedMoods: MoodId[] = candidate.moods.filter((m) => anchor.moods.includes(m));
  const moodScore =
    matchedMoods.length > 0
      ? clamp01(matchedMoods.length / Math.max(1, anchor.moods.length))
      : 0;

  const anchorTagSet = new Set(anchor.tags);
  const matchedTags = candidate.tags.filter((t) => anchorTagSet.has(t));
  const tagScore =
    matchedTags.length > 0
      ? clamp01(matchedTags.length / Math.max(2, Math.min(4, anchor.tags.length)))
      : 0;

  const anchorActors = new Set(anchor.cast.map((c) => c.name.en.toLowerCase()));
  const matchedActors = candidate.cast
    .filter((c) => anchorActors.has(c.name.en.toLowerCase()))
    .map((c) => c.name.en);
  const actorScore = matchedActors.length > 0 ? clamp01(matchedActors.length / 2) : 0;

  const sameDirector =
    Boolean(anchor.director?.en) &&
    candidate.director?.en?.toLowerCase() === anchor.director.en.toLowerCase();
  const matchedDirectors = sameDirector ? [candidate.director.en] : [];
  const directorScore = sameDirector ? 1 : 0;

  const matchedLanguages = candidate.languages.filter((l) => anchor.languages.includes(l));
  const matchedCountries = candidate.countries.filter((c) => anchor.countries.includes(c));
  const localeScore = clamp01(
    (matchedLanguages.length * 0.65 + matchedCountries.length * 0.35) / 1.2
  );

  // Content similarity weights sum to 1.00
  let total =
    genreScore * 0.30 +
    themeScore * 0.16 +
    moodScore * 0.14 +
    tagScore * 0.14 +
    actorScore * 0.10 +
    directorScore * 0.10 +
    localeScore * 0.06;

  // Apply user preference alignment / penalties
  if (profile && profile.hasPreferences) {
    let prefBonus = 0;
    for (const g of candidate.genres) {
      prefBonus += (profile.genreWeights[g] ?? 0) * 0.06;
    }
    if (profile.excludedGenres.some((eg) => candidate.genres.includes(eg))) {
      total -= 0.75;
    }
    if (profile.dislikedMovieIds.includes(candidate.id)) {
      total -= 0.85;
    }
    if (profile.completedMovieIds.includes(candidate.id)) {
      total -= 0.15;
    }
    total += Math.max(-0.2, Math.min(0.18, prefBonus));
  }

  const matchedFactors: MatchedRecommendationFactors = {
    genres: matchedGenres,
    themes: matchedThemes,
    moods: matchedMoods,
    tags: matchedTags,
    actors: matchedActors,
    directors: matchedDirectors,
    languages: matchedLanguages,
    countries: matchedCountries,
  };

  return {
    movie: candidate,
    score: Number(total.toFixed(4)),
    explanation: buildFactualExplanation(candidate, matchedFactors, {
      anchorMovie: anchor,
      isFallbackDiscovery: false,
    }),
    anchorMovie: anchor,
    isFallbackDiscovery: false,
  };
}

/**
 * Scores a candidate movie directly against the user's taste profile.
 */
export function scoreMovieForTasteProfile(
  candidate: RichMovieRecord,
  profile: UserTasteProfileModel
): RecommendedMovieItem | null {
  if (!isEligibleRecommendationCandidate(candidate)) return null;
  if (profile.excludedMovieIds.includes(candidate.id)) return null;

  const matchedGenres: GenreId[] = [];
  let genreSum = 0;
  let hasExcludedGenre = false;

  for (const genreId of candidate.genres) {
    if (profile.excludedGenres.includes(genreId)) {
      hasExcludedGenre = true;
    }
    const w = profile.genreWeights[genreId] ?? 0;
    if (w > 0.1) matchedGenres.push(genreId);
    genreSum += w;
  }
  const genreScore =
    candidate.genres.length > 0 ? clamp01(genreSum / Math.max(1.2, candidate.genres.length)) : 0;

  const matchedActors: string[] = [];
  let actorSum = 0;
  for (const member of candidate.cast) {
    const w = profile.actorWeights[member.name.en.toLowerCase()] ?? 0;
    if (w > 0.14) matchedActors.push(member.name.en);
    actorSum += Math.max(0, w);
  }
  const actorScore = clamp01(actorSum / 1.2);

  const matchedDirectors: string[] = [];
  const dirW = candidate.director?.en
    ? profile.directorWeights[candidate.director.en.toLowerCase()] ?? 0
    : 0;
  if (dirW > 0.14 && candidate.director?.en) {
    matchedDirectors.push(candidate.director.en);
  }
  const directorScore = clamp01(dirW);

  const matchedThemes: StoryCharacteristic[] = [];
  let themeSum = 0;
  for (const theme of candidate.storyCharacteristics) {
    const w = profile.themeWeights[theme] ?? 0;
    if (w > 0.12) matchedThemes.push(theme);
    themeSum += Math.max(0, w);
  }
  const themeScore =
    candidate.storyCharacteristics.length > 0
      ? clamp01(themeSum / Math.min(2, candidate.storyCharacteristics.length))
      : 0;

  const matchedMoods: MoodId[] = [];
  let moodSum = 0;
  for (const mood of candidate.moods) {
    const w = profile.moodWeights[mood] ?? 0;
    if (w > 0.12) matchedMoods.push(mood);
    moodSum += Math.max(0, w);
  }
  const moodScore =
    candidate.moods.length > 0 ? clamp01(moodSum / Math.min(2, candidate.moods.length)) : 0;

  const matchedTags: string[] = [];
  let tagSum = 0;
  for (const tag of candidate.tags) {
    const w = profile.tagWeights[tag] ?? 0;
    if (w > 0.12) matchedTags.push(tag);
    tagSum += Math.max(0, w);
  }
  const tagScore =
    candidate.tags.length > 0 ? clamp01(tagSum / Math.min(3, candidate.tags.length)) : 0;

  const matchedLanguages = candidate.languages.filter(
    (l) => (profile.languageWeights[l.toLowerCase()] ?? 0) > 0.12
  );
  const matchedCountries = candidate.countries.filter(
    (c) => (profile.countryWeights[c.toLowerCase()] ?? 0) > 0.12
  );
  const localeScore = clamp01(
    (matchedLanguages.length * 0.65 + matchedCountries.length * 0.35) / 1.2
  );

  const imdbFloat = Number.parseFloat(candidate.imdbScore);
  const acclaimScore = Number.isFinite(imdbFloat) ? clamp01((imdbFloat - 6.0) / 3.5) : 0.4;

  let total = profile.hasPreferences
    ? genreScore * 0.31 +
      themeScore * 0.16 +
      moodScore * 0.13 +
      tagScore * 0.12 +
      actorScore * 0.10 +
      directorScore * 0.10 +
      localeScore * 0.04 +
      acclaimScore * 0.04
    : acclaimScore * 0.75 + (candidate.trending ? 0.15 : 0) + (candidate.recentlyAdded ? 0.1 : 0);

  if (hasExcludedGenre) {
    total -= 0.9;
  }
  if (profile.dislikedMovieIds.includes(candidate.id)) {
    total -= 1.0;
  }
  if (profile.completedMovieIds.includes(candidate.id)) {
    total -= 0.28;
  }

  const matchedFactors: MatchedRecommendationFactors = {
    genres: matchedGenres,
    themes: matchedThemes,
    moods: matchedMoods,
    tags: matchedTags,
    actors: matchedActors,
    directors: matchedDirectors,
    languages: matchedLanguages,
    countries: matchedCountries,
  };

  return {
    movie: candidate,
    score: Number(total.toFixed(4)),
    explanation: buildFactualExplanation(candidate, matchedFactors, {
      isFallbackDiscovery: !profile.hasPreferences,
    }),
    isFallbackDiscovery: !profile.hasPreferences,
  };
}
