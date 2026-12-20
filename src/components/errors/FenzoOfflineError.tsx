import React, { useEffect, useRef, useState } from 'react';
import { AppIcon } from '../icons';
import { FENZO_LOGO_SRC } from '../FenzoWordmark';
import { FenzoHexagonLoader } from '../loading';
import { isRtlLanguage, Language } from '../../types/streaming';
import { useNetworkStatus } from '../../hooks/useNetworkStatus';
import './fenzo-offline-error.css';

export const FENZO_OFFLINE_ERROR_ARTWORK_SRC =
  '/assets/aistudio/________________________________fb95689c.png';

export interface FenzoOfflineErrorCopy {
  titlePrimary: string;
  titleHighlight: string;
  description: string;
  reconnectLabel: string;
  reconnectingLabel: string;
  backToHomeLabel: string;
  returnToPageLabel: string;
  savedPositionPrefix: string;
  playerSubNotice: string;
  restoredLabel: string;
  stillOfflineHint: string;
}

export const FENZO_OFFLINE_ERROR_COPY: Record<Language, FenzoOfflineErrorCopy> = {
  ar: {
    titlePrimary: 'انقطاع',
    titleHighlight: 'الإنترنت',
    description: 'تحقق من اتصالك بالإنترنت وحاول مجدداً.',
    reconnectLabel: 'إعادة الاتصال',
    reconnectingLabel: 'جارٍ التحقق من الاتصال...',
    backToHomeLabel: 'العودة إلى الصفحة الرئيسية',
    returnToPageLabel: 'العودة إلى الصفحة',
    savedPositionPrefix: 'الموضع المحفوظ:',
    playerSubNotice: 'تم حفظ موضع المشاهدة لاستئناف التشغيل عند عودة الاتصال.',
    restoredLabel: 'تمت استعادة الاتصال بالإنترنت',
    stillOfflineHint: 'لا يزال الاتصال غير متاح حالياً.',
  },
  en: {
    titlePrimary: 'Internet Connection',
    titleHighlight: 'Lost',
    description: 'Please check your internet connection and try again.',
    reconnectLabel: 'Reconnect',
    reconnectingLabel: 'Checking connection...',
    backToHomeLabel: 'Back to Home',
    returnToPageLabel: 'Return to Page',
    savedPositionPrefix: 'Saved position:',
    playerSubNotice: 'Your playback position is saved and will resume when reconnected.',
    restoredLabel: 'Internet connection restored',
    stillOfflineHint: 'Connection is still unavailable right now.',
  },
  fa: {
    titlePrimary: 'قطع اتصال',
    titleHighlight: 'اینترنت',
    description: 'اتصال اینترنت خود را بررسی کرده و دوباره تلاش کنید.',
    reconnectLabel: 'اتصال مجدد',
    reconnectingLabel: 'در حال بررسی اتصال...',
    backToHomeLabel: 'بازگشت به صفحه اصلی',
    returnToPageLabel: 'بازگشت به صفحه',
    savedPositionPrefix: 'موقعیت ذخیره‌شده:',
    playerSubNotice: 'موقعیت پخش ذخیره شده و پس از برقراری اتصال ادامه می‌یابد.',
    restoredLabel: 'اتصال اینترنت برقرار شد',
    stillOfflineHint: 'اتصال اینترنت همچنان برقرار نیست.',
  },
};

