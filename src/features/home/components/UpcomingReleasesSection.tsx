import React, { useEffect, useState } from 'react';
import { AppIcon } from '../../../components/icons';
import { Language, MediaItem, tText } from '../../../types/streaming';
import { MediaImage } from '../../../components/MediaImage';
import { SeriesFollowState } from '../../notifications/models/notificationModel';
import { ReleaseRecord } from '../../release-calendar/models/releaseModel';
import { releaseDataService } from '../../release-calendar/services/releaseDataService';
import { HOME_REDESIGN_COPY } from '../utils/homeCopy';
import { EditorialCarouselSection } from './EditorialCarouselSection';

interface UpcomingReleasesSectionProps {
  language: Language;
  catalog: MediaItem[];
  followedSeriesMap?: Record<string, SeriesFollowState>;
  prefetchedRecords?: ReleaseRecord[];
  indexLabel?: string;
  totalSectionsLabel?: string;
  showChapterDivider?: boolean;
  onFollowSeries?: (media: MediaItem) => void;
  onUnfollowSeries?: (id: string) => void;
  onOpenDetails: (item: MediaItem) => void;
  onOpenReleaseCalendar?: () => void;
}

function getCountdownDays(releaseDate: string): number | null {
  const parsed = Date.parse(`${releaseDate}T12:00:00Z`);
  if (!Number.isFinite(parsed)) return null;
  const now = new Date();
  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 12, 0, 0);
  return Math.round((parsed - todayUtc) / 86_400_000);
}

export const UpcomingReleasesSection: React.FC<UpcomingReleasesSectionProps> = ({
  language,
  catalog,
  followedSeriesMap = {},
  prefetchedRecords,
  indexLabel = '12',
  totalSectionsLabel,
  showChapterDivider = true,
  onFollowSeries,
  onUnfollowSeries,
  onOpenDetails,
  onOpenReleaseCalendar,
}) => {
  const copy = HOME_REDESIGN_COPY[language];
  const [fetchedRecords, setFetchedRecords] = useState<ReleaseRecord[]>([]);

  useEffect(() => {
    if (prefetchedRecords !== undefined) return;
    let active = true;
    void releaseDataService
      .getAllReleases()
      .then((records) => {
        if (!active) return;
        const verifiedUpcoming = records.filter(
          (r) =>
            (r.status === 'upcoming' || r.status === 'today') &&
            Boolean(r.releaseDate)
        );
        setFetchedRecords(verifiedUpcoming.slice(0, 8));
      })
      .catch(() => {
        if (active) setFetchedRecords([]);
      });
    return () => {
      active = false;
    };
  }, [catalog, prefetchedRecords]);

  const upcomingRecords = prefetchedRecords ?? fetchedRecords;

  // Strict honesty requirement: render ONLY when reliable upcoming release dates exist
  if (upcomingRecords.length === 0) return null;

  return (
    <EditorialCarouselSection
      id="section-upcoming-releases"
      indexLabel={indexLabel}
      totalSectionsLabel={totalSectionsLabel}
      showChapterDivider={showChapterDivider}
      tone="upcoming"
      title={copy.upcomingTitle}
      subtitle={copy.upcomingSubtitle}
      items={upcomingRecords}
      language={language}
      loop={false}
      visibleCards={{ base: 1, sm: 2, md: 2, lg: 3, xl: 4, xxl: 4, xxxl: 5 }}
      speed={1}
      actionLabel={onOpenReleaseCalendar ? copy.upcomingViewCalendar : undefined}
      actionIcon={
        onOpenReleaseCalendar ? (
          <AppIcon
            name="nav.calendar"
            size="xs"
            className="text-[#4FAD00] dark:text-[#70E000]"
          />
        ) : undefined
      }
      onActionClick={onOpenReleaseCalendar}
      getItemKey={(record) => `up-${record.id}`}
      getItemImageUrl={(record) => {
        const media =
          record.sourceMedia ?? catalog.find((item) => item.id === record.contentId);
        return record.backdrop || record.poster || media?.backdrop || media?.poster || '';
      }}
      onItemActivate={(record) => {
        const media =
          record.sourceMedia ?? catalog.find((item) => item.id === record.contentId);
        if (media) onOpenDetails(media);
      }}
      renderItem={(record) => {
        const media =
          record.sourceMedia ?? catalog.find((item) => item.id === record.contentId);
        const title = record.localizedTitle
          ? tText(record.localizedTitle, language)
          : record.title;
        const isFollowed = Boolean(followedSeriesMap[record.contentId]);
        const days = record.releaseDate ? getCountdownDays(record.releaseDate) : null;
        const dateLabel =
          record.status === 'today' || days === 0
            ? copy.todayLabel
            : record.releaseDate ?? '';

        return (
          <article className="fenzo-home-card fenzo-home-surface group flex flex-col justify-between overflow-hidden rounded-[18px]">
            <button
              type="button"
              onClick={() => media && onOpenDetails(media)}
              className="relative aspect-[16/10] w-full overflow-hidden bg-[#F4F6F5] dark:bg-[#0B0D0E] text-start cursor-pointer"
            >
              <MediaImage
                src={record.backdrop || record.poster || media?.backdrop || media?.poster || ''}
                alt={title}
                contentId={record.contentId}
                titleFallback={title}
                loading="lazy"
                sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 340px"
                className="h-full w-full"
                imgClassName="transition-transform duration-700 group-hover:scale-[1.05]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0B0D0E]/32 via-transparent to-transparent"
              />
            </button>

            <div className="p-4 space-y-2.5 text-start">
              <div className="flex items-center justify-between gap-2 text-xs font-mono-tabular">
                <span className="font-bold text-[#4FAD00] dark:text-[#70E000]">
                  {dateLabel}
                </span>
                <span className="text-[#52555E] dark:text-[#92999A]">
                  {record.contentType === 'series' ? copy.seriesLabel : copy.movieLabel}
                </span>
              </div>

              <h3 className="text-sm sm:text-base font-extrabold text-[#101114] dark:text-[#F5F7F5] truncate">
                {title}
              </h3>

              {media && (onFollowSeries || onUnfollowSeries) && (
                <button
                  type="button"
                  onClick={() =>
                    isFollowed ? onUnfollowSeries?.(media.id) : onFollowSeries?.(media)
                  }
                  aria-pressed={isFollowed}
                  className={`mt-1 inline-flex w-full min-h-[36px] items-center justify-center gap-1.5 rounded-[10px] border text-xs font-bold transition-colors cursor-pointer ${
                    isFollowed
                      ? 'border-[#70E000] bg-[#70E000]/15 text-[#4FAD00] dark:text-[#70E000]'
                      : 'border-black/10 dark:border-white/14 text-[#101114] dark:text-[#F5F7F5] hover:border-[#70E000]/60'
                  }`}
                >
                  <AppIcon
                    name={isFollowed ? 'nav.notificationsActive' : 'nav.notifications'}
                    size="xs"
                    stateMotion="notify"
                  />
                  <span>{isFollowed ? copy.reminderSet : copy.remindMe}</span>
                </button>
              )}
            </div>
          </article>
        );
      }}
    />
  );
};
