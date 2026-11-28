import { GenreId } from '../../../types/streaming';
import { ActivityActionType, DiscoveryPreferences, UserActivity } from '../types';

const STORAGE_PREFIX = 'fenzo_smart_discovery_v1';

const VALID_ACTIONS = new Set<ActivityActionType>([
  'details_opened',
  'favorite_added',
  'watchlist_added',
  'watchlist_removed',
  'completed',
  'skipped',
  'rated_positive',
  'rated_negative',
  'not_interested',
  'watch_progress',
]);

const VALID_GENRES = new Set<GenreId>([
  'action',
  'comedy',
  'drama',
  'horror',
  'romance',
  'adventure',
  'sci-fi',
  'thriller',
  'animation',
  'documentary',
  'fantasy',
  'crime',
  'historical',
  'family',
  'mystery',
]);

export interface DiscoveryStorageAdapter {
  readActivities(userId: string): UserActivity[];
  writeActivities(userId: string, activities: UserActivity[]): void;
  readPreferences(userId: string): DiscoveryPreferences;
  writePreferences(userId: string, prefs: DiscoveryPreferences): void;
  clearUser(userId: string): void;
}

function sanitizeUserId(userId: string): string {
  return (userId || 'guest-viewer').trim().toLowerCase().replace(/[^a-z0-9@._-]/g, '_');
}

function activitiesKey(userId: string): string {
  return `${STORAGE_PREFIX}:${sanitizeUserId(userId)}:activities`;
}

function preferencesKey(userId: string): string {
  return `${STORAGE_PREFIX}:${sanitizeUserId(userId)}:prefs`;
}

export function createDefaultPreferences(userId: string): DiscoveryPreferences {
  return {
    userId: sanitizeUserId(userId),
    favoriteGenres: [],
    favoriteActors: [],
    preferredLanguages: [],
    onboardingCompleted: false,
    onboardingSkipped: false,
    updatedAt: 0,
  };
}

function validateActivityRecord(raw: unknown, expectedUserId: string): UserActivity | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Partial<UserActivity>;
  if (
    typeof candidate.id !== 'string' ||
    typeof candidate.movieId !== 'string' ||
    typeof candidate.actionType !== 'string' ||
    !VALID_ACTIONS.has(candidate.actionType as ActivityActionType) ||
    typeof candidate.timestamp !== 'number' ||
    !Number.isFinite(candidate.timestamp)
  ) {
    return null;
  }

  return {
    id: candidate.id,
    userId: typeof candidate.userId === 'string' ? candidate.userId : expectedUserId,
    movieId: candidate.movieId,
    actionType: candidate.actionType as ActivityActionType,
    timestamp: candidate.timestamp,
    metadata:
      candidate.metadata && typeof candidate.metadata === 'object'
        ? {
            progressPercent:
              typeof candidate.metadata.progressPercent === 'number'
                ? candidate.metadata.progressPercent
                : undefined,
            source:
              typeof candidate.metadata.source === 'string' ? candidate.metadata.source : undefined,
            moodId: candidate.metadata.moodId,
          }
        : undefined,
  };
}

function validatePreferencesRecord(raw: unknown, expectedUserId: string): DiscoveryPreferences {
  const fallback = createDefaultPreferences(expectedUserId);
  if (!raw || typeof raw !== 'object') return fallback;
  const candidate = raw as Partial<DiscoveryPreferences>;

  const favoriteGenres = Array.isArray(candidate.favoriteGenres)
    ? candidate.favoriteGenres.filter(
        (g): g is GenreId => typeof g === 'string' && VALID_GENRES.has(g as GenreId)
      )
    : [];

  const favoriteActors = Array.isArray(candidate.favoriteActors)
    ? candidate.favoriteActors.filter((a): a is string => typeof a === 'string' && a.trim().length > 0)
    : [];

  const preferredLanguages = Array.isArray(candidate.preferredLanguages)
    ? candidate.preferredLanguages.filter(
        (l): l is string => typeof l === 'string' && l.trim().length > 0
      )
    : [];

  return {
    userId: sanitizeUserId(expectedUserId),
    favoriteGenres: Array.from(new Set(favoriteGenres)),
    favoriteActors: Array.from(new Set(favoriteActors)),
    preferredLanguages: Array.from(new Set(preferredLanguages)),
    onboardingCompleted: Boolean(candidate.onboardingCompleted),
    onboardingSkipped: Boolean(candidate.onboardingSkipped),
    updatedAt:
      typeof candidate.updatedAt === 'number' && Number.isFinite(candidate.updatedAt)
        ? candidate.updatedAt
        : 0,
  };
}

/**
 * Prototype browser persistence layer using localStorage.
 * Safely validates schemas, recovers from corrupted entries, and isolates users by key.
 * Designed behind DiscoveryStorageAdapter so NestJS HTTP transport can replace it cleanly.
 */
export class LocalStorageDiscoveryAdapter implements DiscoveryStorageAdapter {
  readActivities(userId: string): UserActivity[] {
    const cleanId = sanitizeUserId(userId);
    try {
      const raw = window.localStorage.getItem(activitiesKey(cleanId));
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        window.localStorage.removeItem(activitiesKey(cleanId));
        return [];
      }
      return parsed
        .map((item) => validateActivityRecord(item, cleanId))
        .filter((item): item is UserActivity => item !== null)
        .slice(0, 250);
    } catch {
      try {
        window.localStorage.removeItem(activitiesKey(cleanId));
      } catch {
        // Ignore storage failure
      }
      return [];
    }
  }

  writeActivities(userId: string, activities: UserActivity[]): void {
    const cleanId = sanitizeUserId(userId);
    try {
      const capped = activities.slice(0, 250);
      window.localStorage.setItem(activitiesKey(cleanId), JSON.stringify(capped));
    } catch {
      // Ignore quota errors cleanly
    }
  }

  readPreferences(userId: string): DiscoveryPreferences {
    const cleanId = sanitizeUserId(userId);
    try {
      const raw = window.localStorage.getItem(preferencesKey(cleanId));
      if (!raw) return createDefaultPreferences(cleanId);
      const parsed: unknown = JSON.parse(raw);
      return validatePreferencesRecord(parsed, cleanId);
    } catch {
      try {
        window.localStorage.removeItem(preferencesKey(cleanId));
      } catch {
        // Ignore storage failure
      }
      return createDefaultPreferences(cleanId);
    }
  }

  writePreferences(userId: string, prefs: DiscoveryPreferences): void {
    const cleanId = sanitizeUserId(userId);
    try {
      const validated = validatePreferencesRecord(prefs, cleanId);
      window.localStorage.setItem(preferencesKey(cleanId), JSON.stringify(validated));
    } catch {
      // Ignore quota errors cleanly
    }
  }

  clearUser(userId: string): void {
    const cleanId = sanitizeUserId(userId);
    try {
      window.localStorage.removeItem(activitiesKey(cleanId));
      window.localStorage.removeItem(preferencesKey(cleanId));
    } catch {
      // Ignore storage errors
    }
  }
}

export const defaultStorageAdapter: DiscoveryStorageAdapter = new LocalStorageDiscoveryAdapter();
