import { Language } from '../../../types/streaming';
import { TimingBreakdown } from '../models/membershipModel';

/**
 * Parses an ISO or date-only string into epoch milliseconds.
 * If only a date (YYYY-MM-DD) is provided, it resolves to 23:59:59.999 local time.
 */
export function parseExpirationTimestamp(dateStr: string): number {
  if (!dateStr) return 0;
  // If date-only format YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr.trim())) {
    const [year, month, day] = dateStr.split('-').map(Number);
    const d = new Date(year, month - 1, day, 23, 59, 59, 999);
    return d.getTime();
  }
  const parsed = Date.parse(dateStr);
  return isNaN(parsed) ? 0 : parsed;
}

export function parseStartTimestamp(dateStr: string): number {
  if (!dateStr) return 0;
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr.trim())) {
    const [year, month, day] = dateStr.split('-').map(Number);
    const d = new Date(year, month - 1, day, 0, 0, 0, 0);
    return d.getTime();
  }
  const parsed = Date.parse(dateStr);
  return isNaN(parsed) ? 0 : parsed;
}

export function calculateSubscriptionTiming(
  startsAt: string,
  expiresAt: string,
  nowOverride?: number,
  nextBillingDateStr?: string | null,
  localeLanguage: Language = 'en'
): TimingBreakdown {
  const nowMs = typeof nowOverride === 'number' ? nowOverride : Date.now();
  const startMs = parseStartTimestamp(startsAt);
  const expiresMs = parseExpirationTimestamp(expiresAt);

  const rawRemaining = expiresMs - nowMs;
  const isExpired = rawRemaining <= 0;
  const remainingMs = Math.max(0, rawRemaining);

  const SECOND = 1000;
  const MINUTE = 60 * SECOND;
  const HOUR = 60 * MINUTE;
  const DAY = 24 * HOUR;

  const remainingDays = Math.floor(remainingMs / DAY);
  const remainingHours = Math.floor((remainingMs % DAY) / HOUR);
  const remainingMinutes = Math.floor((remainingMs % HOUR) / MINUTE);
  const remainingSeconds = Math.floor((remainingMs % MINUTE) / SECOND);

  const rawElapsed = Math.max(0, nowMs - startMs);
  const totalSpanMs = Math.max(DAY, expiresMs - startMs);
  const elapsedMs = Math.min(rawElapsed, totalSpanMs);

  const elapsedDays = Math.min(
    Math.round(totalSpanMs / DAY),
    Math.floor(elapsedMs / DAY)
  );
  const totalDurationDays = Math.max(1, Math.round(totalSpanMs / DAY));

  const percentageConsumed = isExpired
    ? 100
    : Math.min(100, Math.max(0, Math.round((elapsedMs / totalSpanMs) * 100)));
  const percentageRemaining = 100 - percentageConsumed;

  const isExpiringSoon = !isExpired && remainingDays <= 7;
  const isExpiringUrgent = !isExpired && remainingMs <= DAY;

  const formattedStartDate = formatMembershipDate(startsAt, localeLanguage);
  const formattedExpirationDate = formatMembershipDate(expiresAt, localeLanguage);
  const formattedNextBillingDate = nextBillingDateStr
    ? formatMembershipDate(nextBillingDateStr, localeLanguage)
    : null;

  return {
    nowMs,
    startMs,
    expiresMs,
    remainingMs,
    remainingDays,
    remainingHours,
    remainingMinutes,
    remainingSeconds,
    elapsedMs,
    elapsedDays,
    totalDurationDays,
    percentageConsumed,
    percentageRemaining,
    isExpired,
    isExpiringSoon,
    isExpiringUrgent,
    formattedStartDate,
    formattedExpirationDate,
    formattedNextBillingDate,
  };
}

export function formatMembershipDate(
  isoDateStr: string,
  language: Language,
  options?: Intl.DateTimeFormatOptions
): string {
  if (!isoDateStr) return '';
  const timestamp = parseExpirationTimestamp(isoDateStr);
  if (!timestamp) return isoDateStr;

  const locale = language === 'fa' ? 'fa-IR' : language === 'ar' ? 'ar-SA' : 'en-US';

  const defaultOptions: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    ...options,
  };

  try {
    return new Intl.DateTimeFormat(locale, defaultOptions).format(new Date(timestamp));
  } catch {
    return new Date(timestamp).toLocaleDateString();
  }
}

export function formatMembershipDateTime(
  isoDateStr: string,
  language: Language
): string {
  return formatMembershipDate(isoDateStr, language, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
