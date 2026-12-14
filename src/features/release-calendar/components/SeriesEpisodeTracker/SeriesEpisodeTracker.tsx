import React from 'react';
import { Bell, BellOff, Check, ExternalLink, Plus, Tv } from 'lucide-react';
import { Language, MediaItem, tText } from '../../../../types/streaming';
import { MediaImage } from '../../../../components/MediaImage';
import { SeriesFollowState } from '../../../notifications/models/notificationModel';
import { ReleaseRecord, ReleaseReminderRecord } from '../../models/releaseModel';
import { RELEASE_CALENDAR_COPY } from '../../utils/releaseCalendarCopy';
import { formatLocalizedNumber } from '../../utils/timezoneUtils';
import { ReleaseCard } from '../ReleaseCard/ReleaseCard';

interface SeriesEpisodeTrackerProps {
  language: Language;
  seriesReleases: ReleaseRecord[];
  catalog: MediaItem[];
  followedSeriesMap: Record<string, SeriesFollowState>;
  reminderMap: Map<string, ReleaseReminderRecord>;
  onFollowSeries: (media: MediaItem) => void;
  onUnfollowSeries: (mediaId: string) => void;
  onToggleSeriesAlerts: (media: MediaItem) => void;
  onToggleReminder: (release: ReleaseRecord) => void;
  onInspectRelease: (release: ReleaseRecord) => void;
  onOpenFullDetails: (media: MediaItem) => void;
}

export const SeriesEpisodeTracker: React.FC<SeriesEpisodeTrackerProps> = ({
  language,
  seriesReleases,
  catalog,
  followedSeriesMap,
  reminderMap,
  onFollowSeries,
  onUnfollowSeries,
  onToggleSeriesAlerts,
  onToggleReminder,
  onInspectRelease,
  onOpenFullDetails,
}) => {
  const copy = RELEASE_CALENDAR_COPY[language];
  const allSeries = catalog.filter((m) => m.type === 'series');

  const upcomingEpisodes = seriesReleases.filter((r) => r.status !== 'released');
  const releasedEpisodes = seriesReleases.filter((r) => r.status === 'released');

  return (
    <div className="space-y-8">
      {/* Multi-Series Follow Directory */}
      <section className="space-y-4">
        <div>
          <h2 className="flex items-center gap-2 text-lg sm:text-xl font-bold text-[#101114] dark:text-[#F5F5F7]">
            <Tv className="h-5 w-5 text-[#3E414A] dark:text-[#70E000]" />
            <span>{copy.sections.seriesTrackerTitle}</span>
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[#9D9FA8]">
            {copy.sections.seriesTrackerSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {allSeries.map((series) => {
            const followState = followedSeriesMap[series.id];
            const isFollowed = Boolean(followState);
            const alertsEnabled = Boolean(followState?.notificationsEnabled);
            const seriesTitle = tText(series.title, language);
            const totalSeasons = series.seasons?.length ?? 0;
            const totalEpisodes =
              series.seasons?.reduce((sum, s) => sum + s.episodes.length, 0) ?? 0;

            return (
              <article
                key={series.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-[#9D9FA8]/25 dark:border-[#9D9FA8]/20 bg-[#F5F5F7] dark:bg-[#191A1F]/88 p-4"
              >
                <div className="flex gap-3.5">
                  <MediaImage
                    src={series.poster}
                    alt={seriesTitle}
                    className="h-24 w-16 rounded-xl object-cover ring-1 ring-[#9D9FA8]/25 dark:ring-[#9D9FA8]/20 shrink-0"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <h3 className="text-base font-bold text-[#101114] dark:text-[#F5F5F7] truncate">
                      {seriesTitle}
                    </h3>
                    <p className="font-mono-tabular text-xs text-[#9D9FA8]">
                      {formatLocalizedNumber(series.year, language)} ·{' '}
                      {formatLocalizedNumber(totalSeasons, language)}S ·{' '}
                      {formatLocalizedNumber(totalEpisodes, language)}E
                    </p>
                    <p className="text-[11px] font-medium text-[#3E414A] dark:text-[#70E000]">
                      {copy.scheduleTypeLabels.unknown}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#9D9FA8]/20 dark:border-[#9D9FA8]/18">
                  <button
                    type="button"
                    aria-pressed={isFollowed}
                    onClick={() =>
                      isFollowed ? onUnfollowSeries(series.id) : onFollowSeries(series)
                    }
                    className={`fenzo-btn fenzo-btn-chip min-h-[36px] px-3 text-xs ${
                      isFollowed ? 'is-active' : ''
                    }`}
                  >
                    {isFollowed ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <Plus className="h-3.5 w-3.5" />
                    )}
                    <span>
                      {isFollowed
                        ? copy.actions.followingSeries
                        : copy.actions.followSeries}
                    </span>
                  </button>

                  {isFollowed && (
                    <button
                      type="button"
                      aria-pressed={alertsEnabled}
                      onClick={() => onToggleSeriesAlerts(series)}
                      className={`fenzo-btn fenzo-btn-chip min-h-[36px] px-3 text-xs ${
                        alertsEnabled ? 'is-active' : ''
                      }`}
                    >
                      {alertsEnabled ? (
                        <Bell className="h-3.5 w-3.5" />
                      ) : (
                        <BellOff className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {alertsEnabled ? copy.actions.alertsOn : copy.actions.alertsOff}
                      </span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onOpenFullDetails(series)}
                    aria-label={copy.actions.openDetails}
                    className="fenzo-btn fenzo-btn-icon ms-auto h-9 w-9"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Upcoming Episode Schedule (only shown when verified future episodes exist) */}
      {upcomingEpisodes.length > 0 && (
        <section className="space-y-4">
          <h3 className="text-base sm:text-lg font-bold text-[#101114] dark:text-[#F5F5F7]">
            {copy.sections.upcomingTitle}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {upcomingEpisodes.map((ep) => (
              <ReleaseCard
                key={ep.id}
                release={ep}
                language={language}
                reminder={reminderMap.get(ep.id)}
                isSeriesFollowed={Boolean(followedSeriesMap[ep.contentId])}
                onToggleReminder={onToggleReminder}
                onInspectRelease={onInspectRelease}
                onOpenFullDetails={onOpenFullDetails}
                onToggleFollowSeries={(media) =>
                  followedSeriesMap[media.id]
                    ? onUnfollowSeries(media.id)
                    : onFollowSeries(media)
                }
              />
            ))}
          </div>
        </section>
      )}

      {/* Released Episodes Currently in Catalog */}
      {releasedEpisodes.length > 0 && (
        <section className="space-y-4">
          <h3 className="text-base sm:text-lg font-bold text-[#101114] dark:text-[#F5F5F7]">
            {copy.sections.catalogArchiveTitle}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {releasedEpisodes.map((ep) => (
              <ReleaseCard
                key={ep.id}
                release={ep}
                language={language}
                reminder={reminderMap.get(ep.id)}
                isSeriesFollowed={Boolean(followedSeriesMap[ep.contentId])}
                onToggleReminder={onToggleReminder}
                onInspectRelease={onInspectRelease}
                onOpenFullDetails={onOpenFullDetails}
                onToggleFollowSeries={(media) =>
                  followedSeriesMap[media.id]
                    ? onUnfollowSeries(media.id)
                    : onFollowSeries(media)
                }
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
