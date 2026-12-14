import { LocalizedText, MediaType } from '../../../types/streaming';

export type WatchHistoryFilter = 'all' | 'movie' | 'series';

export interface WatchHistoryEntry {
  key: string;
  mediaId: string;
  mediaType: MediaType;
  episodeId?: string;
  seasonNumber?: number;
  episodeNumber?: number;
  episodeTitle?: LocalizedText;
  positionSeconds: number;
  durationSeconds: number;
  progressPercent: number;
  completed: boolean;
  lastWatchedAt: number;
}

export interface UpsertWatchHistoryInput {
  mediaId: string;
  mediaType: MediaType;
  episodeId?: string;
  seasonNumber?: number;
  episodeNumber?: number;
  episodeTitle?: LocalizedText;
  positionSeconds: number;
  durationSeconds: number;
  watchedAt?: number;
}

/**
 * Backend-ready repository contract for future NestJS + PostgreSQL synchronization.
 */
export interface WatchHistoryServiceAdapter {
  getAll(filter?: WatchHistoryFilter): WatchHistoryEntry[];
  upsert(input: UpsertWatchHistoryInput): WatchHistoryEntry[];
  removeByKey(key: string): WatchHistoryEntry[];
  clearAll(): WatchHistoryEntry[];
}
