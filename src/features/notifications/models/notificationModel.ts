import { LocalizedText } from '../../../types/streaming';

export interface SeriesFollowState {
  mediaId: string;
  followedAt: number;
  notificationsEnabled: boolean;
  knownSeasonCount: number;
  knownEpisodeIds: string[];
}

export interface EpisodeNotification {
  id: string;
  mediaId: string;
  episodeId?: string;
  seasonNumber?: number;
  category: 'new-episode' | 'premiere' | 'resume' | 'curated';
  title: LocalizedText;
  message: LocalizedText;
  createdAt: number;
  timeAgo: LocalizedText;
  read: boolean;
}

/**
 * Clean service contract designed for future NestJS notifications + Web Push subscription API.
 */
export interface NotificationServiceAdapter {
  getFollowedSeriesMap(): Record<string, SeriesFollowState>;
  isSeriesFollowed(mediaId: string): boolean;
  isSeriesAlertsEnabled(mediaId: string): boolean;
  followSeries(media: {
    id: string;
    seasons?: { seasonNumber: number; episodes: { id: string }[] }[];
  }): SeriesFollowState;
  unfollowSeries(mediaId: string): void;
  toggleSeriesNotifications(
    media: { id: string; seasons?: { seasonNumber: number; episodes: { id: string }[] }[] },
    enabled?: boolean
  ): SeriesFollowState;
  getNotifications(): EpisodeNotification[];
  markAsRead(id: string): EpisodeNotification[];
  markAllAsRead(): EpisodeNotification[];
  removeNotification(id: string): EpisodeNotification[];
  clearAllNotifications(): EpisodeNotification[];
}
