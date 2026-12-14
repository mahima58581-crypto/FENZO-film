import { Language, MediaItem } from '../../../types/streaming';
import {
  UpsertWatchHistoryInput,
  WatchHistoryEntry,
  WatchHistoryFilter,
  WatchHistoryServiceAdapter,
} from '../models/watchHistoryModel';

export const WATCH_HISTORY_ENTRIES_KEY = 'fenzo_watch_history_entries_v1';
export const COMPLETION_THRESHOLD_PERCENT = 90;

export function buildWatchHistoryKey(mediaId: string, episodeId?: string): string {
  return episodeId ? `${mediaId}::${episodeId}` : `${mediaId}::movie`;
}

function readEntries(): WatchHistoryEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(WATCH_HISTORY_ENTRIES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as WatchHistoryEntry[]) : [];
  } catch {
    return [];
  }
}

function writeEntries(entries: WatchHistoryEntry[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(WATCH_HISTORY_ENTRIES_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage quota errors
  }
}

function sortMostRecent(entries: WatchHistoryEntry[]): WatchHistoryEntry[] {
  return [...entries].sort((a, b) => b.lastWatchedAt - a.lastWatchedAt);
}

export function formatWatchedDateTime(timestamp: number, language: Language): string {
  const locale = language === 'ar' ? 'ar-EG' : language === 'fa' ? 'fa-IR' : 'en-US';
  try {
    return new Intl.DateTimeFormat(locale, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(timestamp));
  } catch {
    return new Date(timestamp).toLocaleString();
  }
}

export const watchHistoryService: WatchHistoryServiceAdapter & {
  seedFromLegacyIfEmpty(
    legacyIds: string[],
    progressMap: Record<
      string,
      {
        mediaId: string;
        episodeId?: string;
        seasonNumber?: number;
        progressPercent: number;
        positionSeconds: number;
        durationSeconds: number;
        updatedAt: number;
      }
    >,
    catalog: MediaItem[]
  ): WatchHistoryEntry[];
} = {
  getAll(filter: WatchHistoryFilter = 'all') {
    const sorted = sortMostRecent(readEntries());
    if (filter === 'all') return sorted;
    return sorted.filter((entry) => entry.mediaType === filter);
  },

  upsert(input: UpsertWatchHistoryInput) {
    const safeDuration = Math.max(0, Number.isFinite(input.durationSeconds) ? input.durationSeconds : 0);
    const safePosition = Math.max(
      0,
      Math.min(
        safeDuration > 0 ? safeDuration : Number.MAX_SAFE_INTEGER,
        Number.isFinite(input.positionSeconds) ? input.positionSeconds : 0
      )
    );

    const progressPercent =
      safeDuration > 0
        ? Math.min(100, Math.max(1, Math.round((safePosition / safeDuration) * 100)))
        : 0;
    const completed = progressPercent >= COMPLETION_THRESHOLD_PERCENT;
    const key = buildWatchHistoryKey(input.mediaId, input.episodeId);
    const existing = readEntries();

    const nextEntry: WatchHistoryEntry = {
      key,
      mediaId: input.mediaId,
      mediaType: input.mediaType,
      episodeId: input.episodeId,
      seasonNumber: input.seasonNumber,
      episodeNumber: input.episodeNumber,
      episodeTitle: input.episodeTitle,
      positionSeconds: safePosition,
      durationSeconds: safeDuration,
      progressPercent,
      completed,
      lastWatchedAt: input.watchedAt ?? Date.now(),
    };

    const deduplicated = [nextEntry, ...existing.filter((e) => e.key !== key)].slice(0, 60);
    const sorted = sortMostRecent(deduplicated);
    writeEntries(sorted);
    return sorted;
  },

  removeByKey(key) {
    const next = sortMostRecent(readEntries().filter((e) => e.key !== key));
    writeEntries(next);
    return next;
  },

  clearAll() {
    writeEntries([]);
    return [];
  },

  seedFromLegacyIfEmpty(legacyIds, progressMap, catalog) {
    const current = readEntries();
    if (current.length > 0) return sortMostRecent(current);

    const seeded: WatchHistoryEntry[] = [];
    const seenKeys = new Set<string>();

    const allCandidateIds = Array.from(
      new Set([...Object.keys(progressMap), ...legacyIds])
    );

    for (let idx = 0; idx < allCandidateIds.length; idx++) {
      const mediaId = allCandidateIds[idx];
      const media = catalog.find((m) => m.id === mediaId);
      if (!media) continue;

      const prog = progressMap[mediaId];
      let episodeNumber: number | undefined;
      let episodeTitle: MediaItem['title'] | undefined;
      if (prog?.episodeId && media.seasons) {
        for (const s of media.seasons) {
          const found = s.episodes.find((ep) => ep.id === prog.episodeId);
          if (found) {
            episodeNumber = found.number;
            episodeTitle = found.title;
            break;
          }
        }
      }

      const key = buildWatchHistoryKey(mediaId, prog?.episodeId);
      if (seenKeys.has(key)) continue;
      seenKeys.add(key);

      const dur = prog?.durationSeconds ?? media.durationMinutes * 60;
      const pos = prog?.positionSeconds ?? 0;
      const pct = prog?.progressPercent ?? 0;

      seeded.push({
        key,
        mediaId,
        mediaType: media.type,
        episodeId: prog?.episodeId,
        seasonNumber: prog?.seasonNumber,
        episodeNumber,
        episodeTitle,
        positionSeconds: pos,
        durationSeconds: dur,
        progressPercent: pct,
        completed: pct >= COMPLETION_THRESHOLD_PERCENT,
        lastWatchedAt: prog?.updatedAt ?? Date.now() - (idx + 1) * 3600_000,
      });
    }

    const sorted = sortMostRecent(seeded);
    if (sorted.length > 0) {
      writeEntries(sorted);
    }
    return sorted;
  },
};
