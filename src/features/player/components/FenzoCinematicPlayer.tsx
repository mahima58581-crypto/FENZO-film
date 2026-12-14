import React, { useCallback, useState } from 'react';
import {
  Episode,
  Language,
  PlaybackSession,
  tText,
  UserPreferences,
} from '../../../types/streaming';
import { PLAYER_COPY } from '../data/playerCopy';
import { useAutoHideControls } from '../hooks/useAutoHideControls';
import { useCinematicPlayer } from '../hooks/useCinematicPlayer';
import { usePlayerKeyboardShortcuts } from '../hooks/usePlayerKeyboardShortcuts';
import { PlayerPopoverType, PlayerSettingsTab } from '../types';
import { AmbientBackdrop } from './AmbientBackdrop';
import { CenterPlaybackControls } from './CenterPlaybackControls';
import { PlayerBottomBar } from './PlayerBottomBar';
import { PlayerSettingsMenu } from './PlayerSettingsMenu';
import { PlayerStateOverlay } from './PlayerStateOverlay';
import { PlayerTopBar } from './PlayerTopBar';

interface FenzoCinematicPlayerProps {
  session: PlaybackSession;
  language: Language;
  preferences: UserPreferences;
  onClose: () => void;
  onSaveProgress: (
    mediaId: string,
    positionSec: number,
    durationSec: number,
    episodeId?: string,
    seasonNumber?: number
  ) => void;
  onSelectEpisode: (episode: Episode, seasonNumber: number) => void;
}

