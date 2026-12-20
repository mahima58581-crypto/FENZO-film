import { useCallback, useEffect, useRef, useState } from 'react';
import { GenreId, MediaItem, WatchProgress } from '../../../types/streaming';
import { RatingScore } from '../../ratings-reviews/models/ratingReviewModel';
import {
  ExplicitTastePreferences,
  RecommendationSectionsBundle,
  RecommendationServiceInterface,
  UserTasteProfileModel,
} from '../models/recommendationModel';
import { recommendationService } from '../services/recommendationService';
import {
  extractErrorStatusCode,
  isOfflineConnectionError,
} from '../../../utils/serverError';
import { useNetworkStatus } from '../../../hooks/useNetworkStatus';

interface UseRecommendationsParams {
  userId: string;
  catalog: MediaItem[];
  watchlistIds: string[];
  watchHistoryIds: string[];
  progressMap: Record<string, WatchProgress>;
  anchorMovieId?: string;
  ratingRevision?: number;
  userRatingsOverride?: Record<string, RatingScore>;
  service?: RecommendationServiceInterface;
}

const EMPTY_RATINGS_OVERRIDE: Record<string, RatingScore> = {};

export function useRecommendations({
  userId,
  catalog,
  watchlistIds,
  watchHistoryIds,
  progressMap,
  anchorMovieId,
  ratingRevision = 0,
  userRatingsOverride = EMPTY_RATINGS_OVERRIDE,
  service = recommendationService,
}: UseRecommendationsParams) {
  const [explicitPrefs, setExplicitPrefs] = useState<ExplicitTastePreferences | null>(null);
  const [profile, setProfile] = useState<UserTasteProfileModel | null>(null);
  const [sections, setSections] = useState<RecommendationSectionsBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [errorStatus, setErrorStatus] = useState<number | null>(null);
  const network = useNetworkStatus();
  const prevRecoveryCountRef = useRef(network.recoveryCount);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    setErrorStatus(null);
    try {
      const [prefs, bundle] = await Promise.all([
        service.getExplicitPreferences(userId),
        service.getRecommendationBundle(
          userId,
          {
            watchlistIds,
            watchHistoryIds,
            progressMap,
            userRatings: userRatingsOverride,
          },
          anchorMovieId,
          catalog
        ),
      ]);
      setExplicitPrefs(prefs);
      setProfile(bundle.profile);
      setSections(bundle.sections);
    } catch (err) {
      if (isOfflineConnectionError(err)) {
        void network.reportNetworkFailure(err);
      }
      setError(err instanceof Error ? err.message : 'Unable to compute recommendations.');
      setErrorStatus(extractErrorStatusCode(err));
    } finally {
      setLoading(false);
    }
  }, [
    userId,
    catalog,
    watchlistIds,
    watchHistoryIds,
    progressMap,
    anchorMovieId,
    ratingRevision,
    userRatingsOverride,
    service,
  ]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    if (network.recoveryCount > prevRecoveryCountRef.current) {
      prevRecoveryCountRef.current = network.recoveryCount;
      if (error && network.isOnline) {
        void refresh();
      }
    }
  }, [error, network.isOnline, network.recoveryCount, refresh]);

  const toggleFavoriteGenre = useCallback(
    async (genreId: GenreId) => {
      await service.toggleFavoriteGenre(userId, genreId);
      await refresh();
    },
    [userId, service, refresh]
  );

  const toggleFavoriteMovie = useCallback(
    async (movieId: string) => {
      await service.toggleFavoriteMovie(userId, movieId);
      await refresh();
    },
    [userId, service, refresh]
  );

  const excludeMovie = useCallback(
    async (movieId: string) => {
      await service.excludeMovie(userId, movieId);
      await refresh();
    },
    [userId, service, refresh]
  );

  const removeExclusion = useCallback(
    async (movieId: string) => {
      await service.removeMovieExclusion(userId, movieId);
      await refresh();
    },
    [userId, service, refresh]
  );

  const togglePreferredActor = useCallback(
    async (actorName: string) => {
      const current = await service.getExplicitPreferences(userId);
      const exists = current.preferredActors.includes(actorName);
      const next = exists
        ? current.preferredActors.filter((a) => a !== actorName)
        : [...current.preferredActors, actorName];
      await service.updateExplicitPreferences(userId, { preferredActors: next });
      await refresh();
    },
    [userId, service, refresh]
  );

  const togglePreferredDirector = useCallback(
    async (directorName: string) => {
      const current = await service.getExplicitPreferences(userId);
      const exists = current.preferredDirectors.includes(directorName);
      const next = exists
        ? current.preferredDirectors.filter((d) => d !== directorName)
        : [...current.preferredDirectors, directorName];
      await service.updateExplicitPreferences(userId, { preferredDirectors: next });
      await refresh();
    },
    [userId, service, refresh]
  );

  const clearTastePreferences = useCallback(async () => {
    await service.clearPreferences(userId);
    await refresh();
  }, [userId, service, refresh]);

  return {
    explicitPrefs,
    profile,
    sections,
    loading,
    error,
    errorStatus,
    refresh,
    toggleFavoriteGenre,
    toggleFavoriteMovie,
    excludeMovie,
    removeExclusion,
    togglePreferredActor,
    togglePreferredDirector,
    clearTastePreferences,
  };
}
