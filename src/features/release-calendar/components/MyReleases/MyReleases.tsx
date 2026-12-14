import React from 'react';
import {
  Bell,
  BellOff,
  BookmarkCheck,
  Info,
  Sliders,
  Trash2,
  Tv,
  X,
} from 'lucide-react';
import { Language, MediaItem, tText } from '../../../../types/streaming';
import { MediaImage } from '../../../../components/MediaImage';
import { SeriesFollowState } from '../../../notifications/models/notificationModel';
import {
  ReleaseRecord,
  ReleaseReminderRecord,
  ReminderPreferences,
} from '../../models/releaseModel';
import { RELEASE_CALENDAR_COPY } from '../../utils/releaseCalendarCopy';
import { formatLocalizedNumber } from '../../utils/timezoneUtils';
import { ReleaseCard } from '../ReleaseCard/ReleaseCard';

interface MyReleasesProps {
  language: Language;
  catalog: MediaItem[];
  allReleases: ReleaseRecord[];
  watchlist: string[];
  followedSeriesMap: Record<string, SeriesFollowState>;
  reminders: ReleaseReminderRecord[];
  reminderMap: Map<string, ReleaseReminderRecord>;
  reminderPreferences: ReminderPreferences;
  onToggleReminder: (release: ReleaseRecord) => void;
  onSetReminderEnabled: (
    releaseId: string,
    enabled: boolean,
    release?: ReleaseRecord
  ) => void;
  onRemoveReminder: (releaseId: string) => void;
  onUpdateReminderPreferences: (patch: Partial<ReminderPreferences>) => void;
  onUnfollowSeries: (mediaId: string) => void;
  onToggleSeriesAlerts: (media: MediaItem) => void;
  onToggleWatchlist: (mediaId: string) => void;
  onInspectRelease: (release: ReleaseRecord) => void;
  onOpenFullDetails: (media: MediaItem) => void;
}

