import { useCallback, useEffect, useMemo, useState } from 'react';
import { GenreId, WatchProgress } from '../../../types/streaming';
import { getEnrichedCatalog } from '../data/movieMetadata';
import { smartDiscoveryService } from '../services/smartDiscoveryService';
import {
  ActivityActionType,
  DiscoveryPreferences,
  DiscoverySectionsResult,
  EnrichedMovie,
  MoodId,
  ScoredRecommendation,
  UserActivity,
  UserTasteProfile,
} from '../types';
import { createDefaultPreferences } from '../services/storageAdapter';

interface UseSmartDiscoveryOptions {
  userId: string;
  watchlistIds: string[];
  progressMap: Record<string, WatchProgress>;
  isDefaultActiveUser?: boolean;
}

export function useSmartDiscovery({
  userId,
  watchlistIds,
  progressMap,
  isDefaultActiveUser = true,
}: UseSmartDiscoveryOptions) {
  const movies = useMemo<EnrichedMovie[]>(() => getEnrichedCatalog(), []);

  const [activities, setActivities] = useState<UserActivity[]>([]);
  const [preferences, setPreferences] = useState<DiscoveryPreferences>(() =>
    createDefaultPreferences(userId)
  );
  const [profile, setProfile] = useState<UserTasteProfile | null>(null);
  const [sections, setSections] = useState<DiscoverySectionsResult | null>(null);
  const [selectedMood, setSelectedMood] = useState<MoodId>('mystery-suspense');
  const [moodFilter, setMoodFilter] = useState<'all' | 'movie' | 'series'>('all');
  const [moodResults, setMoodResults] = useState<ScoredRecommendation[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const effectiveWatchlist = useMemo(
    () => (isDefaultActiveUser ? watchlistIds : []),
    [isDefaultActiveUser, watchlistIds]
  );

  const effectiveProgress = useMemo(
    () => (isDefaultActiveUser ? progressMap : {}),
    [isDefaultActiveUser, progressMap]
  );

  const refreshRecommendations = useCallback(async () => {
    try {
      setError(null);
      const [loadedActivities, loadedPrefs, computed] = await Promise.all([
        smartDiscoveryService.getUserActivities(userId),
        smartDiscoveryService.getUserPreferences(userId),
        smartDiscoveryService.getRecommendations(userId, {
          watchlistIds: effectiveWatchlist,
          progressMap: effectiveProgress,
        }),
      ]);

      setActivities(loadedActivities);
      setPreferences(loadedPrefs);
      setProfile(computed.profile);
      setSections(computed.sections);

      const moodRanked = await smartDiscoveryService.getMoodRecommendations(
        userId,
        selectedMood,
        moodFilter,
        {
          watchlistIds: effectiveWatchlist,
          progressMap: effectiveProgress,
        }
      );
      setMoodResults(moodRanked);
    } catch {
      setError('Unable to compute personalized recommendations right now.');
    } finally {
      setLoading(false);
    }
  }, [userId, effectiveWatchlist, effectiveProgress, selectedMood, moodFilter]);

  useEffect(() => {
    setLoading(true);
    void refreshRecommendations();
  }, [refreshRecommendations]);

  const recordActivity = useCallback(
    async (
      movieId: string,
      actionType: ActivityActionType,
      metadata?: UserActivity['metadata']
    ) => {
      await smartDiscoveryService.recordActivity(userId, {
        movieId,
        actionType,
        metadata,
      });
      await refreshRecommendations();
    },
    [userId, refreshRecommendations]
  );

  const saveOnboarding = useCallback(
    async (input: {
      favoriteGenres: GenreId[];
      favoriteActors: string[];
      preferredLanguages: string[];
    }) => {
      await smartDiscoveryService.updateUserPreferences(userId, {
        favoriteGenres: input.favoriteGenres,
        favoriteActors: input.favoriteActors,
        preferredLanguages: input.preferredLanguages,
        onboardingCompleted: true,
        onboardingSkipped: false,
      });
      await refreshRecommendations();
    },
    [userId, refreshRecommendations]
  );

  const skipOnboarding = useCallback(async () => {
    await smartDiscoveryService.updateUserPreferences(userId, {
      onboardingSkipped: true,
    });
    await refreshRecommendations();
  }, [userId, refreshRecommendations]);

  const selectMood = useCallback((mood: MoodId) => {
    setSelectedMood(mood);
  }, []);

  const resetUserData = useCallback(async () => {
    await smartDiscoveryService.clearUserDiscoveryData(userId);
    await refreshRecommendations();
  }, [userId, refreshRecommendations]);

  const getSimilarForMovie = useCallback(
    async (movieId: string): Promise<ScoredRecommendation[]> => {
      return smartDiscoveryService.getSimilarMovies(movieId, userId, {
        watchlistIds: effectiveWatchlist,
        progressMap: effectiveProgress,
      });
    },
    [userId, effectiveWatchlist, effectiveProgress]
  );

  return {
    movies,
    activities,
    preferences,
    profile,
    sections,
    selectedMood,
    moodFilter,
    moodResults,
    loading,
    error,
    setMoodFilter,
    selectMood,
    recordActivity,
    saveOnboarding,
    skipOnboarding,
    resetUserData,
    getSimilarForMovie,
    refreshRecommendations,
  };
}
