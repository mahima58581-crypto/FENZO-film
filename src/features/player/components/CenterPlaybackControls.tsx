import React from 'react';
import { AppIcon } from '../../../components/icons';
import { Language } from '../../../types/streaming';
import { PLAYER_COPY } from '../data/playerCopy';

interface CenterPlaybackControlsProps {
  language: Language;
  isPlaying: boolean;
  visible: boolean;
  disabled: boolean;
  onTogglePlay: () => void;
  onRewind10: () => void;
  onForward10: () => void;
}

export const CenterPlaybackControls: React.FC<CenterPlaybackControlsProps> = ({
  language,
  isPlaying,
  visible,
  disabled,
  onTogglePlay,
  onRewind10,
  onForward10,
}) => {
  const copy = PLAYER_COPY[language];

  if (disabled) return null;

  return (
    <div
      dir="ltr"
      onClick={(e) => e.stopPropagation()}
      className={`pointer-events-none absolute inset-0 z-20 flex items-center justify-center transition-opacity duration-200 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        className={`flex items-center gap-5 sm:gap-9 ${
          visible ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        {/* Rewind 10s */}
        <button
          type="button"
          onClick={onRewind10}
          aria-label={copy.rewind10}
          className="fenzo-btn fenzo-btn-icon fenzo-btn-on-dark group relative h-12 w-12 sm:h-14 sm:w-14"
        >
          <AppIcon name="player.skipBackward" size={22} interactive className="sm:w-6 sm:h-6" />
          <span className="absolute -bottom-5 text-[10px] font-mono-tabular font-semibold text-[#70E000] opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
            -10s
          </span>
        </button>

        {/* Distinctive FENZO Neon Lime & Midnight Navy Play / Pause */}
        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={isPlaying ? copy.pause : copy.play}
          className="fenzo-player-center-play flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#70E000] cursor-pointer"
        >
          <AppIcon
            name={isPlaying ? 'player.pause' : 'player.play'}
            size={28}
            filled
            stateMotion="play"
            className={isPlaying ? 'sm:w-8 sm:h-8' : 'sm:w-8 sm:h-8 ms-1'}
          />
        </button>

        {/* Forward 10s */}
        <button
          type="button"
          onClick={onForward10}
          aria-label={copy.forward10}
          className="fenzo-btn fenzo-btn-icon fenzo-btn-on-dark group relative h-12 w-12 sm:h-14 sm:w-14"
        >
          <AppIcon name="player.skipForward" size={22} interactive className="sm:w-6 sm:h-6" />
          <span className="absolute -bottom-5 text-[10px] font-mono-tabular font-semibold text-[#70E000] opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
            +10s
          </span>
        </button>
      </div>
    </div>
  );
};
