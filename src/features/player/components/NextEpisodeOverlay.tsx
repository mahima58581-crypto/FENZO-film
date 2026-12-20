import React from 'react';
import { Language, tText } from '../../../types/streaming';
import { PLAYER_COPY } from '../data/playerCopy';
import { EpisodeNavTarget } from '../types';

interface NextEpisodeOverlayProps {
  language: Language;
  nextEpisode: EpisodeNavTarget | null;
  countdownSeconds: number | null;
  onPlayNow: () => void;
  onCancel: () => void;
}

export const NextEpisodeOverlay: React.FC<NextEpisodeOverlayProps> = React.memo(({
  language,
  nextEpisode,
  countdownSeconds,
  onPlayNow,
  onCancel,
}) => {
  if (!nextEpisode || countdownSeconds === null) return null;
  const copy = PLAYER_COPY[language];
  const epTitle = tText(nextEpisode.episode.title, language);
  const progressPercent = Math.max(0, Math.min(100, ((10 - countdownSeconds) / 10) * 100));

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="fenzo-sig-panel absolute bottom-24 end-5 sm:end-8 z-40 w-[min(340px,calc(100vw-40px))] rounded-lg overflow-hidden"
    >
      {/* Top Countdown Filament */}
      <div className="h-[2px] w-full bg-white/10">
        <div
          className="h-full bg-[#70E000] transition-[width] duration-1000 ease-linear"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <div className="p-4">
        <div className="flex items-center justify-between gap-2 text-[11px] tabular-nums">
          <span className="font-medium tracking-wide text-[#70E000]">{copy.upNext}</span>
          <span className="text-[#A0AAA2]">
            {copy.playingIn} {countdownSeconds}s
          </span>
        </div>

        <div className="mt-3 flex items-center gap-3.5">
          <div className="h-14 w-24 shrink-0 overflow-hidden rounded border border-white/12 bg-[#080B09]">
            <img
              src={nextEpisode.episode.thumbnail}
              alt={epTitle}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] tabular-nums text-[#A0AAA2]">
              S{nextEpisode.seasonNumber} · E{nextEpisode.episode.number}
            </p>
            <p className="text-sm font-medium text-[#F5F7F4] truncate mt-0.5">{epTitle}</p>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2.5">
          <button
            type="button"
            onClick={onPlayNow}
            className="fenzo-btn fenzo-btn-primary flex-1 min-h-[36px] text-xs"
          >
            {copy.playNow}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="fenzo-sig-option w-auto px-3.5 min-h-[36px] border border-white/12 text-xs text-[#A0AAA2] hover:text-[#F5F7F4]"
          >
            {copy.cancelAutoplay}
          </button>
        </div>
      </div>
    </div>
  );
});

NextEpisodeOverlay.displayName = 'NextEpisodeOverlay';
