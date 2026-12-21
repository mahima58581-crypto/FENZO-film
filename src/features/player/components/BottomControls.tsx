import React from 'react';
import { AppIcon, FenzoIconName } from '../../../components/icons';
import { Language, SubtitleLang } from '../../../types/streaming';
import { PLAYER_COPY } from '../data/playerCopy';
import { PlayerMode, PlayerPopoverType, PlayerSettingsTab, TimelineThumbnailCue } from '../types';
import { formatPlaybackTime } from '../utils/timeFormat';
import { PlayerTimeline } from './PlayerTimeline';

interface BottomControlsProps {
  language: Language;
  visible: boolean;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  bufferedPercent: number;
  thumbnailCues: TimelineThumbnailCue[] | null;
  volume: number;
  isMuted: boolean;
  subtitleLang: SubtitleLang;
  playerMode: PlayerMode;
  activePopover: PlayerPopoverType;
  isPipSupported: boolean;
  isPipActive: boolean;
  hasPreviousEpisode: boolean;
  hasNextEpisode: boolean;
  onTogglePlay: () => void;
  onSeek: (targetSeconds: number) => void;
  onSeekingChange: (seeking: boolean) => void;
  onVolumeChange: (val: number) => void;
  onToggleMute: () => void;
  onOpenPopoverTab: (popover: Exclude<PlayerPopoverType, null>, tab: PlayerSettingsTab) => void;
  onTogglePip: () => void;
  onToggleImmersive: () => void;
  onToggleTheater: () => void;
  onToggleFullscreen: () => void;
  onPreviousEpisode?: () => void;
  onNextEpisode?: () => void;
}

/**
 * Open Sculpted Cinema Instrument Deck — zero rectangular bars, hairline separators,
 * tabular timecode, precision iconography, and restrained lime active underlines.
 */
