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
import { BottomControls } from './BottomControls';
import { CenterControls } from './CenterControls';
import { NextEpisodeOverlay } from './NextEpisodeOverlay';
import { PlaybackOverlay } from './PlaybackOverlay';
import { PlayerError } from './PlayerError';
import { PlayerHeader } from './PlayerHeader';
import { PlayerLoading } from './PlayerLoading';
import { PlayerSettings } from './PlayerSettings';
import { VideoCanvas } from './VideoCanvas';

export interface FenzoPlayerProps {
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

/**
 * FENZO — Signature Cinematic Player
 * Luxury Futuristic Minimalism · Private Screening Room Instrument
 */
export const FenzoPlayer: React.FC<FenzoPlayerProps> = ({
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
    hideDelayMs: 3000,
  });

  const handleClose = useCallback(() => {
    player.persistCurrentProgress();
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }
    if (document.pictureInPictureElement) {
      document.exitPictureInPicture?.().catch(() => {});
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
    onToggleImmersive: () => void player.toggleImmersiveMode(),
    onToggleSubtitles: player.toggleSubtitles,
    onClosePopover: () => setActivePopover(null),
    onExitFullscreen: () => void player.exitFullscreen(),
    onClosePlayer: handleClose,
    onRevealControls: revealControls,
  });

  const handleOpenPopoverTab = useCallback(
    (popover: Exclude<PlayerPopoverType, null>, tab: PlayerSettingsTab) => {
      revealControls();
      setActivePopover((prev) => {
        if (prev === popover && settingsTab === tab) {
          return null;
        }
        setSettingsTab(tab);
        return popover;
      });
    },
    [revealControls, settingsTab]
  );

  const handleToggleInfo = useCallback(() => {
    revealControls();
    setActivePopover((prev) => (prev === 'info' ? null : 'info'));
  }, [revealControls]);

  const handlePrimaryTap = useCallback(() => {
    if (activePopover) {
      setActivePopover(null);
      revealControls();
    } else if (!player.errorState) {
      player.togglePlay();
      revealControls();
    }
  }, [activePopover, player, revealControls]);

  const handleDoubleTapSeek = useCallback(
    (direction: 'back' | 'forward') => {
      if (player.errorState) return;
      player.seekBy(direction === 'back' ? -10 : 10);
      revealControls();
    },
    [player, revealControls]
  );

  const activeQualityLabel =
    player.manifest.qualities.find((q) => q.id === player.selectedQualityId)?.label || 'Auto';

  const isImmersive = player.playerMode === 'immersive';
  const showFrameBrackets =
    (player.playerMode === 'standard' || player.playerMode === 'theater') &&
    controlsVisible &&
    !player.errorState;

  const stageWrapperClass = (() => {
    if (player.playerMode === 'fullscreen') {
      return 'relative h-full w-full flex flex-col justify-between fenzo-sig-stage-fullscreen';
    }
    if (player.playerMode === 'immersive') {
      return 'relative h-full w-full flex flex-col justify-between fenzo-sig-stage-immersive';
    }
    if (player.playerMode === 'theater') {
      return 'relative h-full w-full md:h-auto md:max-w-[1720px] md:aspect-video md:max-h-[calc(100vh-24px)] md:rounded-lg overflow-hidden fenzo-sig-stage fenzo-sig-stage-theater max-md:border-0 max-md:rounded-none flex flex-col justify-between';
    }
    return 'relative h-full w-full md:h-auto md:max-w-[1280px] md:aspect-video md:max-h-[calc(100vh-116px)] md:rounded-lg overflow-hidden fenzo-sig-stage max-md:border-0 max-md:rounded-none flex flex-col justify-between';
  })();

  const isSeriesPlayback =
    session.media.type === 'series' && Boolean(session.episode) && !session.isTrailer;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={tText(session.media.title, language)}
      onMouseMove={revealControls}
      onTouchStart={revealControls}
      className={`fenzo-sig-backdrop fixed inset-0 z-50 flex flex-col items-center justify-center select-none ${
        player.playerMode === 'fullscreen' || isImmersive ? 'p-0' : 'p-0 md:p-5 lg:p-7'
      }`}
    >
      {/* Subtle Ambient Light Halo (auto-disabled in fullscreen/immersive/low-perf) */}
      {!isImmersive && (
        <AmbientBackdrop mode={player.playerMode} enabled={player.ambientEnabled} />
      )}

      {/* Main Signature Screening Stage */}
      <div
        ref={player.stageRef}
        onMouseMove={revealControls}
        onMouseLeave={hideOnPointerLeave}
        className={stageWrapperClass}
      >
        {/* Subtle Architectural Registration Brackets */}
        {showFrameBrackets && (
          <>
            <span aria-hidden="true" className="fenzo-sig-corner fenzo-sig-corner-tl hidden sm:block" />
            <span aria-hidden="true" className="fenzo-sig-corner fenzo-sig-corner-tr hidden sm:block" />
            <span aria-hidden="true" className="fenzo-sig-corner fenzo-sig-corner-bl hidden sm:block" />
            <span aria-hidden="true" className="fenzo-sig-corner fenzo-sig-corner-br hidden sm:block" />
          </>
        )}

        {/* Dominant Video Canvas */}
        <VideoCanvas
          videoRef={player.videoRef}
          sourceUrl={player.activeSourceUrl}
          posterUrl={player.manifest.posterUrl}
          title={tText(session.media.title, language)}
          subtitles={player.manifest.subtitles}
          language={language}
          hasStartedPlayback={player.hasStartedPlayback}
          onPrimaryTap={handlePrimaryTap}
          onDoubleClickDesktop={() => void player.toggleFullscreen()}
          onDoubleTapSeek={handleDoubleTapSeek}
        />

