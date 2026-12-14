import { useCallback, useEffect, useMemo, useState } from 'react';
import { Language, MediaItem } from '../../../types/streaming';
import { SeriesFollowState } from '../../notifications/models/notificationModel';
import {
  CalendarViewMode,
  ReleaseFilterState,
  ReleaseRecord,
  ReleaseReminderRecord,
  ReleaseSectionTab,
  ReminderPreferences,
} from '../models/releaseModel';
import {
  LocalReleaseCalendarService,
  splitUpcomingAndArchiveReleases,
} from '../services/releaseDataService';
import {
  DEFAULT_REMINDER_PREFERENCES,
  reminderService,
} from '../services/reminderService';
import {
  DEFAULT_RELEASE_FILTERS,
  extractReleaseFilterOptions,
  filterAndSearchReleases,
} from '../utils/releaseFilterUtils';
import { getUserLocalTimezone, toLocalDateKey } from '../utils/timezoneUtils';

interface UseReleaseCalendarParams {
  catalog: MediaItem[];
  language: Language;
  followedSeriesMap: Record<string, SeriesFollowState>;
  onRefreshNotifications?: () => void;
}

export function useReleaseCalendar({
  catalog,
  language,
  followedSeriesMap,
  onRefreshNotifications,
}: UseReleaseCalendarParams) {
  const [allReleases, setAllReleases] = useState<ReleaseRecord[]>([]);
  const [featuredUpcoming, setFeaturedUpcoming] = useState<ReleaseRecord | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [activeTab, setActiveTab] = useState<ReleaseSectionTab>('calendar');
  const [viewMode, setViewMode] = useState<CalendarViewMode>('month');
  const [currentMonthDate, setCurrentMonthDate] = useState<Date>(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDateKey, setSelectedDateKey] = useState<string>(() =>
    toLocalDateKey(new Date())
  );

  const [filters, setFilters] = useState<ReleaseFilterState>(DEFAULT_RELEASE_FILTERS);
  const [reminders, setReminders] = useState<ReleaseReminderRecord[]>([]);
  const [reminderPreferences, setReminderPreferences] = useState<ReminderPreferences>(
    DEFAULT_REMINDER_PREFERENCES
  );
  const [selectedModalRelease, setSelectedModalRelease] = useState<ReleaseRecord | null>(
    null
  );

  const userTimezone = useMemo(() => getUserLocalTimezone(), []);

  const followedIdsSet = useMemo(
    () => new Set(Object.keys(followedSeriesMap)),
    [followedSeriesMap]
  );

  useEffect(() => {
    let cancelled = false;
    const service = new LocalReleaseCalendarService({ catalog });

    const loadAll = async () => {
      setIsLoading(true);
      const [releases, featured, savedReminders, savedPrefs] = await Promise.all([
        service.getAllReleases(),
        service.getFeaturedUpcomingRelease(),
        reminderService.getReminders(),
        reminderService.getPreferences(),
      ]);
      if (cancelled) return;
      setAllReleases(releases);
      setFeaturedUpcoming(featured);
      setReminders(savedReminders);
      setReminderPreferences(savedPrefs);
      setIsLoading(false);
    };

    void loadAll();
    return () => {
      cancelled = true;
    };
  }, [catalog]);

  const filterOptions = useMemo(
    () => extractReleaseFilterOptions(allReleases),
    [allReleases]
  );

  const filteredReleases = useMemo(
    () => filterAndSearchReleases(allReleases, filters, followedIdsSet, language),
    [allReleases, filters, followedIdsSet, language]
  );

  const { upcomingQueue, catalogArchive } = useMemo(
    () => splitUpcomingAndArchiveReleases(filteredReleases),
    [filteredReleases]
  );

  const releasesByDateKey = useMemo(() => {
    const map = new Map<string, ReleaseRecord[]>();
    for (const rel of filteredReleases) {
      if (!rel.releaseDate) continue;
      const arr = map.get(rel.releaseDate);
      if (arr) {
        arr.push(rel);
      } else {
        map.set(rel.releaseDate, [rel]);
      }
    }
    return map;
  }, [filteredReleases]);

  const reminderMap = useMemo(() => {
    const map = new Map<string, ReleaseReminderRecord>();
    for (const r of reminders) {
      map.set(r.releaseId, r);
    }
    return map;
  }, [reminders]);

  const updateFilter = useCallback(
    <K extends keyof ReleaseFilterState>(key: K, value: ReleaseFilterState[K]) => {
      setFilters((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_RELEASE_FILTERS);
  }, []);

  const goToPreviousPeriod = useCallback(() => {
    if (viewMode === 'month') {
      setCurrentMonthDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
    } else if (viewMode === 'week') {
      const [y, m, d] = selectedDateKey.split('-').map(Number);
      const next = new Date(y, m - 1, d - 7, 12, 0, 0);
      setSelectedDateKey(toLocalDateKey(next));
      setCurrentMonthDate(new Date(next.getFullYear(), next.getMonth(), 1));
    } else {
      const [y, m, d] = selectedDateKey.split('-').map(Number);
      const next = new Date(y, m - 1, d - 1, 12, 0, 0);
      setSelectedDateKey(toLocalDateKey(next));
      setCurrentMonthDate(new Date(next.getFullYear(), next.getMonth(), 1));
    }
  }, [viewMode, selectedDateKey]);

  const goToNextPeriod = useCallback(() => {
    if (viewMode === 'month') {
      setCurrentMonthDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
    } else if (viewMode === 'week') {
      const [y, m, d] = selectedDateKey.split('-').map(Number);
      const next = new Date(y, m - 1, d + 7, 12, 0, 0);
      setSelectedDateKey(toLocalDateKey(next));
      setCurrentMonthDate(new Date(next.getFullYear(), next.getMonth(), 1));
    } else {
      const [y, m, d] = selectedDateKey.split('-').map(Number);
      const next = new Date(y, m - 1, d + 1, 12, 0, 0);
      setSelectedDateKey(toLocalDateKey(next));
      setCurrentMonthDate(new Date(next.getFullYear(), next.getMonth(), 1));
    }
  }, [viewMode, selectedDateKey]);

  const goToToday = useCallback(() => {
    const now = new Date();
    setSelectedDateKey(toLocalDateKey(now));
    setCurrentMonthDate(new Date(now.getFullYear(), now.getMonth(), 1));
  }, []);

  const selectDateAndInspect = useCallback((dateKey: string) => {
    setSelectedDateKey(dateKey);
    const [y, m] = dateKey.split('-').map(Number);
    if (y && m) {
      setCurrentMonthDate(new Date(y, m - 1, 1));
    }
  }, []);

  const toggleReminder = useCallback(
    async (release: ReleaseRecord) => {
      const next = await reminderService.toggleReminder(release);
      setReminders(next);
      onRefreshNotifications?.();
      return next;
    },
    [onRefreshNotifications]
  );

  const setReminderEnabled = useCallback(
    async (releaseId: string, enabled: boolean, release?: ReleaseRecord) => {
      const next = await reminderService.setReminderEnabled(releaseId, enabled, release);
      setReminders(next);
      onRefreshNotifications?.();
      return next;
    },
    [onRefreshNotifications]
  );

  const removeReminder = useCallback(
    async (releaseId: string) => {
      const next = await reminderService.removeReminder(releaseId);
      setReminders(next);
      onRefreshNotifications?.();
      return next;
    },
    [onRefreshNotifications]
  );

  const updateReminderPreferences = useCallback(
    async (patch: Partial<ReminderPreferences>) => {
      const next = await reminderService.updatePreferences(patch);
      setReminderPreferences(next);
      return next;
    },
    []
  );

  return {
    allReleases,
    filteredReleases,
    upcomingQueue,
    catalogArchive,
    featuredUpcoming,
    releasesByDateKey,
    filterOptions,
    filters,
    updateFilter,
    resetFilters,
    activeTab,
    setActiveTab,
    viewMode,
    setViewMode,
    currentMonthDate,
    selectedDateKey,
    goToPreviousPeriod,
    goToNextPeriod,
    goToToday,
    selectDateAndInspect,
    userTimezone,
    reminders,
    reminderMap,
    reminderPreferences,
    toggleReminder,
    setReminderEnabled,
    removeReminder,
    updateReminderPreferences,
    selectedModalRelease,
    setSelectedModalRelease,
    isLoading,
  };
}