function formatSavedTime(seconds?: number | null): string | null {
  if (typeof seconds !== 'number' || !Number.isFinite(seconds) || seconds <= 0) {
    return null;
  }
  const total = Math.floor(seconds);
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export interface FenzoOfflineErrorProps {
  language?: Language;
  variant?: 'page' | 'section';
  title?: string;
  description?: string;
  isChecking?: boolean;
  onReconnect?: () => Promise<boolean | void> | boolean | void;
  onBackToHome?: () => void;
  fullHeight?: boolean;
  className?: string;
}

/**
 * Core FENZO Internet Connection Lost screen and section component.
 * Preserves the exact globe, red-slashed network arc, red warning triangle,
 * green-lit Ethernet connector, atmospheric smoke, and FENZO logo identity.
 */
export const FenzoOfflineError: React.FC<FenzoOfflineErrorProps> = ({
  language = 'en',
  variant = 'page',
  title,
  description,
  isChecking: externalChecking,
  onReconnect,
  onBackToHome,
  fullHeight = false,
  className = '',
}) => {
  const network = useNetworkStatus();
  const isRtl = isRtlLanguage(language);
  const copy = FENZO_OFFLINE_ERROR_COPY[language] || FENZO_OFFLINE_ERROR_COPY.en;

  const [localChecking, setLocalChecking] = useState(false);
  const [stillOfflineNotice, setStillOfflineNotice] = useState(false);
  const lockRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const isChecking = Boolean(externalChecking) || localChecking || network.isChecking;
  const isPage = variant === 'page';

  const handleReconnect = async () => {
    if (lockRef.current || isChecking) return;
    lockRef.current = true;
    setLocalChecking(true);
    setStillOfflineNotice(false);

    try {
      const handler = onReconnect ?? network.checkConnection;
      const result = await Promise.resolve(handler());
      if (mountedRef.current && result === false) {
        setStillOfflineNotice(true);
      }
    } finally {
      lockRef.current = false;
      if (mountedRef.current) {
        setLocalChecking(false);
      }
    }
  };

  const stage = (
    <section
      role="alert"
      aria-live="assertive"
      dir={isRtl ? 'rtl' : 'ltr'}
      className={`fenzo-offline-stage ${
        isPage ? 'fenzo-offline-stage--page' : 'fenzo-offline-stage--section'
      } mx-auto w-full max-w-3xl text-center ${className}`}
    >
      <div aria-hidden="true" className="fenzo-offline-corner-tl" />
      <div aria-hidden="true" className="fenzo-offline-corner-br" />

      {/* Reference Visual Artwork (Globe + Red-Slashed Signal + Red Triangle + Ethernet Cable) */}
      <div className="fenzo-offline-artwork-frame">
        <div
          aria-hidden="true"
          className="fenzo-offline-pulse-aura pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_62%,rgba(255,40,50,0.18)_0%,rgba(112,224,0,0.09)_38%,transparent_68%)]"
        />
        <img
          src={FENZO_OFFLINE_ERROR_ARTWORK_SRC}
          alt=""
          aria-hidden="true"
          loading="eager"
          decoding="async"
          className="fenzo-offline-artwork-img"
        />
      </div>

      {/* Luminous Horizon Beam */}
      <div aria-hidden="true" className="fenzo-offline-horizon" />

      {/* Localized Title, Description, FENZO Emblem Divider & Actions */}
      <div className="relative z-10 px-5 sm:px-10 pt-6 sm:pt-7 pb-8 sm:pb-10">
        <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#F5F7F4] leading-tight text-balance">
          {title ? (
            title
          ) : (
            <>
              <span>{copy.titlePrimary}</span>{' '}
              <span className="text-[#70E000]">{copy.titleHighlight}</span>
            </>
          )}
        </h1>

        <p className="mt-3 mx-auto max-w-md text-sm sm:text-base text-[#A0AAA2] leading-relaxed">
          {description || copy.description}
        </p>

        {/* FENZO Triangular Emblem & Glow Wings */}
        <div aria-hidden="true" className="mt-5 flex items-center justify-center gap-3.5">
          <span className="fenzo-offline-brand-wing fenzo-offline-brand-wing--reverse" />
          <img
            src={FENZO_LOGO_SRC}
            alt="FENZO"
            className="h-7 w-7 sm:h-8 sm:w-8 object-contain select-none"
          />
          <span className="fenzo-offline-brand-wing" />
        </div>

        {stillOfflineNotice && !isChecking && (
          <p className="mt-4 text-xs text-[#FF6B73]" role="status">
            {copy.stillOfflineHint}
          </p>
        )}

        <div className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
          <button
            type="button"
            disabled={isChecking}
            aria-busy={isChecking}
            onClick={() => void handleReconnect()}
            className="inline-flex min-h-[46px] items-center justify-center gap-2.5 rounded-xl bg-[#70E000] px-6 py-2.5 text-sm font-bold text-[#080B09] shadow-[0_10px_28px_-8px_rgba(112,224,0,0.48)] transition-all hover:bg-[#82F014] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#70E000] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080B09] disabled:opacity-75 disabled:cursor-not-allowed cursor-pointer"
          >
            {isChecking ? (
              <FenzoHexagonLoader
                size="xs"
                showLabel={false}
                showDots={false}
                language={language}
              />
            ) : (
              <AppIcon name="ui.reset" size="xs" />
            )}
            <span>{isChecking ? copy.reconnectingLabel : copy.reconnectLabel}</span>
          </button>

          {onBackToHome && (
            <button
              type="button"
              disabled={isChecking}
              onClick={onBackToHome}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#111713] px-6 py-2.5 text-sm font-semibold text-[#F5F7F4] transition-colors hover:border-[#70E000]/65 hover:text-[#70E000] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#70E000] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080B09] disabled:opacity-60 cursor-pointer"
            >
              <AppIcon name="nav.home" size="xs" />
              <span>{copy.backToHomeLabel}</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );

  if (variant === 'page' && fullHeight) {
    return (
      <div className="w-full min-h-[calc(100vh-5rem)] px-4 sm:px-6 lg:px-10 py-10 sm:py-16 flex items-center justify-center bg-[#080B09]">
        {stage}
      </div>
    );
  }

  return stage;
};

export interface FenzoOfflineOverlayProps {
  language?: Language;
  isChecking?: boolean;
  savedPositionSeconds?: number | null;
  onReconnect: () => Promise<boolean | void> | boolean | void;
  onClose: () => void;
}

/**
 * Compact Video Player overlay displayed over the active video stage when connectivity drops.
 * Pauses stream cleanly, preserves exact playback position, and displays the FENZO offline visual.
 */
export const FenzoOfflineOverlay: React.FC<FenzoOfflineOverlayProps> = ({
  language = 'en',
  isChecking: externalChecking,
  savedPositionSeconds,
  onReconnect,
  onClose,
}) => {
  const network = useNetworkStatus();
  const isRtl = isRtlLanguage(language);
  const copy = FENZO_OFFLINE_ERROR_COPY[language] || FENZO_OFFLINE_ERROR_COPY.en;
  const formattedPosition = formatSavedTime(savedPositionSeconds);

  const [localChecking, setLocalChecking] = useState(false);
  const lockRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const isChecking = Boolean(externalChecking) || localChecking || network.isChecking;

  const triggerReconnect = async () => {
    if (lockRef.current || isChecking) return;
    lockRef.current = true;
    setLocalChecking(true);
    try {
      await Promise.resolve(onReconnect());
    } finally {
      lockRef.current = false;
      if (mountedRef.current) {
        setLocalChecking(false);
      }
    }
  };

  return (
    <div
      role="alert"
      aria-live="assertive"
      dir={isRtl ? 'rtl' : 'ltr'}
      onClick={(e) => e.stopPropagation()}
      className="absolute inset-0 z-35 flex items-center justify-center bg-[#080B09]/95 backdrop-blur-md p-4 sm:p-6 overflow-y-auto"
    >
      <div className="fenzo-offline-stage w-full max-w-md rounded-2xl border border-[#70E000]/22 bg-[#080B09] p-5 sm:p-6 text-center shadow-2xl">
        <div className="fenzo-offline-overlay-artwork">
          <img
            src={FENZO_OFFLINE_ERROR_ARTWORK_SRC}
            alt=""
            aria-hidden="true"
            loading="eager"
            decoding="async"
          />
        </div>

        <div aria-hidden="true" className="fenzo-offline-horizon mt-0.5" />

        <h2 className="mt-4 text-lg sm:text-xl font-extrabold tracking-tight text-[#F5F7F4]">
          <span>{copy.titlePrimary}</span>{' '}
          <span className="text-[#70E000]">{copy.titleHighlight}</span>
        </h2>

        <p className="mt-1.5 text-xs sm:text-sm text-[#A0AAA2] leading-relaxed">
          {copy.description}
        </p>

        {formattedPosition && (
          <p className="mt-2.5 text-[11px] font-mono-tabular text-[#70E000]">
            {copy.savedPositionPrefix} {formattedPosition}
          </p>
        )}

        <p className="mt-1 text-[11px] text-[#A0AAA2]/80">{copy.playerSubNotice}</p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            disabled={isChecking}
            aria-busy={isChecking}
            onClick={() => void triggerReconnect()}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#70E000] px-5 py-2 text-xs sm:text-sm font-bold text-[#080B09] hover:bg-[#82F014] disabled:opacity-75 disabled:cursor-not-allowed cursor-pointer"
          >
            {isChecking ? (
              <FenzoHexagonLoader
                size="xs"
                showLabel={false}
                showDots={false}
                language={language}
              />
            ) : (
              <AppIcon name="ui.reset" size={14} />
            )}
            <span>{isChecking ? copy.reconnectingLabel : copy.reconnectLabel}</span>
          </button>

          <button
            type="button"
            disabled={isChecking}
            onClick={onClose}
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-[#111713] px-4 py-2 text-xs sm:text-sm font-semibold text-[#F5F7F4] hover:border-[#70E000]/60 hover:text-[#70E000] disabled:opacity-60 cursor-pointer"
          >
            <span>{copy.returnToPageLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export interface FenzoConnectionStatusProps {
  language?: Language;
  visible?: boolean;
  onReconnect?: () => Promise<boolean | void> | boolean | void;
  className?: string;
}

/**
 * Lightweight, non-intrusive floating connectivity badge rendered during offline browsing
 * on offline-capable views (e.g. Downloads) or briefly when internet recovery is verified.
 */
export const FenzoConnectionStatus: React.FC<FenzoConnectionStatusProps> = ({
  language = 'en',
  visible,
  onReconnect,
  className = '',
}) => {
  const network = useNetworkStatus();
  const isRtl = isRtlLanguage(language);
  const copy = FENZO_OFFLINE_ERROR_COPY[language] || FENZO_OFFLINE_ERROR_COPY.en;

  const shouldShow =
    typeof visible === 'boolean'
      ? visible
      : network.isChecking || network.justRestored;

  if (!shouldShow) return null;

  const handleClick = () => {
    const handler = onReconnect ?? network.checkConnection;
    void handler();
  };

  return (
    <div
      role="status"
      aria-live="polite"
      dir={isRtl ? 'rtl' : 'ltr'}
      className={`fixed bottom-20 md:bottom-6 start-4 sm:start-6 z-45 flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold shadow-2xl backdrop-blur-md transition-all ${
        network.justRestored && network.isOnline
          ? 'border-[#70E000]/45 bg-[#111713]/95 text-[#70E000]'
          : 'border-[#FF2832]/40 bg-[#080B09]/95 text-[#F5F7F4]'
      } ${className}`}
    >
      {network.isChecking ? (
        <FenzoHexagonLoader size="xs" showLabel={false} showDots={false} language={language} />
      ) : (
        <span
          aria-hidden="true"
          className={`h-2 w-2 rounded-full ${
            network.justRestored && network.isOnline
              ? 'bg-[#70E000] shadow-[0_0_8px_#70E000]'
              : 'bg-[#FF2832] shadow-[0_0_8px_#FF2832]'
          }`}
        />
      )}

      <span>
        {network.isChecking
          ? copy.reconnectingLabel
          : network.justRestored && network.isOnline
          ? copy.restoredLabel
          : `${copy.titlePrimary} ${copy.titleHighlight}`}
      </span>

      {network.isOffline && !network.isChecking && (
        <button
          type="button"
          onClick={handleClick}
          className="ms-1 rounded-lg bg-[#70E000] px-2.5 py-1 text-[11px] font-bold text-[#080B09] hover:bg-[#82F014] cursor-pointer"
        >
          {copy.reconnectLabel}
        </button>
      )}
    </div>
  );
};
