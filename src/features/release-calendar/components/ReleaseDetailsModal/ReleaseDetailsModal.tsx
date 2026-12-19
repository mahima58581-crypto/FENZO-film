import React, { useEffect } from 'react';
import { AppIcon } from '../../../../components/icons';
import { Language, MediaItem, tText } from '../../../../types/streaming';
import { MediaImage } from '../../../../components/MediaImage';
import { RatingSystemId } from '../../../content-rating/models/contentRatingModel';
import { contentRatingService } from '../../../content-rating/services/contentRatingService';
import { ReleaseRecord, ReleaseReminderRecord } from '../../models/releaseModel';
import { RELEASE_CALENDAR_COPY } from '../../utils/releaseCalendarCopy';
import {
  formatLocalizedNumber,
  resolveLocalReleaseSchedule,
} from '../../utils/timezoneUtils';
import { Countdown } from '../Countdown/Countdown';
import { MagneticButton } from '../../../../components/ui/MagneticButton';

interface ReleaseDetailsModalProps {
  release: ReleaseRecord | null;
  language: Language;
  ratingSystem: RatingSystemId;
  reminder?: ReleaseReminderRecord;
  onClose: () => void;
  onToggleReminder: (release: ReleaseRecord) => void;
  onOpenFullDetails: (media: MediaItem) => void;
}

