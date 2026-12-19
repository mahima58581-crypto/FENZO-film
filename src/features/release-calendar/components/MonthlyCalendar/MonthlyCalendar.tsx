import React from 'react';
import { AppIcon } from '../../../../components/icons';
import { Language, tText } from '../../../../types/streaming';
import { ReleaseRecord } from '../../models/releaseModel';
import {
  formatLocalizedNumber,
  getWeekdayLabels,
  toLocalDateKey,
} from '../../utils/timezoneUtils';

interface MonthlyCalendarProps {
  language: Language;
  currentMonthDate: Date;
  selectedDateKey: string;
  releasesByDateKey: Map<string, ReleaseRecord[]>;
  onSelectDate: (dateKey: string) => void;
  onInspectRelease: (release: ReleaseRecord) => void;
}

export const MonthlyCalendar: React.FC<MonthlyCalendarProps> = ({
  language,
  currentMonthDate,
  selectedDateKey,
  releasesByDateKey,
  onSelectDate,
  onInspectRelease,
}) => {
  const weekStartsOnSaturday = language === 'ar' || language === 'fa';
  const weekdayLabels = getWeekdayLabels(language, weekStartsOnSaturday);

  const year = currentMonthDate.getFullYear();
  const month = currentMonthDate.getMonth();
  const firstDayOfMonth = new Date(year, month, 1, 12, 0, 0);
  const daysInMonth = new Date(year, month + 1, 0, 12, 0, 0).getDate();

  const rawWeekday = firstDayOfMonth.getDay(); // 0=Sun..6=Sat
  const leadingEmptyCount = weekStartsOnSaturday
    ? (rawWeekday + 1) % 7
    : rawWeekday;

  const totalCells = Math.ceil((leadingEmptyCount + daysInMonth) / 7) * 7;
  const todayKey = toLocalDateKey(new Date());

  const cells: {
    dateKey: string;
    dayNum: number;
    inCurrentMonth: boolean;
  }[] = [];

  for (let i = 0; i < totalCells; i++) {
    const dayOffset = i - leadingEmptyCount + 1;
    const cellDate = new Date(year, month, dayOffset, 12, 0, 0);
    cells.push({
      dateKey: toLocalDateKey(cellDate),
      dayNum: cellDate.getDate(),
      inCurrentMonth: cellDate.getMonth() === month,
    });
  }

  return (
    <div className="rounded-2xl border border-[#9D9FA8]/25 dark:border-[#9D9FA8]/20 bg-[#F5F5F7] dark:bg-[#191A1F]/88 overflow-hidden">
      {/* Weekday Header */}
      <div className="grid grid-cols-7 border-b border-[#9D9FA8]/25 dark:border-[#9D9FA8]/20 bg-[#111412]/6 dark:bg-[#101114]/85">
        {weekdayLabels.map((label) => (
          <div
            key={label}
            className="py-2.5 text-center text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[#555E58] dark:text-[#9D9FA8]"
          >
            {label}
          </div>
        ))}
      </div>

      {/* Calendar Cells */}
      <div className="grid grid-cols-7 divide-x divide-y divide-[#9D9FA8]/20 dark:divide-[#3E414A]/18 rtl:divide-x-reverse">
        {cells.map((cell) => {
          const dayReleases = releasesByDateKey.get(cell.dateKey) ?? [];
          const isToday = cell.dateKey === todayKey;
          const isSelected = cell.dateKey === selectedDateKey;
          const movieCount = dayReleases.filter((r) => r.contentType === 'movie').length;
          const seriesCount = dayReleases.filter((r) => r.contentType === 'series').length;

          return (
            <div
              key={cell.dateKey}
              onClick={() => onSelectDate(cell.dateKey)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectDate(cell.dateKey);
                }
              }}
              aria-pressed={isSelected}
              className={`min-h-[84px] sm:min-h-[108px] p-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#9D9FA8] ${
                !cell.inCurrentMonth
                  ? 'bg-[#111412]/5 dark:bg-[#101114]/50 text-[#555E58]/50 dark:text-[#9D9FA8]/50'
                  : isSelected
                  ? 'bg-[#3E414A]/12 dark:bg-[#3E414A]/24'
                  : 'hover:bg-[#111412]/5 dark:hover:bg-[#3E414A]/14'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span
                  className={`inline-flex h-6 min-w-[24px] px-1 items-center justify-center rounded-lg font-mono-tabular text-xs font-semibold ${
                    isToday
                      ? 'bg-[#70E000] text-[#101114] font-bold'
                      : isSelected
                      ? 'bg-[#141815] text-white dark:bg-[#3E414A] dark:text-[#F5F5F7]'
                      : 'text-[#101114] dark:text-[#F5F5F7]'
                  }`}
                >
                  {formatLocalizedNumber(cell.dayNum, language)}
                </span>

                {(movieCount > 0 || seriesCount > 0) && (
                  <div className="flex items-center gap-1">
                    {movieCount > 0 && (
                      <span
                        title={`${movieCount} movies`}
                        className="inline-flex items-center gap-0.5 text-[10px] font-mono-tabular font-bold text-[#3E414A] dark:text-[#70E000]"
                      >
                        <AppIcon name="nav.movies" size={12} />
                        {movieCount > 1 ? formatLocalizedNumber(movieCount, language) : null}
                      </span>
                    )}
                    {seriesCount > 0 && (
                      <span
                        title={`${seriesCount} episodes`}
                        className="inline-flex items-center gap-0.5 text-[10px] font-mono-tabular font-bold text-[#101114] dark:text-[#F5F5F7]/85"
                      >
                        <AppIcon name="nav.series" size={12} />
                        {seriesCount > 1 ? formatLocalizedNumber(seriesCount, language) : null}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {dayReleases.length > 0 && (
                <div className="mt-1.5 space-y-1">
                  {dayReleases.slice(0, 2).map((rel) => (
                    <button
                      key={rel.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onInspectRelease(rel);
                      }}
                      className={`fenzo-btn fenzo-btn-chip !block w-full truncate text-start px-1.5 py-0.5 text-[10px] ${
                        rel.contentType === 'movie' ? 'is-active' : ''
                      }`}
                    >
                      {tText(rel.localizedTitle, language)}
                    </button>
                  ))}
                  {dayReleases.length > 2 && (
                    <span className="block px-1 text-[10px] font-mono-tabular text-[#555E58] dark:text-[#9D9FA8]">
                      +{formatLocalizedNumber(dayReleases.length - 2, language)}
                    </span>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
