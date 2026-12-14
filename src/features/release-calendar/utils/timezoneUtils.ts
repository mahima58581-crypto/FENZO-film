import { Language } from '../../../types/streaming';
import {
  CountdownBreakdown,
  LocalizedReleaseTimeInfo,
  ReleaseStatus,
  TimezoneServiceInterface,
} from '../models/releaseModel';

const LOCALE_MAP: Record<Language, string> = {
  en: 'en-US',
  ar: 'ar-EG-u-ca-gregory',
  fa: 'fa-IR-u-ca-gregory',
};

export function getCalendarLocale(language: Language): string {
  return LOCALE_MAP[language] || 'en-US';
}

export function getUserLocalTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

export function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseIsoDateParts(dateStr: string | null): {
  year: number;
  month: number;
  day: number;
} | null {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr.trim())) return null;
  const [y, m, d] = dateStr.trim().split('-').map(Number);
  if (!y || m < 1 || m > 12 || d < 1 || d > 31) return null;
  return { year: y, month: m, day: d };
}

export function parseTimeParts(timeStr: string | null): { hour: number; minute: number } | null {
  if (!timeStr || !/^\d{1,2}:\d{2}$/.test(timeStr.trim())) return null;
  const [h, m] = timeStr.trim().split(':').map(Number);
  if (h < 0 || h > 23 || m < 0 || m > 59) return null;
  return { hour: h, minute: m };
}

/**
 * Converts a YYYY-MM-DD + HH:mm wall-clock date in `sourceTimezone` into an accurate UTC timestamp.
 */
export function zonedDateTimeToUtcMs(
  releaseDate: string,
  releaseTime: string,
  sourceTimezone: string
): number | null {
  const dateParts = parseIsoDateParts(releaseDate);
  const timeParts = parseTimeParts(releaseTime);
  if (!dateParts || !timeParts) return null;

  try {
    const roughUtc = Date.UTC(
      dateParts.year,
      dateParts.month - 1,
      dateParts.day,
      timeParts.hour,
      timeParts.minute,
      0
    );

    const dtf = new Intl.DateTimeFormat('en-US', {
      timeZone: sourceTimezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });

    const parts = dtf.formatToParts(new Date(roughUtc));
    const map: Record<string, number> = {};
    for (const p of parts) {
      if (p.type !== 'literal') {
        map[p.type] = Number(p.value);
      }
    }

    const hourVal = map.hour === 24 ? 0 : map.hour;
    const zonedAsUtc = Date.UTC(
      map.year,
      map.month - 1,
      map.day,
      hourVal,
      map.minute,
      map.second
    );

    const offsetMs = zonedAsUtc - roughUtc;
    return roughUtc - offsetMs;
  } catch {
    return null;
  }
}

