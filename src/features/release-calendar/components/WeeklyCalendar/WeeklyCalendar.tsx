import React from 'react';
import { CalendarDays, Film, Tv } from 'lucide-react';
import { Language, tText } from '../../../../types/streaming';
import { ReleaseRecord } from '../../models/releaseModel';
import { RELEASE_CALENDAR_COPY } from '../../utils/releaseCalendarCopy';
import {
  formatLocalizedNumber,
  formatShortDate,
  parseIsoDateParts,
  resolveLocalReleaseSchedule,
  toLocalDateKey,
} from '../../utils/timezoneUtils';

interface WeeklyCalendarProps {
  language: Language;
  selectedDateKey: string;
  releasesByDateKey: Map<string, ReleaseRecord[]>;
  onSelectDate: (dateKey: string) => void;
  onInspectRelease: (release: ReleaseRecord) => void;
}

export const WeeklyCalendar: React.FC<WeeklyCalendarProps> = ({
  language,
  selectedDateKey,
  releasesByDateKey,
  onSelectDate,
  onInspectRelease,
}) => {
  const copy = RELEASE_CALENDAR_COPY[language];
  const weekStartsOnSaturday = language === 'ar' || language === 'fa';
  const parts = parseIsoDateParts(selectedDateKey);
  const anchor = parts
    ? new Date(parts.year, parts.month - 1, parts.day, 12, 0, 0)
    : new Date();

  const rawDay = anchor.getDay(); // 0=Sun..6=Sat
  const offsetFromWeekStart = weekStartsOnSaturday ? (rawDay + 1) % 7 : rawDay;
  const weekStart = new Date(
    anchor.getFullYear(),
    anchor.getMonth(),
    anchor.getDate() - offsetFromWeekStart,
    12,
    0,
    0
  );

  const todayKey = toLocalDateKey(new Date());
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(
      weekStart.getFullYear(),
      weekStart.getMonth(),
      weekStart.getDate() + i,
      12,
      0,
      0
    );
    const key = toLocalDateKey(d);
    return {
      dateKey: key,
      label: formatShortDate(key, language),
      releases: releasesByDateKey.get(key) ?? [],
    };
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
      {days.map((day) => {
        const isToday = day.dateKey === todayKey;
        const isSelected = day.dateKey === selectedDateKey;
        return (
          <div
            key={day.dateKey}
            onClick={() => onSelectDate(day.dateKey)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectDate(day.dateKey);
              }
            }}
            className={`flex flex-col rounded-2xl border p-3.5 transition-colors cursor-pointer min-h-[180px] ${
              isSelected
                ? 'border-[#9D9FA8] dark:border-[#70E000] bg-[#3E414A]/10 dark:bg-[#3E414A]/24'
                : 'border-[#9D9FA8]/25 dark:border-[#9D9FA8]/20 bg-[#F5F5F7] dark:bg-[#191A1F]/88 hover:border-[#9D9FA8] dark:hover:border-[#70E000]/55'
            }`}
          >
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#9D9FA8]/20 dark:border-[#9D9FA8]/18">
              <span
                className={`text-xs font-bold ${
                  isToday
                    ? 'text-[#3E414A] dark:text-[#70E000]'
                    : 'text-[#101114] dark:text-[#F5F5F7]'
                }`}
              >
                {day.label}
              </span>
              {day.releases.length > 0 && (
                <span className="font-mono-tabular text-[11px] font-bold text-[#3E414A] dark:text-[#70E000]">
                  {formatLocalizedNumber(day.releases.length, language)}
                </span>
              )}
            </div>

            {day.releases.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center py-6 text-center text-[#9D9FA8]/60">
                <CalendarDays className="h-4 w-4 mb-1 opacity-60" />
                <span className="text-[11px]">—</span>
              </div>
            ) : (
              <div className="mt-2.5 space-y-2">
                {day.releases.map((rel) => {
                  const schedule = resolveLocalReleaseSchedule(
                    rel.releaseDate,
                    rel.releaseTime,
                    rel.timezone,
                    language
                  );
                  return (
                    <button
                      key={rel.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onInspectRelease(rel);
                      }}
                      className="w-full text-start rounded-xl border border-[#9D9FA8]/25 dark:border-[#9D9FA8]/20 bg-[#191A1F]/6 dark:bg-[#101114]/85 p-2.5 hover:border-[#9D9FA8] dark:hover:border-[#70E000]/55 transition-colors cursor-pointer space-y-1"
                    >
                      <div className="flex items-center justify-between gap-1 text-[10px] font-semibold">
                        <span className="inline-flex items-center gap-1 text-[#3E414A] dark:text-[#70E000]">
                          {rel.contentType === 'movie' ? (
                            <Film className="h-3 w-3" />
                          ) : (
                            <Tv className="h-3 w-3" />
                          )}
                          {copy.releaseTypeLabels[rel.releaseType]}
                        </span>
                        {schedule.formattedLocalTime && (
                          <span className="font-mono-tabular text-[#9D9FA8]">
                            {schedule.formattedLocalTime}
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-bold text-[#101114] dark:text-[#F5F5F7] line-clamp-2">
                        {tText(rel.localizedTitle, language)}
                      </p>
                      {rel.seasonNumber !== null && rel.episodeNumber !== null && (
                        <p className="font-mono-tabular text-[10px] text-[#9D9FA8]">
                          S{rel.seasonNumber} · E{rel.episodeNumber}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