        {/* Minimal Editorial Movie Information Header (suppressed in Immersive Mode unless paused/errored) */}
        <PlayerHeader
          media={session.media}
          episode={session.episode}
          seasonNumber={session.seasonNumber}
          isTrailer={session.isTrailer}
          isOfflinePlayback={Boolean(session.offlineBundle)}
          offlineLicenseExpiresAt={session.offlineBundle?.licenseExpiresAt}
          isTestSource={player.manifest.isTestSource}
          qualityLabel={activeQualityLabel}
          language={language}
          visible={(!isImmersive && controlsVisible) || Boolean(player.errorState) || !player.isPlaying && !isImmersive}
          activePopover={activePopover}
          onBack={handleClose}
          onToggleInfo={handleToggleInfo}
        />

        {/* Concentric Aperture Center Instrument */}
        <CenterControls
          language={language}
          isPlaying={player.isPlaying}
          isEnded={player.isEnded}
          visible={
            controlsVisible &&
            !player.isLoading &&
            !player.isBuffering &&
            !player.errorState &&
            player.nextEpisodeCountdown === null &&
            (!isImmersive || !player.isPlaying)
          }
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

        {/* Overlays: Subtitles, Seek Feedback, Real Skip Intro/Recap, Toast */}
        <PlaybackOverlay
          language={language}
          currentTime={player.currentTime}
          activeCueText={player.activeCueText}
          subtitleAppearance={player.subtitleAppearance}
          seekFeedback={player.seekFeedback}
          resumedNoticeSeconds={player.resumedNoticeSeconds}
          isLoading={player.isLoading}
          transientNotice={player.transientNotice}
          controlsVisible={controlsVisible}
          hasError={Boolean(player.errorState)}
          introSegment={player.manifest.introSegment}
          recapSegment={player.manifest.recapSegment}
          onSeekTo={(sec) => {
            player.seekTo(sec);
            revealControls();
          }}
        />

        {/* Signature Aperture Loading & Buffering */}
        <PlayerLoading
          language={language}
          isLoading={player.isLoading}
          isBuffering={player.isBuffering}
        />

        {/* Minimal Obsidian Error States & Offline Overlay */}
        <PlayerError
          language={language}
          errorState={player.errorState}
          isChecking={player.isNetworkChecking}
          savedPositionSeconds={player.preservedPositionSeconds}
          onRetry={player.retryPlayback}
          onClose={handleClose}
        />

        {/* Series-Only Next Episode Sheet */}
        {isSeriesPlayback && (
          <NextEpisodeOverlay
            language={language}
            nextEpisode={player.nextEpisodeInfo}
            countdownSeconds={player.nextEpisodeCountdown}
            onPlayNow={player.playNextEpisode}
            onCancel={player.cancelNextEpisodeCountdown}
          />
        )}

        {/* Custom Floating Obsidian Settings Panel */}
        <PlayerSettings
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
          ambientEnabled={player.ambientEnabled}
          isLowPerf={player.isLowPerf}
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
          onToggleAmbient={(enabled) => {
            player.setAmbientEnabled(enabled);
            revealControls();
          }}
          onClose={() => setActivePopover(null)}
        />

        {/* Open Sculpted Razor Timeline & Instrument Deck */}
        <BottomControls
          language={language}
          visible={controlsVisible && !player.errorState}
          isPlaying={player.isPlaying}
          currentTime={player.currentTime}
          duration={player.duration}
          bufferedPercent={player.bufferedPercent}
          thumbnailCues={player.manifest.thumbnailCues}
          volume={player.volume}
          isMuted={player.isMuted}
          subtitleLang={player.subtitleLang}
          playerMode={player.playerMode}
          activePopover={activePopover}
          isPipSupported={player.isPipSupported}
          isPipActive={player.isPipActive}
          hasPreviousEpisode={isSeriesPlayback && Boolean(player.previousEpisodeInfo)}
          hasNextEpisode={isSeriesPlayback && Boolean(player.nextEpisodeInfo)}
          onTogglePlay={() => {
            player.togglePlay();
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
          onTogglePip={() => {
            void player.togglePictureInPicture();
            revealControls();
          }}
          onToggleImmersive={() => {
            void player.toggleImmersiveMode();
            revealControls();
          }}
          onToggleTheater={() => {
            void player.toggleTheaterMode();
            revealControls();
          }}
          onToggleFullscreen={() => {
            void player.toggleFullscreen();
            revealControls();
          }}
          onPreviousEpisode={player.previousEpisodeInfo ? player.playPreviousEpisode : undefined}
          onNextEpisode={player.nextEpisodeInfo ? player.playNextEpisode : undefined}
        />
      </div>

      {/* Whisper-Quiet Keyboard Hint Line (Standard Mode Only) */}
      {player.playerMode === 'standard' && (
        <div className="relative z-20 mt-3.5 hidden md:flex w-full max-w-[1280px] items-center justify-between gap-4 px-1 text-[11px] text-[#A0AAA2]/80">
          <div className="flex items-center gap-2 min-w-0 truncate tabular-nums">
            <span className="text-[#F5F7F4]/90 truncate">
              {tText(session.media.title, language)}
            </span>
            <span aria-hidden="true" className="opacity-35">/</span>
            <span>{session.media.year}</span>
            <span aria-hidden="true" className="opacity-35">/</span>
            <span>{session.media.quality}</span>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            {copy.shortcuts.map((sc) => (
              <span key={sc.key} className="inline-flex items-center gap-1.5">
                <span className="font-mono text-[10px] text-[#70E000]/90">{sc.key}</span>
                <span className="text-[#A0AAA2]/75">{sc.label}</span>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
