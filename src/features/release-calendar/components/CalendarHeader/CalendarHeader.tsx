import React from 'react';
import { AppIcon } from '../../../../components/icons';
import { Language, tText } from '../../../../types/streaming';
import { MediaImage } from '../../../../components/MediaImage';
import { ReleaseRecord, ReleaseReminderRecord } from '../../models/releaseModel';
import { RELEASE_CALENDAR_COPY } from '../../utils/releaseCalendarCopy';
import { resolveLocalReleaseSchedule } from '../../utils/timezoneUtils';
import { Countdown } from '../Countdown/Countdown';
import { MagneticButton } from '../../../../components/ui/MagneticButton';

interface CalendarHeaderProps {
  language: Language;
  userTimezone: string;
  featuredUpcoming: ReleaseRecord | null;
  reminder?: ReleaseReminderRecord;
  onExploreCalendar: () => void;
  onToggleReminder: (release: ReleaseRecord) => void;
  onInspectRelease: (release: ReleaseRecord) => void;
}

export const CalendarHeader: React.FC<CalendarHeaderProps> = ({
  language,
  userTimezone,
  featuredUpcoming,
  reminder,
  onExploreCalendar,
  onToggleReminder,
  onInspectRelease,
}) => {
  const copy = RELEASE_CALENDAR_COPY[language];
  const scheduleInfo = featuredUpcoming
    ? resolveLocalReleaseSchedule(
        featuredUpcoming.releaseDate,
        featuredUpcoming.releaseTime,
        featuredUpcoming.timezone,
        language
      )
    : null;

  const isReminderActive = Boolean(reminder?.enabled);

  return (
    <section className="relative overflow-hidden rounded-3xl border border-[#9D9FA8]/25 dark:border-[#9D9FA8]/25 bg-[#F5F5F7] dark:bg-gradient-to-br dark:from-[#191A1F] dark:via-[#101114] dark:to-[#101114] shadow-[0_24px_60px_-24px_rgba(16,17,20,0.16)] dark:shadow-[0_24px_64px_-20px_rgba(16,17,20,0.95)]">
      {featuredUpcoming?.backdrop && (
        <div className="pointer-events-none absolute inset-0 opacity-12 dark:opacity-25">
          <MediaImage
            src={featuredUpcoming.backdrop}
            alt={tText(featuredUpcoming.localizedTitle, language)}
            className="h-full w-full object-cover"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#F5F5F7] via-[#F5F5F7]/85 to-transparent dark:from-[#101114] dark:via-[#191A1F]/85 dark:to-[#191A1F]/40" />
        </div>
      )}

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 p-6 sm:p-8 lg:p-10 items-center">
        {/* Editorial Title + Controls */}
        <div className="lg:col-span-7 space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#3E414A] dark:text-[#70E000]">
            <AppIcon name="media.releaseDate" size="xs" />
            <span>{copy.hero.subtitle}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#101114] dark:text-[#F5F5F7]">
            {copy.hero.title}
          </h1>

          <p className="max-w-2xl text-sm sm:text-base text-[#555E58] dark:text-[#9D9FA8] leading-relaxed">
            {copy.hero.description}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <MagneticButton
              variant="custom"
              magneticStrength="strong"
              type="button"
              onClick={onExploreCalendar}
              className="fenzo-btn fenzo-btn-primary min-h-[44px] px-5 py-2.5 text-sm"
            >
              <AppIcon name="nav.explore" size="xs" />
              <span>{copy.hero.exploreCta}</span>
            </MagneticButton>

            <div className="inline-flex items-center gap-2 text-xs text-[#555E58] dark:text-[#9D9FA8]">
              <AppIcon name="player.audioGlobe" size={14} className="text-[#3E414A] dark:text-[#70E000] shrink-0" />
              <span>{copy.hero.timezoneNote}</span>
              <span className="font-mono-tabular font-semibold text-[#101114] dark:text-[#F5F5F7]">
                {userTimezone}
              </span>
            </div>
          </div>
        </div>

        {/* Featured Upcoming Release & Live Countdown Panel */}
        <div className="lg:col-span-5">
          {featuredUpcoming ? (
            <div className="rounded-2xl border border-[#9D9FA8]/25 dark:border-[#9D9FA8]/25 bg-[#F5F5F7]/80 dark:bg-[#101114]/85 backdrop-blur-xl p-5 space-y-4">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider text-[#3E414A] dark:text-[#70E000]">
                  <AppIcon name="ui.ai" size={14} className="text-[#3E414A] dark:text-[#70E000]" />
                  {copy.hero.featuredUpcomingLabel}
                </span>
                <span className="text-[11px] font-medium text-[#555E58] dark:text-[#9D9FA8]">
                  {featuredUpcoming.verified && !featuredUpcoming.isEstimated
                    ? copy.verification.confirmed
                    : copy.verification.estimated}
                </span>
              </div>

              <div className="flex items-start gap-3.5">
                {featuredUpcoming.poster && (
                  <MediaImage
                    src={featuredUpcoming.poster}
                    alt={tText(featuredUpcoming.localizedTitle, language)}
                    className="h-20 w-14 rounded-xl object-cover ring-1 ring-[#9D9FA8]/25 dark:ring-[#9D9FA8]/25 shrink-0"
                    loading="eager"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <h2 className="text-base sm:text-lg font-bold text-[#101114] dark:text-[#F5F5F7] truncate">
                    {tText(featuredUpcoming.localizedTitle, language)}
                  </h2>
                  <p className="mt-0.5 text-xs text-[#555E58] dark:text-[#9D9FA8]">
                    {copy.releaseTypeLabels[featuredUpcoming.releaseType]}
                    {scheduleInfo?.formattedLocalDate ? ` · ${scheduleInfo.formattedLocalDate}` : ''}
                    {scheduleInfo?.formattedLocalTime ? ` · ${scheduleInfo.formattedLocalTime}` : ''}
                  </p>
                  {featuredUpcoming.source && (
                    <p className="mt-1 text-[11px] text-[#555E58]/85 dark:text-[#9D9FA8]/85">
                      {copy.verification.sourcePrefix} {featuredUpcoming.source}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#555E58] dark:text-[#9D9FA8]">
                  {copy.hero.countdownLabel}
                </p>
                <Countdown
                  releaseDate={featuredUpcoming.releaseDate}
                  releaseTime={featuredUpcoming.releaseTime}
                  timezone={featuredUpcoming.timezone}
                  status={featuredUpcoming.status}
                  language={language}
                  variant="hero"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <MagneticButton
                  variant="custom"
                  magneticStrength={isReminderActive ? 'strong' : 'medium'}
                  type="button"
                  onClick={() => onToggleReminder(featuredUpcoming)}
                  className={`fenzo-btn flex-1 min-h-[40px] px-3.5 text-xs ${
                    isReminderActive
                      ? 'fenzo-btn-primary'
                      : 'fenzo-btn-secondary'
                  }`}
                >
                  <AppIcon name="nav.notifications" size={14} stateMotion="notify" />
                  <span>
                    {isReminderActive ? copy.actions.reminderOn : copy.actions.remindMe}
                  </span>
                </MagneticButton>
                <MagneticButton
                  variant="custom"
                  magneticStrength="medium"
                  type="button"
                  onClick={() => onInspectRelease(featuredUpcoming)}
                  className="fenzo-btn fenzo-btn-secondary min-h-[40px] px-4 text-xs"
                >
                  {copy.actions.viewRelease}
                </MagneticButton>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-[#9D9FA8]/25 dark:border-[#9D9FA8]/20 bg-[#F5F5F7]/80 dark:bg-[#101114]/75 p-5 sm:p-6 space-y-2.5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#3E414A] dark:text-[#70E000]">
                <AppIcon name="media.releaseDate" size="xs" />
                <span>{copy.hero.featuredUpcomingLabel}</span>
              </div>
              <h2 className="text-base sm:text-lg font-bold text-[#101114] dark:text-[#F5F5F7]">
                {copy.hero.noUpcomingTitle}
              </h2>
              <p className="text-xs sm:text-sm text-[#555E58] dark:text-[#9D9FA8] leading-relaxed">
                {copy.hero.noUpcomingDesc}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
