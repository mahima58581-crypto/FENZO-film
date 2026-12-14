import { PlaybackProgressRecord } from '../types';
import { isEffectivelyFinished } from '../utils/timeFormat';

const STORAGE_KEY = 'fenzo_player_progress_v1';

type ProgressStoreMap = Record<string, PlaybackProgressRecord>;

function buildRecordKey(movieId: string, episodeId?: string): string {
  return episodeId ? `${movieId}::${episodeId}` : movieId;
}

function readAllProgress(): ProgressStoreMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }
    const clean: ProgressStoreMap = {};
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (!value || typeof value !== 'object') continue;
      const rec = value as Partial<PlaybackProgressRecord>;
      if (
        typeof rec.movieId === 'string' &&
        typeof rec.currentTime === 'number' &&
        Number.isFinite(rec.currentTime) &&
        typeof rec.duration === 'number' &&
        Number.isFinite(rec.duration) &&
        typeof rec.updatedAt === 'number'
      ) {
        clean[key] = {
          movieId: rec.movieId,
          episodeId: typeof rec.episodeId === 'string' ? rec.episodeId : undefined,
          seasonNumber: typeof rec.seasonNumber === 'number' ? rec.seasonNumber : undefined,
          currentTime: Math.max(0, rec.currentTime),
          duration: Math.max(0, rec.duration),
          updatedAt: rec.updatedAt,
        };
      }
    }
    return clean;
  } catch {
    return {};
  }
}

function writeAllProgress(map: ProgressStoreMap): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota or private-mode restrictions safely
  }
}

export const playbackProgressService = {
  getProgress(movieId: string, episodeId?: string): PlaybackProgressRecord | null {
    const store = readAllProgress();
    const record = store[buildRecordKey(movieId, episodeId)];
    if (!record) return null;
    if (isEffectivelyFinished(record.currentTime, record.duration)) {
      return null;
    }
    if (record.currentTime < 2) {
      return null;
    }
    return record;
  },

  saveProgress(record: PlaybackProgressRecord): void {
    if (!record.movieId || !Number.isFinite(record.currentTime)) return;
    const store = readAllProgress();
    const key = buildRecordKey(record.movieId, record.episodeId);

    if (isEffectivelyFinished(record.currentTime, record.duration)) {
      delete store[key];
      writeAllProgress(store);
      return;
    }

    store[key] = {
      movieId: record.movieId,
      episodeId: record.episodeId,
      seasonNumber: record.seasonNumber,
      currentTime: Math.max(0, record.currentTime),
      duration: Math.max(0, record.duration),
      updatedAt: record.updatedAt || Date.now(),
    };
    writeAllProgress(store);
  },

  clearProgress(movieId: string, episodeId?: string): void {
    const store = readAllProgress();
    delete store[buildRecordKey(movieId, episodeId)];
    writeAllProgress(store);
  },

  clearAll(): void {
    writeAllProgress({});
  },
};
