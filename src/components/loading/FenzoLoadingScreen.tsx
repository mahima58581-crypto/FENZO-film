import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, RotateCw } from 'lucide-react';
import { Language } from '../../types/streaming';
import { useCleanFenzoLogo } from '../FenzoWordmark';
import { FENZO_LOADING_MESSAGES, FenzoLoadingIndicator } from './FenzoLoadingIndicator';

export interface FenzoLoadingScreenProps {
  /** Controls visibility with smooth entry & exit choreography */
  visible: boolean;
  /** Fullscreen fixed backdrop (app boot) vs embedded stage container (player/sections) */
  fullscreen?: boolean;
  /** Optional explicit status message */
  message?: string;
  /** Optional array of messages (defaults to FENZO curated messages) */
  messages?: string[];
  /** Real progress 0..100 when available. Omitted/null shows sleek continuous beam without fake % */
  progress?: number | null;
  language?: Language;
  /** Optional error state / recovery so screen never hangs permanently */
  hasError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  /** Optional skip/enter callback */
  onContinue?: () => void;
  continueLabel?: string;
  /** Callback invoked once exit transition completes and component unmounts */
  onExited?: () => void;
  className?: string;
}

interface AmbientMote {
  id: number;
  positionClass: string;
  sizeClass: string;
  toneClass: string;
  delayClass: string;
}

const AMBIENT_MOTES: AmbientMote[] = [
  {
    id: 1,
    positionClass: 'start-[24%] top-[30%]',
    sizeClass: 'h-1 w-1',
    toneClass: 'bg-[#70E000] shadow-[0_0_10px_rgba(112,224,0,0.75)]',
    delayClass: '[animation-delay:0.2s]',
  },
  {
    id: 2,
    positionClass: 'start-[72%] top-[26%]',
    sizeClass: 'h-1 w-1',
    toneClass: 'bg-[#F5F7F5]/80 shadow-[0_0_8px_rgba(245,247,245,0.6)]',
    delayClass: '[animation-delay:0.8s]',
  },
  {
    id: 3,
    positionClass: 'start-[32%] top-[64%]',
    sizeClass: 'h-1.5 w-1.5',
    toneClass: 'bg-[#70E000]/80 shadow-[0_0_12px_rgba(112,224,0,0.65)]',
    delayClass: '[animation-delay:1.4s]',
  },
  {
    id: 4,
    positionClass: 'start-[68%] top-[60%]',
    sizeClass: 'h-1 w-1',
    toneClass: 'bg-[#92999A] shadow-[0_0_8px_rgba(146,153,154,0.65)]',
    delayClass: '[animation-delay:1.9s]',
  },
  {
    id: 5,
    positionClass: 'start-[48%] top-[19%]',
    sizeClass: 'h-1 w-1',
    toneClass: 'bg-[#70E000]/75 shadow-[0_0_10px_rgba(112,224,0,0.6)]',
    delayClass: '[animation-delay:0.6s]',
  },
  {
    id: 6,
    positionClass: 'start-[56%] top-[72%]',
    sizeClass: 'h-1 w-1',
    toneClass: 'bg-[#F5F7F5]/75 shadow-[0_0_8px_rgba(245,247,245,0.5)]',
    delayClass: '[animation-delay:1.1s]',
  },
];

