import React from 'react';
import { Language } from '../../../types/streaming';
import { PlayerSkeleton } from '../../../components/Skeleton';
import { FenzoHexagonLoader, FenzoRotatingLoader } from '../../../components/loading';
import { PLAYER_COPY } from '../data/playerCopy';

interface PlayerLoadingProps {
  language: Language;
  isLoading: boolean;
  isBuffering: boolean;
}

/**
 * Signature Hexagonal HUD Loader — metallic rotating armor & compact hexagonal
 * buffering indicator layered cleanly over the dark-emerald PlayerSkeleton stage.
 */
export const PlayerLoading: React.FC<PlayerLoadingProps> = React.memo(({
  language,
  isLoading,
  isBuffering,
}) => {
  if (!isLoading && !isBuffering) return null;
  const copy = PLAYER_COPY[language];

  if (isLoading) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none absolute inset-0 z-25 overflow-hidden bg-[#080B09]"
      >
        <PlayerSkeleton embedded showCenterAperture={false} className="absolute inset-0 opacity-85" />
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#080B09]/60 backdrop-blur-[2px]">
          <FenzoRotatingLoader
            size="md"
            language={language}
            label={copy.loadingStream}
            showLabel
            showDots
          />
        </div>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
    >
      <div className="rounded-2xl border border-[#70E000]/20 bg-[#080B09]/80 p-3 backdrop-blur-sm shadow-[0_12px_32px_rgba(0,0,0,0.75)]">
        <FenzoHexagonLoader size="sm" showLabel={false} showDots={false} />
      </div>
    </div>
  );
});

PlayerLoading.displayName = 'PlayerLoading';