export function resolveLocalReleaseSchedule(
  releaseDate: string | null,
  releaseTime: string | null,
  sourceTimezone: string | null,
  language: Language
): LocalizedReleaseTimeInfo {
  const userTimezone = getUserLocalTimezone();
  const locale = getCalendarLocale(language);
  const dateParts = parseIsoDateParts(releaseDate);

  if (!dateParts || !releaseDate) {
    return {
      utcTimestampMs: null,
      localDateKey: null,
      formattedLocalDate: null,
      formattedLocalTime: null,
      formattedSourceTime: null,
      userTimezone,
      hasExactTime: false,
    };
  }

  const timeParts = parseTimeParts(releaseTime);

  if (timeParts && sourceTimezone) {
    const utcMs = zonedDateTimeToUtcMs(releaseDate, releaseTime!, sourceTimezone);
    if (utcMs !== null) {
      const targetDate = new Date(utcMs);
      const localKeyParts = new Intl.DateTimeFormat('en-CA', {
        timeZone: userTimezone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).format(targetDate);

      const formattedLocalDate = new Intl.DateTimeFormat(locale, {
        timeZone: userTimezone,
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }).format(targetDate);

      const formattedLocalTime = new Intl.DateTimeFormat(locale, {
        timeZone: userTimezone,
        hour: '2-digit',
        minute: '2-digit',
      }).format(targetDate);

      const formattedSourceTime = new Intl.DateTimeFormat(locale, {
        timeZone: sourceTimezone,
        hour: '2-digit',
        minute: '2-digit',
      }).format(targetDate);

      return {
        utcTimestampMs: utcMs,
        localDateKey: localKeyParts,
        formattedLocalDate,
        formattedLocalTime,
        formattedSourceTime,
        userTimezone,
        hasExactTime: true,
      };
    }
  }

  // Date-only (no verified time): keep date exact without fabricating an hour
  const localMidnight = new Date(dateParts.year, dateParts.month - 1, dateParts.day, 12, 0, 0);
  const formattedLocalDate = new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(localMidnight);

  return {
    utcTimestampMs: null,
    localDateKey: releaseDate,
    formattedLocalDate,
    formattedLocalTime: null,
    formattedSourceTime: null,
    userTimezone,
    hasExactTime: false,
  };
}

export function computeCountdownBreakdown(
  releaseDate: string | null,
  releaseTime: string | null,
  sourceTimezone: string | null,
  status: ReleaseStatus,
  nowMs: number = Date.now()
): CountdownBreakdown {
  if (status === 'released') {
    return { mode: 'released', days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  if (status === 'unknown' || status === 'cancelled' || !releaseDate) {
    return { mode: 'unknown', days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  const dateParts = parseIsoDateParts(releaseDate);
  if (!dateParts) {
    return { mode: 'unknown', days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  const timeParts = parseTimeParts(releaseTime);
  if (timeParts && sourceTimezone) {
    const utcMs = zonedDateTimeToUtcMs(releaseDate, releaseTime!, sourceTimezone);
    if (utcMs !== null) {
      const diffMs = utcMs - nowMs;
      if (diffMs <= 0) {
        return { mode: 'released', days: 0, hours: 0, minutes: 0, seconds: 0 };
      }
      const totalSeconds = Math.floor(diffMs / 1000);
      const days = Math.floor(totalSeconds / 86400);
      const hours = Math.floor((totalSeconds % 86400) / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;
      return { mode: 'exact', days, hours, minutes, seconds };
    }
  }

  // Date-only countdown (compares calendar days cleanly without inventing hours)
  const nowDate = new Date(nowMs);
  const todayMidnight = Date.UTC(nowDate.getFullYear(), nowDate.getMonth(), nowDate.getDate());
  const targetMidnight = Date.UTC(dateParts.year, dateParts.month - 1, dateParts.day);
  const diffDays = Math.round((targetMidnight - todayMidnight) / 86400_000);

  if (diffDays < 0) {
    return { mode: 'released', days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  return {
    mode: 'date_only',
    days: diffDays,
    hours: 0,
    minutes: 0,
    seconds: 0,
  };
}

export function formatMonthHeading(year: number, monthIndex0: number, language: Language): string {
  const locale = getCalendarLocale(language);
  const d = new Date(year, monthIndex0, 15, 12, 0, 0);
  return new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(d);
}

export function formatDayHeading(dateKey: string, language: Language): string {
  const parts = parseIsoDateParts(dateKey);
  if (!parts) return dateKey;
  const locale = getCalendarLocale(language);
  const d = new Date(parts.year, parts.month - 1, parts.day, 12, 0, 0);
  return new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(d);
}

export function formatShortDate(dateKey: string, language: Language): string {
  const parts = parseIsoDateParts(dateKey);
  if (!parts) return dateKey;
  const locale = getCalendarLocale(language);
  const d = new Date(parts.year, parts.month - 1, parts.day, 12, 0, 0);
  return new Intl.DateTimeFormat(locale, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(d);
}

export function getWeekdayLabels(language: Language, weekStartsOnSaturday: boolean): string[] {
  const locale = getCalendarLocale(language);
  const formatter = new Intl.DateTimeFormat(locale, { weekday: 'short' });
  // 2026-11-29 is Sunday (index 0); 2026-11-28 is Saturday
  const startDay = weekStartsOnSaturday ? 28 : 29;
  const labels: string[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(2026, 10, startDay + i, 12, 0, 0);
    labels.push(formatter.format(d));
  }
  return labels;
}

export function formatLocalizedNumber(num: number, language: Language): string {
  try {
    return new Intl.NumberFormat(getCalendarLocale(language)).format(num);
  } catch {
    return String(num);
  }
}

export const timezoneService: TimezoneServiceInterface = {
  getUserTimezone: getUserLocalTimezone,
  resolveLocalSchedule: resolveLocalReleaseSchedule,
};