export const ReleaseDetailsModal: React.FC<ReleaseDetailsModalProps> = ({
  release,
  language,
  ratingSystem,
  reminder,
  onClose,
  onToggleReminder,
  onOpenFullDetails,
}) => {
  useEffect(() => {
    if (!release) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [release, onClose]);

  if (!release) return null;

  const copy = RELEASE_CALENDAR_COPY[language];
  const title = tText(release.localizedTitle, language);
  const schedule = resolveLocalReleaseSchedule(
    release.releaseDate,
    release.releaseTime,
    release.timezone,
    language
  );

  const ratingBadge = contentRatingService.resolveAgeRating(
    release.rawAgeRating ?? release.sourceMedia?.rating,
    ratingSystem
  );

  const reminderActive = Boolean(reminder?.enabled);
  const epTitle =
    typeof release.episodeTitle === 'string'
      ? release.episodeTitle
      : release.episodeTitle
      ? tText(release.episodeTitle, language)
      : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="fenzo-release-modal-title"
      className="fenzo-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="fenzo-modal-panel w-full max-w-2xl overflow-hidden rounded-3xl"
      >
        {/* Top Artwork Header */}
        <div className="relative h-48 sm:h-56 bg-[#F4F6F5] dark:bg-[#101114] overflow-hidden">
          {(release.backdrop || release.poster) && (
            <MediaImage
              src={release.backdrop || release.poster || ''}
              alt={title}
              className="h-full w-full object-cover opacity-80"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#F5F5F7] via-transparent to-transparent dark:from-[#191A1F] dark:via-[#191A1F]/40 dark:to-[#101114]/50" />
          <MagneticButton
            type="button"
            variant="custom"
            magneticStrength="subtle"
            onClick={onClose}
            aria-label={copy.actions.close}
            className="fenzo-btn fenzo-btn-icon fenzo-btn-on-dark !absolute top-4 end-4 h-10 w-10"
          >
            <AppIcon name="ui.close" size="xs" />
          </MagneticButton>
        </div>

        {/* Body */}
        <div className="p-6 sm:p-7 -mt-8 relative z-10 space-y-5">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="px-2.5 py-1 rounded-lg bg-[#E5EAE6] text-[#141815] dark:bg-[#3E414A] dark:text-[#F5F5F7]">
              {copy.statusLabels[release.status]}
            </span>
            <span className="text-[#3E414A] dark:text-[#70E000]">
              {copy.releaseTypeLabels[release.releaseType]}
            </span>
            <span className="text-[#555E58] dark:text-[#9D9FA8]">
              ·{' '}
              {release.verified && !release.isEstimated
                ? copy.verification.confirmed
                : copy.verification.estimated}
            </span>
          </div>

          <div>
            <h2
              id="fenzo-release-modal-title"
              className="text-2xl font-bold text-[#101114] dark:text-[#F5F5F7]"
            >
              {title}
            </h2>
            {(release.seasonNumber !== null || epTitle) && (
              <p className="mt-1 text-sm font-medium text-[#3E414A] dark:text-[#70E000]">
                {release.seasonNumber !== null && release.episodeNumber !== null && (
                  <span className="font-mono-tabular me-2">
                    S{formatLocalizedNumber(release.seasonNumber, language)} · E
                    {formatLocalizedNumber(release.episodeNumber, language)}
                  </span>
                )}
                {epTitle}
              </p>
            )}
          </div>

          {release.status !== 'released' && (
            <Countdown
              releaseDate={release.releaseDate}
              releaseTime={release.releaseTime}
              timezone={release.timezone}
              status={release.status}
              language={language}
              variant="hero"
            />
          )}

          {/* Verified Schedule Grid */}
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-2xl border border-[#9D9FA8]/25 dark:border-[#9D9FA8]/20 bg-[#111412]/6 dark:bg-[#101114]/75 p-4 text-xs">
            <div className="flex items-start gap-2">
              <AppIcon name="nav.calendar" size="xs" className="text-[#3E414A] dark:text-[#70E000] shrink-0 mt-0.5" />
              <div>
                <dt className="text-[#555E58] dark:text-[#9D9FA8]">{copy.modal.exactDate}</dt>
                <dd className="mt-0.5 font-mono-tabular font-semibold text-[#101114] dark:text-[#F5F5F7]">
                  {schedule.formattedLocalDate ??
                    (release.releaseYear
                      ? `${formatLocalizedNumber(release.releaseYear, language)} · ${copy.verification.dateTba}`
                      : copy.verification.dateTba)}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <AppIcon name="media.duration" size="xs" className="text-[#3E414A] dark:text-[#70E000] shrink-0 mt-0.5" />
              <div>
                <dt className="text-[#555E58] dark:text-[#9D9FA8]">{copy.modal.localTime}</dt>
                <dd className="mt-0.5 font-mono-tabular font-semibold text-[#101114] dark:text-[#F5F5F7]">
                  {schedule.formattedLocalTime
                    ? `${schedule.formattedLocalTime} (${schedule.userTimezone})`
                    : copy.verification.timeTba}
                </dd>
                {schedule.formattedSourceTime && release.timezone && (
                  <p className="mt-0.5 text-[11px] text-[#555E58]/85 dark:text-[#9D9FA8]/85">
                    {copy.modal.sourceTime}: {schedule.formattedSourceTime} ({release.timezone})
                  </p>
                )}
              </div>
            </div>

            {release.contentType === 'series' && (
              <div className="flex items-start gap-2">
                <AppIcon name="nav.series" size="xs" className="text-[#3E414A] dark:text-[#70E000] shrink-0 mt-0.5" />
                <div>
                  <dt className="text-[#555E58] dark:text-[#9D9FA8]">{copy.modal.scheduleType}</dt>
                  <dd className="mt-0.5 font-semibold text-[#101114] dark:text-[#F5F5F7]">
                    {copy.scheduleTypeLabels[release.episodeScheduleType]}
                  </dd>
                </div>
              </div>
            )}

            {release.platformAvailability && (
              <div className="flex items-start gap-2">
                <AppIcon name="player.audioGlobe" size="xs" className="text-[#3E414A] dark:text-[#70E000] shrink-0 mt-0.5" />
                <div>
                  <dt className="text-[#555E58] dark:text-[#9D9FA8]">{copy.modal.platform}</dt>
                  <dd className="mt-0.5 font-semibold text-[#101114] dark:text-[#F5F5F7]">
                    {release.platformAvailability}
                  </dd>
                </div>
              </div>
            )}

            {ratingBadge && (
              <div className="flex items-start gap-2">
                <AppIcon name="sub.shieldOutline" size="xs" className="text-[#3E414A] dark:text-[#70E000] shrink-0 mt-0.5" />
                <div>
                  <dt className="text-[#555E58] dark:text-[#9D9FA8]">{copy.modal.ageRating}</dt>
                  <dd className="mt-0.5 font-mono-tabular font-semibold text-[#101114] dark:text-[#F5F5F7]">
                    {ratingBadge.code}
                  </dd>
                </div>
              </div>
            )}
          </dl>

          {release.synopsis && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#555E58] dark:text-[#9D9FA8]">
                {copy.modal.synopsis}
              </h3>
              <p className="mt-1.5 text-sm text-[#101114] dark:text-[#F5F5F7]/90 leading-relaxed line-clamp-3">
                {tText(release.synopsis, language)}
              </p>
            </div>
          )}

          {/* Footer CTA Row */}
          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-[#9D9FA8]/20 dark:border-[#9D9FA8]/20">
            {release.status !== 'cancelled' && release.status !== 'released' && (
              <MagneticButton
                type="button"
                variant="custom"
                magneticStrength="medium"
                onClick={() => onToggleReminder(release)}
                className={`fenzo-btn min-h-[42px] px-4 text-xs ${
                  reminderActive
                    ? 'fenzo-btn-primary'
                    : 'fenzo-btn-secondary'
                }`}
              >
                <AppIcon name="nav.notifications" size="xs" stateMotion="notify" />
                <span>
                  {reminderActive ? copy.actions.reminderOn : copy.actions.remindMe}
                </span>
              </MagneticButton>
            )}

            {release.sourceMedia && (
              <MagneticButton
                type="button"
                variant="custom"
                magneticStrength="strong"
                onClick={() => {
                  const target = release.sourceMedia!;
                  onClose();
                  onOpenFullDetails(target);
                }}
                className="fenzo-btn fenzo-btn-primary min-h-[42px] px-5 text-xs"
              >
                <AppIcon name="ui.externalLink" size="xs" />
                <span>{copy.actions.openDetails}</span>
              </MagneticButton>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
