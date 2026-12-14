import { useCallback, useMemo, useState } from 'react';
import { MediaItem, WatchProgress } from '../../../types/streaming';
import {
  UpsertWatchHistoryInput,
  WatchHistoryEntry,
  WatchHistoryFilter,
} from '../models/watchHistoryModel';
import { watchHistoryService } from '../services/watchHistoryService';

export function useWatchHistory(
  catalog: MediaItem[],
  legacyIds: string[],
  progressMap: Record<string, WatchProgress>
) {
  const [entries, setEntries] = useState<WatchHistoryEntry[]>(() =>
    watchHistoryService.seedFromLegacyIfEmpty(legacyIds, progressMap, catalog)
  );
  const [filter, setFilter] = useState<WatchHistoryFilter>('all');

  const recordPlayback = useCallback((input: UpsertWatchHistoryInput) => {
    const next = watchHistoryService.upsert(input);
    setEntries(next);
  }, []);

  const removeEntry = useCallback((key: string) => {
    const next = watchHistoryService.removeByKey(key);
    setEntries(next);
  }, []);

  const clearHistory = useCallback(() => {
    const next = watchHistoryService.clearAll();
    setEntries(next);
  }, []);

  const filteredEntries = useMemo(() => {
    if (filter === 'all') return entries;
    return entries.filter((entry) => entry.mediaType === filter);
  }, [entries, filter]);

  return {
    entries,
    filteredEntries,
    filter,
    setFilter,
    recordPlayback,
    removeEntry,
    clearHistory,
  };
}
