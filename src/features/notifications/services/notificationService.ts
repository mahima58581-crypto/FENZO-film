import { Language, MediaItem, tText } from '../../../types/streaming';
import {
  EpisodeNotification,
  NotificationServiceAdapter,
  SeriesFollowState,
} from '../models/notificationModel';

export const FOLLOWED_SERIES_STORAGE_KEY = 'fenzo_followed_series_v1';
export const EPISODE_NOTIFICATIONS_STORAGE_KEY = 'fenzo_episode_notifications_v1';

function extractEpisodeIds(media: {
  seasons?: { seasonNumber: number; episodes: { id: string }[] }[];
}): string[] {
  if (!media.seasons) return [];
  return media.seasons.flatMap((s) => s.episodes.map((ep) => ep.id));
}

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function formatRelativeNotificationTime(timestamp: number, language: Language): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 60) {
    return language === 'ar' ? 'الآن' : language === 'fa' ? 'هم‌اکنون' : 'Just now';
  }
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) {
    return language === 'ar'
      ? `منذ ${diffMin} د`
      : language === 'fa'
      ? `${diffMin} دقیقه پیش`
      : `${diffMin}m ago`;
  }
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) {
    return language === 'ar'
      ? `منذ ${diffHours} س`
      : language === 'fa'
      ? `${diffHours} ساعت پیش`
      : `${diffHours}h ago`;
  }
  const diffDays = Math.floor(diffHours / 24);
  return language === 'ar'
    ? `منذ ${diffDays} ي`
    : language === 'fa'
    ? `${diffDays} روز پیش`
    : `${diffDays}d ago`;
}

