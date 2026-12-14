import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Episode,
  Language,
  PlaybackSession,
  SubtitleLang,
  UserPreferences,
} from '../../../types/streaming';
import { PLAYER_COPY } from '../data/playerCopy';
import {
  canPlayManifestSource,
  createPlaybackManifest,
  mapMediaErrorToState,
} from '../services/playbackEngine';
import { playbackProgressService } from '../services/playbackProgressService';
import { useMediaTracks } from '../../media-tracks/hooks/useMediaTracks';
import {
  PlaybackManifest,
  PlayerErrorState,
  PlayerMode,
  PlayerStatus,
  SubtitleAppearance,
} from '../types';
import { clampSeekTime, isEffectivelyFinished } from '../utils/timeFormat';

interface UseCinematicPlayerOptions {
  session: PlaybackSession;
  language: Language;
  preferences: UserPreferences;
  onSaveProgress: (
    mediaId: string,
    positionSec: number,
    durationSec: number,
    episodeId?: string,
    seasonNumber?: number
  ) => void;
  onSelectEpisode: (episode: Episode, seasonNumber: number) => void;
}

export function useCinematicPlayer({
  session,
  language,
  preferences,
  onSaveProgress,
  onSelectEpisode,
}: UseCinematicPlayerOptions) {
  const copy = PLAYER_COPY[language];
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const manifest: PlaybackManifest = useMemo(
    () =>
      createPlaybackManifest(
        session.media,
        session.episode,
        session.isTrailer,
        undefined,
        session.offlineBundle
      ),
    [session.media, session.episode, session.isTrailer, session.offlineBundle]
  );

  const [status, setStatus] = useState<PlayerStatus>('loading');
  const [errorState, setErrorState] = useState<PlayerErrorState | null>(null);
  const [transientNotice, setTransientNotice] = useState<string | null>(null);
  const [resumedNoticeSeconds, setResumedNoticeSeconds] = useState<number | null>(null);

  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [bufferedPercent, setBufferedPercent] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(preferences.defaultSpeed || 1);
  const [selectedQualityId, setSelectedQualityId] = useState<string>(
    manifest.qualities[0]?.id || 'auto'
  );
  const [activeCueText, setActiveCueText] = useState<string>('');
  const [subtitleBackdrop, setSubtitleBackdrop] = useState<
    SubtitleAppearance['backdropOpacity']
  >('cinema');
  const [playerMode, setPlayerMode] = useState<PlayerMode>('standard');
  const [reloadNonce, setReloadNonce] = useState(0);

  const mediaTracks = useMediaTracks({
    videoRef,
    manifestSubtitles: manifest.subtitles,
    manifestAudio: manifest.audioTracks,
    initialSubtitleLang: preferences.subtitleLang,
    initialSubtitleSize: preferences.subtitleSize,
    initialAudioLang: preferences.audioLang,
    sourceKey: `${manifest.mediaId}-${manifest.episodeId || 'movie'}-${reloadNonce}`,
  });

  const subtitleLang = mediaTracks.subtitleLang;
  const setSubtitleLang = mediaTracks.setSubtitleLang;
  const selectedAudioId = mediaTracks.selectedAudioId;
  const setSelectedAudioId = mediaTracks.setSelectedAudioId;

  const subtitleAppearance: SubtitleAppearance = useMemo(
    () => ({
      size: mediaTracks.subtitleSize,
      backdropOpacity: subtitleBackdrop,
    }),
    [mediaTracks.subtitleSize, subtitleBackdrop]
  );

  const setSubtitleAppearance = useCallback(
    (
      updater:
        | Partial<SubtitleAppearance>
        | ((prev: SubtitleAppearance) => SubtitleAppearance)
    ) => {
      const next =
        typeof updater === 'function'
          ? updater({ size: mediaTracks.subtitleSize, backdropOpacity: subtitleBackdrop })
          : { size: mediaTracks.subtitleSize, backdropOpacity: subtitleBackdrop, ...updater };
      if (next.size !== mediaTracks.subtitleSize) {
        mediaTracks.setSubtitleSize(next.size);
      }
      if (next.backdropOpacity !== subtitleBackdrop) {
        setSubtitleBackdrop(next.backdropOpacity);
      }
    },
    [mediaTracks, subtitleBackdrop]
  );

  const pendingSeekRef = useRef<number | null>(null);
  const initialAutoplayPendingRef = useRef<boolean>(true);
  const lastSavedClockRef = useRef<number>(0);
  const noticeTimeoutRef = useRef<number | null>(null);
  const modeBeforeFullscreenRef = useRef<'standard' | 'theater'>('standard');

  const activeSourceUrl = useMemo(() => {
    const chosen = manifest.qualities.find((q) => q.id === selectedQualityId && q.available);
    return chosen?.url || manifest.sourceUrl;
  }, [manifest.qualities, manifest.sourceUrl, selectedQualityId]);

  const showTransientNotice = useCallback((msg: string) => {
    setTransientNotice(msg);
    if (noticeTimeoutRef.current !== null) {
      window.clearTimeout(noticeTimeoutRef.current);
    }
    noticeTimeoutRef.current = window.setTimeout(() => {
      setTransientNotice(null);
      noticeTimeoutRef.current = null;
    }, 2800);
  }, []);

  useEffect(() => {
    return () => {
      if (noticeTimeoutRef.current !== null) {
        window.clearTimeout(noticeTimeoutRef.current);
      }
    };
  }, []);

  // Determine Next Episode if playing a TV series episode
  const nextEpisodeInfo = useMemo(() => {
    if (session.media.type !== 'series' || !session.media.seasons || !session.episode) {
      return null;
    }
    for (let sIdx = 0; sIdx < session.media.seasons.length; sIdx++) {
      const season = session.media.seasons[sIdx];
      const epIdx = season.episodes.findIndex((e) => e.id === session.episode?.id);
      if (epIdx !== -1) {
        if (epIdx + 1 < season.episodes.length) {
          return { episode: season.episodes[epIdx + 1], seasonNumber: season.seasonNumber };
        }
        if (
          sIdx + 1 < session.media.seasons.length &&
          session.media.seasons[sIdx + 1].episodes.length > 0
        ) {
          const nextS = session.media.seasons[sIdx + 1];
          return { episode: nextS.episodes[0], seasonNumber: nextS.seasonNumber };
        }
      }
    }
    return null;
  }, [session.media, session.episode]);

  const persistCurrentProgress = useCallback(
    (posSeconds?: number, totalSeconds?: number) => {
      if (session.isTrailer) return;
      const video = videoRef.current;
      const resolvedPos = posSeconds ?? video?.currentTime ?? currentTime;
      const resolvedDur = totalSeconds ?? video?.duration ?? duration;
      if (!Number.isFinite(resolvedDur) || resolvedDur <= 0) return;

      playbackProgressService.saveProgress({
        movieId: session.media.id,
        episodeId: session.episode?.id,
        seasonNumber: session.seasonNumber,
        currentTime: resolvedPos,
        duration: resolvedDur,
        updatedAt: Date.now(),
      });

      onSaveProgress(
        session.media.id,
        resolvedPos,
        resolvedDur,
        session.episode?.id,
        session.seasonNumber
      );
    },
    [
      currentTime,
      duration,
      onSaveProgress,
      session.episode?.id,
      session.isTrailer,
      session.media.id,
      session.seasonNumber,
    ]
  );

  // Determine resume target on session load
  useEffect(() => {
    initialAutoplayPendingRef.current = true;
    setErrorState(null);
    setStatus('loading');
    setCurrentTime(0);
    setDuration(0);
    setBufferedPercent(0);
    setActiveCueText('');
    setResumedNoticeSeconds(null);

    if (!activeSourceUrl) {
      setStatus('error');
      setErrorState({
        code: 'missing_source',
        message: copy.errors.missing_source,
        recoverable: false,
      });
      return;
    }

    const saved = !session.isTrailer
      ? playbackProgressService.getProgress(session.media.id, session.episode?.id)
      : null;

    if (saved && !isEffectivelyFinished(saved.currentTime, saved.duration)) {
      pendingSeekRef.current = saved.currentTime;
      setResumedNoticeSeconds(Math.floor(saved.currentTime));
    } else if (session.startSeconds && session.startSeconds > 2) {
      pendingSeekRef.current = session.startSeconds;
      setResumedNoticeSeconds(Math.floor(session.startSeconds));
    } else {
      pendingSeekRef.current = null;
    }
  }, [
    activeSourceUrl,
    copy.errors.missing_source,
    reloadNonce,
    session.episode?.id,
    session.isTrailer,
    session.media.id,
    session.startSeconds,
  ]);

  // Bind HTML5 Video lifecycle events & source loading
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !activeSourceUrl) return;

    if (!canPlayManifestSource(video, manifest.mimeType)) {
      setStatus('error');
      setErrorState({
        code: 'unsupported_format',
        message: copy.errors.unsupported_format,
        recoverable: false,
      });
      return;
    }

    const syncBuffered = () => {
      if (!video.duration || !Number.isFinite(video.duration)) return;
      try {
        const ranges = video.buffered;
        if (ranges.length > 0) {
          let maxEnd = 0;
          for (let i = 0; i < ranges.length; i++) {
            if (ranges.start(i) <= video.currentTime + 0.5) {
              maxEnd = Math.max(maxEnd, ranges.end(i));
            }
          }
          setBufferedPercent(Math.min(100, (maxEnd / video.duration) * 100));
        }
      } catch {
        // Ignore buffered read exceptions
      }
    };

    const handleLoadStart = () => {
      setStatus('loading');
      setErrorState(null);
    };

    const handleLoadedMetadata = () => {
      const vidDur = Number.isFinite(video.duration) ? video.duration : 0;
      setDuration(vidDur);
      video.playbackRate = playbackSpeed;
      video.volume = volume;
      video.muted = isMuted;

      if (pendingSeekRef.current !== null && vidDur > 0) {
        const target = isEffectivelyFinished(pendingSeekRef.current, vidDur)
          ? 0
          : clampSeekTime(pendingSeekRef.current, vidDur);
        video.currentTime = target;
        setCurrentTime(target);
        pendingSeekRef.current = null;
      }

      syncBuffered();
    };

    const handleCanPlay = () => {
      setStatus((prev) => (prev === 'playing' ? 'playing' : video.paused ? 'paused' : 'ready'));
      if (video.paused && initialAutoplayPendingRef.current) {
        initialAutoplayPendingRef.current = false;
        const playAttempt = video.play();
        if (playAttempt) {
          playAttempt.catch(() => {
            // Autoplay with audio blocked by browser policy: pause cleanly or allow one-tap play
            setStatus('paused');
          });
        }
      }
    };

    const handlePlay = () => setStatus('playing');
    const handlePause = () => {
      if (!video.ended) {
        setStatus('paused');
        persistCurrentProgress(video.currentTime, video.duration);
      }
    };
    const handleWaiting = () => setStatus('buffering');
    const handlePlaying = () => setStatus('playing');

    const handleTimeUpdate = () => {
      setCurrentTime(video.currentTime);
      syncBuffered();
      const now = Date.now();
      if (now - lastSavedClockRef.current >= 3000) {
        lastSavedClockRef.current = now;
        persistCurrentProgress(video.currentTime, video.duration);
      }
    };

    const handleProgress = () => syncBuffered();

    const handleEnded = () => {
      setStatus('ended');
      persistCurrentProgress(video.duration, video.duration);
      if (nextEpisodeInfo && preferences.autoplayNext && !session.isTrailer) {
        onSelectEpisode(nextEpisodeInfo.episode, nextEpisodeInfo.seasonNumber);
      }
    };

    const handleError = () => {
      setStatus('error');
      setErrorState(mapMediaErrorToState(video.error, copy.errors));
    };

    video.addEventListener('loadstart', handleLoadStart);
    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    video.addEventListener('canplay', handleCanPlay);
    video.addEventListener('play', handlePlay);
    video.addEventListener('pause', handlePause);
    video.addEventListener('waiting', handleWaiting);
    video.addEventListener('playing', handlePlaying);
    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('progress', handleProgress);
    video.addEventListener('ended', handleEnded);
    video.addEventListener('error', handleError);

    return () => {
      video.removeEventListener('loadstart', handleLoadStart);
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      video.removeEventListener('canplay', handleCanPlay);
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('pause', handlePause);
      video.removeEventListener('waiting', handleWaiting);
      video.removeEventListener('playing', handlePlaying);
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('progress', handleProgress);
      video.removeEventListener('ended', handleEnded);
      video.removeEventListener('error', handleError);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSourceUrl, manifest.mimeType, reloadNonce]);

  // Save final progress on unmount
  useEffect(() => {
    const video = videoRef.current;
    return () => {
      if (video && !session.isTrailer && Number.isFinite(video.duration) && video.duration > 0) {
        playbackProgressService.saveProgress({
          movieId: session.media.id,
          episodeId: session.episode?.id,
          seasonNumber: session.seasonNumber,
          currentTime: video.currentTime,
          duration: video.duration,
          updatedAt: Date.now(),
        });
      }
    };
  }, [session.episode?.id, session.isTrailer, session.media.id, session.seasonNumber]);

  // Sync volume, mute, playbackRate cleanly to <video>
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.volume = volume;
    video.muted = isMuted;
  }, [volume, isMuted]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.playbackRate = playbackSpeed;
  }, [playbackSpeed]);

  // Sync real HTML5 WebVTT <track> cues for luxury subtitle overlay
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const cleanups: (() => void)[] = [];
    const syncTracks = () => {
      setActiveCueText('');
      const trackList = video.textTracks;
      for (let i = 0; i < trackList.length; i++) {
        const track = trackList[i];
        if (subtitleLang !== 'off' && track.language === subtitleLang) {
          track.mode = 'hidden';
          const onCueChange = () => {
            const active = track.activeCues;
            if (active && active.length > 0) {
              const lines: string[] = [];
              for (let c = 0; c < active.length; c++) {
                const cue = active[c] as VTTCue;
                if (cue.text) lines.push(cue.text);
              }
              setActiveCueText(lines.join('\n'));
            } else {
              setActiveCueText('');
            }
          };
          onCueChange();
          track.addEventListener('cuechange', onCueChange);
          cleanups.push(() => track.removeEventListener('cuechange', onCueChange));
        } else {
          track.mode = 'disabled';
        }
      }
    };

    syncTracks();
    video.textTracks.addEventListener('addtrack', syncTracks);

    return () => {
      video.textTracks.removeEventListener('addtrack', syncTracks);
      cleanups.forEach((fn) => fn());
    };
  }, [subtitleLang, activeSourceUrl, reloadNonce]);

  // Track native Fullscreen state changes
  useEffect(() => {
    const onFsChange = () => {
      if (document.fullscreenElement) {
        setPlayerMode('fullscreen');
      } else {
        setPlayerMode((prev) =>
          prev === 'fullscreen' ? modeBeforeFullscreenRef.current : prev
        );
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video || errorState) return;
    if (video.paused || video.ended) {
      if (video.ended) {
        video.currentTime = 0;
      }
      const p = video.play();
      if (p) {
        p.catch(() => {
          setStatus('error');
          setErrorState({
            code: 'playback_failed',
            message: copy.errors.playback_failed,
            recoverable: true,
          });
        });
      }
    } else {
      video.pause();
    }
  }, [copy.errors.playback_failed, errorState]);

  const seekTo = useCallback(
    (targetSeconds: number) => {
      const video = videoRef.current;
      if (!video) return;
      const maxDur = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : duration;
      const clamped = clampSeekTime(targetSeconds, maxDur);
      video.currentTime = clamped;
      setCurrentTime(clamped);
      persistCurrentProgress(clamped, maxDur);
    },
    [duration, persistCurrentProgress]
  );

  const seekBy = useCallback(
    (deltaSeconds: number) => {
      const video = videoRef.current;
      const base = video ? video.currentTime : currentTime;
      seekTo(base + deltaSeconds);
    },
    [currentTime, seekTo]
  );

  const setVolumeSafe = useCallback((nextVal: number) => {
    const clamped = Math.max(0, Math.min(1, Number(nextVal.toFixed(2))));
    setVolume(clamped);
    if (clamped > 0) setIsMuted(false);
    else setIsMuted(true);
  }, []);

  const adjustVolume = useCallback(
    (delta: number) => {
      const currentEffective = isMuted ? 0 : volume;
      setVolumeSafe(currentEffective + delta);
    },
    [isMuted, setVolumeSafe, volume]
  );

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      if (prev && volume === 0) {
        setVolume(0.5);
      }
      return !prev;
    });
  }, [volume]);

  const selectQuality = useCallback(
    (qualityId: string) => {
      const option = manifest.qualities.find((q) => q.id === qualityId);
      if (!option || !option.available) return;
      const video = videoRef.current;
      if (video && option.url !== activeSourceUrl) {
        pendingSeekRef.current = video.currentTime;
      }
      setSelectedQualityId(qualityId);
    },
    [activeSourceUrl, manifest.qualities]
  );

  const toggleTheaterMode = useCallback(async () => {
    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch {
        // Ignore
      }
    }
    setPlayerMode((prev) => {
      const next = prev === 'theater' ? 'standard' : 'theater';
      modeBeforeFullscreenRef.current = next;
      return next;
    });
  }, []);

  const exitFullscreen = useCallback(async () => {
    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch {
        setPlayerMode(modeBeforeFullscreenRef.current);
      }
    } else {
      setPlayerMode(modeBeforeFullscreenRef.current);
    }
  }, []);

  const toggleFullscreen = useCallback(async () => {
    const el = stageRef.current;
    if (!el) return;

    if (document.fullscreenElement) {
      await exitFullscreen();
      return;
    }

    if (playerMode !== 'fullscreen') {
      modeBeforeFullscreenRef.current = playerMode === 'theater' ? 'theater' : 'standard';
    }

    try {
      if (typeof el.requestFullscreen === 'function') {
        await el.requestFullscreen();
        setPlayerMode('fullscreen');
      } else {
        setPlayerMode('theater');
        showTransientNotice(copy.errors.fullscreen_error);
      }
    } catch {
      // Clean fallback to expanded theater mode if browser blocks fullscreen
      setPlayerMode('theater');
      showTransientNotice(copy.errors.fullscreen_error);
    }
  }, [copy.errors.fullscreen_error, exitFullscreen, playerMode, showTransientNotice]);

  const retryPlayback = useCallback(() => {
    setErrorState(null);
    setStatus('loading');
    const video = videoRef.current;
    if (video && activeSourceUrl) {
      pendingSeekRef.current = currentTime > 0 ? currentTime : pendingSeekRef.current;
      video.load();
      setReloadNonce((n) => n + 1);
    }
  }, [activeSourceUrl, currentTime]);

  const isPlaying = status === 'playing';
  const isBuffering = status === 'buffering';
  const isLoading = status === 'loading';

  return {
    stageRef,
    videoRef,
    manifest,
    activeSourceUrl,
    status,
    isPlaying,
    isLoading,
    isBuffering,
    errorState,
    transientNotice,
    resumedNoticeSeconds,
    currentTime,
    duration,
    bufferedPercent,
    volume,
    isMuted,
    playbackSpeed,
    selectedQualityId,
    subtitleLang,
    subtitleAppearance,
    activeCueText,
    selectedAudioId,
    detectedSubtitles: mediaTracks.detectedSubtitles,
    detectedAudioTracks: mediaTracks.detectedAudioTracks,
    availableSubtitleCount: mediaTracks.availableSubtitleCount,
    availableAudioCount: mediaTracks.availableAudioCount,
    toggleSubtitles: mediaTracks.toggleSubtitles,
    playerMode,
    nextEpisodeInfo,
    setPlaybackSpeed,
    selectQuality,
    setSubtitleLang,
    setSubtitleAppearance,
    setSelectedAudioId,
    togglePlay,
    seekTo,
    seekBy,
    setVolumeSafe,
    adjustVolume,
    toggleMute,
    toggleTheaterMode,
    toggleFullscreen,
    exitFullscreen,
    retryPlayback,
    persistCurrentProgress,
  };
}
