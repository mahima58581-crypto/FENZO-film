import React from 'react';
import { AlertTriangle, ArrowLeft, RotateCw } from 'lucide-react';
import { FenzoLoadingIndicator, FenzoLoadingScreen } from '../../../components/loading';
import { Language } from '../../../types/streaming';
import { PLAYER_COPY } from '../data/playerCopy';
import { PlayerErrorState, SubtitleAppearance } from '../types';
import { formatPlaybackTime } from '../utils/timeFormat';

interface PlayerStateOverlayProps {
  language: Language;
  isLoading: boolean;
  isBuffering: boolean;
  errorState: PlayerErrorState | null;
  activeCueText: string;
  subtitleAppearance: SubtitleAppearance;
  resumedNoticeSeconds: number | null;
  transientNotice: string | null;
  controlsVisible: boolean;
  onRetry: () => void;
  onClose: () => void;
}

export const PlayerStateOverlay: React.FC<PlayerStateOverlayProps> = ({
  language,
  isLoading,
  isBuffering,
  errorState,
  activeCueText,
  subtitleAppearance,
  resumedNoticeSeconds,
  transientNotice,
  controlsVisible,
  onRetry,
  onClose,
}) => {
  const copy = PLAYER_COPY[language];

  const subtitleSizeClass = {
    small: 'text-xs sm:text-sm',
    medium: 'text-sm sm:text-lg',
    large: 'text-base sm:text-2xl',
  }[subtitleAppearance.size];

  const subtitleBgClass = {
    transparent: 'bg-transparent text-shadow-sm drop-shadow-[0_2px_6px_rgba(16,17,20,0.95)]',
    soft: 'bg-[#101114]/80 backdrop-blur-sm ring-1 ring-[#9D9FA8]/25',
    cinema: 'bg-[#101114]/94 backdrop-blur-md ring-1 ring-[#9D9FA8]/50 shadow-xl',
  }[subtitleAppearance.backdropOpacity];

  return (
    <>
      {/* Top Status Toast / Resume Notice */}
      {(transientNotice || (resumedNoticeSeconds !== null && isLoading)) && !errorState && (
        <div className="pointer-events-none absolute top-20 inset-x-0 mx-auto w-fit z-30 px-4">
          <div className="fenzo-player-glass rounded-xl px-4 py-2 text-xs font-medium text-[#70E000] whitespace-nowrap">
            {transientNotice ||
              `${copy.resumedNotice} ${formatPlaybackTime(resumedNoticeSeconds ?? 0)}`}
          </div>
        </div>
      )}

      {/* Loading State */}
      <FenzoLoadingScreen
        visible={isLoading && !errorState}
        fullscreen={false}
        language={language}
        message={copy.loadingStream}
        className="bg-[#101213]/92 backdrop-blur-sm"
      />

      {/* Buffering State (Custom Sleek Neon Indicator) */}
      {isBuffering && !isLoading && !errorState && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
          <FenzoLoadingIndicator compact label={copy.bufferingStream} />
        </div>
      )}

      {/* Error State */}
      {errorState && (
        <div
          role="alert"
          className="absolute inset-0 z-30 flex items-center justify-center bg-[#101114]/95 backdrop-blur-md p-6"
        >
          <div className="fenzo-player-glass w-full max-w-md rounded-3xl p-6 sm:p-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#3E414A]/18 text-[#70E000] ring-1 ring-[#9D9FA8]/45">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </div>
            <p className="mt-4 text-sm sm:text-base font-medium text-[#F5F5F7] leading-relaxed">
              {errorState.message}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {errorState.recoverable && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="fenzo-btn fenzo-btn-primary min-h-[44px] px-5 py-2 text-xs sm:text-sm whitespace-nowrap"
                >
                  <RotateCw className="h-4 w-4" aria-hidden="true" />
                  <span>{copy.errors.retry}</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="fenzo-btn fenzo-btn-secondary fenzo-btn-on-dark min-h-[44px] px-5 py-2 text-xs sm:text-sm whitespace-nowrap"
              >
                <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                <span>{copy.errors.returnToPage}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Synchronized Luxury Subtitles */}
      {activeCueText && !errorState && (
        <div
          className={`pointer-events-none absolute inset-x-0 z-10 px-4 sm:px-10 text-center transition-[bottom] duration-200 ${
            controlsVisible ? 'bottom-28 sm:bottom-32' : 'bottom-6 sm:bottom-10'
          }`}
        >
          <p
            className={`inline-block max-w-3xl whitespace-pre-line rounded-xl px-4 py-1.5 font-medium leading-snug text-[#F5F5F7] ${subtitleSizeClass} ${subtitleBgClass}`}
          >
            {activeCueText}
          </p>
        </div>
      )}
    </>
  );
};
