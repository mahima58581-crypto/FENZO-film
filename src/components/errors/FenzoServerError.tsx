import React, { useEffect, useRef, useState } from 'react';
import { AppIcon } from '../icons';
import { FENZO_LOGO_SRC } from '../FenzoWordmark';
import { FenzoHexagonLoader } from '../loading';
import { isRtlLanguage, Language } from '../../types/streaming';
import {
  isOfflineConnectionError,
  isHttpServerStatus,
} from '../../utils/serverError';
import { FenzoOfflineError } from './FenzoOfflineError';
import './fenzo-server-error.css';

export const FENZO_SERVER_ERROR_ARTWORK_SRC =
  '/assets/aistudio/______________________FENZO_5d213a4b.png';

export interface FenzoServerErrorCopy {
  highlightWord: string;
  titleRest: string;
  titleBeforeHighlight?: string;
  description: string;
  retryLabel: string;
  retryingLabel: string;
  backToHomeLabel: string;
  badgeLabel: string;
}

export const FENZO_SERVER_ERROR_COPY: Record<Language, FenzoServerErrorCopy> = {
  ar: {
    highlightWord: 'خطأ',
    titleRest: 'في الخادم',
    description: 'عذراً، حدث خطأ في الخادم. يرجى المحاولة لاحقاً.',
    retryLabel: 'إعادة المحاولة',
    retryingLabel: 'جارٍ إعادة المحاولة...',
    backToHomeLabel: 'العودة إلى الصفحة الرئيسية',
    badgeLabel: 'خطأ في خادم FENZO',
  },
  en: {
    highlightWord: 'Server',
    titleRest: 'Error',
    description: 'Sorry, something went wrong on our server. Please try again later.',
    retryLabel: 'Try Again',
    retryingLabel: 'Retrying...',
    backToHomeLabel: 'Back to Home',
    badgeLabel: 'FENZO Server Status',
  },
  fa: {
    highlightWord: 'خطای',
    titleRest: 'سرور',
    description: 'متأسفیم، خطایی در سرور رخ داده است. لطفاً بعداً دوباره تلاش کنید.',
    retryLabel: 'تلاش مجدد',
    retryingLabel: 'در حال تلاش مجدد...',
    backToHomeLabel: 'بازگشت به صفحه اصلی',
    badgeLabel: 'وضعیت سرور FENZO',
  },
};

export interface FenzoServerErrorProps {
  language?: Language;
  variant?: 'page' | 'section';
  title?: string;
  description?: string;
  error?: unknown;
  statusCode?: number | null;
  isRetrying?: boolean;
  onRetry?: () => void | Promise<unknown>;
  onBackToHome?: () => void;
  className?: string;
}

function useSafeRetryAction(
  onRetry?: () => void | Promise<unknown>,
  externalRetrying = false
) {
  const [internalRetrying, setInternalRetrying] = useState(false);
  const lockRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const isRetrying = Boolean(externalRetrying) || internalRetrying;

  const triggerRetry = async () => {
    if (!onRetry || lockRef.current || externalRetrying) return;
    lockRef.current = true;
    setInternalRetrying(true);
    try {
      await Promise.resolve(onRetry());
    } catch {
      // Keep the error state visible if the retry attempt fails again.
    } finally {
      lockRef.current = false;
      if (mountedRef.current) {
        setInternalRetrying(false);
      }
    }
  };

  return { isRetrying, triggerRetry };
}

/**
 * Core FENZO Server Error presentation component.
 * Preserves the exact FENZO server-rack + neon red triangle reference visual while rendering crisp
 * localized headings, accessible descriptions, retry indicator, and Home navigation.
 */
