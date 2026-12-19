import React from 'react';
import { AppIcon, FenzoIconName } from '../../../components/icons';
import { Language, SubtitleLang } from '../../../types/streaming';
import { PLAYER_COPY } from '../data/playerCopy';
import { PlayerMode, PlayerPopoverType, PlayerSettingsTab, TimelineThumbnailCue } from '../types';
import { formatPlaybackTime } from '../utils/timeFormat';
import { SmartTimeline } from './SmartTimeline';

interface PlayerBottomBarProps {
  language: Language;
  visible: boolean;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  bufferedPercent: number;
  thumbnailCues: TimelineThumbnailCue[] | null;
  volume: number;
  isMuted: boolean;
  playbackSpeed: number;
  qualityLabel: string;
  subtitleLang: SubtitleLang;
  playerMode: PlayerMode;
  activePopover: PlayerPopoverType;
  hasNextEpisode: boolean;
  onTogglePlay: () => void;
  onRewind10: () => void;
  onForward10: () => void;
  onSeek: (targetSeconds: number) => void;
  onSeekingChange: (seeking: boolean) => void;
  onVolumeChange: (val: number) => void;
  onToggleMute: () => void;
  onOpenPopoverTab: (popover: Exclude<PlayerPopoverType, null>, tab: PlayerSettingsTab) => void;
  onToggleTheater: () => void;
  onToggleFullscreen: () => void;
  onNextEpisode?: () => void;
}