export const notificationService: NotificationServiceAdapter & {
  syncCatalogEpisodeChanges(catalog: MediaItem[]): {
    newNotifications: EpisodeNotification[];
    allNotifications: EpisodeNotification[];
  };
  upsertCustomNotification(notification: EpisodeNotification): EpisodeNotification[];
  removeNotificationByPrefix(prefix: string): EpisodeNotification[];
} = {
  getFollowedSeriesMap() {
    return readJson<Record<string, SeriesFollowState>>(FOLLOWED_SERIES_STORAGE_KEY, {});
  },

  isSeriesFollowed(mediaId) {
    return Boolean(this.getFollowedSeriesMap()[mediaId]);
  },

  isSeriesAlertsEnabled(mediaId) {
    const entry = this.getFollowedSeriesMap()[mediaId];
    return Boolean(entry && entry.notificationsEnabled);
  },

  followSeries(media) {
    const map = this.getFollowedSeriesMap();
    const existing = map[media.id];
    const episodeIds = extractEpisodeIds(media);
    const next: SeriesFollowState = existing
      ? {
          ...existing,
          notificationsEnabled: true,
          knownSeasonCount: media.seasons?.length || existing.knownSeasonCount,
          knownEpisodeIds:
            existing.knownEpisodeIds.length > 0 ? existing.knownEpisodeIds : episodeIds,
        }
      : {
          mediaId: media.id,
          followedAt: Date.now(),
          notificationsEnabled: true,
          knownSeasonCount: media.seasons?.length || 0,
          knownEpisodeIds: episodeIds,
        };

    map[media.id] = next;
    writeJson(FOLLOWED_SERIES_STORAGE_KEY, map);
    return next;
  },

  unfollowSeries(mediaId) {
    const map = this.getFollowedSeriesMap();
    if (map[mediaId]) {
      delete map[mediaId];
      writeJson(FOLLOWED_SERIES_STORAGE_KEY, map);
    }
  },

  toggleSeriesNotifications(media, enabled) {
    const map = this.getFollowedSeriesMap();
    const existing = map[media.id];
    if (!existing) {
      return this.followSeries(media);
    }
    const nextEnabled = typeof enabled === 'boolean' ? enabled : !existing.notificationsEnabled;
    const next: SeriesFollowState = {
      ...existing,
      notificationsEnabled: nextEnabled,
      knownSeasonCount: media.seasons?.length || existing.knownSeasonCount,
      knownEpisodeIds:
        existing.knownEpisodeIds.length > 0
          ? existing.knownEpisodeIds
          : extractEpisodeIds(media),
    };
    map[media.id] = next;
    writeJson(FOLLOWED_SERIES_STORAGE_KEY, map);
    return next;
  },

  /**
   * Checks real catalog episode lists against the stored episode snapshot for followed series.
   * Only creates a notification when an actual new episode exists in `catalog` compared to
   * the user's saved snapshot — never fabricates or simulates fake episode drops.
   */
  syncCatalogEpisodeChanges(catalog) {
    const map = this.getFollowedSeriesMap();
    const existingNotifications = this.getNotifications();
    const newlyDetected: EpisodeNotification[] = [];
    let mapChanged = false;

    for (const item of catalog) {
      if (item.type !== 'series' || !item.seasons?.length) continue;
      const follow = map[item.id];
      if (!follow) continue;

      const currentIds = extractEpisodeIds(item);
      const knownSet = new Set(follow.knownEpisodeIds);
      const addedEpisodes: { seasonNumber: number; id: string; number: number; title: MediaItem['title'] }[] = [];

      for (const season of item.seasons) {
        for (const ep of season.episodes) {
          if (!knownSet.has(ep.id)) {
            addedEpisodes.push({
              seasonNumber: season.seasonNumber,
              id: ep.id,
              number: ep.number,
              title: ep.title,
            });
          }
        }
      }

      if (addedEpisodes.length > 0) {
        if (follow.notificationsEnabled) {
          for (const added of addedEpisodes) {
            const notifId = `ep-diff-${item.id}-${added.id}`;
            const alreadyExists = existingNotifications.some((n) => n.id === notifId);
            if (!alreadyExists) {
              const now = Date.now();
              newlyDetected.push({
                id: notifId,
                mediaId: item.id,
                episodeId: added.id,
                seasonNumber: added.seasonNumber,
                category: 'new-episode',
                title: {
                  en: `New Episode · ${tText(item.title, 'en')} S${added.seasonNumber} E${added.number}`,
                  ar: `حلقة جديدة · ${tText(item.title, 'ar')} م${added.seasonNumber} ح${added.number}`,
                  fa: `قسمت جدید · ${tText(item.title, 'fa')} فصل ${added.seasonNumber} قسمت ${added.number}`,
                },
                message: {
                  en: `${tText(added.title, 'en')} is now listed in the catalog.`,
                  ar: `أصبحت حلقة «${tText(added.title, 'ar')}» متاحة في الدليل.`,
                  fa: `قسمت «${tText(added.title, 'fa')}» اکنون در فهرست سریال موجود است.`,
                },
                createdAt: now,
                timeAgo: { en: 'Just now', ar: 'الآن', fa: 'هم‌اکنون' },
                read: false,
              });
            }
          }
        }

        map[item.id] = {
          ...follow,
          knownSeasonCount: item.seasons.length,
          knownEpisodeIds: currentIds,
        };
        mapChanged = true;
      }
    }

    if (mapChanged) {
      writeJson(FOLLOWED_SERIES_STORAGE_KEY, map);
    }

    const combined =
      newlyDetected.length > 0
        ? [...newlyDetected, ...existingNotifications].slice(0, 40)
        : existingNotifications;

    if (newlyDetected.length > 0) {
      writeJson(EPISODE_NOTIFICATIONS_STORAGE_KEY, combined);
    }

    return {
      newNotifications: newlyDetected,
      allNotifications: combined,
    };
  },

  getNotifications() {
    return readJson<EpisodeNotification[]>(EPISODE_NOTIFICATIONS_STORAGE_KEY, []);
  },

  upsertCustomNotification(notification) {
    const existing = this.getNotifications().filter((n) => n.id !== notification.id);
    const next = [notification, ...existing].slice(0, 40);
    writeJson(EPISODE_NOTIFICATIONS_STORAGE_KEY, next);
    return next;
  },

  removeNotificationByPrefix(prefix) {
    const next = this.getNotifications().filter((n) => !n.id.startsWith(prefix));
    writeJson(EPISODE_NOTIFICATIONS_STORAGE_KEY, next);
    return next;
  },

  markAsRead(id) {
    const next = this.getNotifications().map((n) => (n.id === id ? { ...n, read: true } : n));
    writeJson(EPISODE_NOTIFICATIONS_STORAGE_KEY, next);
    return next;
  },

  markAllAsRead() {
    const next = this.getNotifications().map((n) => ({ ...n, read: true }));
    writeJson(EPISODE_NOTIFICATIONS_STORAGE_KEY, next);
    return next;
  },

  removeNotification(id) {
    const next = this.getNotifications().filter((n) => n.id !== id);
    writeJson(EPISODE_NOTIFICATIONS_STORAGE_KEY, next);
    return next;
  },

  clearAllNotifications() {
    writeJson(EPISODE_NOTIFICATIONS_STORAGE_KEY, []);
    return [];
  },
};