export const BottomControls: React.FC<BottomControlsProps> = React.memo(({
  language,
  visible,
  isPlaying,
  currentTime,
  duration,
  bufferedPercent,
  thumbnailCues,
  volume,
  isMuted,
  subtitleLang,
  playerMode,
  activePopover,
  isPipSupported,
  isPipActive,
  hasPreviousEpisode,
  hasNextEpisode,
  onTogglePlay,
  onSeek,
  onSeekingChange,
  onVolumeChange,
  onToggleMute,
  onOpenPopoverTab,
  onTogglePip,
  onToggleImmersive,
  onToggleTheater,
  onToggleFullscreen,
  onPreviousEpisode,
  onNextEpisode,
}) => {
  const copy = PLAYER_COPY[language];

  const volumeIconName: FenzoIconName =
    isMuted || volume === 0
      ? 'player.mute'
      : volume < 0.5
      ? 'player.volumeLow'
      : 'player.volumeHigh';

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className={`relative z-30 bg-gradient-to-t from-[#080B09]/96 via-[#080B09]/70 to-transparent px-4 sm:px-8 pb-[max(1rem,env(safe-area-inset-bottom))] md:pb-6 pt-10 md:pt-12 transition-opacity duration-300 ${
        visible ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
    >
      {/* Signature Razor Timeline (circular thumb on touch mobile) */}
      <PlayerTimeline
        language={language}
        currentTime={currentTime}
        duration={duration}
        bufferedPercent={bufferedPercent}
        thumbnailCues={thumbnailCues}
        onSeek={onSeek}
        onSeekingChange={onSeekingChange}
      />

      {/* Dedicated Mobile Playback Controls + Scrollable Utility Strip (< md) */}
      <div className="md:hidden mt-1.5 space-y-2">
        {/* Primary Row: Play/Pause · Timecode · Mute · Fullscreen */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? copy.pause : copy.play}
              className="fenzo-sig-action h-11 w-11 shrink-0 text-[#F5F7F4]"
            >
              {isPlaying ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <rect x="6" y="4.5" width="3.5" height="15" rx="1" />
                  <rect x="14.5" y="4.5" width="3.5" height="15" rx="1" />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="ms-0.5">
                  <path d="M7 4.8a.9.9 0 0 1 1.36-.77l10.6 6.2a.9.9 0 0 1 0 1.54l-10.6 6.2A.9.9 0 0 1 7 17.2V4.8Z" />
                </svg>
              )}
            </button>

            <div dir="ltr" className="flex items-center gap-1.5 text-[12px] tabular-nums tracking-wider whitespace-nowrap">
              <span className="text-[#F5F7F4] font-semibold">{formatPlaybackTime(currentTime)}</span>
              <span className="text-[#A0AAA2]/45">/</span>
              <span className="text-[#A0AAA2]">{formatPlaybackTime(duration)}</span>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={isMuted ? copy.unmute : copy.mute}
              className="fenzo-sig-action h-11 w-11"
            >
              <AppIcon name={volumeIconName} size={18} />
            </button>
            <button
              type="button"
              onClick={onToggleFullscreen}
              aria-label={playerMode === 'fullscreen' ? copy.exitFullscreen : copy.fullscreen}
              className="fenzo-sig-action h-11 w-11"
            >
              <AppIcon
                name={playerMode === 'fullscreen' ? 'player.fullscreenExit' : 'player.fullscreenEnter'}
                size={18}
              />
            </button>
          </div>
        </div>

        {/* Scrollable Mobile Action Strip — Matches Reference Panel 4 (Zero Hidden Controls) */}
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar -mx-4 px-4 pb-0.5">
          <button
            type="button"
            onClick={() => onOpenPopoverTab('subtitles', 'subtitles')}
            className={`shrink-0 inline-flex items-center gap-1.5 h-10 px-3 rounded-full text-[12px] font-medium transition-colors cursor-pointer ${
              activePopover === 'subtitles' || subtitleLang !== 'off'
                ? 'bg-[#70E000]/18 text-[#70E000] border border-[#70E000]/40'
                : 'bg-white/[0.06] text-[#E5EAE6] border border-white/[0.08]'
            }`}
          >
            <AppIcon name="player.subtitles" size={15} />
            <span className="whitespace-nowrap">{copy.subtitles}</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenPopoverTab('audio', 'audio')}
            className={`shrink-0 inline-flex items-center gap-1.5 h-10 px-3 rounded-full text-[12px] font-medium transition-colors cursor-pointer ${
              activePopover === 'audio'
                ? 'bg-[#70E000]/18 text-[#70E000] border border-[#70E000]/40'
                : 'bg-white/[0.06] text-[#E5EAE6] border border-white/[0.08]'
            }`}
          >
            <AppIcon name="player.audioGlobe" size={15} />
            <span className="whitespace-nowrap">{copy.audio}</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenPopoverTab('quality', 'quality')}
            className={`shrink-0 inline-flex items-center gap-1.5 h-10 px-3 rounded-full text-[12px] font-medium transition-colors cursor-pointer ${
              activePopover === 'quality'
                ? 'bg-[#70E000]/18 text-[#70E000] border border-[#70E000]/40'
                : 'bg-white/[0.06] text-[#E5EAE6] border border-white/[0.08]'
            }`}
          >
            <AppIcon name="player.settings" size={15} />
            <span className="whitespace-nowrap">{copy.quality}</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenPopoverTab('settings', 'speed')}
            className={`shrink-0 inline-flex items-center gap-1.5 h-10 px-3 rounded-full text-[12px] font-medium transition-colors cursor-pointer ${
              activePopover === 'settings'
                ? 'bg-[#70E000]/18 text-[#70E000] border border-[#70E000]/40'
                : 'bg-white/[0.06] text-[#E5EAE6] border border-white/[0.08]'
            }`}
          >
            <AppIcon name="player.speed" size={15} />
            <span className="whitespace-nowrap">{copy.speed.split(' ')[0]}</span>
          </button>

          {hasNextEpisode && onNextEpisode && (
            <button
              type="button"
              onClick={onNextEpisode}
              className="shrink-0 inline-flex items-center gap-1.5 h-10 px-3.5 rounded-full bg-[#70E000] text-[#080B09] text-[12px] font-bold cursor-pointer"
            >
              <AppIcon name="player.nextEpisode" size={15} className="rtl:rotate-180 !text-[#080B09]" />
              <span className="whitespace-nowrap">{copy.nextEpisode}</span>
            </button>
          )}

          {hasPreviousEpisode && onPreviousEpisode && (
            <button
              type="button"
              onClick={onPreviousEpisode}
              className="shrink-0 inline-flex items-center gap-1.5 h-10 px-3 rounded-full bg-white/[0.06] text-[#E5EAE6] border border-white/[0.08] text-[12px] font-medium cursor-pointer"
            >
              <AppIcon name="player.skipBackward" size={15} className="rtl:rotate-180" />
              <span className="whitespace-nowrap">{copy.previousEpisode}</span>
            </button>
          )}

          {isPipSupported && (
            <button
              type="button"
              onClick={onTogglePip}
              className={`shrink-0 inline-flex items-center gap-1.5 h-10 px-3 rounded-full text-[12px] font-medium cursor-pointer ${
                isPipActive
                  ? 'bg-[#70E000]/18 text-[#70E000] border border-[#70E000]/40'
                  : 'bg-white/[0.06] text-[#E5EAE6] border border-white/[0.08]'
              }`}
            >
              <span className="whitespace-nowrap">{copy.pip}</span>
            </button>
          )}
        </div>
      </div>

      {/* Desktop Instrument Deck Row — Preserved Pixel-for-Pixel (md+) */}
      <div className="hidden md:flex mt-2.5 items-center justify-between gap-3">
        {/* Start Cluster: Play · Timecode · Hairline · Volume · Series Nav */}
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? copy.pause : copy.play}
            title={isPlaying ? copy.pause : copy.play}
            className="fenzo-sig-action h-9 w-9 shrink-0 text-[#F5F7F4] hover:text-[#70E000]"
          >
            {isPlaying ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <rect x="6" y="4.5" width="3.5" height="15" rx="1" />
                <rect x="14.5" y="4.5" width="3.5" height="15" rx="1" />
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="ms-0.5">
                <path d="M7 4.8a.9.9 0 0 1 1.36-.77l10.6 6.2a.9.9 0 0 1 0 1.54l-10.6 6.2A.9.9 0 0 1 7 17.2V4.8Z" />
              </svg>
            )}
          </button>

          {/* Tabular Timecode */}
          <div
            dir="ltr"
            className="flex items-center gap-1.5 text-[12px] tabular-nums tracking-wider whitespace-nowrap"
          >
            <span className="text-[#F5F7F4] font-medium">{formatPlaybackTime(currentTime)}</span>
            <span className="text-[#A0AAA2]/40">/</span>
            <span className="text-[#A0AAA2]">{formatPlaybackTime(duration)}</span>
          </div>

          <span aria-hidden="true" className="fenzo-sig-divider hidden sm:block mx-0.5" />

          {/* Volume Control */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={isMuted ? copy.unmute : copy.mute}
              title={isMuted ? copy.unmute : copy.mute}
              className="fenzo-sig-action h-9 w-9 shrink-0"
            >
              <AppIcon name={volumeIconName} size="sm" />
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={isMuted ? 0 : volume}
              onChange={(e) => onVolumeChange(Number(e.target.value))}
              aria-label={copy.volume}
              className="fenzo-sig-volume hidden md:block w-16"
            />
          </div>

          {/* Series-Only Episode Navigation */}
          {(hasPreviousEpisode || hasNextEpisode) && (
            <>
              <span aria-hidden="true" className="fenzo-sig-divider hidden sm:block mx-0.5" />
              <div className="hidden sm:flex items-center gap-0.5">
                {hasPreviousEpisode && onPreviousEpisode && (
                  <button
                    type="button"
                    onClick={onPreviousEpisode}
                    aria-label={copy.previousEpisode}
                    title={copy.previousEpisode}
                    className="fenzo-sig-action h-9 w-9 shrink-0"
                  >
                    <AppIcon name="player.skipBackward" size="sm" className="rtl:rotate-180" />
                  </button>
                )}
                {hasNextEpisode && onNextEpisode && (
                  <button
                    type="button"
                    onClick={onNextEpisode}
                    aria-label={copy.nextEpisode}
                    title={copy.nextEpisode}
                    className="fenzo-sig-action h-9 w-9 shrink-0"
                  >
                    <AppIcon name="player.nextEpisode" size="sm" className="rtl:rotate-180" />
                  </button>
                )}
              </div>
            </>
          )}
        </div>

        {/* End Cluster: CC · Audio · Settings · Hairline · PiP · Immersive · Theater · Fullscreen */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onOpenPopoverTab('subtitles', 'subtitles')}
            aria-label={copy.subtitles}
            title={copy.subtitles}
            className={`fenzo-sig-action h-9 px-2.5 text-[11px] font-medium tracking-wider ${
              activePopover === 'subtitles' || subtitleLang !== 'off' ? 'is-active' : ''
            }`}
          >
            CC
          </button>

          <button
            type="button"
            onClick={() => onOpenPopoverTab('audio', 'audio')}
            aria-label={copy.audio}
            title={copy.audio}
            className={`hidden sm:inline-flex fenzo-sig-action h-9 w-9 ${
              activePopover === 'audio' ? 'is-active' : ''
            }`}
          >
            <AppIcon name="player.audioGlobe" size="sm" />
          </button>

          <button
            type="button"
            onClick={() => onOpenPopoverTab('settings', 'speed')}
            aria-label={copy.settings}
            title={copy.settings}
            className={`fenzo-sig-action h-9 w-9 ${
              activePopover === 'settings' || activePopover === 'quality' ? 'is-active' : ''
            }`}
          >
            <AppIcon name="player.settings" size="sm" />
          </button>

          <span aria-hidden="true" className="fenzo-sig-divider hidden sm:block mx-1" />

          {isPipSupported && (
            <button
              type="button"
              onClick={onTogglePip}
              aria-label={isPipActive ? copy.exitPip : copy.pip}
              title={isPipActive ? copy.exitPip : copy.pip}
              className={`hidden md:inline-flex fenzo-sig-action h-9 w-9 ${
                isPipActive ? 'is-active' : ''
              }`}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="2.5" y="4.5" width="19" height="15" rx="1.5" />
                <rect x="11.5" y="11" width="7" height="5.5" rx="0.75" fill="currentColor" fillOpacity={isPipActive ? 0.9 : 0.25} />
              </svg>
            </button>
          )}

          {/* Immersive Mode Toggle */}
          <button
            type="button"
            onClick={onToggleImmersive}
            aria-label={playerMode === 'immersive' ? copy.exitImmersiveMode : copy.immersiveMode}
            title={playerMode === 'immersive' ? copy.exitImmersiveMode : copy.immersiveMode}
            className={`hidden md:inline-flex fenzo-sig-action h-9 w-9 ${
              playerMode === 'immersive' ? 'is-active' : ''
            }`}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="3" />
              <path d="M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" />
            </svg>
          </button>

          {/* Theater Mode Toggle */}
          <button
            type="button"
            onClick={onToggleTheater}
            aria-label={playerMode === 'theater' ? copy.exitTheaterMode : copy.theaterMode}
            title={playerMode === 'theater' ? copy.exitTheaterMode : copy.theaterMode}
            className={`hidden sm:inline-flex fenzo-sig-action h-9 w-9 ${
              playerMode === 'theater' ? 'is-active' : ''
            }`}
          >
            <AppIcon name="player.theater" size="sm" />
          </button>

          {/* Fullscreen Toggle */}
          <button
            type="button"
            onClick={onToggleFullscreen}
            aria-label={playerMode === 'fullscreen' ? copy.exitFullscreen : copy.fullscreen}
            title={playerMode === 'fullscreen' ? copy.exitFullscreen : copy.fullscreen}
            className="fenzo-sig-action h-9 w-9"
          >
            <AppIcon
              name={playerMode === 'fullscreen' ? 'player.fullscreenExit' : 'player.fullscreenEnter'}
              size="sm"
            />
          </button>
        </div>
      </div>
    </div>
  );
});

BottomControls.displayName = 'BottomControls';
