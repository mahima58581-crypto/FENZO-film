import { Language } from '../types/streaming';

export type FenzoErrorKind =
  | 'server'
  | 'offline'
  | 'not_found'
  | 'subscription'
  | 'client'
  | 'unknown';

export interface FenzoServerRequestErrorOptions {
  status?: number;
  code?: string;
  kind?: FenzoErrorKind;
  retryable?: boolean;
  cause?: unknown;
}

export class FenzoServerRequestError extends Error {
  readonly status?: number;
  readonly code?: string;
  readonly kind: FenzoErrorKind;
  readonly retryable: boolean;

  constructor(message: string, options: FenzoServerRequestErrorOptions = {}) {
    super(message);
    this.name = 'FenzoServerRequestError';
    this.status = options.status;
    this.code = options.code;
    this.kind =
      options.kind ??
      (isHttpServerStatus(options.status)
        ? 'server'
        : options.status === 404
        ? 'not_found'
        : options.status === 401 || options.status === 402 || options.status === 403
        ? 'subscription'
        : options.status && options.status >= 400 && options.status < 500
        ? 'client'
        : 'server');
    this.retryable = options.retryable ?? this.kind === 'server';
    if (options.cause !== undefined) {
      (this as Error & { cause?: unknown }).cause = options.cause;
    }
  }
}

export function isHttpServerStatus(status?: number | null): boolean {
  return typeof status === 'number' && Number.isInteger(status) && status >= 500 && status <= 599;
}

function getErrorMessage(error?: unknown): string {
  if (typeof error === 'string') return error;
  if (error instanceof Error) return error.message || error.name;
  if (error && typeof error === 'object') {
    const obj = error as Record<string, unknown>;
    if (typeof obj.message === 'string') return obj.message;
  }
  return '';
}

function getErrorCode(error?: unknown): string {
  if (error && typeof error === 'object') {
    const obj = error as Record<string, unknown>;
    if (typeof obj.code === 'string') return obj.code;
  }
  return '';
}

