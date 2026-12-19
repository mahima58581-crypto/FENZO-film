import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppIcon, FenzoIconName } from '../../../components/icons';
import {
  Episode,
  Language,
  MediaItem,
  SubtitleLang,
  tText,
  UserPreferences,
} from '../../../types/streaming';
import { useMediaTracks } from '../../media-tracks/hooks/useMediaTracks';
import { createPlaybackManifest } from '../../player/services/playbackEngine';
import {
  FloatingReaction,
  SyncConnectionStatus,
  WatchPartyRoom,
} from '../types/watchParty';
import { formatTimecode } from '../utils/roomHelpers';
import { WATCH_PARTY_COPY } from '../utils/watchPartyCopy';
import { FloatingReactionLayer } from './ReactionBar';
import { SyncStatus } from './SyncStatus';

interface CinemaPlayerProps {
  room: WatchPartyRoom;
  media: MediaItem;
  language: Language;
  preferences: UserPreferences;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  isController: boolean;
  isReconnecting: boolean;
  syncStatus: SyncConnectionStatus;
  floatingReactions: FloatingReaction[];
  onPlayPause: (isCurrentlyPlaying: boolean, currentTime: number) => void;
  onSeek: (targetTime: number) => void;
  onEpisodeChange: (episode: Episode, seasonNumber: number) => void;
  onPlaybackEnded: () => void;
  onMetadataLoaded: () => void;
  onResync: () => void;
}

