import React from 'react';
import { AppIcon } from '../../../../components/icons';
import { Language, MediaItem } from '../../../../types/streaming';
import { SeriesFollowState } from '../../../notifications/models/notificationModel';
import { ReleaseRecord, ReleaseReminderRecord } from '../../models/releaseModel';
import { RELEASE_CALENDAR_COPY } from '../../utils/releaseCalendarCopy';
import { formatDayHeading, resolveLocalReleaseSchedule } from '../../utils/timezoneUtils';
import { ReleaseCard } from '../ReleaseCard/ReleaseCard';

interface DailyTimelineProps {
  language: Language;
  selectedDateKey: string;
  dayReleases: ReleaseRecord[];
  reminderMap: Map<string, ReleaseReminderRecord>;
  watchlist: string[];
  followedSeriesMap: Record<string, SeriesFollowState>;
  onToggleReminder: (release: ReleaseRecord) => void;
  onInspectRelease: (release: ReleaseRecord) => void;
  onOpenFullDetails: (media: MediaItem) => void;
  onToggleWatchlist: (mediaId: string) => void;
  onToggleFollowSeries: (media: MediaItem) => void;
}

export const DailyTimeline: React.FC<DailyTimelineProps> = ({
  language,
  selectedDateKey,
  dayReleases,
  reminderMap,
  watchlist,
  followedSeriesMap,
  onToggleReminder,
  onInspectRelease,
  onOpenFullDetails,
  onToggleWatchlist,
  onToggleFollowSeries,
}) => {
  const copy = RELEASE_CALENDAR_COPY[language];

  return (
    <section className="rounded-2xl border border-[#9D9FA8]/25 dark:border-[#9D9FA8]/20 bg-[#F5F5F7] dark:bg-[#191A1F]/88 p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#9D9FA8]/25 dark:border-[#9D9FA8]/20">
        <div className="flex items-center gap-2">
          <AppIcon name="media.duration" size="xs" className="text-[#3E414A] dark:text-[#70E000]" />
          <h3 className="text-base sm:text-lg font-bold text-[#101114] dark:text-[#F5F5F7]">
            {formatDayHeading(selectedDateKey, language)}
          </h3>
        </div>
      </div>

      {dayReleases.length === 0 ? (
        <div className="py-10 text-center space-y-2">
          <AppIcon name="media.calendarEmpty" size={32} className="mx-auto text-[#3E414A] dark:text-[#70E000] opacity-75" />
          <p className="text-sm font-semibold text-[#101114] dark:text-[#F5F5F7]">
            {copy.sections.dayEmptyTitle}
          </p>
          <p className="text-xs text-[#555E58] dark:text-[#9D9FA8] max-w-md mx-auto">
            {copy.sections.dayEmptyDesc}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {dayReleases.map((rel) => {
            const schedule = resolveLocalReleaseSchedule(
              rel.releaseDate,
              rel.releaseTime,
              rel.timezone,
              language
            );
            return (
              <div key={rel.id} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start">
                <div className="md:col-span-3 rounded-xl bg-[#111412]/6 dark:bg-[#101114] p-3 ring-1 ring-[#9D9FA8]/25 dark:ring-[#9D9FA8]/25">
                  <p className="font-mono-tabular text-sm font-bold text-[#3E414A] dark:text-[#70E000]">
                    {schedule.formattedLocalTime ?? copy.verification.timeTba}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#555E58] dark:text-[#9D9FA8]">
                    {schedule.userTimezone}
                  </p>
                  {schedule.formattedSourceTime && rel.timezone && (
                    <p className="mt-1 text-[10px] text-[#555E58]/80 dark:text-[#9D9FA8]/80">
                      {copy.modal.sourceTime}: {schedule.formattedSourceTime} ({rel.timezone})
                    </p>
                  )}
                </div>

                <div className="md:col-span-9">
                  <ReleaseCard
                    release={rel}
                    language={language}
                    reminder={reminderMap.get(rel.id)}
                    isWatchlisted={watchlist.includes(rel.contentId)}
                    isSeriesFollowed={Boolean(followedSeriesMap[rel.contentId])}
                    onToggleReminder={onToggleReminder}
                    onInspectRelease={onInspectRelease}
                    onOpenFullDetails={onOpenFullDetails}
                    onToggleWatchlist={onToggleWatchlist}
                    onToggleFollowSeries={onToggleFollowSeries}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
