import React from 'react';
import { Language } from '../../../types/streaming';
import { PLAYER_COPY } from '../data/playerCopy';

interface CenterControlsProps {
  language: Language;
  isPlaying: boolean;
  isEnded: boolean;
  visible: boolean;
  disabled: boolean;
  onTogglePlay: () => void;
  onRewind10: () => void;
  onForward10: () => void;
}

/**
 * Signature Private-Cinema Center Instrument:
 * Concentric metallic aperture play/pause dial flanked by precision hairline skip rings.
 */
export const CenterControls: React.FC<CenterControlsProps> = React.memo(({
  language,
  isPlaying,
  isEnded,
  visible,
  disabled,
  onTogglePlay,
  onRewind10,
  onForward10,
}) => {
  const copy = PLAYER_COPY[language];

  if (disabled) return null;

  const playLabel = isEnded ? copy.replay : isPlaying ? copy.pause : copy.play;

  return (
    <div
      dir="ltr"
      onClick={(e) => e.stopPropagation()}
      className={`pointer-events-none absolute inset-0 z-20 flex items-center justify-center transition-all duration-350 ${
        visible ? 'opacity-100 scale-100' : 'opacity-0 scale-[0.96]'
      }`}
    >
      <div
        className={`flex items-center gap-7 sm:gap-12 ${
          visible ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        {/* Rewind 10s Hairline Dial */}
        <button
          type="button"
          onClick={onRewind10}
          aria-label={copy.rewind10}
          title={copy.rewind10}
          className="fenzo-sig-skip h-12 w-12 sm:h-14 sm:w-14"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 5a7 7 0 1 1-6.1 3.6" />
            <path d="M6 4v4.6h4.6" />
          </svg>
          <span className="text-[9px] font-medium tabular-nums tracking-wide opacity-80 leading-none">
            10
          </span>
        </button>

        {/* Signature Concentric Aperture Play / Pause Dial */}
        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={playLabel}
          title={playLabel}
          className="fenzo-sig-aperture h-[72px] w-[72px] sm:h-[84px] sm:w-[84px]"
        >
          {isPlaying ? (
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
              className="relative z-10 sm:w-6 sm:h-6 transition-transform duration-200"
            >
              <rect x="6" y="4.5" width="3.5" height="15" rx="1" />
              <rect x="14.5" y="4.5" width="3.5" height="15" rx="1" />
            </svg>
          ) : isEnded ? (
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="relative z-10 sm:w-7 sm:h-7"
            >
              <path d="M19 12a7 7 0 1 1-2.05-4.95" />
              <path d="M19 4v4h-4" />
            </svg>
          ) : (
            <svg
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
              className="relative z-10 ms-1 sm:w-7 sm:h-7 transition-transform duration-200"
            >
              <path d="M7.5 4.8a.9.9 0 0 1 1.36-.77l10.6 6.2a.9.9 0 0 1 0 1.54l-10.6 6.2A.9.9 0 0 1 7.5 17.2V4.8Z" />
            </svg>
          )}
        </button>

        {/* Forward 10s Hairline Dial */}
        <button
          type="button"
          onClick={onForward10}
          aria-label={copy.forward10}
          title={copy.forward10}
          className="fenzo-sig-skip h-12 w-12 sm:h-14 sm:w-14"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 5a7 7 0 1 0 6.1 3.6" />
            <path d="M18 4v4.6h-4.6" />
          </svg>
          <span className="text-[9px] font-medium tabular-nums tracking-wide opacity-80 leading-none">
            10
          </span>
        </button>
      </div>
    </div>
  );
});

CenterControls.displayName = 'CenterControls';