export const FenzoServerError: React.FC<FenzoServerErrorProps> = ({
  language = 'en',
  variant = 'section',
  title,
  description,
  error,
  statusCode = null,
  isRetrying: externalRetrying = false,
  onRetry,
  onBackToHome,
  className = '',
}) => {
  const isRtl = isRtlLanguage(language);
  const isOffline = isOfflineConnectionError(error);
  const { isRetrying, triggerRetry } = useSafeRetryAction(onRetry, externalRetrying);

  if (isOffline) {
    return (
      <FenzoOfflineNoticeCard
        language={language}
        isRetrying={isRetrying}
        onRetry={onRetry ? () => void triggerRetry() : undefined}
        onBackToHome={onBackToHome}
        className={className}
      />
    );
  }

  const copy = FENZO_SERVER_ERROR_COPY[language] || FENZO_SERVER_ERROR_COPY.en;
  const resolvedDescription = description || copy.description;
  const showStatusBadge = isHttpServerStatus(statusCode);
  const isPage = variant === 'page';

  return (
    <section
      role="alert"
      aria-live="assertive"
      dir={isRtl ? 'rtl' : 'ltr'}
      className={`fenzo-server-error-stage ${
        isPage ? 'fenzo-server-error-stage--page' : 'fenzo-server-error-stage--section'
      } mx-auto w-full max-w-3xl text-center ${className}`}
    >
      {/* Subtle Neon Corner Geometric Accents */}
      <div aria-hidden="true" className="fenzo-server-error-corner-tl" />
      <div aria-hidden="true" className="fenzo-server-error-corner-br" />

      {/* Upper Cinematic Reference Artwork (Server Rack + Red Neon Warning Triangle + Smoke + Orbital Rings) */}
      <div className="fenzo-server-error-artwork-frame">
        <div
          aria-hidden="true"
          className="fenzo-server-error-pulse-aura pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_62%,rgba(255,34,48,0.18)_0%,rgba(112,224,0,0.08)_36%,transparent_66%)]"
        />
        <img
          src={FENZO_SERVER_ERROR_ARTWORK_SRC}
          alt=""
          aria-hidden="true"
          loading="eager"
          decoding="async"
          className="fenzo-server-error-artwork-img"
        />
      </div>

      {/* Glowing Red-to-Neon-Green Horizon Line */}
      <div aria-hidden="true" className="fenzo-server-error-horizon" />

      {/* Localized Text & Interactive Recovery Actions */}
      <div className="relative z-10 px-5 sm:px-10 pt-6 sm:pt-7 pb-8 sm:pb-10">
        {showStatusBadge && (
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#FF2832]/35 bg-[#111713] px-3 py-1 text-[11px] font-mono-tabular font-semibold text-[#F5F7F4]">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-[#FF2832] shadow-[0_0_8px_#FF2832]"
            />
            <span>HTTP {statusCode}</span>
          </div>
        )}

        <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#F5F7F4] leading-tight text-balance">
          {title ? (
            title
          ) : (
            <>
              <span className="text-[#70E000]">{copy.highlightWord}</span>{' '}
              <span>{copy.titleRest}</span>
            </>
          )}
        </h1>

        <p className="mt-3 mx-auto max-w-md text-sm sm:text-base text-[#A0AAA2] leading-relaxed">
          {resolvedDescription}
        </p>

        {/* Signature FENZO Brand Emblem Divider */}
        <div
          aria-hidden="true"
          className="mt-5 flex items-center justify-center gap-3.5"
        >
          <span className="fenzo-server-error-brand-wing fenzo-server-error-brand-wing--reverse" />
          <img
            src={FENZO_LOGO_SRC}
            alt="FENZO"
            className="h-7 w-7 sm:h-8 sm:w-8 object-contain select-none"
          />
          <span className="fenzo-server-error-brand-wing" />
        </div>

        {/* Recovery Actions */}
        {(onRetry || onBackToHome) && (
          <div className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
            {onRetry && (
              <button
                type="button"
                disabled={isRetrying}
                aria-busy={isRetrying}
                onClick={() => void triggerRetry()}
                className="inline-flex min-h-[46px] items-center justify-center gap-2.5 rounded-xl bg-[#70E000] px-6 py-2.5 text-sm font-bold text-[#080B09] shadow-[0_10px_28px_-8px_rgba(112,224,0,0.48)] transition-all hover:bg-[#82F014] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#70E000] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080B09] disabled:opacity-75 disabled:cursor-not-allowed cursor-pointer"
              >
                {isRetrying ? (
                  <FenzoHexagonLoader
                    size="xs"
                    showLabel={false}
                    showDots={false}
                    language={language}
                  />
                ) : (
                  <AppIcon name="ui.reset" size="xs" />
                )}
                <span>{isRetrying ? copy.retryingLabel : copy.retryLabel}</span>
              </button>
            )}

            {onBackToHome && (
              <button
                type="button"
                disabled={isRetrying}
                onClick={onBackToHome}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#111713] px-6 py-2.5 text-sm font-semibold text-[#F5F7F4] transition-colors hover:border-[#70E000]/65 hover:text-[#70E000] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#70E000] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080B09] disabled:opacity-60 cursor-pointer"
              >
                <AppIcon name="nav.home" size="xs" />
                <span>{copy.backToHomeLabel}</span>
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export interface FenzoServerErrorPageProps extends Omit<FenzoServerErrorProps, 'variant'> {
  fullHeight?: boolean;
}

/**
 * Full-page Server Error view for HTTP 5xx / page-level server failures.
 * Designed to live inside <main> so the existing Navbar remains visible and functional.
 */
export const FenzoServerErrorPage: React.FC<FenzoServerErrorPageProps> = ({
  fullHeight = true,
  className = '',
  ...props
}) => {
  return (
    <div
      className={`w-full px-4 sm:px-6 lg:px-10 py-10 sm:py-16 flex items-center justify-center bg-[#080B09] ${
        fullHeight ? 'min-h-[calc(100vh-5rem)]' : ''
      } ${className}`}
    >
      <FenzoServerError {...props} variant="page" />
    </div>
  );
};

export interface FenzoInlineServerErrorProps {
  language?: Language;
  title?: string;
  description?: string;
  error?: unknown;
  statusCode?: number | null;
  isRetrying?: boolean;
  onRetry?: () => void | Promise<unknown>;
  onBackToHome?: () => void;
  className?: string;
}

/**
 * Compact inline Server Error banner/card for independent server-dependent sections
 * (e.g. recommendation carousels, AI discovery, or comment drawers).
 */
export const FenzoInlineServerError: React.FC<FenzoInlineServerErrorProps> = ({
  language = 'en',
  title,
  description,
  error,
  statusCode = null,
  isRetrying: externalRetrying = false,
  onRetry,
  onBackToHome,
  className = '',
}) => {
  const isRtl = isRtlLanguage(language);
  const isOffline = isOfflineConnectionError(error);
  const { isRetrying, triggerRetry } = useSafeRetryAction(onRetry, externalRetrying);

  if (isOffline) {
    return (
      <FenzoOfflineNoticeCard
        language={language}
        compact
        isRetrying={isRetrying}
        onRetry={onRetry ? () => void triggerRetry() : undefined}
        onBackToHome={onBackToHome}
        className={className}
      />
    );
  }

  const copy = FENZO_SERVER_ERROR_COPY[language] || FENZO_SERVER_ERROR_COPY.en;
  const resolvedDescription = description || copy.description;
  const showStatusBadge = isHttpServerStatus(statusCode);

  return (
    <div
      role="alert"
      aria-live="polite"
      dir={isRtl ? 'rtl' : 'ltr'}
      className={`fenzo-inline-server-error rounded-2xl p-4 sm:p-5 ${className}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5 min-w-0 text-start">
          {/* Compact Red Warning Triangle Server Badge */}
          <div
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#FF2832]/45 bg-[#111713] text-[#FF3B45] shadow-[0_0_16px_rgba(255,40,50,0.22)]"
          >
            <AppIcon name="ui.warning" size="sm" />
          </div>

          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-bold text-[#F5F7F4]">
                {title ? (
                  title
                ) : (
                  <>
                    <span className="text-[#70E000]">{copy.highlightWord}</span>{' '}
                    <span>{copy.titleRest}</span>
                  </>
                )}
              </p>
              {showStatusBadge && (
                <span className="rounded-full border border-[#FF2832]/35 bg-[#111713] px-2 py-0.5 text-[10px] font-mono-tabular text-[#F5F7F4]">
                  HTTP {statusCode}
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-[#A0AAA2] leading-relaxed">
              {resolvedDescription}
            </p>
          </div>
        </div>

        {(onRetry || onBackToHome) && (
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {onRetry && (
              <button
                type="button"
                disabled={isRetrying}
                aria-busy={isRetrying}
                onClick={() => void triggerRetry()}
                className="inline-flex min-h-[38px] items-center justify-center gap-2 rounded-xl bg-[#70E000] px-4 py-2 text-xs font-bold text-[#080B09] transition-all hover:bg-[#82F014] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#70E000] disabled:opacity-75 disabled:cursor-not-allowed cursor-pointer"
              >
                {isRetrying ? (
                  <FenzoHexagonLoader
                    size="xs"
                    showLabel={false}
                    showDots={false}
                    language={language}
                  />
                ) : (
                  <AppIcon name="ui.reset" size={14} />
                )}
                <span>{isRetrying ? copy.retryingLabel : copy.retryLabel}</span>
              </button>
            )}

            {onBackToHome && (
              <button
                type="button"
                disabled={isRetrying}
                onClick={onBackToHome}
                className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-[#111713] px-3.5 py-2 text-xs font-semibold text-[#F5F7F4] hover:border-[#70E000]/60 hover:text-[#70E000] transition-colors cursor-pointer"
              >
                <AppIcon name="nav.home" size={14} />
                <span>{copy.backToHomeLabel}</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

interface FenzoOfflineNoticeCardProps {
  language: Language;
  compact?: boolean;
  isRetrying?: boolean;
  onRetry?: () => void;
  onBackToHome?: () => void;
  className?: string;
}

/**
 * Distinct non-server offline connection fallback so offline states never impersonate Server Errors.
 */
const FenzoOfflineNoticeCard: React.FC<FenzoOfflineNoticeCardProps> = ({
  language,
  compact = false,
  isRetrying = false,
  onRetry,
  onBackToHome,
  className = '',
}) => {
  return (
    <FenzoOfflineError
      language={language}
      variant="section"
      isChecking={isRetrying}
      onReconnect={onRetry}
      onBackToHome={compact ? undefined : onBackToHome}
      className={className}
    />
  );
};
