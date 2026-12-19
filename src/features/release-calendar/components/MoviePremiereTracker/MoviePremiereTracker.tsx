import React from 'react';
import { AppIcon } from '../../../../components/icons';
import { Language, MediaItem, tText } from '../../../../types/streaming';
import { MediaImage } from '../../../../components/MediaImage';
import { ReleaseRecord, ReleaseReminderRecord } from '../../models/releaseModel';
import { RELEASE_CALENDAR_COPY } from '../../utils/releaseCalendarCopy';
import {
  formatLocalizedNumber,
  resolveLocalReleaseSchedule,
} from '../../utils/timezoneUtils';
import { Countdown } from '../Countdown/Countdown';

interface MoviePremiereTrackerProps {
  language: Language;
  movies: ReleaseRecord[];
  reminderMap: Map<string, ReleaseReminderRecord>;
  watchlist: string[];
  onToggleReminder: (release: ReleaseRecord) => void;
  onInspectRelease: (release: ReleaseRecord) => void;
  onOpenFullDetails: (media: MediaItem) => void;
  onToggleWatchlist: (mediaId: string) => void;
}

export const MoviePremiereTracker: React.FC<MoviePremiereTrackerProps> = ({
  language,
  movies,
  reminderMap,
  watchlist,
  onToggleReminder,
  onInspectRelease,
  onOpenFullDetails,
  onToggleWatchlist,
}) => {
  const copy = RELEASE_CALENDAR_COPY[language];

  return (
    <section className="space-y-4">
      <div>
        <h2 className="flex items-center gap-2 text-lg sm:text-xl font-bold text-[#101114] dark:text-[#F5F5F7]">
          <AppIcon name="nav.movies" size="md" className="text-[#3E414A] dark:text-[#70E000]" />
          <span>{copy.sections.movieTrackerTitle}</span>
        </h2>
        <p className="mt-1 text-xs sm:text-sm text-[#555E58] dark:text-[#9D9FA8]">
          {copy.sections.movieTrackerSubtitle}
        </p>
      </div>

      {movies.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#9D9FA8]/35 dark:border-[#9D9FA8]/25 bg-[#F5F5F7] dark:bg-[#191A1F]/70 p-8 text-center">
          <p className="text-sm font-semibold text-[#101114] dark:text-[#F5F5F7]">
            {copy.sections.upcomingEmptyTitle}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {movies.map((movie) => {
            const title = tText(movie.localizedTitle, language);
            const schedule = resolveLocalReleaseSchedule(
              movie.releaseDate,
              movie.releaseTime,
              movie.timezone,
              language
            );
            const inWatchlist = watchlist.includes(movie.contentId);
            const reminderActive = Boolean(reminderMap.get(movie.id)?.enabled);

            return (
              <article
                key={movie.id}
                className="flex flex-col sm:flex-row gap-4 rounded-2xl border border-[#9D9FA8]/25 dark:border-[#9D9FA8]/20 bg-[#F5F5F7] dark:bg-[#191A1F]/88 p-4"
              >
                {movie.poster && (
                  <button
                    type="button"
                    onClick={() => onInspectRelease(movie)}
                    className="h-40 sm:h-auto sm:w-28 rounded-xl overflow-hidden shrink-0 ring-1 ring-[#9D9FA8]/25 dark:ring-[#9D9FA8]/20 cursor-pointer"
                  >
                    <MediaImage
                      src={movie.poster}
                      alt={title}
                      className="h-full w-full object-cover"
                    />
                  </button>
                )}

                <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#3E414A] dark:text-[#70E000]">
                        {copy.statusLabels[movie.status]}
                      </span>
                      <span className="text-[#555E58] dark:text-[#9D9FA8]">
                        {movie.verified && !movie.isEstimated
                          ? copy.verification.confirmed
                          : copy.verification.estimated}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-[#101114] dark:text-[#F5F5F7] truncate">
                      {title}
                    </h3>

                    <dl className="grid grid-cols-2 gap-2 pt-1 text-xs">
                      <div className="rounded-xl bg-[#111412]/6 dark:bg-[#101114]/80 p-2.5">
                        <dt className="flex items-center gap-1 text-[11px] text-[#555E58] dark:text-[#9D9FA8]">
                          <AppIcon name="nav.movies" size={12} />
                          <span>{copy.sections.theatricalLabel}</span>
                        </dt>
                        <dd className="mt-1 font-mono-tabular font-semibold text-[#101114] dark:text-[#F5F5F7]">
                          {movie.theatricalDate ??
                            (movie.releaseType === 'theatrical'
                              ? schedule.formattedLocalDate
                              : null) ??
                            copy.verification.dateTba}
                        </dd>
                      </div>

                      <div className="rounded-xl bg-[#111412]/6 dark:bg-[#101114]/80 p-2.5">
                        <dt className="flex items-center gap-1 text-[11px] text-[#555E58] dark:text-[#9D9FA8]">
                          <AppIcon name="nav.series" size={12} />
                          <span>{copy.sections.digitalLabel}</span>
                        </dt>
                        <dd className="mt-1 font-mono-tabular font-semibold text-[#101114] dark:text-[#F5F5F7]">
                          {movie.digitalDate ??
                            (movie.releaseType === 'digital'
                              ? schedule.formattedLocalDate
                              : null) ??
                            (movie.status === 'released' && movie.releaseYear
                              ? formatLocalizedNumber(movie.releaseYear, language)
                              : copy.verification.dateTba)}
                        </dd>
                      </div>
                    </dl>

                    {movie.platformAvailability && (
                      <p className="text-xs text-[#555E58] dark:text-[#9D9FA8]">
                        {copy.sections.platformLabel}:{' '}
                        <span className="font-semibold text-[#101114] dark:text-[#F5F5F7]">
                          {movie.platformAvailability}
                        </span>
                      </p>
                    )}

                    {movie.status !== 'released' && (
                      <Countdown
                        releaseDate={movie.releaseDate}
                        releaseTime={movie.releaseTime}
                        timezone={movie.timezone}
                        status={movie.status}
                        language={language}
                        variant="compact"
                      />
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      aria-pressed={inWatchlist}
                      onClick={() => onToggleWatchlist(movie.contentId)}
                      className={`fenzo-btn fenzo-btn-chip min-h-[36px] px-3 text-xs ${
                        inWatchlist ? 'is-active' : ''
                      }`}
                    >
                      <AppIcon name={inWatchlist ? 'media.watchlistAdded' : 'media.watchlist'} size={14} />
                      <span>
                        {inWatchlist ? copy.actions.inWatchlist : copy.actions.addWatchlist}
                      </span>
                    </button>

                    {movie.status !== 'released' && movie.status !== 'cancelled' && (
                      <button
                        type="button"
                        aria-pressed={reminderActive}
                        onClick={() => onToggleReminder(movie)}
                        className={`fenzo-btn fenzo-btn-chip min-h-[36px] px-3 text-xs ${
                          reminderActive ? 'is-active' : ''
                        }`}
                      >
                        <AppIcon name="nav.notifications" size={14} stateMotion="notify" />
                        <span>
                          {reminderActive ? copy.actions.reminderOn : copy.actions.remindMe}
                        </span>
                      </button>
                    )}

                    {movie.sourceMedia && (
                      <button
                        type="button"
                        onClick={() => onOpenFullDetails(movie.sourceMedia!)}
                        aria-label={copy.actions.openDetails}
                        className="fenzo-btn fenzo-btn-secondary ms-auto min-h-[36px] px-3 text-xs"
                      >
                        <AppIcon name="ui.externalLink" size={14} />
                        <span>{copy.actions.openDetails}</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