export const PlayerBottomBar: React.FC<PlayerBottomBarProps> = ({
  language,
  visible,
  isPlaying,
  currentTime,
  duration,
  bufferedPercent,
  thumbnailCues,
  volume,
  isMuted,
  playbackSpeed,
  qualityLabel,
  subtitleLang,
  playerMode,
  activePopover,
  hasNextEpisode,
  onTogglePlay,
  onRewind10,
  onForward10,
  onSeek,
  onSeekingChange,
  onVolumeChange,
  onToggleMute,
  onOpenPopoverTab,
  onToggleTheater,
  onToggleFullscreen,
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
      className={`relative z-30 bg-gradient-to-t from-[#101114] via-[#191A1F]/88 to-transparent px-3 sm:px-6 pb-3 sm:pb-5 pt-10 transition-opacity duration-200 ${
        visible ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
    >
      {/* Interactive Smart Timeline */}
      <SmartTimeline
        language={language}
        currentTime={currentTime}
        duration={duration}
        bufferedPercent={bufferedPercent}
        thumbnailCues={thumbnailCues}
        onSeek={onSeek}
        onSeekingChange={onSeekingChange}
      />

      {/* Controls Row */}
      <div className="mt-1.5 flex items-center justify-between gap-2">
        {/* Left: Play/Pause, +/-10s, Volume, Timestamp */}
        <div className="flex items-center gap-1 sm:gap-2 min-w-0">
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? copy.pause : copy.play}
            className="fenzo-btn fenzo-btn-play h-11 w-11 !p-0 shrink-0"
          >
            <AppIcon
              name={isPlaying ? 'player.pause' : 'player.play'}
              size="lg"
              filled
              stateMotion="play"
              className={isPlaying ? '' : 'ms-0.5'}
            />
          </button>

          <button
            type="button"
            onClick={onRewind10}
            aria-label={copy.rewind10}
            title={copy.rewind10}
            className="fenzo-btn fenzo-btn-icon fenzo-btn-on-dark h-10 w-10 shrink-0"
          >
            <AppIcon name="player.skipBackward" size="md" interactive />
          </button>

          <button
            type="button"
            onClick={onForward10}
            aria-label={copy.forward10}
            title={copy.forward10}
            className="fenzo-btn fenzo-btn-icon fenzo-btn-on-dark h-10 w-10 shrink-0"
          >
            <AppIcon name="player.skipForward" size="md" interactive />
          </button>

          {/* Volume Control */}
          <div className="flex items-center gap-1.5 group/vol">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={isMuted ? copy.unmute : copy.mute}
              title={isMuted ? copy.unmute : copy.mute}
              className="fenzo-btn fenzo-btn-icon fenzo-btn-on-dark h-10 w-10 shrink-0"
            >
              <AppIcon name={volumeIconName} size="md" interactive />
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={isMuted ? 0 : volume}
              onChange={(e) => onVolumeChange(Number(e.target.value))}
              aria-label={copy.volume}
              className="hidden md:block w-20 accent-[#70E000] cursor-pointer"
            />
          </div>

          {/* Current / Total Time */}
          <div
            dir="ltr"
            className="ms-1 sm:ms-2 flex items-center gap-1 text-xs font-mono-tabular text-[#F5F5F7] whitespace-nowrap"
          >
            <span>{formatPlaybackTime(currentTime)}</span>
            <span className="text-[#9D9FA8]/60">/</span>
            <span className="text-[#9D9FA8]">{formatPlaybackTime(duration)}</span>
          </div>
        </div>

        {/* Right: Next Episode, Subtitles, Quality, Speed, Theater, Fullscreen */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {hasNextEpisode && onNextEpisode && (
            <button
              type="button"
              onClick={onNextEpisode}
              className="fenzo-btn fenzo-btn-primary min-h-[40px] px-3 text-xs whitespace-nowrap"
            >
              <AppIcon name="player.nextEpisode" size="sm" className="shrink-0" />
              <span className="hidden lg:inline">{copy.nextEpisode}</span>
            </button>
          )}

          {/* Subtitle Quick Selector */}
          <button
            type="button"
            onClick={() => onOpenPopoverTab('subtitles', 'subtitles')}
            aria-label={copy.subtitles}
            title={copy.subtitles}
            className={`hidden sm:inline-flex fenzo-btn fenzo-btn-icon fenzo-btn-on-dark h-10 w-10 ${
              activePopover === 'subtitles' || subtitleLang !== 'off' ? 'fenzo-btn-icon-gold' : ''
            }`}
          >
            <AppIcon
              name="player.subtitles"
              size="md"
              active={activePopover === 'subtitles' || subtitleLang !== 'off'}
              interactive
              className="shrink-0"
            />
          </button>

          {/* Quality Quick Selector */}
          <button
            type="button"
            onClick={() => onOpenPopoverTab('quality', 'quality')}
            aria-label={copy.quality}
            title={copy.quality}
            className={`hidden md:inline-flex fenzo-btn fenzo-btn-chip fenzo-btn-on-dark min-h-[38px] px-2.5 text-xs font-mono-tabular whitespace-nowrap ${
              activePopover === 'quality' ? 'is-active' : ''
            }`}
          >
            <AppIcon name="player.settings" size="xs" className="shrink-0" />
            <span>{qualityLabel}</span>
          </button>

          {/* Playback Speed Selector */}
          <button
            type="button"
            onClick={() => onOpenPopoverTab('settings', 'speed')}
            aria-label={copy.speed}
            title={copy.speed}
            className={`fenzo-btn fenzo-btn-chip fenzo-btn-on-dark min-h-[38px] px-2.5 text-xs font-mono-tabular whitespace-nowrap ${
              activePopover === 'settings' ? 'is-active' : ''
            }`}
          >
            <AppIcon name="player.speed" size="xs" className="shrink-0 hidden sm:block" />
            <span>{playbackSpeed}x</span>
          </button>

          {/* Theater Mode Toggle */}
          <button
            type="button"
            onClick={onToggleTheater}
            aria-label={playerMode === 'theater' ? copy.exitTheaterMode : copy.theaterMode}
            title={playerMode === 'theater' ? copy.exitTheaterMode : copy.theaterMode}
            className={`fenzo-btn fenzo-btn-icon fenzo-btn-on-dark h-10 w-10 ${
              playerMode === 'theater' ? 'fenzo-btn-icon-gold' : ''
            }`}
          >
            <AppIcon
              name="player.theater"
              size="md"
              active={playerMode === 'theater'}
              interactive
            />
          </button>

          {/* Fullscreen Toggle */}
          <button
            type="button"
            onClick={onToggleFullscreen}
            aria-label={playerMode === 'fullscreen' ? copy.exitFullscreen : copy.fullscreen}
            title={playerMode === 'fullscreen' ? copy.exitFullscreen : copy.fullscreen}
            className="fenzo-btn fenzo-btn-icon fenzo-btn-on-dark h-10 w-10"
          >
            <AppIcon
              name={playerMode === 'fullscreen' ? 'player.fullscreenExit' : 'player.fullscreenEnter'}
              size="md"
              interactive
            />
          </button>
        </div>
      </div>
    </div>
  );
};
