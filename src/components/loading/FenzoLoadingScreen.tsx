import React, { useEffect, useRef, useState } from 'react';
import { AppIcon } from '../icons';
import { Language } from '../../types/streaming';
import { FENZO_LOGO_SRC } from '../FenzoWordmark';
import { FENZO_LOADING_MESSAGES, FenzoLoadingIndicator } from './FenzoLoadingIndicator';

export interface FenzoLoadingScreenProps {
  /** Controls visibility with Phase 06 completion & smooth cinema fade-out */
  visible: boolean;
  /** Fullscreen fixed cinema canvas vs embedded stage container (player/trailer) */
  fullscreen?: boolean;
  /** Optional subtle caption beneath timeline */
  message?: string;
  /** Optional array of messages */
  messages?: string[];
  /** Real numeric progress 0..100 when available; null triggers calm indeterminate travel */
  progress?: number | null;
  /** Show verified numeric 00%..100% beside status caption */
  showPercentage?: boolean;
  language?: Language;
  /** Optional error recovery state */
  hasError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  /** Optional stall/skip callback (rendered only when passed) */
  onContinue?: () => void;
  continueLabel?: string;
  /** Invoked after Phase 06 completion & fade-out finishes */
  onExited?: () => void;
  className?: string;
}

type ExitStage = 'active' | 'completing' | 'exiting';

