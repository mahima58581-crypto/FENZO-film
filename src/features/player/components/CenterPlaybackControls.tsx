import React from 'react';
import { Pause, Play, RotateCcw, RotateCw } from 'lucide-react';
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
          className="group relative flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full bg-[#081A38]/75 backdrop-blur-md text-[#F8FAFC] ring-1 ring-[#F8FAFC]/15 hover:bg-[#12366A]/85 hover:text-[#FFD000] hover:ring-[#FFD000]/50 hover:scale-105 active:scale-95 transition-all duration-150 cursor-pointer"
        >
          <RotateCcw className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
          <span className="absolute -bottom-5 text-[10px] font-mono-tabular font-semibold text-[#A9B6CA] opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
            -10s
          </span>
        </button>

        {/* Distinctive FENZO Electric Yellow Play / Pause */}
        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={isPlaying ? copy.pause : copy.play}
          className="fenzo-player-center-play flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-full text-[#081A38] hover:scale-105 active:scale-95 transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFEB38] cursor-pointer"
        >
          {isPlaying ? (
            <Pause className="h-7 w-7 sm:h-8 sm:w-8 fill-current" aria-hidden="true" />
          ) : (
            <Play className="h-7 w-7 sm:h-8 sm:w-8 fill-current ms-1" aria-hidden="true" />
          )}
        </button>

        {/* Forward 10s */}
        <button
          type="button"
          onClick={onForward10}
          aria-label={copy.forward10}
          className="group relative flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full bg-[#081A38]/75 backdrop-blur-md text-[#F8FAFC] ring-1 ring-[#F8FAFC]/15 hover:bg-[#12366A]/85 hover:text-[#FFD000] hover:ring-[#FFD000]/50 hover:scale-105 active:scale-95 transition-all duration-150 cursor-pointer"
        >
          <RotateCw className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
          <span className="absolute -bottom-5 text-[10px] font-mono-tabular font-semibold text-[#A9B6CA] opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
            +10s
          </span>
        </button>
      </div>
    </div>
  );
};