export function extractErrorStatusCode(
  error?: unknown,
  explicitStatus?: number | null
): number | null {
  if (typeof explicitStatus === 'number' && Number.isFinite(explicitStatus)) {
    return explicitStatus;
  }

  if (error && typeof error === 'object') {
    const obj = error as Record<string, unknown>;
    if (typeof obj.status === 'number' && Number.isFinite(obj.status)) {
      return obj.status;
    }
    if (typeof obj.statusCode === 'number' && Number.isFinite(obj.statusCode)) {
      return obj.statusCode;
    }
  }

  const msg = getErrorMessage(error);
  const match = msg.match(/\b(?:http|status|code)?\s*[:#]?\s*(5\d{2}|4\d{2})\b/i);
  if (match) {
    const parsed = Number(match[1]);
    if (Number.isInteger(parsed) && parsed >= 400 && parsed <= 599) {
      return parsed;
    }
  }

  return null;
}

export function isOfflineConnectionError(error?: unknown): boolean {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return true;
  }

  if (error instanceof FenzoServerRequestError && error.kind === 'offline') {
    return true;
  }

  if (error && typeof error === 'object') {
    const obj = error as Record<string, unknown>;
    if (obj.kind === 'offline') return true;
  }

  const code = getErrorCode(error).toLowerCase();
  if (
    code === 'err_network' ||
    code === 'err_internet_disconnected' ||
    code === 'network_offline' ||
    code === 'offline'
  ) {
    return true;
  }

  const msg = getErrorMessage(error);
  if (
    /\b(offline|internet\s+disconnected|no\s+internet|network\s+unavailable|err_internet_disconnected|networkerror|failed\s+to\s+fetch|load\s+failed)\b/i.test(
      msg
    )
  ) {
    const status = extractErrorStatusCode(error);
    if (!isHttpServerStatus(status)) {
      return true;
    }
  }

  if (/آفلاین|قطع\s*اینترنت|عدم\s*اتصال|غير\s*متصل|انقطاع\s*الإنترنت/i.test(msg)) {
    return true;
  }

  return false;
}

export function isNotFoundOrSubscriptionError(
  error?: unknown,
  explicitStatus?: number | null
): boolean {
  const status = extractErrorStatusCode(error, explicitStatus);
  if (status === 404 || status === 401 || status === 402 || status === 403) {
    return true;
  }

  if (error instanceof FenzoServerRequestError) {
    return error.kind === 'not_found' || error.kind === 'subscription';
  }

  const code = getErrorCode(error).toLowerCase();
  if (
    code === 'not_found' ||
    code === 'subscription_required' ||
    code === 'limit_reached' ||
    code === 'owner_protected'
  ) {
    return true;
  }

  const msg = getErrorMessage(error);
  if (
    /\b(not[\s_-]?found|404|subscription\s+required|no\s+active\s+subscription|upgrade\s+to\s+premium|unauthorized|forbidden|empty\s+catalog)\b/i.test(
      msg
    )
  ) {
    return true;
  }

  return false;
}

export function classifyErrorKind(
  error?: unknown,
  explicitStatus?: number | null
): FenzoErrorKind {
  if (!error && !isHttpServerStatus(explicitStatus)) {
    return 'unknown';
  }

  const status = extractErrorStatusCode(error, explicitStatus);

  // Explicit HTTP 5xx always resolves to server error unless browser itself is offline.
  if (isOfflineConnectionError(error)) {
    return 'offline';
  }

  if (isHttpServerStatus(status)) {
    return 'server';
  }

  if (error instanceof FenzoServerRequestError) {
    return error.kind;
  }

  if (status === 404) return 'not_found';
  if (status === 401 || status === 402 || status === 403) return 'subscription';
  if (status !== null && status >= 400 && status < 500) return 'client';

  if (isNotFoundOrSubscriptionError(error, explicitStatus)) {
    const msg = getErrorMessage(error).toLowerCase();
    return msg.includes('subscription') || msg.includes('upgrade') || msg.includes('unauth')
      ? 'subscription'
      : 'not_found';
  }

  if (
    error instanceof Error ||
    (typeof error === 'string' && error.trim().length > 0) ||
    (error && typeof error === 'object' && 'message' in (error as Record<string, unknown>))
  ) {
    return 'server';
  }

  return 'unknown';
}

export function isServerError(error?: unknown, explicitStatus?: number | null): boolean {
  return classifyErrorKind(error, explicitStatus) === 'server';
}

export function assertServerResponseOk(response: Response, fallbackMessage?: string): Response {
  if (response.ok) return response;

  const status = response.status;
  const kind: FenzoErrorKind = isHttpServerStatus(status)
    ? 'server'
    : status === 404
    ? 'not_found'
    : status === 401 || status === 402 || status === 403
    ? 'subscription'
    : 'client';

  throw new FenzoServerRequestError(
    fallbackMessage || `Server responded with HTTP ${status}`,
    {
      status,
      kind,
      retryable: isHttpServerStatus(status),
    }
  );
}

export interface FenzoOfflineNoticeCopy {
  title: string;
  description: string;
  retryLabel: string;
}

export function getOfflineNoticeCopy(language: Language): FenzoOfflineNoticeCopy {
  if (language === 'ar') {
    return {
      title: 'لا يوجد اتصال بالإنترنت',
      description: 'يبدو أنك غير متصل بالإنترنت حالياً. تحقق من اتصالك ثم أعد المحاولة.',
      retryLabel: 'إعادة المحاولة',
    };
  }
  if (language === 'fa') {
    return {
      title: 'اتصال اینترنت برقرار نیست',
      description: 'به نظر می‌رسد به اینترنت متصل نیستید. اتصال خود را بررسی کرده و دوباره تلاش کنید.',
      retryLabel: 'تلاش مجدد',
    };
  }
  return {
    title: 'No Internet Connection',
    description: 'You appear to be offline right now. Check your internet connection and try again.',
    retryLabel: 'Try Again',
  };
}