export const FenzoLoadingScreen: React.FC<FenzoLoadingScreenProps> = ({
  visible,
  fullscreen = true,
  message,
  messages,
  progress = null,
  showPercentage = false,
  language = 'en',
  hasError = false,
  errorMessage,
  onRetry,
  onContinue,
  continueLabel,
  onExited,
  className = '',
}) => {
  const logoSrc = FENZO_LOGO_SRC;
  const initialMaskRef = useRef<HTMLDivElement | null>(null);
  const ambientMaskRef = useRef<HTMLDivElement | null>(null);
  const onExitedRef = useRef(onExited);
  onExitedRef.current = onExited;

  const [shouldRender, setShouldRender] = useState(visible);
  const [exitStage, setExitStage] = useState<ExitStage>('active');

  const activeMessage =
    message ??
    (messages && messages.length > 0 ? messages[0] : FENZO_LOADING_MESSAGES[language][0]);

  // Apply crisp silhouette mask strictly onto the official transparent PNG logo
  useEffect(() => {
    const maskValue = `url("${logoSrc}")`;
    for (const el of [initialMaskRef.current, ambientMaskRef.current]) {
      if (!el) continue;
      el.style.webkitMaskImage = maskValue;
      el.style.maskImage = maskValue;
    }
  }, [logoSrc, shouldRender]);

  // Phase 06 Completion State Machine: Active -> Completing (280ms) -> Exiting (540ms) -> Unmount
  useEffect(() => {
    if (visible) {
      setShouldRender(true);
      setExitStage('active');
      return;
    }

    if (!shouldRender) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const completeBeatMs = reducedMotion ? 40 : 280;
    const fadeOutMs = reducedMotion ? 140 : 540;

    setExitStage('completing');

    let fadeTimer = 0;
    const completeTimer = window.setTimeout(() => {
      setExitStage('exiting');
      fadeTimer = window.setTimeout(() => {
        setShouldRender(false);
        setExitStage('active');
        onExitedRef.current?.();
      }, fadeOutMs);
    }, completeBeatMs);

    return () => {
      window.clearTimeout(completeTimer);
      window.clearTimeout(fadeTimer);
    };
  }, [visible, shouldRender]);

  if (!shouldRender) return null;

  const positioningClass = fullscreen
    ? 'fixed inset-0 z-50 px-5 sm:px-8'
    : 'absolute inset-0 z-20 px-4 sm:px-6';

  const shellStateClass =
    exitStage === 'completing'
      ? 'is-completing'
      : exitStage === 'exiting'
      ? 'is-completing is-exiting'
      : '';

  const effectiveProgress = exitStage !== 'active' && progress !== null ? 100 : progress;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="FENZO Loading"
      className={`fenzo-ff-shell ${shellStateClass} ${positioningClass} flex flex-col items-center justify-center overflow-hidden bg-[#F4F6F5] dark:bg-[#080A09] select-none ${className}`}
    >
      {/* Single Soft Projector Spotlight Backlighting the 3D Emblem */}
      <div
        aria-hidden="true"
        className="fenzo-ff-spotlight pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_52%_42%_at_50%_46%,rgba(112,224,0,0.16)_0%,rgba(158,240,26,0.06)_38%,rgba(244,246,245,0)_74%)] dark:bg-[radial-gradient(ellipse_48%_38%_at_50%_46%,rgba(112,224,0,0.18)_0%,rgba(79,173,0,0.06)_36%,rgba(8,10,9,0)_72%)]"
      />

      {/* Cinema Center Stage — Open Widescreen 2.39:1 Aperture (No Boxy Wireframe Edges) */}
      <div
        className={`relative flex flex-col items-center w-full ${
          fullscreen ? 'max-w-[820px]' : 'max-w-[540px]'
        }`}
      >
        <div
          className={`relative w-full aspect-[2.39/1] flex flex-col items-center justify-center ${
            fullscreen ? 'min-h-[190px] sm:min-h-[290px]' : 'min-h-[140px] sm:min-h-[190px]'
          }`}
        >
          {/* Phase 01 — Anamorphic Optical Lens Horizon Flare Behind Center Stage */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-[44%] -translate-y-1/2 flex items-center justify-center"
          >
            <div className="fenzo-ff-laser-bloom absolute h-3 w-[min(88%,680px)] rounded-full bg-gradient-to-r from-transparent via-[#70E000]/45 to-transparent blur-md" />
            <div className="fenzo-ff-laser h-px w-[min(94%,740px)] bg-gradient-to-r from-transparent via-[#70E000] to-transparent shadow-[0_0_16px_rgba(112,224,0,0.75)]">
              <div className="mx-auto h-full w-1/3 bg-gradient-to-r from-transparent via-[#EBFFDB]/90 to-transparent" />
            </div>
          </div>

          {/* Phase 02 — Upper & Lower 2.39:1 Widescreen Cinema Letterbox Hairlines */}
          <div
            aria-hidden="true"
            className="fenzo-ff-curtain-top pointer-events-none absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#111412]/14 dark:via-white/14 to-transparent"
          >
            <span className="absolute inset-x-[26%] top-0 h-px bg-gradient-to-r from-transparent via-[#70E000]/65 dark:via-[#70E000]/55 to-transparent" />
          </div>
          <div
            aria-hidden="true"
            className="fenzo-ff-curtain-bottom pointer-events-none absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#111412]/14 dark:via-white/14 to-transparent"
          >
            <span className="absolute inset-x-[26%] bottom-0 h-px bg-gradient-to-r from-transparent via-[#4FAD00]/60 dark:via-[#4FAD00]/50 to-transparent" />
          </div>

          {hasError ? (
            <div className="relative z-10 px-4 sm:px-6 text-center max-w-sm space-y-3">
              <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-lg border border-[#111412]/12 dark:border-white/10 text-[#2D6200] dark:text-[#70E000]">
                <AppIcon name="ui.warning" size="xs" />
              </div>
              <p className="text-xs sm:text-sm text-[#555E58] dark:text-[#A0A4AB] leading-relaxed">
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
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#70E000] px-3.5 py-1.5 text-xs font-semibold text-[#101411] hover:brightness-105 transition-all cursor-pointer"
                  >
                    <AppIcon name="ui.refresh" size="xs" />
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
                    className="inline-flex items-center rounded-lg border border-[#111412]/16 dark:border-white/15 px-3.5 py-1.5 text-xs font-medium text-[#555E58] dark:text-[#A0A4AB] hover:border-[#4FAD00] dark:hover:border-[#70E000]/60 hover:text-[#141815] dark:hover:text-white transition-colors cursor-pointer"
                  >
                    {continueLabel ||
                      (language === 'fa'
                        ? 'ادامه'
                        : language === 'ar'
                        ? 'متابعة'
                        : 'Continue')}
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="relative z-10 flex flex-col items-center justify-center">
              {/* Phase 03 & Phase 04 — Official Transparent FENZO Emblem + Metallic Projector Sweep */}
              <div className="relative flex flex-col items-center">
                <div
                  className={`fenzo-ff-logo relative flex items-center justify-center ${
                    fullscreen
                      ? 'h-28 w-28 sm:h-36 sm:w-36 md:h-40 md:w-40'
                      : 'h-16 w-16 sm:h-24 sm:w-24'
                  }`}
                >
                  <img
                    src={logoSrc}
                    alt="FENZO"
                    decoding="async"
                    className="h-full w-full object-contain drop-shadow-[0_18px_30px_rgba(17,20,18,0.22)] dark:drop-shadow-[0_22px_42px_rgba(0,0,0,0.96)] dark:drop-shadow-[0_0_26px_rgba(112,224,0,0.28)]"
                  />

                  {/* Phase 04a: Crisp white-lime metallic projector sweep strictly across emblem silhouette */}
                  <div
                    ref={initialMaskRef}
                    aria-hidden="true"
                    className="fenzo-logo-mask pointer-events-none absolute inset-0 overflow-hidden mix-blend-screen"
                  >
                    <div className="fenzo-ff-sweep-initial absolute -inset-y-4 left-0 w-3/5 bg-gradient-to-r from-transparent via-[#70E000]/85 via-40% to-transparent">
                      <div className="mx-auto h-full w-1/3 bg-gradient-to-r from-transparent via-[#F0FFE4]/95 to-transparent blur-[1px]" />
                    </div>
                  </div>

                  {/* Phase 04b: Quiet periodic specular sheen across logo surface */}
                  <div
                    ref={ambientMaskRef}
                    aria-hidden="true"
                    className="fenzo-logo-mask pointer-events-none absolute inset-0 overflow-hidden mix-blend-screen"
                  >
                    <div className="fenzo-ff-sweep-ambient absolute -inset-y-4 left-0 w-1/2 bg-gradient-to-r from-transparent via-[#70E000]/65 to-transparent blur-[2px]" />
                  </div>
                </div>

                {/* Subtle grounded emerald light bounce beneath emblem */}
                <div
                  aria-hidden="true"
                  className="fenzo-ff-floor pointer-events-none -mt-1.5 h-3 w-28 sm:w-36 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(112,224,0,0.26)_0%,transparent_70%)] blur-md"
                />
              </div>

              {/* Refined Cinema Title-Card Wordmark */}
              <span
                dir="ltr"
                lang="en"
                className={`fenzo-ff-title font-en font-bold tracking-[0.48em] ps-[0.48em] text-[#141815] dark:text-[#F5F7F5] ${
                  fullscreen ? 'mt-4 text-sm sm:text-base' : 'mt-2.5 text-xs'
                }`}
              >
                FEN<span className="text-[#2D6200] dark:text-[#70E000]">ZO</span>
              </span>
            </div>
          )}
        </div>

        {/* Phase 05 — Precision 2px Cinema Timeline & Real 00%..100% */}
        {!hasError && (
          <div className="fenzo-ff-timeline mt-6 sm:mt-7 w-full max-w-[380px] flex flex-col items-center">
            <FenzoLoadingIndicator
              progress={effectiveProgress}
              label={activeMessage}
              showPercentage={showPercentage && effectiveProgress !== null}
              size="lg"
            />

            {onContinue && continueLabel && (
              <button
                type="button"
                onClick={onContinue}
                className="mt-5 text-[11px] font-medium tracking-[0.16em] text-[#555E58] dark:text-[#A0A4AB] hover:text-[#2D6200] dark:hover:text-[#70E000] transition-colors cursor-pointer"
              >
                {continueLabel}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
