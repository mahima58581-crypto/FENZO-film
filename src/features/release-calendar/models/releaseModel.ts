import { GenreId, LocalizedText, MediaItem } from '../../../types/streaming';

export type ReleaseContentType = 'movie' | 'series';

export type ReleaseType = 'theatrical' | 'digital' | 'episode' | 'season';

export type ReleaseStatus =
  | 'upcoming'
  | 'today'
  | 'released'
  | 'delayed'
  | 'cancelled'
  | 'unknown';

export type EpisodeScheduleType =
  | 'weekly'
  | 'full_season'
  | 'special'
  | 'season_premiere'
  | 'season_finale'
  | 'unknown';

export type CalendarViewMode = 'month' | 'week' | 'day';

export type ReleaseSectionTab = 'calendar' | 'movies' | 'series' | 'my-releases';

export interface ReleaseRecord {
  id: string;
  contentId: string;
  contentType: ReleaseContentType;
  releaseType: ReleaseType;
  title: string;
  localizedTitle: LocalizedText;
  poster: string | null;
  backdrop: string | null;
  releaseDate: string | null; // ISO YYYY-MM-DD when known
  releaseTime: string | null; // 24h HH:mm when known
  timezone: string | null; // IANA timezone e.g. 'America/Los_Angeles' or 'UTC'
  releaseYear: number | null;
  status: ReleaseStatus;
  seasonNumber: number | null;
  episodeNumber: number | null;
  episodeTitle: LocalizedText | string | null;
  episodeScheduleType: EpisodeScheduleType;
  genres: GenreId[];
  country: string | null;
  source: string | null;
  verified: boolean;
  isEstimated?: boolean;
  theatricalDate?: string | null;
  digitalDate?: string | null;
  platformAvailability?: string | null;
  delayNote?: LocalizedText | string | null;
  synopsis?: LocalizedText | null;
  rawAgeRating?: string | null;
  sourceMedia?: MediaItem;
}

export interface ReleaseFilterState {
  query: string;
  contentType: 'all' | ReleaseContentType;
  releaseType: 'all' | ReleaseType;
  status: 'all' | ReleaseStatus;
  genre: 'all' | GenreId;
  country: 'all' | string;
  month: 'all' | number; // 1..12
  year: 'all' | number;
  followedOnly: boolean;
}

export interface ReleaseReminderRecord {
  releaseId: string;
  contentId: string;
  enabled: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface ReminderPreferences {
  notifyUpcomingPremieres: boolean;
  notifyNewEpisodes: boolean;
  notifyDelayUpdates: boolean;
  leadTimeHours: 0 | 24 | 72;
}

export interface LocalizedReleaseTimeInfo {
  utcTimestampMs: number | null;
  localDateKey: string | null; // YYYY-MM-DD in user's local timezone
  formattedLocalDate: string | null;
  formattedLocalTime: string | null;
  formattedSourceTime: string | null;
  userTimezone: string;
  hasExactTime: boolean;
}

export interface CountdownBreakdown {
  mode: 'exact' | 'date_only' | 'released' | 'unknown';
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export interface ReleaseCalendarServiceInterface {
  getAllReleases(): Promise<ReleaseRecord[]>;
  searchReleases(query: string): Promise<ReleaseRecord[]>;
  filterReleases(
    filters: ReleaseFilterState,
    followedIds?: Set<string>
  ): Promise<ReleaseRecord[]>;
}

export interface ReminderServiceInterface {
  getReminders(): Promise<ReleaseReminderRecord[]>;
  toggleReminder(release: ReleaseRecord): Promise<ReleaseReminderRecord[]>;
  setReminderEnabled(releaseId: string, enabled: boolean): Promise<ReleaseReminderRecord[]>;
  removeReminder(releaseId: string): Promise<ReleaseReminderRecord[]>;
  getPreferences(): Promise<ReminderPreferences>;
  updatePreferences(patch: Partial<ReminderPreferences>): Promise<ReminderPreferences>;
}

export interface FollowedSeriesServiceInterface {
  getFollowedIds(): string[];
  follow(media: MediaItem): void;
  unfollow(mediaId: string): void;
  toggleAlerts(media: MediaItem): void;
}

export interface TimezoneServiceInterface {
  getUserTimezone(): string;
  resolveLocalSchedule(
    releaseDate: string | null,
    releaseTime: string | null,
    sourceTimezone: string | null,
    language: 'en' | 'ar' | 'fa'
  ): LocalizedReleaseTimeInfo;
}
