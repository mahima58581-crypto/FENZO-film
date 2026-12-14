import { GenreId } from '../../../types/streaming';
import {
  RecommendationSectionsBundle,
  RecommendedMovieItem,
  RichMovieRecord,
  UserTasteProfileModel,
} from '../models/recommendationModel';
import { isEligibleRecommendationCandidate } from '../utils/metadataNormalizer';
import { scoreMovieForTasteProfile, scoreSimilarMovie } from './similarityEngine';

function deduplicateItems(items: RecommendedMovieItem[]): RecommendedMovieItem[] {
  const seen = new Set<string>();
  const result: RecommendedMovieItem[] = [];
  for (const item of items) {
    if (!seen.has(item.movie.id)) {
      seen.add(item.movie.id);
      result.push(item);
    }
  }
  return result;
}

export function getSimilarMoviesForAnchor(
  movies: RichMovieRecord[],
  anchorMovieId: string,
  profile?: UserTasteProfileModel,
  limit = 8
): RecommendedMovieItem[] {
  if (!movies.length || !anchorMovieId) return [];
  const anchor = movies.find((m) => m.id === anchorMovieId);
  if (!anchor || !anchor.hasRequiredMetadata) return [];

  const scored: RecommendedMovieItem[] = [];
  for (const candidate of movies) {
    const item = scoreSimilarMovie(candidate, anchor, profile);
    if (item && item.score > 0.04) {
      scored.push(item);
    }
  }

  return deduplicateItems(scored)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

/**
 * Generates all 6 modular recommendation sections:
 * - Picked For You
 * - Similar Movies (when anchorMovieId provided)
 * - Because You Watched
 * - Based on Your Favorite Genres
 * - More Like Your Favorites
 * - Discover Something New
 */
export function buildRecommendationSections(
  movies: RichMovieRecord[],
  profile: UserTasteProfileModel,
  anchorMovieId?: string
): RecommendationSectionsBundle {
  const eligibleMovies = movies.filter(
    (m) =>
      isEligibleRecommendationCandidate(m) &&
      !profile.excludedMovieIds.includes(m.id)
  );

  if (eligibleMovies.length === 0) {
    return {
      pickedForYou: [],
      similarMovies: [],
      becauseYouWatched: { anchorMovie: null, items: [] },
      basedOnFavoriteGenres: { genres: [], items: [] },
      moreLikeYourFavorites: { anchorMovies: [], items: [] },
      discoverSomethingNew: [],
    };
  }

  const scoredAll = deduplicateItems(
    eligibleMovies
      .map((m) => scoreMovieForTasteProfile(m, profile))
      .filter((r): r is RecommendedMovieItem => Boolean(r))
      .filter((r) => !profile.dislikedMovieIds.includes(r.movie.id))
  ).sort((a, b) => b.score - a.score);

  // 1. Picked For You (uncompleted preferred when sufficient candidates exist; safe fallback for new users)
  const uncompleted = scoredAll.filter((r) => !profile.completedMovieIds.includes(r.movie.id));
  const pickedForYou = (uncompleted.length >= 4 ? uncompleted : scoredAll).slice(0, 8);

  // 2. Similar Movies (for current movie details page)
  const similarMovies = anchorMovieId
    ? getSimilarMoviesForAnchor(eligibleMovies, anchorMovieId, profile, 8)
    : [];

  // 3. Because You Watched (requires real completed, partial, or rated positive watch anchor)
  const movieMap = new Map(eligibleMovies.map((m) => [m.id, m]));
  const watchedAnchorId =
    profile.completedMovieIds.find((id) => movieMap.has(id) && !profile.dislikedMovieIds.includes(id)) ||
    profile.partiallyWatchedIds.find((id) => movieMap.has(id) && !profile.dislikedMovieIds.includes(id)) ||
    profile.positiveAnchorIds.find((id) => movieMap.has(id));

  const becauseAnchor = watchedAnchorId ? movieMap.get(watchedAnchorId) ?? null : null;
  const becauseItems = becauseAnchor
    ? getSimilarMoviesForAnchor(
        eligibleMovies.filter(
          (m) => m.id === becauseAnchor.id || !profile.completedMovieIds.includes(m.id)
        ),
        becauseAnchor.id,
        profile,
        8
      )
    : [];

  // 4. Based on Your Favorite Genres
  const topGenreIds: GenreId[] = profile.preferredGenres
    .slice(0, 3)
    .map((g) => g.id as GenreId)
    .filter((g) => !profile.excludedGenres.includes(g));

  const basedOnFavoriteGenresItems =
    topGenreIds.length > 0
      ? scoredAll
          .filter((r) => r.movie.genres.some((g) => topGenreIds.includes(g)))
          .slice(0, 8)
      : [];

  // 5. More Like Your Favorites (anchors: explicit favorites + 7+/10 positive ratings)
  const favoriteAnchorIds = Array.from(
    new Set([
      ...profile.favoriteMovieIds,
      ...profile.positiveRatings.map((r) => r.movieId),
    ])
  ).filter((id) => movieMap.has(id));

  const favoriteAnchors = favoriteAnchorIds
    .map((id) => movieMap.get(id)!)
    .slice(0, 3);

  let moreLikeFavoritesItems: RecommendedMovieItem[] = [];
  if (favoriteAnchors.length > 0) {
    const favoriteIdSet = new Set(favoriteAnchorIds);
    const candidatePool = eligibleMovies.filter(
      (m) => !favoriteIdSet.has(m.id) && !profile.dislikedMovieIds.includes(m.id)
    );
    const bestMatchByCandidate = new Map<string, RecommendedMovieItem>();

    for (const anchor of favoriteAnchors) {
      for (const candidate of candidatePool) {
        const sim = scoreSimilarMovie(candidate, anchor, profile);
        if (!sim || sim.score <= 0.05) continue;
        const existing = bestMatchByCandidate.get(candidate.id);
        if (!existing || sim.score > existing.score) {
          bestMatchByCandidate.set(candidate.id, sim);
        }
      }
    }

    moreLikeFavoritesItems = Array.from(bestMatchByCandidate.values())
      .sort((a, b) => b.score - a.score)
      .slice(0, 8);
  }

  // 6. Discover Something New (outside user's dominant top 2 genres, uncompleted, or diverse picks for new users)
  const dominantGenres = new Set<GenreId>(
    profile.preferredGenres.slice(0, 2).map((g) => g.id as GenreId)
  );
  const pickedTopIds = new Set(pickedForYou.slice(0, 4).map((r) => r.movie.id));

  const discoverCandidates = scoredAll.filter((r) => {
    if (profile.completedMovieIds.includes(r.movie.id)) return false;
    if (dominantGenres.size === 0) {
      return !pickedTopIds.has(r.movie.id);
    }
    return !r.movie.genres.some((g) => dominantGenres.has(g));
  });

  const discoverSomethingNew = (
    discoverCandidates.length > 0
      ? discoverCandidates
      : scoredAll.filter((r) => !pickedTopIds.has(r.movie.id))
  )
    .slice(0, 8)
    .map((r) => ({ ...r, isFallbackDiscovery: !profile.hasPreferences }));

  return {
    pickedForYou,
    similarMovies,
    becauseYouWatched: {
      anchorMovie: becauseAnchor,
      items: becauseItems,
    },
    basedOnFavoriteGenres: {
      genres: topGenreIds,
      items: basedOnFavoriteGenresItems,
    },
    moreLikeYourFavorites: {
      anchorMovies: favoriteAnchors,
      items: moreLikeFavoritesItems,
    },
    discoverSomethingNew,
  };
}
