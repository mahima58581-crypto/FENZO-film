import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AppIcon } from './icons';
import { useReducedMotion } from 'motion/react';
import { FenzoHexagonLoader, FenzoNeonLoader } from './loading';
import { FenzoClip, Language } from '../types/streaming';
import { UI_COPY } from '../i18n/translations';

interface VerticalVideoPlayerProps {
  clip: FenzoClip;
  language: Language;
  isActive: boolean;
  isNearActive: boolean;
  isMuted: boolean;
  parallaxX?: number;
  parallaxY?: number;
  onUnmuteHintClick: () => void;
  onProgressUpdate: (currentTime: number, duration: number, bufferedPct: number) => void;
  seekToSignal: { seq: number; seconds: number } | null;
  togglePlaySignal?: number;
  onPlaybackStateChange?: (isPaused: boolean) => void;
  onHasVideoStreamChange?: (hasVideoStream: boolean) => void;
}

export const VerticalVideoPlayer: React.FC<VerticalVideoPlayerProps> = ({
  clip,
  language,
  isActive,
  isNearActive,
  isMuted,
  parallaxX = 0,
  parallaxY = 0,
  onUnmuteHintClick,
  onProgressUpdate,
  seekToSignal,
  togglePlaySignal = 0,
  onPlaybackStateChange,
  onHasVideoStreamChange,
}) => {
  const copy = UI_COPY[language].clips;
  const prefersReducedMotion = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const tapTimerRef = useRef<number | null>(null);
  const prevToggleSignalRef = useRef(togglePlaySignal);

  const [isPausedByUser, setIsPausedByUser] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(
    typeof document !== 'undefined' ? document.hidden : false
  );
  const [isBuffering, setIsBuffering] = useState(false);
  const [posterLoaded, setPosterLoaded] = useState(false);
  const [posterError, setPosterError] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [retrySeq, setRetrySeq] = useState(0);
  const [autoplayMutedFallback, setAutoplayMutedFallback] = useState(false);
  const [tapFeedback, setTapFeedback] = useState<'play' | 'pause' | null>(null);

  const hasConfiguredVideo = Boolean(
    clip.videoUrl && clip.videoUrl.trim().length > 0 && !clip.isDemoContent
  );
  const hasVideoStream = hasConfiguredVideo && !videoError;
  const shouldPlay = hasVideoStream && isActive && !isPausedByUser && !isTabHidden;

  useEffect(() => {
    onHasVideoStreamChange?.(hasVideoStream);
  }, [hasVideoStream, onHasVideoStreamChange]);

  useEffect(() => {
    onPlaybackStateChange?.(!shouldPlay);
  }, [shouldPlay, onPlaybackStateChange]);

  // Pause active playback if browser tab loses visibility
  useEffect(() => {
    const onVisibilityChange = () => {
      setIsTabHidden(document.hidden);
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  // Reset user pause whenever clip leaves active slot
  useEffect(() => {
    if (!isActive) {
      setIsPausedByUser(false);
      setAutoplayMutedFallback(false);
      onProgressUpdate(0, clip.durationSeconds, 100);
    }
  }, [isActive, clip.durationSeconds, onProgressUpdate]);

  // Reset media loading states when clip source changes
  useEffect(() => {
    setPosterLoaded(false);
    setPosterError(false);
    setVideoReady(false);
    setVideoError(false);
    setIsBuffering(false);
  }, [clip.id, clip.isDemoContent, clip.videoUrl]);

  // External Spacebar / button play-pause signal (only applies when video stream exists)
  useEffect(() => {
    if (togglePlaySignal === prevToggleSignalRef.current) return;
    prevToggleSignalRef.current = togglePlaySignal;
    if (!isActive || !hasVideoStream) return;

    setIsPausedByUser((prev) => {
      const next = !prev;
      setTapFeedback(next ? 'pause' : 'play');
      if (tapTimerRef.current) window.clearTimeout(tapTimerRef.current);
      tapTimerRef.current = window.setTimeout(() => setTapFeedback(null), 620);
      return next;
    });
  }, [togglePlaySignal, isActive, hasVideoStream]);

  // Handle manual seek from VideoProgress (real <video> only)
  useEffect(() => {
    if (!seekToSignal || !hasVideoStream || !videoRef.current) return;
    videoRef.current.currentTime = seekToSignal.seconds;
  }, [seekToSignal, hasVideoStream]);

  // Real HTML5 <video> lifecycle, autoplay policy handling & cleanup
  useEffect(() => {
    if (!hasConfiguredVideo || videoError) return;
    const video = videoRef.current;
    if (!video) return;

    if (!isNearActive) {
      video.pause();
      video.removeAttribute('src');
      video.load();
      setVideoReady(false);
      return;
    }

    if (video.getAttribute('src') !== clip.videoUrl || retrySeq > 0) {
      setVideoReady(false);
      video.src = clip.videoUrl;
      video.load();
    }

    video.muted = isMuted;

    if (shouldPlay) {
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          video.muted = true;
          setAutoplayMutedFallback(true);
          video.play().catch(() => {
            setIsPausedByUser(true);
          });
        });
      }
    } else {
      video.pause();
    }
  }, [hasConfiguredVideo, videoError, isNearActive, shouldPlay, isMuted, clip.videoUrl, retrySeq]);

  // Cleanup real video on unmount
  useEffect(() => {
    const video = videoRef.current;
    return () => {
      if (video) {
        video.pause();
        video.removeAttribute('src');
        video.load();
      }
      if (tapTimerRef.current) {
        window.clearTimeout(tapTimerRef.current);
      }
    };
  }, []);

  const handleToggleTap = useCallback(() => {
    if (!hasVideoStream) return;
    setIsPausedByUser((prev) => {
      const next = !prev;
      setTapFeedback(next ? 'pause' : 'play');
      if (tapTimerRef.current) window.clearTimeout(tapTimerRef.current);
      tapTimerRef.current = window.setTimeout(() => setTapFeedback(null), 620);
      return next;
    });
  }, [hasVideoStream]);

  const handleRetryVideo = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (!clip.videoUrl) return;
      setVideoError(false);
      setIsBuffering(true);
      setRetrySeq((prev) => prev + 1);
    },
    [clip.videoUrl]
  );

  const showSkeletonOverlay =
    isNearActive &&
    ((!posterLoaded && !posterError) || (hasVideoStream && !videoReady && !videoError));

  const parallaxStyle: React.CSSProperties | undefined = prefersReducedMotion
    ? undefined
    : {
        transform: `translate3d(${parallaxX}px, ${parallaxY}px, 0) scale(${isActive ? 1.04 : 1.01})`,
        transition: 'transform 380ms cubic-bezier(0.16, 1, 0.3, 1)',
      };

  return (
    <div
      role={hasVideoStream ? 'button' : undefined}
      tabIndex={hasVideoStream && isActive ? 0 : -1}
      aria-label={hasVideoStream ? (shouldPlay ? copy.pauseVideo : copy.playVideo) : undefined}
      onClick={handleToggleTap}
      onKeyDown={(e) => {
        if (hasVideoStream && e.key === 'Enter') {
          e.preventDefault();
          handleToggleTap();
        }
      }}
      className={`relative h-full w-full overflow-hidden bg-[#F4F6F5] dark:bg-[#111416] select-none focus-visible:outline-none ${
        hasVideoStream ? 'cursor-pointer' : 'cursor-default'
      }`}
    >
      {/* High-Resolution Cinematic Poster */}
      {!posterError ? (
        <img
          src={clip.posterImage}
          alt={hasVideoStream ? '' : clip.title[language] || clip.title.en}
          aria-hidden={hasVideoStream ? true : undefined}
          loading={isNearActive ? 'eager' : 'lazy'}
          referrerPolicy="no-referrer"
          onLoad={() => setPosterLoaded(true)}
          onError={() => setPosterError(true)}
          style={parallaxStyle}
          className="absolute inset-0 h-full w-full object-cover will-change-transform"
        />
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-gradient-to-b from-white dark:from-[#181C1E] via-[#F4F6F5] dark:via-[#111416] to-[#F4F6F5] dark:to-[#0B0D0E] text-[#555E58] dark:text-[#92999A]"
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#111412]/10 dark:border-white/10 bg-[#ECEFED] dark:bg-[#202426]">
            <AppIcon name="nav.movies" size={30} className="text-[#2D6200]/80 dark:text-[#70E000]/80" />
          </div>
          <span className="text-xs font-medium text-[#555E58] dark:text-[#92999A]">
            {clip.title[language] || clip.title.en}
          </span>
        </div>
      )}

      {/* Real Video Stream (rendered ONLY when an authentic videoUrl exists) */}
      {hasVideoStream && (
        <video
          ref={videoRef}
          poster={posterError ? undefined : clip.posterImage}
          playsInline
          loop
          muted={isMuted}
          preload={isNearActive ? 'metadata' : 'none'}
          onLoadStart={() => setIsBuffering(true)}
          onWaiting={() => setIsBuffering(true)}
          onPlaying={() => {
            setIsBuffering(false);
            setVideoReady(true);
            setVideoError(false);
          }}
          onCanPlay={() => {
            setIsBuffering(false);
            setVideoReady(true);
          }}
          onTimeUpdate={(e) => {
            const v = e.currentTarget;
            let bufferedPct = 100;
            if (v.buffered.length > 0 && v.duration > 0) {
              bufferedPct = (v.buffered.end(v.buffered.length - 1) / v.duration) * 100;
            }
            onProgressUpdate(v.currentTime, v.duration || clip.durationSeconds, bufferedPct);
          }}
          onError={() => {
            setIsBuffering(false);
            setVideoError(true);
          }}
          className="relative z-[1] h-full w-full object-cover"
        />
      )}

      {/* Cinematic Skeleton + Hexagonal HUD Placeholder while poster/video initializes */}
      {showSkeletonOverlay && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[3] flex flex-col justify-between bg-[#080B09]/92 p-5"
        >
          <div className="pt-4 flex items-center gap-2">
            <div className="fenzo-discover-skeleton h-4 w-24 rounded-md" />
          </div>
          <div className="flex flex-1 items-center justify-center my-5">
            <FenzoNeonLoader
              size="md"
              language={language}
              label={copy.loadingClip}
              showLabel
              showDots
            />
          </div>
          <div className="space-y-2.5 pb-[calc(5.75rem+env(safe-area-inset-bottom))] md:pb-4">
            <div className="fenzo-discover-skeleton h-5 w-3/5 rounded-md" />
            <div className="fenzo-discover-skeleton h-3.5 w-4/5 rounded-md" />
            <div className="fenzo-discover-skeleton h-3.5 w-2/5 rounded-md" />
          </div>
        </div>
      )}

      {/* Upper Gradient Zone — keeps top editorial line legible without blocking center */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-[2] h-32 bg-gradient-to-b from-[#0B0D0E]/82 via-[#0B0D0E]/34 to-transparent"
      />

      {/* Buffering indicator for real video streams */}
      {hasVideoStream && isBuffering && shouldPlay && (
        <>
          <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[3px] overflow-hidden bg-[#111713]">
            <div className="fenzo-splash-loader-beam h-full w-1/2 bg-gradient-to-r from-transparent via-[#92999A] to-[#70E000]" />
          </div>
          <div className="pointer-events-none absolute top-14 end-4 z-20 rounded-xl border border-[#70E000]/25 bg-[#080B09]/85 p-1.5 backdrop-blur-sm">
            <FenzoHexagonLoader size="xs" showLabel={false} showDots={false} />
          </div>
        </>
      )}

      {/* Video Stream Error Banner with Retry */}
      {videoError && hasConfiguredVideo && isActive && (
        <div
          role="status"
          onClick={(e) => e.stopPropagation()}
          className="absolute top-14 start-4 end-4 z-20 flex items-center justify-between gap-2 rounded-xl bg-white/92 dark:bg-[#181C1E]/92 px-3.5 py-2.5 text-xs text-[#141815] dark:text-[#F5F7F5] border border-[#111412]/10 dark:border-white/10 backdrop-blur-md"
        >
          <span className="truncate text-[#555E58] dark:text-[#92999A]">{copy.videoError}</span>
          {clip.videoUrl && (
            <button
              type="button"
              onClick={handleRetryVideo}
              className="inline-flex items-center gap-1 shrink-0 font-semibold text-[#2D6200] dark:text-[#70E000] hover:underline cursor-pointer"
            >
              <AppIcon name="ui.reset" size={14} />
              <span>{copy.retryVideo}</span>
            </button>
          )}
        </div>
      )}

      {/* Tap-to-unmute prompt if browser blocked unmuted autoplay on real video */}
      {hasVideoStream && autoplayMutedFallback && isMuted && isActive && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setAutoplayMutedFallback(false);
            onUnmuteHintClick();
          }}
          className="fenzo-discover-glass absolute top-14 start-4 z-20 inline-flex min-h-[38px] items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-semibold text-[#141815] dark:text-[#F5F7F5] hover:border-[#70E000]/55 cursor-pointer"
        >
          <AppIcon name="player.volumeHigh" size={14} className="text-[#2D6200] dark:text-[#70E000]" />
          <span>{copy.tapForSound}</span>
        </button>
      )}

      {/* Paused / Play Tap Feedback (real video stream only) */}
      {hasVideoStream && (isPausedByUser || tapFeedback) && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F4F6F5]/82 dark:bg-[#0B0D0E]/82 text-[#2D6200] dark:text-[#70E000] ring-1 ring-[#70E000]/45 backdrop-blur-md shadow-[0_14px_34px_rgba(0,0,0,0.85)] transition-transform duration-200">
            {isPausedByUser || tapFeedback === 'pause' ? (
              <AppIcon name="player.pause" size={28} filled stateMotion="play" />
            ) : (
              <AppIcon name="player.play" size={28} filled stateMotion="play" className="ms-0.5" />
            )}
          </div>
        </div>
      )}
    </div>
  );
};
