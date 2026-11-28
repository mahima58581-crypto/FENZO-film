import React from 'react';
import {
  ArrowLeft,
  Captions,
  Globe,
  Maximize2,
  Minimize2,
  Settings2,
  X,
} from 'lucide-react';
import { FenzoWordmark } from '../../../components/FenzoWordmark';
import { Episode, Language, MediaItem, SubtitleLang, tText } from '../../../types/streaming';
import { PLAYER_COPY } from '../data/playerCopy';
import { PlayerMode, PlayerPopoverType } from '../types';

interface PlayerTopBarProps {
  media: MediaItem;
  episode?: Episode;
  seasonNumber?: number;
  isTrailer?: boolean;
  isTestSource: boolean;
  qualityLabel: string;
  language: Language;
  visible: boolean;
  playerMode: PlayerMode;
  activePopover: PlayerPopoverType;
  subtitleLang: SubtitleLang;
  onBack: () => void;
  onTogglePopover: (target: Exclude<PlayerPopoverType, null>) => void;
  onToggleTheater: () => void;
}

export const PlayerTopBar: React.FC<PlayerTopBarProps> = ({
  media,
  episode,
  seasonNumber,
  isTrailer,
  isTestSource,
  qualityLabel,
  language,
  visible,
  playerMode,
  activePopover,
  subtitleLang,
  onBack,
  onTogglePopover,
  onToggleTheater,
}) => {
  const copy = PLAYER_COPY[language];
  const movieTitle = tText(media.title, language);
  const episodeTitle = episode ? tText(episode.title, language) : null;

  return (
    <header
      onClick={(e) => e.stopPropagation()}
      className={`relative z-30 flex items-center justify-between gap-3 bg-gradient-to-b from-[#050B16]/95 via-[#081A38]/65 to-transparent px-3 sm:px-6 pt-3 sm:pt-5 pb-8 transition-opacity duration-200 ${
        visible ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
    >
      {/* TOP LEFT: Back + Movie & Optional Episode Info */}
      <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
        <button
          type="button"
          onClick={onBack}
          aria-label={copy.back}
          className="flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl bg-[#081A38]/85 backdrop-blur-md text-[#F8FAFC] ring-1 ring-[#12366A] hover:bg-[#FFD000] hover:text-[#081A38] hover:ring-[#FFD000] transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5 rtl:rotate-180" aria-hidden="true" />
        </button>

        <FenzoWordmark variant="icon" size="sm" className="hidden md:block shrink-0" />

        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#FFD000] truncate">
            {isTrailer && <span>{copy.trailerLabel}</span>}
            {!isTrailer && isTestSource && <span>{copy.testPreviewLabel}</span>}
            {episode && (
              <>
                <span aria-hidden="true" className="text-[#A9B6CA]/50">
                  ·
                </span>
                <span className="font-mono-tabular text-[#FFEB38]">
                  S{seasonNumber} E{episode.number}
                </span>
              </>
            )}
            <span aria-hidden="true" className="text-[#A9B6CA]/50 hidden sm:inline">
              ·
            </span>
            <span className="font-mono-tabular text-[#A9B6CA] hidden sm:inline">
              {qualityLabel}
            </span>
          </div>

          <h2 className="mt-0.5 text-sm sm:text-lg font-semibold tracking-tight text-[#F8FAFC] truncate">
            {movieTitle}
            {episodeTitle ? ` — ${episodeTitle}` : ''}
          </h2>
        </div>
      </div>

      {/* TOP RIGHT: Audio, Subtitles, Settings, Theater & Close */}
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => onTogglePopover('audio')}
          aria-label={copy.audio}
          title={copy.audio}
          className={`flex h-10 w-10 sm:w-auto sm:px-3 items-center justify-center gap-1.5 rounded-xl backdrop-blur-md text-xs font-medium transition-colors cursor-pointer ${
            activePopover === 'audio'
              ? 'bg-[#FFD000] text-[#081A38] font-semibold'
              : 'bg-[#081A38]/80 text-[#A9B6CA] ring-1 ring-[#12366A] hover:text-[#F8FAFC] hover:bg-[#12366A]/75'
          }`}
        >
          <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="hidden lg:inline whitespace-nowrap">{copy.audio}</span>
        </button>

        <button
          type="button"
          onClick={() => onTogglePopover('subtitles')}
          aria-label={copy.subtitles}
          title={copy.subtitles}
          className={`flex h-10 w-10 sm:w-auto sm:px-3 items-center justify-center gap-1.5 rounded-xl backdrop-blur-md text-xs font-medium transition-colors cursor-pointer ${
            activePopover === 'subtitles' || subtitleLang !== 'off'
              ? 'bg-[#12366A] text-[#FFD000] ring-1 ring-[#FFD000]/55'
              : 'bg-[#081A38]/80 text-[#A9B6CA] ring-1 ring-[#12366A] hover:text-[#F8FAFC] hover:bg-[#12366A]/75'
          }`}
        >
          <Captions className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="hidden lg:inline whitespace-nowrap">{copy.subtitles}</span>
        </button>

        <button
          type="button"
          onClick={() => onTogglePopover('settings')}
          aria-label={copy.settings}
          title={copy.settings}
          className={`flex h-10 w-10 items-center justify-center rounded-xl backdrop-blur-md transition-colors cursor-pointer ${
            activePopover === 'settings'
              ? 'bg-[#FFD000] text-[#081A38]'
              : 'bg-[#081A38]/80 text-[#A9B6CA] ring-1 ring-[#12366A] hover:text-[#FFD000] hover:bg-[#12366A]/75'
          }`}
        >
          <Settings2 className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onToggleTheater}
          aria-label={playerMode === 'theater' ? copy.exitTheaterMode : copy.theaterMode}
          title={playerMode === 'theater' ? copy.exitTheaterMode : copy.theaterMode}
          className="hidden sm:flex h-10 w-10 items-center justify-center rounded-xl bg-[#081A38]/80 backdrop-blur-md text-[#A9B6CA] ring-1 ring-[#12366A] hover:text-[#FFD000] hover:bg-[#12366A]/75 transition-colors cursor-pointer"
        >
          {playerMode === 'theater' ? (
            <Minimize2 className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Maximize2 className="h-4 w-4" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={onBack}
          aria-label={copy.close}
          title={copy.close}
          className="hidden sm:flex h-10 w-10 items-center justify-center rounded-xl bg-[#081A38]/80 backdrop-blur-md text-[#A9B6CA] ring-1 ring-[#12366A] hover:bg-[#FFD000] hover:text-[#081A38] hover:ring-[#FFD000] transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </header>
  );
};