export const MyReleases: React.FC<MyReleasesProps> = ({
  language,
  catalog,
  allReleases,
  watchlist,
  followedSeriesMap,
  reminders,
  reminderMap,
  reminderPreferences,
  onToggleReminder,
  onSetReminderEnabled,
  onRemoveReminder,
  onUpdateReminderPreferences,
  onUnfollowSeries,
  onToggleSeriesAlerts,
  onToggleWatchlist,
  onInspectRelease,
  onOpenFullDetails,
}) => {
  const copy = RELEASE_CALENDAR_COPY[language];
  const followedIds = new Set(Object.keys(followedSeriesMap));

  const followedSeriesItems = catalog.filter(
    (m) => m.type === 'series' && followedIds.has(m.id)
  );
  const watchlistMovies = allReleases.filter(
    (r) => r.contentType === 'movie' && watchlist.includes(r.contentId)
  );
  const upcomingFollowedEpisodes = allReleases.filter(
    (r) =>
      r.contentType === 'series' &&
      followedIds.has(r.contentId) &&
      r.status !== 'released'
  );
  const recentFollowedEpisodes = allReleases
    .filter(
      (r) =>
        r.contentType === 'series' &&
        followedIds.has(r.contentId) &&
        r.status === 'released'
    )
    .slice(0, 6);

  const releaseById = new Map(allReleases.map((r) => [r.id, r]));
  const reminderEntries = reminders
    .map((rem) => ({
      reminder: rem,
      release: releaseById.get(rem.releaseId) ?? null,
    }))
    .filter((entry) => entry.release !== null) as {
    reminder: ReleaseReminderRecord;
    release: ReleaseRecord;
  }[];

  const isEmpty =
    followedSeriesItems.length === 0 &&
    watchlistMovies.length === 0 &&
    reminderEntries.length === 0;

  return (
    <div className="space-y-8">
      {/* Prototype Sync Disclosure */}
      <div className="flex items-start gap-3 rounded-2xl border border-[#9D9FA8]/25 dark:border-[#9D9FA8]/25 bg-[#191A1F]/6 dark:bg-[#191A1F]/88 p-4 text-xs sm:text-sm text-[#101114] dark:text-[#F5F5F7]/90">
        <Info className="h-4 w-4 text-[#3E414A] dark:text-[#70E000] shrink-0 mt-0.5" />
        <p className="leading-relaxed">{copy.sections.localPrototypeNotice}</p>
      </div>

      {/* Reminder Preferences Card */}
      <section className="rounded-2xl border border-[#9D9FA8]/25 dark:border-[#9D9FA8]/20 bg-[#F5F5F7] dark:bg-[#191A1F]/88 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 text-base font-bold text-[#101114] dark:text-[#F5F5F7]">
              <Sliders className="h-4 w-4 text-[#3E414A] dark:text-[#70E000]" />
              <span>{copy.reminderPrefs.title}</span>
            </h3>
            <p className="mt-0.5 text-xs text-[#9D9FA8]">
              {copy.reminderPrefs.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="fenzo-lead-time"
              className="text-xs font-medium text-[#9D9FA8]"
            >
              {copy.reminderPrefs.leadTimeLabel}:
            </label>
            <select
              id="fenzo-lead-time"
              value={reminderPreferences.leadTimeHours}
              onChange={(e) =>
                onUpdateReminderPreferences({
                  leadTimeHours: Number(e.target.value) as 0 | 24 | 72,
                })
              }
              className="h-9 rounded-xl bg-[#191A1F]/6 dark:bg-[#101114] px-3 text-xs font-semibold text-[#101114] dark:text-[#F5F5F7] ring-1 ring-[#9D9FA8]/25 dark:ring-[#9D9FA8]/25 focus:outline-none focus:ring-2 focus:ring-[#9D9FA8] cursor-pointer"
            >
              <option value={0}>{copy.reminderPrefs.leadDayOf}</option>
              <option value={24}>{copy.reminderPrefs.lead24h}</option>
              <option value={72}>{copy.reminderPrefs.lead72h}</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {(
            [
              {
                key: 'notifyUpcomingPremieres',
                label: copy.reminderPrefs.premieresToggle,
                checked: reminderPreferences.notifyUpcomingPremieres,
              },
              {
                key: 'notifyNewEpisodes',
                label: copy.reminderPrefs.episodesToggle,
                checked: reminderPreferences.notifyNewEpisodes,
              },
              {
                key: 'notifyDelayUpdates',
                label: copy.reminderPrefs.delaysToggle,
                checked: reminderPreferences.notifyDelayUpdates,
              },
            ] as const
          ).map((toggle) => (
            <button
              key={toggle.key}
              type="button"
              role="switch"
              aria-checked={toggle.checked}
              onClick={() =>
                onUpdateReminderPreferences({ [toggle.key]: !toggle.checked })
              }
              className={`fenzo-btn fenzo-btn-chip !justify-between min-h-[42px] px-3.5 text-xs ${
                toggle.checked ? 'is-active' : ''
              }`}
            >
              <span>{toggle.label}</span>
              <span
                className={`h-2.5 w-2.5 rounded-[2px] ${
                  toggle.checked ? 'bg-[#70E000]' : 'bg-[#9D9FA8]/45'
                }`}
              />
            </button>
          ))}
        </div>
      </section>

      {isEmpty ? (
        <div className="rounded-2xl border border-dashed border-[#9D9FA8]/35 dark:border-[#9D9FA8]/25 bg-[#F5F5F7] dark:bg-[#191A1F]/70 p-8 sm:p-10 text-center space-y-2">
          <h3 className="text-base sm:text-lg font-bold text-[#101114] dark:text-[#F5F5F7]">
            {copy.sections.myReleasesEmptyTitle}
          </h3>
          <p className="text-xs sm:text-sm text-[#9D9FA8] max-w-lg mx-auto">
            {copy.sections.myReleasesEmptyDesc}
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Active Reminders */}
          {reminderEntries.length > 0 && (
            <section className="space-y-3">
              <h3 className="flex items-center gap-2 text-base sm:text-lg font-bold text-[#101114] dark:text-[#F5F5F7]">
                <Bell className="h-4 w-4 text-[#3E414A] dark:text-[#70E000]" />
                <span>
                  {copy.sections.myActiveReminders} (
                  {formatLocalizedNumber(reminderEntries.length, language)})
                </span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {reminderEntries.map(({ reminder, release }) => (
                  <div
                    key={reminder.releaseId}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-[#9D9FA8]/25 dark:border-[#9D9FA8]/20 bg-[#F5F5F7] dark:bg-[#191A1F]/88 p-3.5"
                  >
                    <button
                      type="button"
                      onClick={() => onInspectRelease(release)}
                      className="min-w-0 flex-1 text-start cursor-pointer"
                    >
                      <p className="text-sm font-bold text-[#101114] dark:text-[#F5F5F7] truncate hover:text-[#3E414A] dark:hover:text-[#70E000]">
                        {tText(release.localizedTitle, language)}
                      </p>
                      <p className="mt-0.5 font-mono-tabular text-xs text-[#9D9FA8]">
                        {release.releaseDate ?? copy.verification.dateTba}
                        {release.seasonNumber !== null && release.episodeNumber !== null
                          ? ` · S${release.seasonNumber} E${release.episodeNumber}`
                          : ''}
                      </p>
                    </button>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        aria-pressed={reminder.enabled}
                        onClick={() =>
                          onSetReminderEnabled(
                            reminder.releaseId,
                            !reminder.enabled,
                            release
                          )
                        }
                        className={`fenzo-btn fenzo-btn-chip h-9 px-3 text-xs ${
                          reminder.enabled ? 'is-active' : ''
                        }`}
                      >
                        {reminder.enabled ? (
                          <Bell className="h-3.5 w-3.5" />
                        ) : (
                          <BellOff className="h-3.5 w-3.5" />
                        )}
                        <span>
                          {reminder.enabled
                            ? copy.actions.reminderOn
                            : copy.actions.reminderDisabled}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onRemoveReminder(reminder.releaseId)}
                        aria-label={copy.actions.removeReminder}
                        className="fenzo-btn fenzo-btn-destructive h-9 w-9 p-0"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Followed Series */}
          {followedSeriesItems.length > 0 && (
            <section className="space-y-3">
              <h3 className="flex items-center gap-2 text-base sm:text-lg font-bold text-[#101114] dark:text-[#F5F5F7]">
                <Tv className="h-4 w-4 text-[#3E414A] dark:text-[#70E000]" />
                <span>{copy.sections.myFollowedSeries}</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                {followedSeriesItems.map((series) => {
                  const followState = followedSeriesMap[series.id];
                  const alertsOn = Boolean(followState?.notificationsEnabled);
                  return (
                    <div
                      key={series.id}
                      className="flex items-center gap-3 rounded-2xl border border-[#9D9FA8]/25 dark:border-[#9D9FA8]/20 bg-[#F5F5F7] dark:bg-[#191A1F]/88 p-3.5"
                    >
                      <MediaImage
                        src={series.poster}
                        alt={tText(series.title, language)}
                        className="h-16 w-11 rounded-lg object-cover shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() => onOpenFullDetails(series)}
                          className="block w-full text-start text-sm font-bold text-[#101114] dark:text-[#F5F5F7] hover:text-[#3E414A] dark:hover:text-[#70E000] truncate cursor-pointer"
                        >
                          {tText(series.title, language)}
                        </button>
                        <div className="mt-1.5 flex items-center gap-1.5">
                          <button
                            type="button"
                            aria-pressed={alertsOn}
                            onClick={() => onToggleSeriesAlerts(series)}
                            className={`fenzo-btn fenzo-btn-chip h-7 px-2.5 text-[11px] ${
                              alertsOn ? 'is-active' : ''
                            }`}
                          >
                            {alertsOn ? (
                              <Bell className="h-3 w-3" />
                            ) : (
                              <BellOff className="h-3 w-3" />
                            )}
                            <span>
                              {alertsOn ? copy.actions.alertsOn : copy.actions.alertsOff}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onUnfollowSeries(series.id)}
                            aria-label="Unfollow"
                            className="fenzo-btn fenzo-btn-icon h-7 w-7"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Upcoming Episodes from Followed Series */}
          {upcomingFollowedEpisodes.length > 0 && (
            <section className="space-y-3">
              <h3 className="text-base sm:text-lg font-bold text-[#101114] dark:text-[#F5F5F7]">
                {copy.sections.myUpcomingFollowedEpisodes}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {upcomingFollowedEpisodes.map((rel) => (
                  <ReleaseCard
                    key={rel.id}
                    release={rel}
                    language={language}
                    reminder={reminderMap.get(rel.id)}
                    isSeriesFollowed
                    onToggleReminder={onToggleReminder}
                    onInspectRelease={onInspectRelease}
                    onOpenFullDetails={onOpenFullDetails}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Watchlist Movies */}
          {watchlistMovies.length > 0 && (
            <section className="space-y-3">
              <h3 className="flex items-center gap-2 text-base sm:text-lg font-bold text-[#101114] dark:text-[#F5F5F7]">
                <BookmarkCheck className="h-4 w-4 text-[#3E414A] dark:text-[#70E000]" />
                <span>{copy.sections.myWatchlistMovies}</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {watchlistMovies.map((rel) => (
                  <ReleaseCard
                    key={rel.id}
                    release={rel}
                    language={language}
                    reminder={reminderMap.get(rel.id)}
                    isWatchlisted
                    onToggleReminder={onToggleReminder}
                    onInspectRelease={onInspectRelease}
                    onOpenFullDetails={onOpenFullDetails}
                    onToggleWatchlist={onToggleWatchlist}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Released Episodes from Followed Series */}
          {recentFollowedEpisodes.length > 0 && (
            <section className="space-y-3">
              <h3 className="text-base sm:text-lg font-bold text-[#101114] dark:text-[#F5F5F7]">
                {copy.sections.myRecentEpisodes}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {recentFollowedEpisodes.map((rel) => (
                  <ReleaseCard
                    key={rel.id}
                    release={rel}
                    language={language}
                    reminder={reminderMap.get(rel.id)}
                    isSeriesFollowed
                    onToggleReminder={onToggleReminder}
                    onInspectRelease={onInspectRelease}
                    onOpenFullDetails={onOpenFullDetails}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
