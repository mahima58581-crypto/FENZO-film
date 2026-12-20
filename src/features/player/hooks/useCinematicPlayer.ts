import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Episode,
  Language,
  PlaybackSession,
  UserPreferences,
} from '../../../types/streaming';
import { PLAYER_COPY } from '../data/playerCopy';
import {
  canPlayManifestSource,
  createPlaybackManifest,
  isLowPerformanceDevice,
  isPictureInPictureSupported,
  loadPlayerPreferences,
  mapMediaErrorToState,
  savePlayerPreferences,
} from '../services/playbackEngine';
import { playbackProgressService } from '../services/playbackProgressService';
import { useMediaTracks } from '../../media-tracks/hooks/useMediaTracks';
import {
  EpisodeNavTarget,
  PlaybackManifest,
  PlayerErrorState,
  PlayerMode,
  PlayerStatus,
  SeekFeedbackState,
  SubtitleAppearance,
  SubtitleBackdropOpacity,
  SubtitlePosition,
} from '../types';
import { clampSeekTime, isEffectivelyFinished } from '../utils/timeFormat';
import { useNetworkStatus } from '../../../hooks/useNetworkStatus';

const NEXT_EPISODE_COUNTDOWN_SECONDS = 10;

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

  const savedPrefs = useMemo(() => loadPlayerPreferences(), []);
  const isLowPerf = useMemo(() => isLowPerformanceDevice(), []);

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
  const [hasStartedPlayback, setHasStartedPlayback] = useState(false);
  const [errorState, setErrorState] = useState<PlayerErrorState | null>(null);
  const [transientNotice, setTransientNotice] = useState<string | null>(null);
  const [resumedNoticeSeconds, setResumedNoticeSeconds] = useState<number | null>(null);
  const [seekFeedback, setSeekFeedback] = useState<SeekFeedbackState | null>(null);

  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [bufferedPercent, setBufferedPercent] = useState(0);
  const [volume, setVolume] = useState<number>(() =>
    typeof savedPrefs.volume === 'number' && savedPrefs.volume >= 0 && savedPrefs.volume <= 1
      ? savedPrefs.volume
      : 0.8
  );
  const [isMuted, setIsMuted] = useState<boolean>(() => Boolean(savedPrefs.isMuted));
  const [playbackSpeed, setPlaybackSpeedState] = useState<number>(() => {
    const allowed = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];
    if (typeof savedPrefs.playbackSpeed === 'number' && allowed.includes(savedPrefs.playbackSpeed)) {
      return savedPrefs.playbackSpeed;
    }
    return allowed.includes(preferences.defaultSpeed) ? preferences.defaultSpeed : 1;
  });
  const [selectedQualityId, setSelectedQualityId] = useState<string>(
    manifest.qualities[0]?.id || 'auto'
  );
  const [activeCueText, setActiveCueText] = useState<string>('');
  const [subtitleBackdrop, setSubtitleBackdrop] = useState<SubtitleBackdropOpacity>(
    savedPrefs.subtitleBackdrop || 'cinema'
  );
  const [subtitlePosition, setSubtitlePosition] = useState<SubtitlePosition>(
    savedPrefs.subtitlePosition || 'bottom'
  );
  const [ambientEnabled, setAmbientEnabledState] = useState<boolean>(() => {
    if (isLowPerf) return false;
    return savedPrefs.ambientLighting !== false;
  });

  const [playerMode, setPlayerMode] = useState<PlayerMode>('standard');
  const [isPipSupported, setIsPipSupported] = useState(false);
  const [isPipActive, setIsPipActive] = useState(false);
  const [nextEpisodeCountdown, setNextEpisodeCountdown] = useState<number | null>(null);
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
      position: subtitlePosition,
      backdropOpacity: subtitleBackdrop,
    }),
    [mediaTracks.subtitleSize, subtitlePosition, subtitleBackdrop]
  );

  const setSubtitleAppearance = useCallback(
    (
      updater:
        | Partial<SubtitleAppearance>
        | ((prev: SubtitleAppearance) => SubtitleAppearance)
    ) => {
      const current: SubtitleAppearance = {
        size: mediaTracks.subtitleSize,
        position: subtitlePosition,
        backdropOpacity: subtitleBackdrop,
      };
      const next = typeof updater === 'function' ? updater(current) : { ...current, ...updater };

      if (next.size !== current.size) {
        mediaTracks.setSubtitleSize(next.size);
      }
      if (next.position !== current.position) {
        setSubtitlePosition(next.position);
        savePlayerPreferences({ subtitlePosition: next.position });
      }
      if (next.backdropOpacity !== current.backdropOpacity) {
        setSubtitleBackdrop(next.backdropOpacity);
        savePlayerPreferences({ subtitleBackdrop: next.backdropOpacity });
      }
    },
    [mediaTracks, subtitleBackdrop, subtitlePosition]
  );

  const setPlaybackSpeed = useCallback((speed: number) => {
    setPlaybackSpeedState(speed);
    savePlayerPreferences({ playbackSpeed: speed });
  }, []);

  const setAmbientEnabled = useCallback(
    (enabled: boolean) => {
      if (isLowPerf) return;
      setAmbientEnabledState(enabled);
      savePlayerPreferences({ ambientLighting: enabled });
    },
    [isLowPerf]
  );

  const pendingSeekRef = useRef<number | null>(null);
  const preservedResumeSecondsRef = useRef<number | null>(null);
  const initialAutoplayPendingRef = useRef<boolean>(true);
  const lastSavedClockRef = useRef<number>(0);
  const lastTimeUpdateRef = useRef<number>(0);
  const noticeTimeoutRef = useRef<number | null>(null);
  const seekFeedbackTimerRef = useRef<number | null>(null);
  const modeBeforeFullscreenRef = useRef<'standard' | 'theater' | 'immersive'>('standard');
  const network = useNetworkStatus();
  const prevRecoveryCountRef = useRef<number>(network.recoveryCount);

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
    }, 2600);
  }, []);

  const triggerSeekFeedback = useCallback((direction: 'back' | 'forward', amountSeconds: number) => {
    setSeekFeedback({ direction, amountSeconds: Math.abs(amountSeconds), nonce: Date.now() });
    if (seekFeedbackTimerRef.current !== null) {
      window.clearTimeout(seekFeedbackTimerRef.current);
    }
    seekFeedbackTimerRef.current = window.setTimeout(() => {
      setSeekFeedback(null);
      seekFeedbackTimerRef.current = null;
    }, 750);
  }, []);

  useEffect(() => {
    return () => {
      if (noticeTimeoutRef.current !== null) window.clearTimeout(noticeTimeoutRef.current);
      if (seekFeedbackTimerRef.current !== null) window.clearTimeout(seekFeedbackTimerRef.current);
    };
  }, []);

  // Determine Previous & Next Episode for series playback
  const { previousEpisodeInfo, nextEpisodeInfo } = useMemo<{
    previousEpisodeInfo: EpisodeNavTarget | null;
    nextEpisodeInfo: EpisodeNavTarget | null;
  }>(() => {
    if (session.media.type !== 'series' || !session.media.seasons || !session.episode) {
      return { previousEpisodeInfo: null, nextEpisodeInfo: null };
    }
    const seasons = session.media.seasons;
    const flat: EpisodeNavTarget[] = [];
    for (const season of seasons) {
      for (const ep of season.episodes) {
        flat.push({ episode: ep, seasonNumber: season.seasonNumber });
      }
    }
    const idx = flat.findIndex((item) => item.episode.id === session.episode?.id);
    if (idx === -1) return { previousEpisodeInfo: null, nextEpisodeInfo: null };
    return {
      previousEpisodeInfo: idx > 0 ? flat[idx - 1] : null,
      nextEpisodeInfo: idx + 1 < flat.length ? flat[idx + 1] : null,
    };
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

  // Sync PiP support once video ref mounts
  useEffect(() => {
    const video = videoRef.current;
    setIsPipSupported(isPictureInPictureSupported(video));
    if (!video) return;

    const onEnterPip = () => setIsPipActive(true);
    const onLeavePip = () => setIsPipActive(false);

    video.addEventListener('enterpictureinpicture', onEnterPip);
    video.addEventListener('leavepictureinpicture', onLeavePip);
    return () => {
      video.removeEventListener('enterpictureinpicture', onEnterPip);
      video.removeEventListener('leavepictureinpicture', onLeavePip);
    };
  }, [activeSourceUrl]);

  // Monitor verified network disconnection for online streams (pauses, preserves position, recovers automatically)
  useEffect(() => {
    if (session.offlineBundle) return;

    if (network.isOffline) {
      const video = videoRef.current;
      const livePos =
        video && Number.isFinite(video.currentTime) && video.currentTime > 0
          ? video.currentTime
          : currentTime;
      if (livePos > 0) {
        preservedResumeSecondsRef.current = livePos;
      }
      persistCurrentProgress(livePos, video?.duration || duration);
      if (video && !video.paused) {
        video.pause();
      }
      setStatus('error');
      setErrorState({
        code: 'network_error',
        message: copy.errors.network_error,
        recoverable: true,
      });
    }
  }, [
    copy.errors.network_error,
    currentTime,
    duration,
    network.isOffline,
    persistCurrentProgress,
    session.offlineBundle,
  ]);

  // Reset state & determine resume target on session load
  useEffect(() => {
    initialAutoplayPendingRef.current = true;
    setErrorState(null);
    setStatus('loading');
    setHasStartedPlayback(false);
    setNextEpisodeCountdown(null);
    setCurrentTime(0);
    setDuration(0);
    setBufferedPercent(0);
    setActiveCueText('');
    setResumedNoticeSeconds(null);
    lastTimeUpdateRef.current = 0;

    if (!activeSourceUrl) {
      setStatus('error');
      setErrorState({
        code: 'missing_source',
        message: copy.errors.missing_source,
        recoverable: false,
      });
      return;
    }

    if (preservedResumeSecondsRef.current !== null && preservedResumeSecondsRef.current > 0.5) {
      pendingSeekRef.current = preservedResumeSecondsRef.current;
      preservedResumeSecondsRef.current = null;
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

    if (!canPlayManifestSource(video, manifest.mimeType, activeSourceUrl)) {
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
          const nextPercent = Math.min(100, (maxEnd / video.duration) * 100);
          setBufferedPercent((prev) => (Math.abs(prev - nextPercent) >= 0.5 ? nextPercent : prev));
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
        lastTimeUpdateRef.current = target;
        pendingSeekRef.current = null;
      }

      syncBuffered();
      setIsPipSupported(isPictureInPictureSupported(video));
    };

    const handleCanPlay = () => {
      setStatus((prev) => (prev === 'playing' ? 'playing' : video.paused ? 'paused' : 'ready'));
      if (video.paused && initialAutoplayPendingRef.current) {
        initialAutoplayPendingRef.current = false;
        const playAttempt = video.play();
        if (playAttempt) {
          playAttempt
            .then(() => {
              setHasStartedPlayback(true);
            })
            .catch(() => {
              setStatus('paused');
            });
        }
      }
    };

    const handlePlay = () => {
      setStatus('playing');
      setHasStartedPlayback(true);
      setNextEpisodeCountdown(null);
    };

    const handlePause = () => {
      if (!video.ended) {
        setStatus('paused');
        setCurrentTime(video.currentTime);
        persistCurrentProgress(video.currentTime, video.duration);
      }
    };

    const handleWaiting = () => setStatus('buffering');
    const handlePlaying = () => {
      setStatus('playing');
      setHasStartedPlayback(true);
    };

    const handleTimeUpdate = () => {
      const nowTime = video.currentTime;
      if (Math.abs(nowTime - lastTimeUpdateRef.current) >= 0.25 || nowTime === 0) {
        lastTimeUpdateRef.current = nowTime;
        setCurrentTime(nowTime);
        syncBuffered();
      }
      const clock = Date.now();
      if (clock - lastSavedClockRef.current >= 4000) {
        lastSavedClockRef.current = clock;
        persistCurrentProgress(nowTime, video.duration);
      }
    };

    const handleProgress = () => syncBuffered();

    const handleEnded = () => {
      setStatus('ended');
      setCurrentTime(Number.isFinite(video.duration) ? video.duration : currentTime);
      persistCurrentProgress(video.duration, video.duration);
      if (nextEpisodeInfo && preferences.autoplayNext && !session.isTrailer) {
        setNextEpisodeCountdown(NEXT_EPISODE_COUNTDOWN_SECONDS);
      }
    };

    const handleError = () => {
      const livePos = Number.isFinite(video.currentTime) && video.currentTime > 0
        ? video.currentTime
        : currentTime;
      if (livePos > 0) {
        preservedResumeSecondsRef.current = livePos;
      }
      persistCurrentProgress(livePos, video.duration);
      setStatus('error');
      const offline =
        network.isOffline ||
        (typeof navigator !== 'undefined' && navigator.onLine === false);
      if (!offline && !session.offlineBundle) {
        void network.reportNetworkFailure();
      }
      setErrorState(mapMediaErrorToState(video.error, copy.errors, offline && !session.offlineBundle));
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

  // Next Episode countdown tick (series only)
  useEffect(() => {
    if (nextEpisodeCountdown === null || !nextEpisodeInfo) return;
    if (nextEpisodeCountdown <= 0) {
      setNextEpisodeCountdown(null);
      persistCurrentProgress();
      onSelectEpisode(nextEpisodeInfo.episode, nextEpisodeInfo.seasonNumber);
      return;
    }
    const id = window.setTimeout(() => {
      setNextEpisodeCountdown((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);
    return () => window.clearTimeout(id);
  }, [nextEpisodeCountdown, nextEpisodeInfo, onSelectEpisode, persistCurrentProgress]);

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

  // Sync real HTML5 WebVTT <track> cues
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
        setCurrentTime(0);
        lastTimeUpdateRef.current = 0;
        setNextEpisodeCountdown(null);
      }
      const p = video.play();
      if (p) {
        p.then(() => {
          setHasStartedPlayback(true);
        }).catch(() => {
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
      lastTimeUpdateRef.current = clamped;
      setCurrentTime(clamped);
      if (nextEpisodeCountdown !== null) setNextEpisodeCountdown(null);
      persistCurrentProgress(clamped, maxDur);
    },
    [duration, nextEpisodeCountdown, persistCurrentProgress]
  );

  const seekBy = useCallback(
    (deltaSeconds: number) => {
      const video = videoRef.current;
      const base = video ? video.currentTime : currentTime;
      seekTo(base + deltaSeconds);
      triggerSeekFeedback(deltaSeconds < 0 ? 'back' : 'forward', Math.abs(deltaSeconds));
    },
    [currentTime, seekTo, triggerSeekFeedback]
  );

  const setVolumeSafe = useCallback((nextVal: number) => {
    const clamped = Math.max(0, Math.min(1, Number(nextVal.toFixed(2))));
    setVolume(clamped);
    const nextMuted = clamped === 0;
    setIsMuted(nextMuted);
    savePlayerPreferences({ volume: clamped, isMuted: nextMuted });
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
      const next = !prev;
      let nextVol = volume;
      if (prev && volume === 0) {
        nextVol = 0.5;
        setVolume(0.5);
      }
      savePlayerPreferences({ volume: nextVol, isMuted: next });
      return next;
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

  const toggleImmersiveMode = useCallback(async () => {
    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch {
        // Ignore
      }
    }
    setPlayerMode((prev) => {
      const next = prev === 'immersive' ? 'standard' : 'immersive';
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
      modeBeforeFullscreenRef.current =
        playerMode === 'theater'
          ? 'theater'
          : playerMode === 'immersive'
          ? 'immersive'
          : 'standard';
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
      setPlayerMode('theater');
      showTransientNotice(copy.errors.fullscreen_error);
    }
  }, [copy.errors.fullscreen_error, exitFullscreen, playerMode, showTransientNotice]);

  const togglePictureInPicture = useCallback(async () => {
    const video = videoRef.current;
    if (!video || !isPipSupported) return;
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else {
        await video.requestPictureInPicture();
      }
    } catch {
      // Safe no-op if browser blocks PiP
    }
  }, [isPipSupported]);

  const executeReloadAtPreservedPosition = useCallback(() => {
    const video = videoRef.current;
    const savedPos =
      preservedResumeSecondsRef.current ??
      (video && Number.isFinite(video.currentTime) && video.currentTime > 0
        ? video.currentTime
        : currentTime > 0
        ? currentTime
        : pendingSeekRef.current);

    if (savedPos && savedPos > 0) {
      preservedResumeSecondsRef.current = savedPos;
      pendingSeekRef.current = savedPos;
    }
    setErrorState(null);
    setStatus('loading');
    if (video && activeSourceUrl) {
      video.load();
      setReloadNonce((n) => n + 1);
    }
  }, [activeSourceUrl, currentTime]);

  const retryPlayback = useCallback(async (): Promise<boolean> => {
    if (errorState?.code === 'network_error' && !session.offlineBundle) {
      const online = await network.checkConnection();
      if (!online) {
        return false;
      }
    }
    executeReloadAtPreservedPosition();
    return true;
  }, [errorState?.code, executeReloadAtPreservedPosition, network, session.offlineBundle]);

  // Automatic playback recovery once verified online restoration occurs
  useEffect(() => {
    if (session.offlineBundle) {
      prevRecoveryCountRef.current = network.recoveryCount;
      return;
    }
    if (network.recoveryCount > prevRecoveryCountRef.current) {
      prevRecoveryCountRef.current = network.recoveryCount;
      if (errorState?.code === 'network_error' && network.isOnline) {
        executeReloadAtPreservedPosition();
      }
    }
  }, [
    errorState?.code,
    executeReloadAtPreservedPosition,
    network.isOnline,
    network.recoveryCount,
    session.offlineBundle,
  ]);

  const playNextEpisode = useCallback(() => {
    if (!nextEpisodeInfo) return;
    setNextEpisodeCountdown(null);
    persistCurrentProgress();
    onSelectEpisode(nextEpisodeInfo.episode, nextEpisodeInfo.seasonNumber);
  }, [nextEpisodeInfo, onSelectEpisode, persistCurrentProgress]);

  const playPreviousEpisode = useCallback(() => {
    if (!previousEpisodeInfo) return;
    setNextEpisodeCountdown(null);
    persistCurrentProgress();
    onSelectEpisode(previousEpisodeInfo.episode, previousEpisodeInfo.seasonNumber);
  }, [previousEpisodeInfo, onSelectEpisode, persistCurrentProgress]);

  const cancelNextEpisodeCountdown = useCallback(() => {
    setNextEpisodeCountdown(null);
  }, []);

  const isPlaying = status === 'playing';
  const isBuffering = status === 'buffering';
  const isLoading = status === 'loading';
  const isEnded = status === 'ended';

  return {
    stageRef,
    videoRef,
    manifest,
    activeSourceUrl,
    status,
    isPlaying,
    isLoading,
    isBuffering,
    isEnded,
    hasStartedPlayback,
    errorState,
    transientNotice,
    resumedNoticeSeconds,
    seekFeedback,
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
    isPipSupported,
    isPipActive,
    ambientEnabled,
    isLowPerf,
    previousEpisodeInfo,
    nextEpisodeInfo,
    nextEpisodeCountdown,
    setPlaybackSpeed,
    selectQuality,
    setSubtitleLang,
    setSubtitleAppearance,
    setSelectedAudioId,
    setAmbientEnabled,
    togglePlay,
    seekTo,
    seekBy,
    setVolumeSafe,
    adjustVolume,
    toggleMute,
    toggleTheaterMode,
    toggleImmersiveMode,
    toggleFullscreen,
    exitFullscreen,
    togglePictureInPicture,
    playNextEpisode,
    playPreviousEpisode,
    cancelNextEpisodeCountdown,
    retryPlayback,
    persistCurrentProgress,
    isNetworkChecking: network.isChecking,
    preservedPositionSeconds: preservedResumeSecondsRef.current ?? currentTime,
  };
}
