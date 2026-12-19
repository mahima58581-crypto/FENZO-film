import React from 'react';
import { AppIcon } from '../../../../components/icons';
import { Language, MediaItem } from '../../../../types/streaming';
import { SeriesFollowState } from '../../../notifications/models/notificationModel';
import { ReleaseRecord, ReleaseReminderRecord } from '../../models/releaseModel';
import { RELEASE_CALENDAR_COPY } from '../../utils/releaseCalendarCopy';
import { ReleaseCard } from '../ReleaseCard/ReleaseCard';

interface UpcomingReleasesProps {
  language: Language;
  upcomingQueue: ReleaseRecord[];
  catalogArchive: ReleaseRecord[];
  reminderMap: Map<string, ReleaseReminderRecord>;
  watchlist: string[];
  followedSeriesMap: Record<string, SeriesFollowState>;
  onToggleReminder: (release: ReleaseRecord) => void;
  onInspectRelease: (release: ReleaseRecord) => void;
  onOpenFullDetails: (media: MediaItem) => void;
  onToggleWatchlist: (mediaId: string) => void;
  onToggleFollowSeries: (media: MediaItem) => void;
}

export const UpcomingReleases: React.FC<UpcomingReleasesProps> = ({
  language,
  upcomingQueue,
  catalogArchive,
  reminderMap,
  watchlist,
  followedSeriesMap,
  onToggleReminder,
  onInspectRelease,
  onOpenFullDetails,
  onToggleWatchlist,
  onToggleFollowSeries,
}) => {
  const copy = RELEASE_CALENDAR_COPY[language].sections;

  return (
    <div className="space-y-8">
      {/* Verified Upcoming Releases Queue */}
      <section className="space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-2 text-lg sm:text-xl font-bold text-[#101114] dark:text-[#F5F5F7]">
              <AppIcon name="sub.expiration" size="md" className="text-[#3E414A] dark:text-[#70E000]" />
              <span>{copy.upcomingTitle}</span>
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#555E58] dark:text-[#9D9FA8]">
              {copy.upcomingSubtitle}
            </p>
          </div>
        </div>

        {upcomingQueue.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#9D9FA8]/35 dark:border-[#9D9FA8]/25 bg-[#F5F5F7] dark:bg-[#191A1F]/70 p-6 sm:p-8 text-center space-y-2">
            <p className="text-sm sm:text-base font-bold text-[#101114] dark:text-[#F5F5F7]">
              {copy.upcomingEmptyTitle}
            </p>
            <p className="text-xs sm:text-sm text-[#555E58] dark:text-[#9D9FA8] max-w-xl mx-auto leading-relaxed">
              {copy.upcomingEmptyDesc}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {upcomingQueue.map((rel) => (
              <ReleaseCard
                key={rel.id}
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
            ))}
          </div>
        )}
      </section>

      {/* Verified Existing Catalog Titles & Episode Library */}
      {catalogArchive.length > 0 && (
        <section className="space-y-4">
          <div>
            <h2 className="flex items-center gap-2 text-lg sm:text-xl font-bold text-[#101114] dark:text-[#F5F5F7]">
              <AppIcon name="nav.library" size="md" className="text-[#3E414A] dark:text-[#70E000]" />
              <span>{copy.catalogArchiveTitle}</span>
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#555E58] dark:text-[#9D9FA8]">
              {copy.catalogArchiveSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {catalogArchive.map((rel) => (
              <ReleaseCard
                key={rel.id}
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
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
