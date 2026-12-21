import React from 'react';
import { AppIcon } from '../../../components/icons';
import { Episode, Language, MediaItem, tText } from '../../../types/streaming';
import { DOWNLOADS_COPY } from '../../downloads/utils/downloadsCopy';
import { formatDownloadDate } from '../../downloads/utils/downloadFormatters';
import { PLAYER_COPY } from '../data/playerCopy';
import { PlayerPopoverType } from '../types';

interface PlayerHeaderProps {
  media: MediaItem;
  episode?: Episode;
  seasonNumber?: number;
  isTrailer?: boolean;
  isOfflinePlayback?: boolean;
  offlineLicenseExpiresAt?: string;
  isTestSource: boolean;
  qualityLabel: string;
  language: Language;
  visible: boolean;
  activePopover: PlayerPopoverType;
  onBack: () => void;
  onToggleInfo: () => void;
}

export const PlayerHeader: React.FC<PlayerHeaderProps> = React.memo(({
  media,
  episode,
  seasonNumber,
  isTrailer,
  isOfflinePlayback = false,
  offlineLicenseExpiresAt,
  isTestSource,
  qualityLabel,
  language,
  visible,
  activePopover,
  onBack,
  onToggleInfo,
}) => {
  const copy = PLAYER_COPY[language];
  const dlCopy = DOWNLOADS_COPY[language];
  const movieTitle = tText(media.title, language);
  const episodeTitle = episode ? tText(episode.title, language) : null;
  const infoOpen = activePopover === 'info';

  return (
    <header
      onClick={(e) => e.stopPropagation()}
      className={`relative z-30 flex items-start justify-between gap-4 bg-gradient-to-b from-[#080B09]/92 via-[#080B09]/45 to-transparent px-4 sm:px-8 pt-[max(0.9rem,env(safe-area-inset-top))] sm:pt-7 pb-10 sm:pb-12 transition-opacity duration-300 ${
        visible ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
    >
      {/* Start: Hairline Back Circle + Unboxed Editorial Title */}
      <div className="flex items-center gap-3 sm:gap-4 min-w-0">
        <button
          type="button"
          onClick={onBack}
          aria-label={copy.back}
          title={copy.back}
          className="fenzo-sig-back h-11 w-11 sm:h-10 sm:w-10 shrink-0"
        >
          <AppIcon name="ui.back" size="sm" className="rtl:rotate-180" />
        </button>

        <div className="min-w-0">
          <h2 className="text-sm sm:text-[17px] font-medium tracking-[-0.01em] text-[#F5F7F4] truncate leading-snug">
            {movieTitle}
            {episodeTitle ? (
              <span className="text-[#A0AAA2] font-normal"> · {episodeTitle}</span>
            ) : null}
          </h2>

          {/* Pure Unboxed Metadata Line (Zero Pills) */}
          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] font-normal tracking-wide text-[#A0AAA2] tabular-nums">
            {episode && seasonNumber !== undefined && (
              <>
                <span className="text-[#70E000]">S{seasonNumber} E{episode.number}</span>
                <span aria-hidden="true" className="opacity-35">/</span>
              </>
            )}
            <span>{media.year}</span>
            <span aria-hidden="true" className="opacity-35">/</span>
            <span className="hidden sm:inline">{qualityLabel}</span>
            {isTrailer && (
              <>
                <span aria-hidden="true" className="opacity-35">/</span>
                <span>{copy.trailerLabel}</span>
              </>
            )}
            {isOfflinePlayback && (
              <>
                <span aria-hidden="true" className="opacity-35">/</span>
                <span className="text-[#70E000]">
                  {dlCopy.states.offlineBadge}
                  {offlineLicenseExpiresAt && (
                    <span className="hidden md:inline text-[#A0AAA2] ms-1">
                      ({formatDownloadDate(offlineLicenseExpiresAt, language)})
                    </span>
                  )}
                </span>
              </>
            )}
            {!isTrailer && !isOfflinePlayback && isTestSource && (
              <>
                <span aria-hidden="true" className="hidden sm:inline opacity-35">/</span>
                <span className="hidden sm:inline">{copy.testPreviewLabel}</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* End: Subtle Editorial Info Trigger */}
      <div className="relative flex items-center shrink-0">
        <button
          type="button"
          onClick={onToggleInfo}
          aria-label={copy.info}
          aria-expanded={infoOpen}
          title={copy.info}
          className={`fenzo-sig-back h-11 w-11 sm:h-10 sm:w-10 ${
            infoOpen ? 'border-[#70E000]/55 text-[#70E000]' : ''
          }`}
        >
          <AppIcon name="ui.info" size="sm" />
        </button>

        {infoOpen && (
          <div
            role="dialog"
            aria-label={copy.infoTitle}
            className="fenzo-sig-panel fixed inset-x-0 bottom-0 z-50 w-full rounded-t-3xl rounded-b-none px-5 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:absolute md:inset-x-auto md:bottom-auto md:top-12 md:end-0 md:z-40 md:w-[min(320px,calc(100vw-32px))] md:rounded-lg md:p-5 text-start"
          >
            <div aria-hidden="true" className="md:hidden mx-auto mb-3.5 h-1 w-10 rounded-full bg-white/20" />
            <p className="text-[11px] font-medium tracking-wide text-[#70E000]">
              {copy.infoTitle}
            </p>
            <h3 className="mt-1.5 text-[15px] font-medium text-[#F5F7F4] tracking-[-0.01em]">
              {movieTitle}
            </h3>
            <p className="mt-2 text-xs text-[#A0AAA2] leading-relaxed line-clamp-4">
              {tText(episode?.description || media.synopsis, language)}
            </p>
            <div className="mt-4 grid grid-cols-2 gap-y-3 gap-x-4 pt-4 border-t border-white/10 text-[11px]">
              <div>
                <span className="block text-[#A0AAA2]/75">{copy.infoYear}</span>
                <span className="tabular-nums text-[#F5F7F4] mt-0.5 block">{media.year}</span>
              </div>
              <div>
                <span className="block text-[#A0AAA2]/75">{copy.infoRating}</span>
                <span className="tabular-nums text-[#70E000] mt-0.5 block">{media.imdbScore}</span>
              </div>
              <div>
                <span className="block text-[#A0AAA2]/75">{copy.infoDirector}</span>
                <span className="text-[#F5F7F4] truncate mt-0.5 block">
                  {tText(media.director, language)}
                </span>
              </div>
              <div>
                <span className="block text-[#A0AAA2]/75">{copy.infoRuntime}</span>
                <span className="tabular-nums text-[#F5F7F4] mt-0.5 block">
                  {episode?.durationMinutes || media.durationMinutes} {copy.minutesUnit}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
});

PlayerHeader.displayName = 'PlayerHeader';
