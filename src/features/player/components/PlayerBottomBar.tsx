import React from 'react';
import {
  Captions,
  Gauge,
  Maximize,
  Minimize,
  Pause,
  Play,
  RectangleHorizontal,
  RotateCcw,
  RotateCw,
  SkipForward,
  SlidersHorizontal,
  Volume1,
  Volume2,
  VolumeX,
} from 'lucide-react';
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

  const VolumeIcon =
    isMuted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className={`relative z-30 bg-gradient-to-t from-[#050B16] via-[#081A38]/85 to-transparent px-3 sm:px-6 pb-3 sm:pb-5 pt-10 transition-opacity duration-200 ${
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
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#FFD000] to-[#FFEB38] text-[#081A38] shadow-[0_6px_20px_-4px_rgba(255,208,0,0.45)] hover:brightness-105 active:scale-95 transition-all cursor-pointer"
          >
            {isPlaying ? (
              <Pause className="h-5 w-5 fill-current" aria-hidden="true" />
            ) : (
              <Play className="h-5 w-5 fill-current ms-0.5" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onRewind10}
            aria-label={copy.rewind10}
            title={copy.rewind10}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#A9B6CA] hover:text-[#FFD000] hover:bg-[#12366A]/65 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onForward10}
            aria-label={copy.forward10}
            title={copy.forward10}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#A9B6CA] hover:text-[#FFD000] hover:bg-[#12366A]/65 transition-colors cursor-pointer"
          >
            <RotateCw className="h-4 w-4" aria-hidden="true" />
          </button>

          {/* Volume Control */}
          <div className="flex items-center gap-1.5 group/vol">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={isMuted ? copy.unmute : copy.mute}
              title={isMuted ? copy.unmute : copy.mute}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#A9B6CA] hover:text-[#FFD000] hover:bg-[#12366A]/65 transition-colors cursor-pointer"
            >
              <VolumeIcon className="h-4 w-4" aria-hidden="true" />
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={isMuted ? 0 : volume}
              onChange={(e) => onVolumeChange(Number(e.target.value))}
              aria-label={copy.volume}
              className="hidden md:block w-20 accent-[#FFD000] cursor-pointer"
            />
          </div>

          {/* Current / Total Time */}
          <div
            dir="ltr"
            className="ms-1 sm:ms-2 flex items-center gap-1 text-xs font-mono-tabular text-[#F8FAFC] whitespace-nowrap"
          >
            <span>{formatPlaybackTime(currentTime)}</span>
            <span className="text-[#A9B6CA]/60">/</span>
            <span className="text-[#A9B6CA]">{formatPlaybackTime(duration)}</span>
          </div>
        </div>

        {/* Right: Next Episode, Subtitles, Quality, Speed, Theater, Fullscreen */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {hasNextEpisode && onNextEpisode && (
            <button
              type="button"
              onClick={onNextEpisode}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl bg-[#081A38]/90 hover:bg-[#FFD000] text-xs font-semibold text-[#F8FAFC] hover:text-[#081A38] ring-1 ring-[#12366A] transition-colors whitespace-nowrap cursor-pointer"
            >
              <SkipForward className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden lg:inline">{copy.nextEpisode}</span>
            </button>
          )}

          {/* Subtitle Quick Selector */}
          <button
            type="button"
            onClick={() => onOpenPopoverTab('subtitles', 'subtitles')}
            aria-label={copy.subtitles}
            title={copy.subtitles}
            className={`hidden sm:flex h-10 px-2.5 items-center gap-1.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              activePopover === 'subtitles' || subtitleLang !== 'off'
                ? 'bg-[#12366A] text-[#FFD000] ring-1 ring-[#FFD000]/50'
                : 'text-[#A9B6CA] hover:text-[#F8FAFC] hover:bg-[#12366A]/65'
            }`}
          >
            <Captions className="h-4 w-4 shrink-0" aria-hidden="true" />
          </button>

          {/* Quality Quick Selector */}
          <button
            type="button"
            onClick={() => onOpenPopoverTab('quality', 'quality')}
            aria-label={copy.quality}
            title={copy.quality}
            className={`hidden md:flex h-10 px-2.5 items-center gap-1.5 rounded-xl text-xs font-mono-tabular font-medium transition-colors whitespace-nowrap cursor-pointer ${
              activePopover === 'quality'
                ? 'bg-[#FFD000] text-[#081A38] font-bold'
                : 'text-[#A9B6CA] hover:text-[#F8FAFC] hover:bg-[#12366A]/65'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{qualityLabel}</span>
          </button>

          {/* Playback Speed Selector */}
          <button
            type="button"
            onClick={() => onOpenPopoverTab('settings', 'speed')}
            aria-label={copy.speed}
            title={copy.speed}
            className={`flex h-10 px-2.5 items-center gap-1 rounded-xl text-xs font-mono-tabular font-medium transition-colors whitespace-nowrap cursor-pointer ${
              activePopover === 'settings'
                ? 'bg-[#FFD000] text-[#081A38] font-bold'
                : 'text-[#A9B6CA] hover:text-[#FFD000] hover:bg-[#12366A]/65'
            }`}
          >
            <Gauge className="h-3.5 w-3.5 shrink-0 hidden sm:block" aria-hidden="true" />
            <span>{playbackSpeed}x</span>
          </button>

          {/* Theater Mode Toggle */}
          <button
            type="button"
            onClick={onToggleTheater}
            aria-label={playerMode === 'theater' ? copy.exitTheaterMode : copy.theaterMode}
            title={playerMode === 'theater' ? copy.exitTheaterMode : copy.theaterMode}
            className={`flex h-10 w-10 items-center justify-center rounded-xl transition-colors cursor-pointer ${
              playerMode === 'theater'
                ? 'bg-[#12366A] text-[#FFD000] ring-1 ring-[#FFD000]/50'
                : 'text-[#A9B6CA] hover:text-[#FFD000] hover:bg-[#12366A]/65'
            }`}
          >
            <RectangleHorizontal className="h-4 w-4" aria-hidden="true" />
          </button>

          {/* Fullscreen Toggle */}
          <button
            type="button"
            onClick={onToggleFullscreen}
            aria-label={playerMode === 'fullscreen' ? copy.exitFullscreen : copy.fullscreen}
            title={playerMode === 'fullscreen' ? copy.exitFullscreen : copy.fullscreen}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-[#A9B6CA] hover:text-[#FFD000] hover:bg-[#12366A]/65 transition-colors cursor-pointer"
          >
            {playerMode === 'fullscreen' ? (
              <Minimize className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Maximize className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
