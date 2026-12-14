import { Language } from '../../../types/streaming';
import { DownloadRecord } from '../models/downloadModels';

export function formatBytes(bytes: number | null | undefined, language: Language): string {
  if (bytes === null || bytes === undefined || !Number.isFinite(bytes) || bytes < 0) {
    return '—';
  }
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const idx = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const val = bytes / Math.pow(1024, idx);
  const decimals = idx === 0 ? 0 : idx === 1 ? 0 : val >= 100 ? 0 : 1;
  const formatted = new Intl.NumberFormat(
    language === 'fa' ? 'fa-IR' : language === 'ar' ? 'ar-EG' : 'en-US',
    {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }
  ).format(val);
  return `${formatted} ${units[idx]}`;
}

export function formatTransferSpeed(
  bytesPerSecond: number | null | undefined,
  language: Language
): string | null {
  if (
    bytesPerSecond === null ||
    bytesPerSecond === undefined ||
    !Number.isFinite(bytesPerSecond) ||
    bytesPerSecond <= 0
  ) {
    return null;
  }
  return `${formatBytes(bytesPerSecond, language)}/s`;
}

export function formatEtaDuration(
  etaSeconds: number | null | undefined,
  language: Language
): string | null {
  if (
    etaSeconds === null ||
    etaSeconds === undefined ||
    !Number.isFinite(etaSeconds) ||
    etaSeconds < 0
  ) {
    return null;
  }
  const totalSec = Math.ceil(etaSeconds);
  const hours = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;

  if (language === 'fa') {
    if (hours > 0) return `${hours} ساعت و ${mins} دقیقه`;
    if (mins > 0) return `${mins} دقیقه و ${secs} ثانیه`;
    return `${secs} ثانیه`;
  }
  if (language === 'ar') {
    if (hours > 0) return `${hours} س ${mins} د`;
    if (mins > 0) return `${mins} د ${secs} ث`;
    return `${secs} ث`;
  }
  if (hours > 0) return `${hours}h ${mins}m`;
  if (mins > 0) return `${mins}m ${secs}s`;
  return `${secs}s`;
}

export function formatDownloadDate(timestamp: number | string | undefined, language: Language): string {
  if (!timestamp) return '—';
  const ms = typeof timestamp === 'string' ? Date.parse(timestamp) : timestamp;
  if (!Number.isFinite(ms)) return '—';
  const locale = language === 'fa' ? 'fa-IR' : language === 'ar' ? 'ar-EG' : 'en-US';
  try {
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(ms));
  } catch {
    return new Date(ms).toISOString().slice(0, 10);
  }
}

export function isOfflineLicenseExpired(record: Pick<DownloadRecord, 'offlineLicense'>): boolean {
  const expiresAt = record.offlineLicense?.expiresAt;
  if (!expiresAt) return false;
  const expiresMs = Date.parse(expiresAt);
  if (!Number.isFinite(expiresMs)) return false;
  return Date.now() >= expiresMs;
}

export function getLicenseRemainingDays(expiresAt?: string): number | null {
  if (!expiresAt) return null;
  const expiresMs = Date.parse(expiresAt);
  if (!Number.isFinite(expiresMs)) return null;
  const diffMs = expiresMs - Date.now();
  return Math.ceil(diffMs / 86400000);
}

export function buildDownloadItemId(
  mediaId: string,
  episodeId: string | undefined,
  tier: string
): string {
  return `${mediaId}::${episodeId || 'movie'}::${tier}`;
}
