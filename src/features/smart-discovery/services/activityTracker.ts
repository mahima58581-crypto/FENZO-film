import { ActivityActionType, UserActivity } from '../types';
import { DiscoveryStorageAdapter, defaultStorageAdapter } from './storageAdapter';

const DETAILS_DEDUP_WINDOW_MS = 30 * 60 * 1000;

export function createActivityId(actionType: ActivityActionType, movieId: string): string {
  return `${actionType}:${movieId}:${Date.now()}:${Math.random().toString(36).slice(2, 7)}`;
}

export function appendValidatedActivity(
  existing: UserActivity[],
  userId: string,
  input: Omit<UserActivity, 'id' | 'userId' | 'timestamp'> & { timestamp?: number }
): UserActivity[] {
  const now = input.timestamp ?? Date.now();
  const { movieId, actionType, metadata } = input;

  let next = [...existing];

  // Prevent repeated rapid duplicate details_opened events for the same movie
  if (actionType === 'details_opened') {
    const recentSame = next.find(
      (a) =>
        a.movieId === movieId &&
        a.actionType === 'details_opened' &&
        now - a.timestamp < DETAILS_DEDUP_WINDOW_MS
    );
    if (recentSame) {
      return next;
    }
  }

  // Upsert watch_progress rather than spamming progress snapshots
  if (actionType === 'watch_progress') {
    next = next.filter((a) => !(a.movieId === movieId && a.actionType === 'watch_progress'));
  }

  // Mutually exclusive rating & watchlist feedback cleanup
  if (actionType === 'rated_positive') {
    next = next.filter(
      (a) =>
        !(
          a.movieId === movieId &&
          (a.actionType === 'rated_positive' ||
            a.actionType === 'rated_negative' ||
            a.actionType === 'not_interested')
        )
    );
  } else if (actionType === 'rated_negative') {
    next = next.filter(
      (a) =>
        !(
          a.movieId === movieId &&
          (a.actionType === 'rated_positive' || a.actionType === 'rated_negative')
        )
    );
  } else if (actionType === 'watchlist_added') {
    next = next.filter(
      (a) =>
        !(
          a.movieId === movieId &&
          (a.actionType === 'watchlist_added' || a.actionType === 'watchlist_removed')
        )
    );
  } else if (actionType === 'watchlist_removed') {
    next = next.filter(
      (a) =>
        !(
          a.movieId === movieId &&
          (a.actionType === 'watchlist_added' || a.actionType === 'watchlist_removed')
        )
    );
  } else if (actionType === 'completed' || actionType === 'favorite_added' || actionType === 'not_interested') {
    next = next.filter((a) => !(a.movieId === movieId && a.actionType === actionType));
  }

  const record: UserActivity = {
    id: createActivityId(actionType, movieId),
    userId,
    movieId,
    actionType,
    timestamp: now,
    metadata,
  };

  return [record, ...next].slice(0, 250);
}

export class ActivityTracker {
  constructor(private readonly storage: DiscoveryStorageAdapter = defaultStorageAdapter) {}

  getActivities(userId: string): UserActivity[] {
    return this.storage.readActivities(userId);
  }

  record(
    userId: string,
    input: Omit<UserActivity, 'id' | 'userId' | 'timestamp'> & { timestamp?: number }
  ): UserActivity[] {
    const current = this.storage.readActivities(userId);
    const updated = appendValidatedActivity(current, userId, input);
    this.storage.writeActivities(userId, updated);
    return updated;
  }
}
