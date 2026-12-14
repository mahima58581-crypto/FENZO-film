import React from 'react';
import {
  Bell,
  BellOff,
  Bookmark,
  BookmarkCheck,
  CalendarClock,
  ExternalLink,
  Film,
  Tv,
} from 'lucide-react';
import { Language, MediaItem, tText } from '../../../../types/streaming';
import { MediaImage } from '../../../../components/MediaImage';
import { ReleaseRecord, ReleaseReminderRecord } from '../../models/releaseModel';
import { RELEASE_CALENDAR_COPY } from '../../utils/releaseCalendarCopy';
import {
  formatLocalizedNumber,
  resolveLocalReleaseSchedule,
} from '../../utils/timezoneUtils';
import { Countdown } from '../Countdown/Countdown';

interface ReleaseCardProps {
  release: ReleaseRecord;
  language: Language;
  reminder?: ReleaseReminderRecord;
  isWatchlisted?: boolean;
  isSeriesFollowed?: boolean;
  onToggleReminder: (release: ReleaseRecord) => void;
  onInspectRelease: (release: ReleaseRecord) => void;
  onOpenFullDetails?: (media: MediaItem) => void;
  onToggleWatchlist?: (mediaId: string) => void;
  onToggleFollowSeries?: (media: MediaItem) => void;
}

const STATUS_STYLE: Record<ReleaseRecord['status'], string> = {
  upcoming: 'text-[#3E414A] dark:text-[#70E000] bg-[#3E414A]/10 dark:bg-[#3E414A]/20 ring-[#9D9FA8]/35 dark:ring-[#70E000]/35',
  today: 'text-[#101114] bg-[#70E000] ring-[#70E000]',
  released: 'text-[#3E414A] dark:text-[#70E000] bg-[#70E000]/18 ring-[#70E000]/45',
  delayed: 'text-[#C4C8D0] bg-[#3E414A]/14 ring-[#9D9FA8]/45',
  cancelled: 'text-[#9D9FA8] bg-[#9D9FA8]/15 ring-[#9D9FA8]/35',
  unknown: 'text-[#9D9FA8] bg-[#191A1F]/6 dark:bg-[#101114]/65 ring-[#9D9FA8]/25',
};

