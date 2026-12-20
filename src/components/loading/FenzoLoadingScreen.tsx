import React, { useEffect, useRef, useState } from 'react';
import { AppIcon } from '../icons';
import { Language } from '../../types/streaming';
import { FenzoLoader, FenzoLoaderVariant } from './FenzoHexagonLoaders';
import { FENZO_LOADING_MESSAGES, FenzoLoadingIndicator } from './FenzoLoadingIndicator';

export interface FenzoLoadingScreenProps {
  /** Controls visibility with Phase 06 completion & smooth cinema fade-out */
  visible: boolean;
  /** Fullscreen fixed cinema canvas vs embedded stage container (player/trailer) */
  fullscreen?: boolean;
  /** Optional hexagonal loader variant (defaults to 'rotating' on fullscreen, 'neon' on embedded stage) */
  variant?: FenzoLoaderVariant;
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
  variant,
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
  const onExitedRef = useRef(onExited);
  onExitedRef.current = onExited;

  const [shouldRender, setShouldRender] = useState(visible);
  const [exitStage, setExitStage] = useState<ExitStage>('active');

  const resolvedVariant: FenzoLoaderVariant = variant ?? (fullscreen ? 'rotating' : 'neon');
  const activeMessage =
    message ??
    (messages && messages.length > 0 ? messages[0] : FENZO_LOADING_MESSAGES[language][0]);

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
      className={`fenzo-ff-shell ${shellStateClass} ${positioningClass} flex flex-col items-center justify-center overflow-hidden bg-[#080B09] select-none ${className}`}
    >
      {/* Subtle Projector Spotlight Backlighting the Hexagonal HUD */}
      <div
        aria-hidden="true"
        className="fenzo-ff-spotlight pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_40%_at_50%_46%,rgba(112,224,0,0.14)_0%,rgba(17,23,19,0.22)_38%,rgba(8,11,9,0)_74%)]"
      />

      {/* Cinema Center Stage */}
      <div
        className={`relative flex flex-col items-center w-full ${
          fullscreen ? 'max-w-[820px]' : 'max-w-[540px]'
        }`}
      >
        <div
          className={`relative w-full aspect-[2.39/1] flex flex-col items-center justify-center ${
            fullscreen ? 'min-h-[210px] sm:min-h-[290px]' : 'min-h-[150px] sm:min-h-[195px]'
          }`}
        >
          {/* Upper & Lower Widescreen Cinema Letterbox Hairlines */}
          <div
            aria-hidden="true"
            className="fenzo-ff-curtain-top pointer-events-none absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/14 to-transparent"
          >
            <span className="absolute inset-x-[26%] top-0 h-px bg-gradient-to-r from-transparent via-[#70E000]/55 to-transparent" />
          </div>
          <div
            aria-hidden="true"
            className="fenzo-ff-curtain-bottom pointer-events-none absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/14 to-transparent"
          >
            <span className="absolute inset-x-[26%] bottom-0 h-px bg-gradient-to-r from-transparent via-[#4FAD00]/50 to-transparent" />
          </div>

          {hasError ? (
            <div className="relative z-10 px-4 sm:px-6 text-center max-w-sm space-y-3">
              <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-[#111713] text-[#70E000]">
                <AppIcon name="ui.warning" size="xs" />
              </div>
              <p className="text-xs sm:text-sm text-[#A0AAA2] leading-relaxed">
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
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#70E000] px-3.5 py-1.5 text-xs font-semibold text-[#080B09] hover:brightness-105 transition-all cursor-pointer"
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
                    className="inline-flex items-center rounded-lg border border-white/15 px-3.5 py-1.5 text-xs font-medium text-[#A0AAA2] hover:border-[#70E000]/60 hover:text-[#F5F7F4] transition-colors cursor-pointer"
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
              <FenzoLoader
                variant={resolvedVariant}
                size={fullscreen ? 'lg' : 'md'}
                language={language}
                showLabel
                showDots
              />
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