export const FenzoCinematicPlayer: React.FC<FenzoCinematicPlayerProps> = ({
  session,
  language,
  preferences,
  onClose,
  onSaveProgress,
  onSelectEpisode,
}) => {
  const copy = PLAYER_COPY[language];
  const [activePopover, setActivePopover] = useState<PlayerPopoverType>(null);
  const [settingsTab, setSettingsTab] = useState<PlayerSettingsTab>('speed');
  const [isSeeking, setIsSeeking] = useState(false);

  const player = useCinematicPlayer({
    session,
    language,
    preferences,
    onSaveProgress,
    onSelectEpisode,
  });

  const { controlsVisible, revealControls, hideOnPointerLeave } = useAutoHideControls({
    isPlaying: player.isPlaying,
    isMenuOpen: activePopover !== null,
    isSeeking,
    hasError: player.errorState !== null,
  });

  const handleClose = useCallback(() => {
    player.persistCurrentProgress();
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }
    onClose();
  }, [onClose, player]);

  usePlayerKeyboardShortcuts({
    enabled: true,
    activePopover,
    playerMode: player.playerMode,
    onTogglePlay: player.togglePlay,
    onSeekBy: player.seekBy,
    onAdjustVolume: player.adjustVolume,
    onToggleMute: player.toggleMute,
    onToggleFullscreen: () => void player.toggleFullscreen(),
    onToggleTheater: () => void player.toggleTheaterMode(),
    onToggleSubtitles: player.toggleSubtitles,
    onClosePopover: () => setActivePopover(null),
    onExitFullscreen: () => void player.exitFullscreen(),
    onClosePlayer: handleClose,
    onRevealControls: revealControls,
  });

  const handleTogglePopover = (target: Exclude<PlayerPopoverType, null>) => {
    revealControls();
    setActivePopover((prev) => {
      if (prev === target) return null;
      if (target === 'subtitles' || target === 'audio' || target === 'quality') {
        setSettingsTab(target);
      }
      return target;
    });
  };

  const handleOpenPopoverTab = (
    popover: Exclude<PlayerPopoverType, null>,
    tab: PlayerSettingsTab
  ) => {
    revealControls();
    if (activePopover === popover && settingsTab === tab) {
      setActivePopover(null);
    } else {
      setSettingsTab(tab);
      setActivePopover(popover);
    }
  };

  const activeQualityLabel =
    player.manifest.qualities.find((q) => q.id === player.selectedQualityId)?.label || '720p';

  const stageWrapperClass = (() => {
    if (player.playerMode === 'fullscreen') {
      return 'relative h-full w-full flex flex-col justify-between bg-[#101114]';
    }
    if (player.playerMode === 'theater') {
      return 'relative w-full max-w-[1680px] aspect-video max-h-[calc(100vh-32px)] rounded-2xl overflow-hidden fenzo-player-stage flex flex-col justify-between';
    }
    return 'relative w-full max-w-[1180px] aspect-video max-h-[calc(100vh-140px)] rounded-2xl sm:rounded-3xl overflow-hidden fenzo-player-stage flex flex-col justify-between';
  })();

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={tText(session.media.title, language)}
      onMouseMove={revealControls}
      onTouchStart={revealControls}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#101114]/98 transition-colors duration-300 select-none ${
        player.playerMode === 'fullscreen' ? 'p-0' : 'p-2 sm:p-6 lg:p-8'
      }`}
    >
      {/* Subtle Ambient Cinema Lighting */}
      <AmbientBackdrop mode={player.playerMode} />

      {/* Main Cinema Stage */}
      <div
        ref={player.stageRef}
        onMouseMove={revealControls}
        onMouseLeave={hideOnPointerLeave}
        onClick={() => {
          if (activePopover) {
            setActivePopover(null);
            revealControls();
          } else {
            player.togglePlay();
            revealControls();
          }
        }}
        onDoubleClick={() => void player.toggleFullscreen()}
        className={stageWrapperClass}
      >
        {/* Real HTML5 Video Playback Engine */}
        <video
          ref={player.videoRef}
          src={player.activeSourceUrl || undefined}
          poster={player.manifest.posterUrl}
          playsInline
          preload="metadata"
          crossOrigin="anonymous"
          className="absolute inset-0 h-full w-full object-contain bg-[#101114]"
        >
          {player.manifest.subtitles
            .filter((t) => t.id !== 'off' && Boolean(t.src))
            .map((track) => (
              <track
                key={track.id}
                kind="subtitles"
                src={track.src ?? undefined}
                srcLang={track.srclang}
                label={tText(track.label, language)}
              />
            ))}
        </video>

        {/* Top Bar */}
        <PlayerTopBar
          media={session.media}
          episode={session.episode}
          seasonNumber={session.seasonNumber}
          isTrailer={session.isTrailer}
          isOfflinePlayback={Boolean(session.offlineBundle)}
          offlineLicenseExpiresAt={session.offlineBundle?.licenseExpiresAt}
          isTestSource={player.manifest.isTestSource}
          qualityLabel={activeQualityLabel}
          language={language}
          visible={controlsVisible}
          playerMode={player.playerMode}
          activePopover={activePopover}
          subtitleLang={player.subtitleLang}
          onBack={handleClose}
          onTogglePopover={handleTogglePopover}
          onToggleTheater={() => void player.toggleTheaterMode()}
        />

        {/* Center Play / Pause & +/- 10s */}
        <CenterPlaybackControls
          language={language}
          isPlaying={player.isPlaying}
          visible={controlsVisible && !player.isLoading && !player.errorState}
          disabled={Boolean(player.errorState)}
          onTogglePlay={() => {
            player.togglePlay();
            revealControls();
          }}
          onRewind10={() => {
            player.seekBy(-10);
            revealControls();
          }}
          onForward10={() => {
            player.seekBy(10);
            revealControls();
          }}
        />

        {/* Loading, Buffering, Error & Styled WebVTT Subtitles */}
        <PlayerStateOverlay
          language={language}
          isLoading={player.isLoading}
          isBuffering={player.isBuffering}
          errorState={player.errorState}
          activeCueText={player.activeCueText}
          subtitleAppearance={player.subtitleAppearance}
          resumedNoticeSeconds={player.resumedNoticeSeconds}
          transientNotice={player.transientNotice}
          controlsVisible={controlsVisible}
          onRetry={player.retryPlayback}
          onClose={handleClose}
        />

        {/* Luxury Glass Settings Menu */}
        <PlayerSettingsMenu
          language={language}
          activePopover={activePopover}
          activeTab={settingsTab}
          playbackSpeed={player.playbackSpeed}
          qualities={player.manifest.qualities}
          selectedQualityId={player.selectedQualityId}
          subtitles={player.detectedSubtitles}
          selectedSubtitleLang={player.subtitleLang}
          subtitleAppearance={player.subtitleAppearance}
          audioTracks={player.detectedAudioTracks}
          selectedAudioId={player.selectedAudioId}
          onSelectTab={(tab) => {
            setSettingsTab(tab);
            revealControls();
          }}
          onSelectSpeed={(spd) => {
            player.setPlaybackSpeed(spd);
            revealControls();
          }}
          onSelectQuality={(qid) => {
            player.selectQuality(qid);
            revealControls();
          }}
          onSelectSubtitle={(lang) => {
            player.setSubtitleLang(lang);
            revealControls();
          }}
          onUpdateSubtitleAppearance={(patch) => {
            player.setSubtitleAppearance((prev) => ({ ...prev, ...patch }));
            revealControls();
          }}
          onSelectAudio={(aid) => {
            player.setSelectedAudioId(aid);
            revealControls();
          }}
          onClose={() => setActivePopover(null)}
        />

        {/* Bottom Controls + Smart Timeline */}
        <PlayerBottomBar
          language={language}
          visible={controlsVisible && !player.errorState}
          isPlaying={player.isPlaying}
          currentTime={player.currentTime}
          duration={player.duration}
          bufferedPercent={player.bufferedPercent}
          thumbnailCues={player.manifest.thumbnailCues}
          volume={player.volume}
          isMuted={player.isMuted}
          playbackSpeed={player.playbackSpeed}
          qualityLabel={activeQualityLabel}
          subtitleLang={player.subtitleLang}
          playerMode={player.playerMode}
          activePopover={activePopover}
          hasNextEpisode={Boolean(player.nextEpisodeInfo && !session.isTrailer)}
          onTogglePlay={() => {
            player.togglePlay();
            revealControls();
          }}
          onRewind10={() => {
            player.seekBy(-10);
            revealControls();
          }}
          onForward10={() => {
            player.seekBy(10);
            revealControls();
          }}
          onSeek={(sec) => {
            player.seekTo(sec);
            revealControls();
          }}
          onSeekingChange={(seeking) => {
            setIsSeeking(seeking);
            if (!seeking) revealControls();
          }}
          onVolumeChange={(val) => {
            player.setVolumeSafe(val);
            revealControls();
          }}
          onToggleMute={() => {
            player.toggleMute();
            revealControls();
          }}
          onOpenPopoverTab={handleOpenPopoverTab}
          onToggleTheater={() => {
            void player.toggleTheaterMode();
            revealControls();
          }}
          onToggleFullscreen={() => {
            void player.toggleFullscreen();
            revealControls();
          }}
          onNextEpisode={
            player.nextEpisodeInfo
              ? () => {
                  player.persistCurrentProgress();
                  onSelectEpisode(
                    player.nextEpisodeInfo!.episode,
                    player.nextEpisodeInfo!.seasonNumber
                  );
                }
              : undefined
          }
        />
      </div>

      {/* Standard Mode Subtle Footer Info & Shortcut Strip */}
      {player.playerMode === 'standard' && (
        <div className="relative z-20 mt-4 hidden md:flex w-full max-w-[1180px] items-center justify-between gap-4 px-2 text-xs text-[#9D9FA8]">
          <div className="flex items-center gap-2 min-w-0 truncate">
            <span className="font-medium text-[#F5F5F7] truncate">
              {tText(session.media.title, language)}
            </span>
            <span aria-hidden="true">·</span>
            <span>{session.media.year}</span>
            <span aria-hidden="true">·</span>
            <span>{session.media.quality}</span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {copy.shortcuts.map((sc) => (
              <span key={sc.key} className="inline-flex items-center gap-1.5 text-[11px]">
                <kbd className="rounded bg-[#191A1F] px-1.5 py-0.5 font-mono-tabular text-[10px] text-[#70E000] ring-1 ring-[#9D9FA8]/35">
                  {sc.key}
                </kbd>
                <span>{sc.label}</span>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
