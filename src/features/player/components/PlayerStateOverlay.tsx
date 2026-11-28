import React from 'react';
import { AlertTriangle, ArrowLeft, Loader2, RotateCw } from 'lucide-react';
import { FenzoWordmark } from '../../../components/FenzoWordmark';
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
    transparent: 'bg-transparent text-shadow-sm drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]',
    soft: 'bg-[#050B16]/65 backdrop-blur-sm ring-1 ring-[#F8FAFC]/10',
    cinema: 'bg-[#050B16]/88 backdrop-blur-md ring-1 ring-[#FFD000]/25 shadow-xl',
  }[subtitleAppearance.backdropOpacity];

  return (
    <>
      {/* Top Status Toast / Resume Notice */}
      {(transientNotice || (resumedNoticeSeconds !== null && isLoading)) && !errorState && (
        <div className="pointer-events-none absolute top-20 start-1/2 z-30 -translate-x-1/2 rtl:translate-x-1/2 px-4">
          <div className="fenzo-player-glass rounded-xl px-4 py-2 text-xs font-medium text-[#F8FAFC] whitespace-nowrap">
            {transientNotice ||
              `${copy.resumedNotice} ${formatPlaybackTime(resumedNoticeSeconds ?? 0)}`}
          </div>
        </div>
      )}

      {/* Loading State */}
      {isLoading && !errorState && (
        <div
          role="status"
          aria-live="polite"
          className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#050B16]/80 backdrop-blur-sm px-6 text-center"
        >
          <div className="relative flex flex-col items-center">
            <div
              aria-hidden="true"
              className="absolute -inset-6 rounded-full bg-[#FFD000]/12 blur-2xl"
            />
            <FenzoWordmark variant="mark" size="md" className="relative" />
            <div className="mt-5 h-1 w-32 overflow-hidden rounded-full bg-[#12366A]">
              <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-[#FFD000] to-[#FFEB38] fenzo-splash-loader-beam" />
            </div>
            <p className="mt-3 text-xs sm:text-sm font-medium text-[#A9B6CA]">
              {copy.loadingStream}
            </p>
          </div>
        </div>
      )}

      {/* Buffering State (Minimal) */}
      {isBuffering && !isLoading && !errorState && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
        >
          <div className="fenzo-player-glass flex items-center gap-2.5 rounded-2xl px-4 py-2.5">
            <Loader2 className="h-4 w-4 animate-spin text-[#FFD000]" aria-hidden="true" />
            <span className="text-xs font-medium text-[#F8FAFC]">{copy.bufferingStream}</span>
          </div>
        </div>
      )}

      {/* Error State */}
      {errorState && (
        <div
          role="alert"
          className="absolute inset-0 z-30 flex items-center justify-center bg-[#050B16]/94 backdrop-blur-md p-6"
        >
          <div className="fenzo-player-glass w-full max-w-md rounded-3xl p-6 sm:p-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#12366A]/70 text-[#FFD000] ring-1 ring-[#FFD000]/30">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </div>
            <p className="mt-4 text-sm sm:text-base font-medium text-[#F8FAFC] leading-relaxed">
              {errorState.message}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {errorState.recoverable && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2 rounded-xl bg-gradient-to-r from-[#FFD000] to-[#FFEB38] text-xs sm:text-sm font-bold text-[#081A38] hover:brightness-105 transition-all whitespace-nowrap cursor-pointer"
                >
                  <RotateCw className="h-4 w-4" aria-hidden="true" />
                  <span>{copy.errors.retry}</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2 rounded-xl bg-[#081A38] hover:bg-[#12366A] text-xs sm:text-sm font-semibold text-[#F8FAFC] ring-1 ring-[#12366A] transition-colors whitespace-nowrap cursor-pointer"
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
            className={`inline-block max-w-3xl whitespace-pre-line rounded-xl px-4 py-1.5 font-medium leading-snug text-[#F8FAFC] ${subtitleSizeClass} ${subtitleBgClass}`}
          >
            {activeCueText}
          </p>
        </div>
      )}
    </>
  );
};
