import React from 'react';
import { AppIcon } from '../../../components/icons';
import { FenzoWordmark } from '../../../components/FenzoWordmark';
import { Episode, Language, MediaItem, SubtitleLang, tText } from '../../../types/streaming';
import { DOWNLOADS_COPY } from '../../downloads/utils/downloadsCopy';
import { formatDownloadDate } from '../../downloads/utils/downloadFormatters';
import { PLAYER_COPY } from '../data/playerCopy';
import { PlayerMode, PlayerPopoverType } from '../types';

interface PlayerTopBarProps {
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
  isOfflinePlayback = false,
  offlineLicenseExpiresAt,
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
  const dlCopy = DOWNLOADS_COPY[language];
  const movieTitle = tText(media.title, language);
  const episodeTitle = episode ? tText(episode.title, language) : null;

  return (
    <header
      onClick={(e) => e.stopPropagation()}
      className={`relative z-30 flex items-center justify-between gap-3 bg-gradient-to-b from-[#101114]/95 via-[#191A1F]/68 to-transparent px-3 sm:px-6 pt-3 sm:pt-5 pb-8 transition-opacity duration-200 ${
        visible ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
    >
      {/* TOP LEFT: Back + Movie & Optional Episode Info */}
      <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
        <button
          type="button"
          onClick={onBack}
          aria-label={copy.back}
          className="fenzo-btn fenzo-btn-icon fenzo-btn-on-dark h-10 w-10 sm:h-11 sm:w-11 shrink-0"
        >
          <AppIcon name="ui.back" size="md" interactive className="rtl:rotate-180" />
        </button>

        <FenzoWordmark variant="icon" size="sm" className="hidden md:block shrink-0" />

        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#9D9FA8] truncate">
            {isOfflinePlayback && (
              <span className="inline-flex items-center gap-1 text-[#70E000] font-semibold">
                <AppIcon name="player.offline" size={14} tone="active" />
                <span>{dlCopy.states.offlineBadge}</span>
                {offlineLicenseExpiresAt && (
                  <span className="hidden md:inline text-[#9D9FA8] font-normal font-mono-tabular">
                    ({dlCopy.library.licenseExpiresOn}{' '}
                    {formatDownloadDate(offlineLicenseExpiresAt, language)})
                  </span>
                )}
              </span>
            )}
            {isOfflinePlayback && !isTrailer && isTestSource && (
              <span aria-hidden="true" className="text-[#9D9FA8]/50">
                ·
              </span>
            )}
            {isTrailer && <span>{copy.trailerLabel}</span>}
            {!isTrailer && isTestSource && <span>{copy.testPreviewLabel}</span>}
            {episode && (
              <>
                <span aria-hidden="true" className="text-[#9D9FA8]/50">
                  ·
                </span>
                <span className="font-mono-tabular text-[#70E000]">
                  S{seasonNumber} E{episode.number}
                </span>
              </>
            )}
            <span aria-hidden="true" className="text-[#9D9FA8]/50 hidden sm:inline">
              ·
            </span>
            <span className="font-mono-tabular text-[#9D9FA8] hidden sm:inline">
              {qualityLabel}
            </span>
          </div>

          <h2 className="mt-0.5 text-sm sm:text-lg font-semibold tracking-tight text-[#F5F5F7] truncate">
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
          className={`fenzo-btn h-10 w-10 sm:w-auto sm:px-3 text-xs ${
            activePopover === 'audio' ? 'fenzo-btn-primary' : 'fenzo-btn-secondary fenzo-btn-on-dark'
          }`}
        >
          <AppIcon name="player.audioGlobe" size="sm" className="shrink-0" />
          <span className="hidden lg:inline whitespace-nowrap">{copy.audio}</span>
        </button>

        <button
          type="button"
          onClick={() => onTogglePopover('subtitles')}
          aria-label={copy.subtitles}
          title={copy.subtitles}
          className={`fenzo-btn h-10 w-10 sm:w-auto sm:px-3 text-xs ${
            activePopover === 'subtitles' || subtitleLang !== 'off'
              ? 'fenzo-btn-primary'
              : 'fenzo-btn-secondary fenzo-btn-on-dark'
          }`}
        >
          <AppIcon name="player.subtitles" size="sm" className="shrink-0" />
          <span className="hidden lg:inline whitespace-nowrap">{copy.subtitles}</span>
        </button>

        <button
          type="button"
          onClick={() => onTogglePopover('settings')}
          aria-label={copy.settings}
          title={copy.settings}
          className={`fenzo-btn fenzo-btn-icon fenzo-btn-on-dark h-10 w-10 ${
            activePopover === 'settings' ? 'fenzo-btn-icon-gold' : ''
          }`}
        >
          <AppIcon name="player.settings" size="md" active={activePopover === 'settings'} interactive />
        </button>

        <button
          type="button"
          onClick={onToggleTheater}
          aria-label={playerMode === 'theater' ? copy.exitTheaterMode : copy.theaterMode}
          title={playerMode === 'theater' ? copy.exitTheaterMode : copy.theaterMode}
          className={`hidden sm:inline-flex fenzo-btn fenzo-btn-icon fenzo-btn-on-dark h-10 w-10 ${
            playerMode === 'theater' ? 'fenzo-btn-icon-gold' : ''
          }`}
        >
          <AppIcon
            name={playerMode === 'theater' ? 'player.fullscreenExit' : 'player.fullscreenEnter'}
            size="md"
            active={playerMode === 'theater'}
            interactive
          />
        </button>

        <button
          type="button"
          onClick={onBack}
          aria-label={copy.close}
          title={copy.close}
          className="hidden sm:inline-flex fenzo-btn fenzo-btn-icon fenzo-btn-on-dark h-10 w-10"
        >
          <AppIcon name="ui.close" size="md" interactive />
        </button>
      </div>
    </header>
  );
};
