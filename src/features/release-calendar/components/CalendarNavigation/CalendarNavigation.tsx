import React from 'react';
import { AppIcon, FenzoIconName } from '../../../../components/icons';
import { Language } from '../../../../types/streaming';
import { CalendarViewMode } from '../../models/releaseModel';
import { RELEASE_CALENDAR_COPY } from '../../utils/releaseCalendarCopy';
import {
  formatDayHeading,
  formatMonthHeading,
  formatShortDate,
} from '../../utils/timezoneUtils';

interface CalendarNavigationProps {
  language: Language;
  viewMode: CalendarViewMode;
  currentMonthDate: Date;
  selectedDateKey: string;
  onChangeViewMode: (mode: CalendarViewMode) => void;
  onPrevious: () => void;
  onNext: () => void;
  onToday: () => void;
}

export const CalendarNavigation: React.FC<CalendarNavigationProps> = ({
  language,
  viewMode,
  currentMonthDate,
  selectedDateKey,
  onChangeViewMode,
  onPrevious,
  onNext,
  onToday,
}) => {
  const copy = RELEASE_CALENDAR_COPY[language].modes;

  const headingLabel =
    viewMode === 'month'
      ? formatMonthHeading(
          currentMonthDate.getFullYear(),
          currentMonthDate.getMonth(),
          language
        )
      : viewMode === 'week'
      ? formatShortDate(selectedDateKey, language)
      : formatDayHeading(selectedDateKey, language);

  const modes: { id: CalendarViewMode; label: string; icon: FenzoIconName }[] = [
    { id: 'month', label: copy.month, icon: 'media.releaseDate' },
    { id: 'week', label: copy.week, icon: 'media.calendarRange' },
    { id: 'day', label: copy.day, icon: 'media.duration' },
  ];

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#9D9FA8]/25 dark:border-[#9D9FA8]/20 bg-[#F5F5F7] dark:bg-[#191A1F]/90 p-3 sm:p-4">
      {/* Period Controls */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onPrevious}
          aria-label={copy.prev}
          className="fenzo-btn fenzo-btn-icon h-10 w-10"
        >
          <AppIcon name="ui.chevronLeft" size="xs" className="rtl:rotate-180" />
        </button>

        <button
          type="button"
          onClick={onToday}
          className="fenzo-btn fenzo-btn-secondary h-10 px-3.5 text-xs"
        >
          <AppIcon name="nav.calendar" size={14} className="text-[#3E414A] dark:text-[#70E000]" />
          <span>{copy.today}</span>
        </button>

        <button
          type="button"
          onClick={onNext}
          aria-label={copy.next}
          className="fenzo-btn fenzo-btn-icon h-10 w-10"
        >
          <AppIcon name="ui.chevronRight" size="xs" className="rtl:rotate-180" />
        </button>

        <h2 className="ms-2 text-sm sm:text-base lg:text-lg font-bold text-[#101114] dark:text-[#F5F5F7]">
          {headingLabel}
        </h2>
      </div>

      {/* View Mode Switcher */}
      <div
        role="tablist"
        aria-label="Calendar view mode"
        className="inline-flex items-center gap-1 rounded-[6px] bg-[#111412]/10 dark:bg-[#101114] p-1 border border-[#9D9FA8]/25 dark:border-[#9D9FA8]/25"
      >
        {modes.map((m) => {
          const active = viewMode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChangeViewMode(m.id)}
              className={`fenzo-btn fenzo-btn-chip min-h-[36px] px-3 text-xs ${
                active
                  ? 'is-active'
                  : 'border-transparent bg-transparent'
              }`}
            >
              <AppIcon name={m.icon} size={14} />
              <span>{m.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