export const FenzoLoadingScreen: React.FC<FenzoLoadingScreenProps> = ({
  visible,
  fullscreen = true,
  message,
  messages,
  progress = null,
  language = 'en',
  hasError = false,
  errorMessage,
  onRetry,
  onContinue,
  continueLabel,
  onExited,
  className = '',
}) => {
  const logoSrc = useCleanFenzoLogo();
  const maskRef = useRef<HTMLDivElement | null>(null);
  const onExitedRef = useRef(onExited);
  onExitedRef.current = onExited;
  const [shouldRender, setShouldRender] = useState(visible);
  const [isExiting, setIsExiting] = useState(false);

  const activeMessage =
    message ??
    (messages && messages.length > 0 ? messages[0] : FENZO_LOADING_MESSAGES[language][0]);

  useEffect(() => {
    const el = maskRef.current;
    if (!el) return;
    el.style.webkitMaskImage = `url("${logoSrc}")`;
    el.style.maskImage = `url("${logoSrc}")`;
  }, [logoSrc, shouldRender]);

  useEffect(() => {
    if (visible) {
      setShouldRender(true);
      setIsExiting(false);
      return;
    }

    if (!shouldRender) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    setIsExiting(true);
    const exitMs = reducedMotion ? 120 : 420;
    const timer = window.setTimeout(() => {
      setShouldRender(false);
      setIsExiting(false);
      onExitedRef.current?.();
    }, exitMs);

    return () => window.clearTimeout(timer);
  }, [visible, shouldRender]);

  if (!shouldRender) return null;

  const positioningClass = fullscreen
    ? 'fixed inset-0 z-50 px-6'
    : 'absolute inset-0 z-20 px-4 sm:px-6';

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="FENZO Loading"
      className={`fenzo-loading-shell ${positioningClass} flex flex-col items-center justify-center overflow-hidden bg-[#101213] select-none ${
        isExiting ? 'is-exiting' : ''
      } ${className}`}
    >
      {/* Layer 1: Minimal Moving Deep Cinema Gradient Backdrop */}
      <div
        aria-hidden="true"
        className="fenzo-loading-bg-drift pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_78%_60%_at_50%_45%,#191D1F_0%,#101213_64%,#0A0B0C_100%)]"
      />

      {/* Layer 2: Central Neon Green Radial Aura (Stage 1 & Fade on Exit) */}
      <div
        aria-hidden="true"
        className="fenzo-loading-aura-layer fenzo-loading-center-aura pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_44%,rgba(112,224,0,0.13)_0%,rgba(112,224,0,0.04)_28%,rgba(16,18,19,0)_64%)]"
      />

      {/* Layer 3: Subtle Architectural Light Lines */}
      <div
        aria-hidden="true"
        className="fenzo-loading-aura-layer fenzo-loading-line-drift pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute top-[36%] inset-x-0 h-px bg-gradient-to-r from-transparent via-[#70E000]/16 to-transparent" />
        <div className="absolute bottom-[32%] inset-x-0 h-px bg-gradient-to-r from-transparent via-[#F5F7F5]/10 to-transparent" />
      </div>

      {/* Layer 4: Sparse Ambient Light Motes */}
      <div
        aria-hidden="true"
        className="fenzo-loading-aura-layer pointer-events-none absolute inset-0 overflow-hidden"
      >
        {AMBIENT_MOTES.map((mote) => (
          <span
            key={mote.id}
            className={`fenzo-loading-mote absolute rounded-full ${mote.positionClass} ${mote.sizeClass} ${mote.toneClass} ${mote.delayClass}`}
          />
        ))}
      </div>

      {/* Centerpiece Stage Core */}
      <div className="fenzo-loading-stage-core relative flex flex-col items-center text-center max-w-md w-full">
        {/* Emblem Wrapper */}
        <div
          className={`relative flex items-center justify-center ${
            fullscreen
              ? 'h-28 w-28 sm:h-36 sm:w-36 md:h-40 md:w-40'
              : 'h-20 w-20 sm:h-24 sm:w-24'
          }`}
        >
          {/* Controlled Breathing Neon-Green Outer Glow (Stage 4) */}
          <div
            aria-hidden="true"
            className="fenzo-loading-aura-layer fenzo-loading-glow-breathe pointer-events-none absolute -inset-7 rounded-full bg-[radial-gradient(circle,rgba(112,224,0,0.28)_0%,rgba(112,224,0,0.08)_46%,transparent_74%)] blur-2xl"
          />

          {/* Subtle Inner Obsidian Halo for Contrast */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-1 rounded-full bg-[#191D1F]/80 ring-1 ring-white/[0.06]"
          />

          {/* Stage 2 & Stage 3: Real FENZO Logo + Masked Green Sweep Beam */}
          <div className="fenzo-loading-logo-enter relative h-full w-full p-2">
            <img
              src={logoSrc}
              alt="FENZO"
              className="h-full w-full object-contain drop-shadow-[0_12px_28px_rgba(0,0,0,0.9)]"
            />

            <div
              ref={maskRef}
              aria-hidden="true"
              className="fenzo-logo-mask pointer-events-none absolute inset-2 overflow-hidden mix-blend-screen"
            >
              <div className="fenzo-loading-sweep-green absolute -inset-y-6 left-0 w-2/3 bg-gradient-to-r from-transparent via-[#70E000]/95 to-transparent blur-[2px]" />
            </div>
          </div>
        </div>

        {/* Wordmark */}
        <span
          dir="ltr"
          lang="en"
          className={`fenzo-loading-logo-enter font-en font-extrabold text-[#F5F7F5] select-none ${
            fullscreen
              ? 'mt-6 text-2xl sm:text-4xl tracking-[0.30em] ps-[0.30em]'
              : 'mt-4 text-xl sm:text-2xl tracking-[0.26em] ps-[0.26em]'
          }`}
        >
          FEN<span className="text-[#70E000]">ZO</span>
        </span>

        {hasError ? (
          /* Error Recovery State — Never Leave User Stuck */
          <div className="mt-6 rounded-2xl bg-[#191D1F] border border-white/10 p-5 w-full max-w-sm space-y-4">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-[#70E000]/12 text-[#70E000]">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="text-xs sm:text-sm text-[#F5F7F5] leading-relaxed">
              {errorMessage ||
                (language === 'fa'
                  ? 'بارگذاری بیش از حد معمول طول کشید.'
                  : language === 'ar'
                  ? 'استغرق التحميل وقتاً أطول من المعتاد.'
                  : 'Loading took longer than expected.')}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#70E000] px-4 py-2 text-xs font-bold text-[#101213] hover:brightness-105 transition-all cursor-pointer"
                >
                  <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {language === 'fa'
                      ? 'تلاش مجدد'
                      : language === 'ar'
                      ? 'إعادة المحاولة'
                      : 'Retry'}
                  </span>
                </button>
              )}
              {onContinue && (
                <button
                  type="button"
                  onClick={onContinue}
                  className="inline-flex items-center rounded-xl bg-[#101213] px-4 py-2 text-xs font-semibold text-[#F5F7F5] border border-white/15 hover:border-[#70E000] transition-colors cursor-pointer"
                >
                  {continueLabel ||
                    (language === 'fa'
                      ? 'ورود به اپلیکیشن'
                      : language === 'ar'
                      ? 'دخول مباشر'
                      : 'Continue')}
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Custom Linear Neon-Green Indicator */}
            <FenzoLoadingIndicator
              progress={progress}
              label={activeMessage}
              size={fullscreen ? 'lg' : 'md'}
              className={fullscreen ? 'mt-8' : 'mt-6'}
            />

            {onContinue && continueLabel && (
              <button
                type="button"
                onClick={onContinue}
                className="mt-7 rounded-xl bg-[#191D1F]/80 px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#92999A] border border-white/10 hover:border-[#70E000]/60 hover:text-[#F5F7F5] transition-all cursor-pointer"
              >
                {continueLabel}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
};
