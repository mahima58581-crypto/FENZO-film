import { getEnrichedCatalog } from '../data/movieMetadata';
import { RECOMMENDATION_WEIGHTS } from '../engine/config';
import {
  generateDiscoverySections,
  rankMoviesForMood,
  scoreMovieSimilarity,
} from '../engine/recommendationEngine';
import { buildUserTasteProfile } from '../engine/tasteAnalyzer';
import {
  DiscoveryContextInput,
  DiscoveryPreferences,
  DiscoverySectionsResult,
  EnrichedMovie,
  MoodId,
  ScoredRecommendation,
  SmartDiscoveryService,
  UserActivity,
  UserTasteProfile,
} from '../types';
import { ActivityTracker } from './activityTracker';
import { DiscoveryStorageAdapter, defaultStorageAdapter } from './storageAdapter';

/**
 * Local implementation of SmartDiscoveryService backed by catalog metadata and
 * validated localStorage persistence.
 *
 * Clean async contract designed to be swapped directly with a NestJS REST/GraphQL client
 * without changing hooks or UI components.
 */
export class LocalSmartDiscoveryService implements SmartDiscoveryService {
  private readonly activityTracker: ActivityTracker;

  constructor(private readonly storage: DiscoveryStorageAdapter = defaultStorageAdapter) {
    this.activityTracker = new ActivityTracker(storage);
  }

  async getMovies(): Promise<EnrichedMovie[]> {
    return getEnrichedCatalog();
  }

  async getUserActivities(userId: string): Promise<UserActivity[]> {
    return this.activityTracker.getActivities(userId);
  }

  async recordActivity(
    userId: string,
    activity: Omit<UserActivity, 'id' | 'userId' | 'timestamp'> & { timestamp?: number }
  ): Promise<UserActivity[]> {
    return this.activityTracker.record(userId, activity);
  }

  async getUserPreferences(userId: string): Promise<DiscoveryPreferences> {
    return this.storage.readPreferences(userId);
  }

  async updateUserPreferences(
    userId: string,
    patch: Partial<Omit<DiscoveryPreferences, 'userId'>>
  ): Promise<DiscoveryPreferences> {
    const current = this.storage.readPreferences(userId);
    const updated: DiscoveryPreferences = {
      ...current,
      ...patch,
      userId,
      updatedAt: Date.now(),
    };
    this.storage.writePreferences(userId, updated);
    return updated;
  }

  async getUserTasteProfile(
    userId: string,
    context: DiscoveryContextInput = {}
  ): Promise<UserTasteProfile> {
    const movies = await this.getMovies();
    const activities = this.activityTracker.getActivities(userId);
    const preferences = this.storage.readPreferences(userId);

    return buildUserTasteProfile(
      userId,
      movies,
      activities,
      preferences,
      context.watchlistIds ?? [],
      context.progressMap ?? {}
    );
  }

  async getRecommendations(
    userId: string,
    context: DiscoveryContextInput = {}
  ): Promise<{
    profile: UserTasteProfile;
    sections: DiscoverySectionsResult;
  }> {
    const movies = await this.getMovies();
    const activities = this.activityTracker.getActivities(userId);
    const preferences = this.storage.readPreferences(userId);

    const profile = buildUserTasteProfile(
      userId,
      movies,
      activities,
      preferences,
      context.watchlistIds ?? [],
      context.progressMap ?? {}
    );

    const sections = generateDiscoverySections(movies, profile, activities, RECOMMENDATION_WEIGHTS);
    return { profile, sections };
  }

  async getMoodRecommendations(
    userId: string,
    moodId: MoodId,
    filterType: 'all' | 'movie' | 'series' = 'all',
    context: DiscoveryContextInput = {}
  ): Promise<ScoredRecommendation[]> {
    const movies = await this.getMovies();
    const profile = await this.getUserTasteProfile(userId, context);
    return rankMoviesForMood(movies, profile, moodId, filterType, RECOMMENDATION_WEIGHTS);
  }

  async getSimilarMovies(
    movieId: string,
    userId?: string,
    context: DiscoveryContextInput = {}
  ): Promise<ScoredRecommendation[]> {
    const movies = await this.getMovies();
    const anchor = movies.find((m) => m.id === movieId);
    if (!anchor) return [];

    const profile = userId ? await this.getUserTasteProfile(userId, context) : undefined;

    return movies
      .filter((m) => m.id !== anchor.id)
      .filter(
        (m) =>
          !profile ||
          (!profile.notInterestedMovieIds.includes(m.id) &&
            !profile.dislikedMovieIds.includes(m.id))
      )
      .map((candidate) => scoreMovieSimilarity(candidate, anchor, profile, RECOMMENDATION_WEIGHTS))
      .sort((a, b) => b.score - a.score)
      .slice(0, 8);
  }

  async clearUserDiscoveryData(userId: string): Promise<void> {
    this.storage.clearUser(userId);
  }
}

export const smartDiscoveryService: SmartDiscoveryService = new LocalSmartDiscoveryService();
