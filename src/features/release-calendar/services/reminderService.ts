import { tText } from '../../../types/streaming';
import { EpisodeNotification } from '../../notifications/models/notificationModel';
import { notificationService } from '../../notifications/services/notificationService';
import {
  FollowedSeriesServiceInterface,
  ReleaseRecord,
  ReleaseReminderRecord,
  ReminderPreferences,
  ReminderServiceInterface,
} from '../models/releaseModel';

export const RELEASE_REMINDERS_STORAGE_KEY = 'fenzo_release_reminders_v1';
export const RELEASE_REMINDER_PREFS_STORAGE_KEY = 'fenzo_release_reminder_prefs_v1';

export const DEFAULT_REMINDER_PREFERENCES: ReminderPreferences = {
  notifyUpcomingPremieres: true,
  notifyNewEpisodes: true,
  notifyDelayUpdates: true,
  leadTimeHours: 24,
};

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

function buildReminderNotificationId(releaseId: string): string {
  return `release-reminder-${releaseId}`;
}

function buildReminderNotification(
  release: ReleaseRecord,
  prefs: ReminderPreferences
): EpisodeNotification {
  const titleEn = tText(release.localizedTitle, 'en');
  const titleAr = tText(release.localizedTitle, 'ar');
  const titleFa = tText(release.localizedTitle, 'fa');

  const dateTextEn = release.releaseDate ?? 'Date TBA';
  const dateTextAr = release.releaseDate ?? 'سيُعلن لاحقاً';
  const dateTextFa = release.releaseDate ?? 'تاریخ نامشخص';

  const leadLabelEn =
    prefs.leadTimeHours === 0
      ? 'day-of alert'
      : `${prefs.leadTimeHours}h early alert`;
  const leadLabelAr =
    prefs.leadTimeHours === 0
      ? 'تنبيه في يوم الإصدار'
      : `تنبيه قبل ${prefs.leadTimeHours} ساعة`;
  const leadLabelFa =
    prefs.leadTimeHours === 0
      ? 'اعلان در روز انتشار'
      : `اعلان ${prefs.leadTimeHours} ساعت قبل`;

  const epSuffixEn =
    release.seasonNumber && release.episodeNumber
      ? ` S${release.seasonNumber} E${release.episodeNumber}`
      : '';
  const epSuffixAr =
    release.seasonNumber && release.episodeNumber
      ? ` م${release.seasonNumber} ح${release.episodeNumber}`
      : '';
  const epSuffixFa =
    release.seasonNumber && release.episodeNumber
      ? ` فصل ${release.seasonNumber} قسمت ${release.episodeNumber}`
      : '';

  return {
    id: buildReminderNotificationId(release.id),
    mediaId: release.contentId,
    seasonNumber: release.seasonNumber ?? undefined,
    category: release.contentType === 'series' ? 'new-episode' : 'premiere',
    title: {
      en: `Reminder Active · ${titleEn}${epSuffixEn}`,
      ar: `تذكير مفعّل · ${titleAr}${epSuffixAr}`,
      fa: `یادآور فعال · ${titleFa}${epSuffixFa}`,
    },
    message: {
      en: `Tracked on your local browser calendar (${dateTextEn}, ${leadLabelEn}).`,
      ar: `مُضاف في تقويمك المحلي (${dateTextAr} · ${leadLabelAr}).`,
      fa: `در تقویم مرورگر شما ثبت شد (${dateTextFa} · ${leadLabelFa}).`,
    },
    createdAt: Date.now(),
    timeAgo: { en: 'Just now', ar: 'الآن', fa: 'هم‌اکنون' },
    read: false,
  };
}

export class LocalReminderService implements ReminderServiceInterface {
  async getReminders(): Promise<ReleaseReminderRecord[]> {
    const list = readJson<ReleaseReminderRecord[]>(RELEASE_REMINDERS_STORAGE_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  async toggleReminder(release: ReleaseRecord): Promise<ReleaseReminderRecord[]> {
    const current = await this.getReminders();
    const existing = current.find((r) => r.releaseId === release.id);
    const prefs = await this.getPreferences();
    const now = Date.now();

    let next: ReleaseReminderRecord[];
    if (!existing) {
      next = [
        {
          releaseId: release.id,
          contentId: release.contentId,
          enabled: true,
          createdAt: now,
          updatedAt: now,
        },
        ...current,
      ];
      notificationService.upsertCustomNotification(buildReminderNotification(release, prefs));
    } else if (existing.enabled) {
      next = current.map((r) =>
        r.releaseId === release.id ? { ...r, enabled: false, updatedAt: now } : r
      );
      notificationService.removeNotificationByPrefix(buildReminderNotificationId(release.id));
    } else {
      next = current.map((r) =>
        r.releaseId === release.id ? { ...r, enabled: true, updatedAt: now } : r
      );
      notificationService.upsertCustomNotification(buildReminderNotification(release, prefs));
    }

    writeJson(RELEASE_REMINDERS_STORAGE_KEY, next);
    return next;
  }

  async setReminderEnabled(
    releaseId: string,
    enabled: boolean,
    releaseForNotification?: ReleaseRecord
  ): Promise<ReleaseReminderRecord[]> {
    const current = await this.getReminders();
    const prefs = await this.getPreferences();
    const now = Date.now();

    const exists = current.some((r) => r.releaseId === releaseId);
    const next = exists
      ? current.map((r) =>
          r.releaseId === releaseId ? { ...r, enabled, updatedAt: now } : r
        )
      : releaseForNotification
      ? [
          {
            releaseId,
            contentId: releaseForNotification.contentId,
            enabled,
            createdAt: now,
            updatedAt: now,
          },
          ...current,
        ]
      : current;

    if (enabled && releaseForNotification) {
      notificationService.upsertCustomNotification(
        buildReminderNotification(releaseForNotification, prefs)
      );
    } else if (!enabled) {
      notificationService.removeNotificationByPrefix(buildReminderNotificationId(releaseId));
    }

    writeJson(RELEASE_REMINDERS_STORAGE_KEY, next);
    return next;
  }

  async removeReminder(releaseId: string): Promise<ReleaseReminderRecord[]> {
    const next = (await this.getReminders()).filter((r) => r.releaseId !== releaseId);
    writeJson(RELEASE_REMINDERS_STORAGE_KEY, next);
    notificationService.removeNotificationByPrefix(buildReminderNotificationId(releaseId));
    return next;
  }

  async getPreferences(): Promise<ReminderPreferences> {
    const saved = readJson<Partial<ReminderPreferences>>(
      RELEASE_REMINDER_PREFS_STORAGE_KEY,
      {}
    );
    return { ...DEFAULT_REMINDER_PREFERENCES, ...saved };
  }

  async updatePreferences(
    patch: Partial<ReminderPreferences>
  ): Promise<ReminderPreferences> {
    const current = await this.getPreferences();
    const next = { ...current, ...patch };
    writeJson(RELEASE_REMINDER_PREFS_STORAGE_KEY, next);
    return next;
  }
}

export const reminderService = new LocalReminderService();

export const followedSeriesAdapter: FollowedSeriesServiceInterface = {
  getFollowedIds: () => Object.keys(notificationService.getFollowedSeriesMap()),
  follow: (media) => {
    notificationService.followSeries(media);
  },
  unfollow: (mediaId) => {
    notificationService.unfollowSeries(mediaId);
  },
  toggleAlerts: (media) => {
    notificationService.toggleSeriesNotifications(media);
  },
};
