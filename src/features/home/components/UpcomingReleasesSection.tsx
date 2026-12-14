import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Bell, BellRing, Calendar } from 'lucide-react';
import { isRtlLanguage, Language, MediaItem, tText } from '../../../types/streaming';
import { MediaImage } from '../../../components/MediaImage';
import { SeriesFollowState } from '../../notifications/models/notificationModel';
import { ReleaseRecord } from '../../release-calendar/models/releaseModel';
import { releaseDataService } from '../../release-calendar/services/releaseDataService';
import { HOME_REDESIGN_COPY } from '../utils/homeCopy';
import { HomeSectionHeader } from './HomeSectionHeader';

interface UpcomingReleasesSectionProps {
  language: Language;
  catalog: MediaItem[];
  followedSeriesMap?: Record<string, SeriesFollowState>;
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
  onFollowSeries,
  onUnfollowSeries,
  onOpenDetails,
  onOpenReleaseCalendar,
}) => {
  const copy = HOME_REDESIGN_COPY[language];
  const isRtl = isRtlLanguage(language);
  const DirectionalArrow = isRtl ? ArrowLeft : ArrowRight;
  const [upcomingRecords, setUpcomingRecords] = useState<ReleaseRecord[]>([]);

  useEffect(() => {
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
        setUpcomingRecords(verifiedUpcoming.slice(0, 8));
      })
      .catch(() => {
        if (active) setUpcomingRecords([]);
      });
    return () => {
      active = false;
    };
  }, [catalog]);

  // Strict honesty requirement: render ONLY when reliable upcoming release dates exist
  if (upcomingRecords.length === 0) return null;

  return (
    <section
      id="section-upcoming-releases"
      aria-labelledby="home-upcoming-heading"
      className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 scroll-mt-24"
    >
      <HomeSectionHeader
        id="home-upcoming-heading"
        indexLabel="12"
        title={copy.upcomingTitle}
        subtitle={copy.upcomingSubtitle}
        actionSlot={
          onOpenReleaseCalendar && (
            <button
              type="button"
              onClick={onOpenReleaseCalendar}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[10px] border border-black/10 dark:border-white/14 bg-white/80 dark:bg-[#181C1E] px-3.5 text-xs font-bold text-[#101114] dark:text-[#F5F7F5] hover:border-[#70E000]/60 hover:text-[#4FAD00] dark:hover:text-[#70E000] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Calendar className="h-3.5 w-3.5 text-[#4FAD00] dark:text-[#70E000]" aria-hidden="true" />
              <span>{copy.upcomingViewCalendar}</span>
              <DirectionalArrow className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {upcomingRecords.map((record) => {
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
            <article
              key={record.id}
              className="fenzo-home-card fenzo-home-surface group flex flex-col justify-between overflow-hidden rounded-[18px]"
            >
              <button
                type="button"
                onClick={() => media && onOpenDetails(media)}
                className="relative aspect-[16/10] w-full overflow-hidden bg-[#0B0D0E] text-start cursor-pointer"
              >
                <MediaImage
                  src={record.backdrop || record.poster || media?.backdrop || media?.poster || ''}
                  alt={title}
                  loading="lazy"
                  className="h-full w-full [&_img]:object-cover transition-transform duration-700 group-hover:scale-[1.06]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#0B0D0E]/85 via-transparent to-transparent"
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
                    {isFollowed ? (
                      <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{isFollowed ? copy.reminderSet : copy.remindMe}</span>
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
