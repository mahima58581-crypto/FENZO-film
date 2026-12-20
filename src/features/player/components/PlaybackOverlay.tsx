import React from 'react';
import { AppIcon } from '../../../components/icons';
import { Language } from '../../../types/streaming';
import { PLAYER_COPY } from '../data/playerCopy';
import { SeekFeedbackState, SegmentTimestamp, SubtitleAppearance } from '../types';
import { formatPlaybackTime } from '../utils/timeFormat';

interface PlaybackOverlayProps {
  language: Language;
  currentTime: number;
  activeCueText: string;
  subtitleAppearance: SubtitleAppearance;
  seekFeedback: SeekFeedbackState | null;
  resumedNoticeSeconds: number | null;
  isLoading: boolean;
  transientNotice: string | null;
  controlsVisible: boolean;
  hasError: boolean;
  introSegment?: SegmentTimestamp | null;
  recapSegment?: SegmentTimestamp | null;
  onSeekTo: (targetSeconds: number) => void;
}

export const PlaybackOverlay: React.FC<PlaybackOverlayProps> = React.memo(({
  language,
  currentTime,
  activeCueText,
  subtitleAppearance,
  seekFeedback,
  resumedNoticeSeconds,
  isLoading,
  transientNotice,
  controlsVisible,
  hasError,
  introSegment,
  recapSegment,
  onSeekTo,
}) => {
  const copy = PLAYER_COPY[language];

  const subtitleSizeClass = {
    small: 'text-xs sm:text-sm',
    medium: 'text-sm sm:text-lg',
    large: 'text-base sm:text-2xl',
  }[subtitleAppearance.size];

  const subtitleBgClass = {
    transparent: 'bg-transparent drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]',
    soft: 'bg-[#080B09]/68 backdrop-blur-sm border border-white/10',
    cinema: 'bg-[#080B09]/92 backdrop-blur-md border border-white/12',
  }[subtitleAppearance.backdropOpacity];

  const subtitleBottomClass = (() => {
    if (subtitleAppearance.position === 'high') {
      return controlsVisible ? 'bottom-36 sm:bottom-44' : 'bottom-20 sm:bottom-24';
    }
    if (subtitleAppearance.position === 'raised') {
      return controlsVisible ? 'bottom-28 sm:bottom-32' : 'bottom-12 sm:bottom-16';
    }
    return controlsVisible ? 'bottom-22 sm:bottom-26' : 'bottom-6 sm:bottom-10';
  })();

  const showSkipIntro =
    Boolean(introSegment) &&
    introSegment !== null &&
    introSegment !== undefined &&
    currentTime >= introSegment.startSeconds &&
    currentTime < introSegment.endSeconds;

  const showSkipRecap =
    !showSkipIntro &&
    Boolean(recapSegment) &&
    recapSegment !== null &&
    recapSegment !== undefined &&
    currentTime >= recapSegment.startSeconds &&
    currentTime < recapSegment.endSeconds;

  return (
    <>
      {/* Minimal Top Status Toast / Resume Notice */}
      {(transientNotice || (resumedNoticeSeconds !== null && isLoading)) && !hasError && (
        <div className="pointer-events-none absolute top-16 inset-x-0 mx-auto w-fit z-30 px-4">
          <p className="text-[11px] font-medium tracking-wider text-[#70E000] drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)] whitespace-nowrap">
            {transientNotice ||
              `${copy.resumedNotice} ${formatPlaybackTime(resumedNoticeSeconds ?? 0)}`}
          </p>
        </div>
      )}

      {/* Signature Minimal Seek Feedback Indicator */}
      {seekFeedback && !hasError && (
        <div
          key={seekFeedback.nonce}
          dir="ltr"
          className={`fenzo-sig-seek-badge pointer-events-none absolute top-1/2 z-25 flex flex-col items-center gap-1 ${
            seekFeedback.direction === 'back' ? 'left-[14%] sm:left-[18%]' : 'right-[14%] sm:right-[18%]'
          }`}
        >
          <span className="text-lg sm:text-xl font-medium tabular-nums tracking-tight text-[#F5F7F4] drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)]">
            {seekFeedback.direction === 'back' ? `−${seekFeedback.amountSeconds}` : `+${seekFeedback.amountSeconds}`}
          </span>
          <span className="h-[1.5px] w-6 bg-[#70E000] shadow-[0_0_8px_rgba(112,224,0,0.75)]" />
        </div>
      )}

      {/* Skip Intro / Skip Recap (Only shown when real manifest timestamps exist) */}
      {(showSkipIntro || showSkipRecap) && !hasError && (
        <div
          onClick={(e) => e.stopPropagation()}
          className={`absolute end-5 sm:end-8 z-30 transition-[bottom] duration-300 ${
            controlsVisible ? 'bottom-26 sm:bottom-28' : 'bottom-8 sm:bottom-12'
          }`}
        >
          <button
            type="button"
            onClick={() =>
              onSeekTo(showSkipIntro ? introSegment!.endSeconds : recapSegment!.endSeconds)
            }
            className="fenzo-sig-panel hover:border-[#70E000]/55 inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-medium tracking-wide text-[#F5F7F4] cursor-pointer transition-colors"
          >
            <span>{showSkipIntro ? copy.skipIntro : copy.skipRecap}</span>
            <AppIcon name="player.skipForward" size="xs" className="text-[#70E000] rtl:rotate-180" />
          </button>
        </div>
      )}

      {/* Styled WebVTT Subtitles */}
      {activeCueText && !hasError && (
        <div
          className={`pointer-events-none absolute inset-x-0 z-15 px-4 sm:px-10 text-center transition-[bottom] duration-200 ${subtitleBottomClass}`}
        >
          <p
            className={`inline-block max-w-3xl whitespace-pre-line rounded px-4 py-1.5 font-medium leading-snug text-[#F5F7F4] ${subtitleSizeClass} ${subtitleBgClass}`}
          >
            {activeCueText}
          </p>
        </div>
      )}
    </>
  );
});

PlaybackOverlay.displayName = 'PlaybackOverlay';
