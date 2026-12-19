import React from 'react';
import { Language } from '../../../../types/streaming';
import { ReleaseStatus } from '../../models/releaseModel';
import { useCountdown } from '../../hooks/useCountdown';
import { RELEASE_CALENDAR_COPY } from '../../utils/releaseCalendarCopy';
import { formatLocalizedNumber } from '../../utils/timezoneUtils';

interface CountdownProps {
  releaseDate: string | null;
  releaseTime: string | null;
  timezone: string | null;
  status: ReleaseStatus;
  language: Language;
  variant?: 'hero' | 'compact';
}

export const Countdown: React.FC<CountdownProps> = ({
  releaseDate,
  releaseTime,
  timezone,
  status,
  language,
  variant = 'compact',
}) => {
  const copy = RELEASE_CALENDAR_COPY[language].countdown;
  const breakdown = useCountdown(releaseDate, releaseTime, timezone, status);

  if (breakdown.mode === 'released') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3E414A] dark:text-[#70E000]">
        {copy.released}
      </span>
    );
  }

  if (breakdown.mode === 'unknown') {
    return (
      <span className="inline-flex items-center text-xs font-medium text-[#555E58] dark:text-[#9D9FA8]">
        {copy.tba}
      </span>
    );
  }

  if (breakdown.mode === 'date_only') {
    if (breakdown.days === 0) {
      return (
        <span className="inline-flex items-center gap-1.5 font-mono-tabular text-xs font-bold text-[#3E414A] dark:text-[#70E000]">
          {copy.todayDateOnly}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 font-mono-tabular text-xs font-semibold text-[#3E414A] dark:text-[#70E000]">
        <span>{copy.daysUntilPrefix}</span>
        <span>{formatLocalizedNumber(breakdown.days, language)}</span>
        <span>{copy.daysUnit}</span>
      </span>
    );
  }

  const cells = [
    { value: breakdown.days, label: copy.days },
    { value: breakdown.hours, label: copy.hours },
    { value: breakdown.minutes, label: copy.minutes },
    { value: breakdown.seconds, label: copy.seconds },
  ];

  if (variant === 'hero') {
    return (
      <div className="grid grid-cols-4 gap-2 sm:gap-3" role="timer" aria-live="off">
        {cells.map((cell) => (
          <div
            key={cell.label}
            className="flex flex-col items-center justify-center rounded-2xl border border-[#9D9FA8]/25 dark:border-[#9D9FA8]/25 bg-[#111412]/6 dark:bg-[#101114]/85 px-2.5 py-2.5 sm:px-3.5 sm:py-3"
          >
            <span className="font-mono-tabular text-xl sm:text-2xl font-bold tracking-tight text-[#3E414A] dark:text-[#70E000]">
              {String(cell.value).padStart(2, '0')}
            </span>
            <span className="mt-0.5 text-[10px] sm:text-[11px] font-medium uppercase tracking-wider text-[#555E58] dark:text-[#9D9FA8]">
              {cell.label}
            </span>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      className="inline-flex items-center gap-1.5 font-mono-tabular text-xs font-semibold text-[#3E414A] dark:text-[#70E000]"
      role="timer"
      aria-live="off"
    >
      <span>
        {String(breakdown.days).padStart(2, '0')}d
      </span>
      <span className="opacity-45">:</span>
      <span>{String(breakdown.hours).padStart(2, '0')}h</span>
      <span className="opacity-45">:</span>
      <span>{String(breakdown.minutes).padStart(2, '0')}m</span>
      <span className="opacity-45">:</span>
      <span>{String(breakdown.seconds).padStart(2, '0')}s</span>
    </div>
  );
};