export const CinemaPlayer: React.FC<CinemaPlayerProps> = ({
  room,
  media,
  language,
  preferences,
  videoRef,
  isController,
  isReconnecting,
  syncStatus,
  floatingReactions,
  onPlayPause,
  onSeek,
  onEpisodeChange,
  onPlaybackEnded,
  onMetadataLoaded,
  onResync,
}) => {
  const copy = WATCH_PARTY_COPY[language].cinema;
  const stageRef = useRef<HTMLDivElement | null>(null);
  const hideTimerRef = useRef<number | null>(null);

  const activeEpisode = useMemo(() => {
    if (media.type !== 'series' || !media.seasons) return undefined;
    const epId = room.playback.episodeId ?? room.episodeId;
    for (const s of media.seasons) {
      const found = s.episodes.find((ep) => ep.id === epId);
      if (found) return { episode: found, seasonNumber: s.seasonNumber };
    }
    const first = media.seasons[0]?.episodes[0];
    return first
      ? { episode: first, seasonNumber: media.seasons[0].seasonNumber }
      : undefined;
  }, [media, room.playback.episodeId, room.episodeId]);

  const manifest = useMemo(
    () => createPlaybackManifest(media, activeEpisode?.episode, false),
    [media, activeEpisode?.episode]
  );

  const [selectedQualityId, setSelectedQualityId] = useState<string>(
    manifest.qualities[0]?.id || 'auto'
  );
  const [localTime, setLocalTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isPlayingLocal, setIsPlayingLocal] = useState(room.playback.isPlaying);
  const [volume, setVolume] = useState(0.85);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [openMenu, setOpenMenu] = useState<'subtitles' | 'settings' | null>(null);
  const [controlsVisible, setControlsVisible] = useState(true);

  const activeSourceUrl = useMemo(() => {
    const q = manifest.qualities.find((item) => item.id === selectedQualityId && item.available);
    return q?.url || manifest.sourceUrl;
  }, [manifest, selectedQualityId]);

  const mediaTracks = useMediaTracks({
    videoRef,
    manifestSubtitles: manifest.subtitles,
    manifestAudio: manifest.audioTracks,
    initialSubtitleLang: preferences.subtitleLang,
    initialSubtitleSize: preferences.subtitleSize,
    initialAudioLang: preferences.audioLang,
    sourceKey: `${manifest.mediaId}-${manifest.episodeId || 'movie'}-${selectedQualityId}`,
  });

  const [activeCueText, setActiveCueText] = useState('');

  const revealControls = useCallback(() => {
    setControlsVisible(true);
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
    }
    hideTimerRef.current = window.setTimeout(() => {
      setControlsVisible(false);
    }, 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.volume = isMuted ? 0 : volume;
    video.muted = isMuted;
  }, [videoRef, volume, isMuted]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      setLocalTime(video.currentTime || 0);
      if (video.textTracks && mediaTracks.subtitleLang !== 'off') {
        let cueStr = '';
        for (let i = 0; i < video.textTracks.length; i++) {
          const track = video.textTracks[i];
          if (track.mode === 'showing' && track.activeCues && track.activeCues.length > 0) {
            const firstCue = track.activeCues[0] as VTTCue;
            if (firstCue?.text) cueStr = firstCue.text;
            break;
          }
        }
        setActiveCueText(cueStr);
      } else {
        setActiveCueText('');
      }
    };

    const handleLoadedMetadata = () => {
      setDuration(Number.isFinite(video.duration) ? video.duration : 0);
      onMetadataLoaded();
    };

    const handlePlay = () => setIsPlayingLocal(true);
    const handlePause = () => setIsPlayingLocal(false);
    const handleEnded = () => {
      setIsPlayingLocal(false);
      onPlaybackEnded();
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    video.addEventListener('play', handlePlay);
    video.addEventListener('pause', handlePause);
    video.addEventListener('ended', handleEnded);

    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('pause', handlePause);
      video.removeEventListener('ended', handleEnded);
    };
  }, [videoRef, mediaTracks.subtitleLang, onMetadataLoaded, onPlaybackEnded]);

  const toggleFullscreen = async () => {
    const el = stageRef.current;
    if (!el) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await el.requestFullscreen();
      }
    } catch {
      // Ignore fullscreen permissions failure
    }
  };

  const volumeIconName: FenzoIconName =
    isMuted || volume === 0 ? 'player.mute' : volume < 0.5 ? 'player.volumeLow' : 'player.volumeHigh';
  const progressPct = duration > 0 ? Math.min(100, (localTime / duration) * 100) : 0;
  const showOverlay = controlsVisible || !isPlayingLocal || openMenu !== null;

  return (
    <div
      ref={stageRef}
      onMouseMove={revealControls}
      onMouseEnter={revealControls}
      onTouchStart={revealControls}
      onMouseLeave={() => {
        if (isPlayingLocal && !openMenu) {
          setControlsVisible(false);
        }
      }}
      className="relative w-full aspect-video bg-black rounded-xl overflow-hidden shadow-[0_24px_64px_-24px_rgba(0,0,0,0.9)] select-none group"
    >
      <video
        ref={videoRef}
        src={activeSourceUrl || undefined}
        poster={manifest.posterUrl}
        playsInline
        preload="metadata"
        crossOrigin="anonymous"
        onClick={() => {
          setOpenMenu(null);
          revealControls();
          onPlayPause(isPlayingLocal, localTime);
        }}
        className="h-full w-full object-contain bg-black cursor-pointer"
      >
        {manifest.subtitles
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

      {/* Top Subtle Overlay (Title on hover + non-intrusive Sync status) */}
      <div
        className={`pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-3 bg-gradient-to-b from-black/75 via-black/30 to-transparent px-4 sm:px-5 pt-3.5 pb-10 transition-opacity duration-200 ${
          showOverlay || syncStatus === 'out-of-sync' || syncStatus === 'reconnecting'
            ? 'opacity-100'
            : 'opacity-0'
        }`}
      >
        <div
          className={`min-w-0 transition-opacity duration-200 ${
            showOverlay ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <h2 className="text-sm sm:text-base font-semibold text-[#F5F5F5] truncate">
            {tText(media.title, language)}
          </h2>
          {activeEpisode && (
            <p className="text-xs text-[#A0A4AB] truncate">
              S{activeEpisode.seasonNumber} · E{activeEpisode.episode.number} —{' '}
              {tText(activeEpisode.episode.title, language)}
            </p>
          )}
        </div>

        <div className="pointer-events-auto flex items-center gap-2 shrink-0">
          {!isController && showOverlay && (
            <span className="inline-flex items-center gap-1 rounded-md bg-[#17191D]/90 border border-white/10 px-2 py-1 text-[11px] text-[#A0A4AB]">
              <AppIcon name="party.private" size={14} tone="active" />
              <span>{copy.hostControlsNotice}</span>
            </span>
          )}
          <div className="rounded-md bg-[#17191D]/85 border border-white/10 px-2.5 py-1 backdrop-blur-sm">
            <SyncStatus
              status={syncStatus}
              language={language}
              onResync={onResync}
              compact={syncStatus !== 'out-of-sync'}
            />
          </div>
        </div>
      </div>

      {/* Center Play Indicator when paused */}
      {!isPlayingLocal && !isReconnecting && room.status !== 'ended' && (
        <button
          type="button"
          onClick={() => {
            revealControls();
            onPlayPause(isPlayingLocal, localTime);
          }}
          aria-label="Play"
          className="absolute inset-0 z-10 flex items-center justify-center bg-black/20 transition-opacity duration-200 cursor-pointer focus-visible:outline-none"
        >
          <span className="flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full bg-[#17191D]/90 border border-white/15 text-[#70E000] shadow-xl hover:scale-105 transition-transform duration-150">
            <AppIcon name="player.play" size={24} filled stateMotion="play" className="ms-0.5" />
          </span>
        </button>
      )}

      {/* Floating Reactions Layer (when triggered) */}
      <FloatingReactionLayer reactions={floatingReactions} />

      {/* Reconnecting Overlay */}
      {isReconnecting && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/70">
          <div className="rounded-lg bg-[#17191D] border border-white/10 px-4 py-2.5">
            <SyncStatus status="reconnecting" language={language} />
          </div>
        </div>
      )}

      {/* Room Playback Ended Overlay */}
      {room.status === 'ended' && !isReconnecting && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/80 px-4 text-center">
          <div className="max-w-sm space-y-3">
            <p className="text-sm font-medium text-[#F5F5F5]">{copy.endedBanner}</p>
            {isController && (
              <button
                type="button"
                onClick={() => onSeek(0)}
                className="fenzo-wp-launch-btn inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                <AppIcon name="player.play" size={14} filled />
                <span>Replay</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* WebVTT Subtitle Overlay */}
      {activeCueText && (
        <div
          className={`pointer-events-none absolute inset-x-6 z-20 flex justify-center transition-all duration-200 ${
            showOverlay ? 'bottom-20' : 'bottom-6'
          }`}
        >
          <p className="max-w-2xl rounded-md bg-black/85 px-3 py-1.5 text-center text-xs sm:text-sm font-medium text-[#F5F5F5]">
            {activeCueText}
          </p>
        </div>
      )}

      {/* Popovers (Subtitles & Unified Settings) */}
      {openMenu && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute bottom-16 end-4 z-30 w-64 rounded-xl bg-[#17191D] border border-white/10 p-3 shadow-2xl space-y-3 max-h-64 overflow-y-auto no-scrollbar"
        >
          {openMenu === 'subtitles' && (
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#A0A4AB] mb-1.5">{copy.subtitlesLabel}</p>
              {mediaTracks.detectedSubtitles.map((sub) => {
                const active = mediaTracks.subtitleLang === sub.id;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => {
                      mediaTracks.setSubtitleLang(sub.id as SubtitleLang);
                      setOpenMenu(null);
                    }}
                    className={`w-full flex items-center justify-between rounded-lg px-2.5 py-2 text-xs cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#202329] text-[#70E000] font-semibold'
                        : 'text-[#F5F5F5] hover:bg-[#202329]'
                    }`}
                  >
                    <span>{tText(sub.label, language)}</span>
                    {active && <AppIcon name="ui.check" size={14} tone="active" />}
                  </button>
                );
              })}
            </div>
          )}

          {openMenu === 'settings' && (
            <div className="space-y-3">
              {/* Quality */}
              <div className="space-y-1">
                <p className="text-[11px] font-semibold text-[#A0A4AB]">{copy.qualityLabel}</p>
                {manifest.qualities.map((q) => {
                  const active = selectedQualityId === q.id;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      disabled={!q.available}
                      onClick={() => {
                        setSelectedQualityId(q.id);
                        setOpenMenu(null);
                      }}
                      className={`w-full flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs cursor-pointer disabled:opacity-40 ${
                        active
                          ? 'bg-[#202329] text-[#70E000] font-semibold'
                          : 'text-[#F5F5F5] hover:bg-[#202329]'
                      }`}
                    >
                      <span>{q.label}</span>
                      <span className="text-[11px] font-mono-tabular text-[#A0A4AB]">
                        {q.resolution}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Audio */}
              {mediaTracks.detectedAudioTracks.length > 0 && (
                <div className="space-y-1 pt-2 border-t border-white/10">
                  <p className="text-[11px] font-semibold text-[#A0A4AB]">{copy.audioLabel}</p>
                  {mediaTracks.detectedAudioTracks.map((aud) => {
                    const active = mediaTracks.selectedAudioId === aud.id;
                    return (
                      <button
                        key={aud.id}
                        type="button"
                        onClick={() => {
                          mediaTracks.setSelectedAudioId(aud.id);
                          setOpenMenu(null);
                        }}
                        className={`w-full flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs cursor-pointer ${
                          active
                            ? 'bg-[#202329] text-[#70E000] font-semibold'
                            : 'text-[#F5F5F5] hover:bg-[#202329]'
                        }`}
                      >
                        <span>{tText(aud.label, language)}</span>
                        {active && <AppIcon name="ui.check" size={14} tone="active" />}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Episodes for Series */}
              {media.type === 'series' && media.seasons && media.seasons.length > 0 && (
                <div className="space-y-1 pt-2 border-t border-white/10">
                  <p className="text-[11px] font-semibold text-[#A0A4AB]">{copy.episodesButton}</p>
                  {media.seasons.flatMap((season) =>
                    season.episodes.map((ep) => {
                      const active = ep.id === activeEpisode?.episode.id;
                      return (
                        <button
                          key={ep.id}
                          type="button"
                          disabled={!isController}
                          onClick={() => {
                            onEpisodeChange(ep, season.seasonNumber);
                            setOpenMenu(null);
                          }}
                          className={`w-full text-start rounded-lg px-2.5 py-1.5 text-xs cursor-pointer disabled:opacity-45 truncate ${
                            active
                              ? 'bg-[#202329] text-[#70E000] font-semibold'
                              : 'text-[#F5F5F5] hover:bg-[#202329]'
                          }`}
                        >
                          S{season.seasonNumber} · E{ep.number} — {tText(ep.title, language)}
                        </button>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Auto-Hiding Hover/Touch Control Bar */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={`absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/90 via-black/60 to-transparent px-3.5 sm:px-5 pt-10 pb-3 transition-opacity duration-200 ${
          showOverlay ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Clean #70E000 Timeline */}
        <div className="mb-2.5 flex items-center">
          <input
            type="range"
            min={0}
            max={duration || 100}
            step={0.5}
            value={localTime}
            disabled={!isController}
            onChange={(e) => {
              revealControls();
              onSeek(Number(e.target.value));
            }}
            aria-label="Playback timeline"
            style={{
              background: `linear-gradient(to right, #70E000 0%, #70E000 ${progressPct}%, rgba(255,255,255,0.22) ${progressPct}%, rgba(255,255,255,0.22) 100%)`,
            }}
            className="fenzo-wp-timeline w-full cursor-pointer disabled:cursor-not-allowed"
          />
        </div>

        {/* Essential Controls Row */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Play / Pause */}
            <button
              type="button"
              onClick={() => {
                revealControls();
                onPlayPause(isPlayingLocal, localTime);
              }}
              aria-label={isPlayingLocal ? 'Pause' : 'Play'}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#70E000] text-[#080A09] hover:bg-[#7ef20c] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                !isController ? 'opacity-70' : ''
              }`}
            >
              <AppIcon
                name={isPlayingLocal ? 'player.pause' : 'player.play'}
                size="sm"
                filled
                stateMotion="play"
                className={isPlayingLocal ? '' : 'ms-0.5'}
              />
            </button>

            {/* Volume */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  revealControls();
                  setIsMuted((m) => !m);
                }}
                aria-label={isMuted ? 'Unmute' : 'Mute'}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#F5F5F5] hover:bg-white/10 transition-colors cursor-pointer"
              >
                <AppIcon name={volumeIconName} size="sm" interactive />
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={isMuted ? 0 : volume}
                onChange={(e) => {
                  revealControls();
                  const val = Number(e.target.value);
                  setVolume(val);
                  if (val > 0 && isMuted) setIsMuted(false);
                }}
                aria-label="Volume"
                className="hidden sm:block w-16 h-1 accent-[#70E000] cursor-pointer"
              />
            </div>

            {/* Current Time / Duration */}
            <span className="font-mono-tabular text-xs text-[#F5F5F5] whitespace-nowrap">
              {formatTimecode(localTime)}{' '}
              <span className="text-[#A0A4AB]">/ {formatTimecode(duration)}</span>
            </span>
          </div>

          <div className="flex items-center gap-1">
            {/* Subtitles */}
            <button
              type="button"
              onClick={() => {
                revealControls();
                setOpenMenu((m) => (m === 'subtitles' ? null : 'subtitles'));
              }}
              aria-label={copy.subtitlesLabel}
              title={copy.subtitlesLabel}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                openMenu === 'subtitles' || mediaTracks.subtitleLang !== 'off'
                  ? 'text-[#70E000] bg-white/10'
                  : 'text-[#F5F5F5] hover:bg-white/10'
              }`}
            >
              <AppIcon
                name="player.subtitles"
                size="sm"
                active={openMenu === 'subtitles' || mediaTracks.subtitleLang !== 'off'}
                interactive
              />
            </button>

            {/* Settings (Quality, Audio, Episodes) */}
            <button
              type="button"
              onClick={() => {
                revealControls();
                setOpenMenu((m) => (m === 'settings' ? null : 'settings'));
              }}
              aria-label={copy.settingsLabel}
              title={copy.settingsLabel}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                openMenu === 'settings'
                  ? 'text-[#70E000] bg-white/10'
                  : 'text-[#F5F5F5] hover:bg-white/10'
              }`}
            >
              <AppIcon name="nav.settings" size="sm" active={openMenu === 'settings'} interactive />
            </button>

            {/* Fullscreen */}
            <button
              type="button"
              onClick={() => void toggleFullscreen()}
              aria-label={copy.fullscreenLabel}
              title={copy.fullscreenLabel}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#F5F5F5] hover:bg-white/10 transition-colors cursor-pointer"
            >
              <AppIcon
                name={isFullscreen ? 'player.fullscreenExit' : 'player.fullscreenEnter'}
                size="sm"
                interactive
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