export const ReleaseCard: React.FC<ReleaseCardProps> = ({
  release,
  language,
  reminder,
  isWatchlisted = false,
  isSeriesFollowed = false,
  onToggleReminder,
  onInspectRelease,
  onOpenFullDetails,
  onToggleWatchlist,
  onToggleFollowSeries,
}) => {
  const copy = RELEASE_CALENDAR_COPY[language];
  const schedule = resolveLocalReleaseSchedule(
    release.releaseDate,
    release.releaseTime,
    release.timezone,
    language
  );

  const title = tText(release.localizedTitle, language);
  const episodeLabel =
    release.seasonNumber !== null && release.episodeNumber !== null
      ? `S${formatLocalizedNumber(release.seasonNumber, language)} · E${formatLocalizedNumber(
          release.episodeNumber,
          language
        )}`
      : null;

  const epTitle =
    typeof release.episodeTitle === 'string'
      ? release.episodeTitle
      : release.episodeTitle
      ? tText(release.episodeTitle, language)
      : null;

  const reminderActive = Boolean(reminder?.enabled);

  return (
    <article
      className={`group flex flex-col justify-between rounded-2xl border border-[#9D9FA8]/25 dark:border-[#9D9FA8]/20 bg-[#F5F5F7] dark:bg-[#191A1F]/88 overflow-hidden transition-all duration-200 hover:border-[#9D9FA8] dark:hover:border-[#70E000]/55 ${
        release.status === 'cancelled' ? 'opacity-75' : ''
      }`}
    >
      <div className="p-4 flex gap-3.5">
        {/* Poster */}
        <button
          type="button"
          onClick={() => onInspectRelease(release)}
          className="relative h-28 w-20 rounded-xl overflow-hidden bg-[#191A1F]/6 dark:bg-[#101114] ring-1 ring-[#9D9FA8]/25 dark:ring-[#9D9FA8]/20 shrink-0 cursor-pointer"
        >
          {release.poster ? (
            <MediaImage
              src={release.poster}
              alt={title}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[#9D9FA8]">
              {release.contentType === 'movie' ? (
                <Film className="h-6 w-6" />
              ) : (
                <Tv className="h-6 w-6" />
              )}
            </div>
          )}
        </button>

        {/* Core Metadata */}
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold ring-1 ${STATUS_STYLE[release.status]}`}
            >
              {copy.statusLabels[release.status]}
            </span>

            <span className="text-[11px] font-medium text-[#9D9FA8]">
              {release.verified && !release.isEstimated
                ? copy.verification.confirmed
                : copy.verification.estimated}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onInspectRelease(release)}
            className="block w-full text-start cursor-pointer"
          >
            <h3
              className={`text-sm sm:text-base font-bold text-[#101114] dark:text-[#F5F5F7] group-hover:text-[#3E414A] dark:group-hover:text-[#70E000] transition-colors truncate ${
                release.status === 'cancelled' ? 'line-through' : ''
              }`}
            >
              {title}
            </h3>
          </button>

          {(episodeLabel || epTitle) && (
            <p className="text-xs font-medium text-[#3E414A] dark:text-[#70E000] truncate">
              {episodeLabel && <span className="font-mono-tabular me-1.5">{episodeLabel}</span>}
              {epTitle}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#9D9FA8]">
            <span>{copy.releaseTypeLabels[release.releaseType]}</span>
            <span aria-hidden="true">·</span>
            {schedule.formattedLocalDate ? (
              <span className="font-mono-tabular font-semibold text-[#101114] dark:text-[#F5F5F7]">
                {schedule.formattedLocalDate}
                {schedule.formattedLocalTime ? ` · ${schedule.formattedLocalTime}` : ''}
              </span>
            ) : release.releaseYear ? (
              <span className="font-mono-tabular">
                {formatLocalizedNumber(release.releaseYear, language)} · {copy.verification.dateTba}
              </span>
            ) : (
              <span>{copy.verification.dateTba}</span>
            )}
          </div>

          {release.contentType === 'series' && (
            <p className="text-[11px] text-[#9D9FA8]">
              {copy.scheduleTypeLabels[release.episodeScheduleType]}
              {release.country ? ` · ${release.country}` : ''}
            </p>
          )}

          {release.delayNote && (
            <p className="text-[11px] font-medium text-[#3E414A] dark:text-[#70E000]">
              {typeof release.delayNote === 'string'
                ? release.delayNote
                : tText(release.delayNote, language)}
            </p>
          )}

          {release.status !== 'released' && (
            <div className="pt-0.5">
              <Countdown
                releaseDate={release.releaseDate}
                releaseTime={release.releaseTime}
                timezone={release.timezone}
                status={release.status}
                language={language}
                variant="compact"
              />
            </div>
          )}
        </div>
      </div>

      {/* Action Footer */}
      <div className="px-4 py-2.5 border-t border-[#9D9FA8]/20 dark:border-[#9D9FA8]/18 bg-[#191A1F]/5 dark:bg-[#101114]/65 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {release.status !== 'cancelled' && release.status !== 'released' && (
            <button
              type="button"
              aria-pressed={reminderActive}
              onClick={() => onToggleReminder(release)}
              className={`fenzo-btn fenzo-btn-chip min-h-[34px] px-2.5 text-xs ${
                reminderActive ? 'is-active' : ''
              }`}
            >
              {reminderActive ? (
                <Bell className="h-3.5 w-3.5" />
              ) : (
                <BellOff className="h-3.5 w-3.5" />
              )}
              <span>
                {reminderActive ? copy.actions.reminderOn : copy.actions.remindMe}
              </span>
            </button>
          )}

          {release.contentType === 'movie' && onToggleWatchlist && (
            <button
              type="button"
              aria-pressed={isWatchlisted}
              onClick={() => onToggleWatchlist(release.contentId)}
              aria-label={
                isWatchlisted ? copy.actions.inWatchlist : copy.actions.addWatchlist
              }
              className={`fenzo-btn fenzo-btn-chip min-h-[34px] px-2.5 text-xs ${
                isWatchlisted ? 'is-active' : ''
              }`}
            >
              {isWatchlisted ? (
                <BookmarkCheck className="h-3.5 w-3.5" />
              ) : (
                <Bookmark className="h-3.5 w-3.5" />
              )}
              <span>
                {isWatchlisted ? copy.actions.inWatchlist : copy.actions.addWatchlist}
              </span>
            </button>
          )}

          {release.contentType === 'series' &&
            release.sourceMedia &&
            onToggleFollowSeries && (
              <button
                type="button"
                aria-pressed={isSeriesFollowed}
                onClick={() => onToggleFollowSeries(release.sourceMedia!)}
                className={`fenzo-btn fenzo-btn-chip min-h-[34px] px-2.5 text-xs ${
                  isSeriesFollowed ? 'is-active' : ''
                }`}
              >
                <CalendarClock className="h-3.5 w-3.5" />
                <span>
                  {isSeriesFollowed
                    ? copy.actions.followingSeries
                    : copy.actions.followSeries}
                </span>
              </button>
            )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onInspectRelease(release)}
            className="fenzo-btn fenzo-btn-ghost min-h-[34px] px-2.5 text-xs"
          >
            {copy.actions.viewRelease}
          </button>

          {release.sourceMedia && onOpenFullDetails && (
            <button
              type="button"
              onClick={() => onOpenFullDetails(release.sourceMedia!)}
              aria-label={copy.actions.openDetails}
              className="fenzo-btn fenzo-btn-icon h-[34px] w-[34px]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
};
