import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play, Volume2 } from 'lucide-react';
import { FenzoClip, Language } from '../types/streaming';
import { UI_COPY } from '../i18n/translations';

interface VerticalVideoPlayerProps {
  clip: FenzoClip;
  language: Language;
  isActive: boolean;
  isNearActive: boolean;
  isMuted: boolean;
  onUnmuteHintClick: () => void;
  onProgressUpdate: (currentTime: number, duration: number, bufferedPct: number) => void;
  seekToSignal: { seq: number; seconds: number } | null;
}

export const VerticalVideoPlayer: React.FC<VerticalVideoPlayerProps> = ({
  clip,
  language,
  isActive,
  isNearActive,
  isMuted,
  onUnmuteHintClick,
  onProgressUpdate,
  seekToSignal,
}) => {
  const copy = UI_COPY[language].clips;
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const posterImgRef = useRef<HTMLImageElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  const [isPausedByUser, setIsPausedByUser] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [autoplayMutedFallback, setAutoplayMutedFallback] = useState(false);
  const [tapFeedback, setTapFeedback] = useState<'play' | 'pause' | null>(null);
  const [useDemoCanvas, setUseDemoCanvas] = useState<boolean>(
    clip.isDemoContent || !clip.videoUrl
  );

  const demoTimeRef = useRef(0);
  const tapTimerRef = useRef<number | null>(null);

  const shouldPlay = isActive && !isPausedByUser;

  // Reset user pause whenever clip leaves active slot so next entry auto-plays cleanly
  useEffect(() => {
    if (!isActive) {
      setIsPausedByUser(false);
      setAutoplayMutedFallback(false);
      demoTimeRef.current = 0;
      onProgressUpdate(0, clip.durationSeconds, 100);
    }
  }, [isActive, clip.durationSeconds, onProgressUpdate]);

  // Keep demo mode synced with clip configuration
  useEffect(() => {
    setUseDemoCanvas(clip.isDemoContent || !clip.videoUrl);
  }, [clip.isDemoContent, clip.videoUrl]);

  // Handle manual seek from VideoProgress
  useEffect(() => {
    if (!seekToSignal) return;
    if (!useDemoCanvas && videoRef.current) {
      videoRef.current.currentTime = seekToSignal.seconds;
    } else {
      demoTimeRef.current = Math.min(clip.durationSeconds, Math.max(0, seekToSignal.seconds));
      onProgressUpdate(demoTimeRef.current, clip.durationSeconds, 100);
    }
  }, [seekToSignal, useDemoCanvas, clip.durationSeconds, onProgressUpdate]);

  // Real HTML5 <video> lifecycle, autoplay policy handling & cleanup
  useEffect(() => {
    if (useDemoCanvas) return;
    const video = videoRef.current;
    if (!video) return;

    if (!isNearActive) {
      video.pause();
      video.removeAttribute('src');
      video.load();
      return;
    }

    if (video.getAttribute('src') !== clip.videoUrl) {
      video.src = clip.videoUrl;
      video.load();
    }

    video.muted = isMuted;

    if (shouldPlay) {
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // Respect browser autoplay restrictions: retry muted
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
  }, [useDemoCanvas, isNearActive, shouldPlay, isMuted, clip.videoUrl]);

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

  // Load high-resolution poster still for demo reel projection & instant poster fallback
  useEffect(() => {
    if (!isNearActive) {
      posterImgRef.current = null;
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = clip.posterImage;
    img.onload = () => {
      posterImgRef.current = img;
    };
  }, [clip.posterImage, isNearActive]);

  // Subtle ambient Web Audio synth when unmuted on active demo clip (strictly single-instance & cleaned up)
  useEffect(() => {
    if (!useDemoCanvas || !shouldPlay || isMuted) {
      if (gainNodeRef.current && audioCtxRef.current) {
        try {
          gainNodeRef.current.gain.setTargetAtTime(0, audioCtxRef.current.currentTime, 0.08);
        } catch {
          // Ignore closed audio context
        }
      }
      return;
    }

    let cancelled = false;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      if (!audioCtxRef.current) {
        const ctx = new AudioCtx();
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc1.type = 'sine';
        osc1.frequency.value = 110;
        osc2.type = 'triangle';
        osc2.frequency.value = 164.81;

        filter.type = 'lowpass';
        filter.frequency.value = 320;
        gain.gain.value = 0;

        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        osc1.start();
        osc2.start();
        audioCtxRef.current = ctx;
        gainNodeRef.current = gain;
      }

      const ctx = audioCtxRef.current;
      const gain = gainNodeRef.current;
      if (!cancelled && ctx && gain) {
        if (ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }
        gain.gain.setTargetAtTime(0.035, ctx.currentTime, 0.25);
      }
    } catch {
      // Ignore Web Audio restriction errors
    }

    return () => {
      cancelled = true;
      if (gainNodeRef.current && audioCtxRef.current) {
        try {
          gainNodeRef.current.gain.setTargetAtTime(0, audioCtxRef.current.currentTime, 0.08);
        } catch {
          // Ignore
        }
      }
    };
  }, [useDemoCanvas, shouldPlay, isMuted]);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
        gainNodeRef.current = null;
      }
    };
  }, []);

  // 60fps Cinema Demo Reel Renderer (active only while visible & mounted)
  useEffect(() => {
    if (!useDemoCanvas || !isNearActive) return;

    let rafId = 0;
    let lastTs = performance.now();

    const drawFrame = (now: number) => {
      const dt = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;

      if (shouldPlay) {
        demoTimeRef.current += dt;
        if (demoTimeRef.current >= clip.durationSeconds) {
          demoTimeRef.current = 0;
        }
        onProgressUpdate(demoTimeRef.current, clip.durationSeconds, 100);
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const w = canvas.width;
          const h = canvas.height;
          const t = demoTimeRef.current;

          ctx.fillStyle = '#050B16';
          ctx.fillRect(0, 0, w, h);

          if (posterImgRef.current) {
            const img = posterImgRef.current;
            const progressNorm = t / Math.max(1, clip.durationSeconds);
            const scale = 1.04 + Math.sin(progressNorm * Math.PI * 2) * 0.04;
            const imgAspect = img.width / img.height;
            const canvasAspect = w / h;

            let drawW = w * scale;
            let drawH = h * scale;
            if (imgAspect > canvasAspect) {
              drawH = h * scale;
              drawW = drawH * imgAspect;
            } else {
              drawW = w * scale;
              drawH = drawW / imgAspect;
            }

            const driftX = Math.sin(t * 0.45) * 14;
            const driftY = Math.cos(t * 0.35) * 10;
            ctx.drawImage(img, (w - drawW) / 2 + driftX, (h - drawH) / 2 + driftY, drawW, drawH);
          }

          // Dynamic navy & subtle golden anamorphic flare sweep
          const grad = ctx.createRadialGradient(
            w * (0.5 + Math.sin(t * 0.65) * 0.25),
            h * (0.34 + Math.cos(t * 0.4) * 0.08),
            12,
            w * 0.5,
            h * 0.5,
            h * 0.65
          );
          grad.addColorStop(0, 'rgba(255, 208, 0, 0.14)');
          grad.addColorStop(0.45, 'rgba(18, 54, 106, 0.22)');
          grad.addColorStop(1, 'rgba(5, 11, 22, 0.62)');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, w, h);
        }
      }

      if (shouldPlay || demoTimeRef.current === 0) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    rafId = requestAnimationFrame(drawFrame);
    return () => cancelAnimationFrame(rafId);
  }, [useDemoCanvas, isNearActive, shouldPlay, clip.durationSeconds, onProgressUpdate]);

  const handleToggleTap = useCallback(() => {
    setIsPausedByUser((prev) => {
      const next = !prev;
      setTapFeedback(next ? 'pause' : 'play');
      if (tapTimerRef.current) window.clearTimeout(tapTimerRef.current);
      tapTimerRef.current = window.setTimeout(() => setTapFeedback(null), 650);
      return next;
    });
  }, []);

  return (
    <div
      onClick={handleToggleTap}
      className="relative h-full w-full overflow-hidden bg-[#050B16] cursor-pointer select-none"
    >
      {/* Static high-res poster underneath while video/canvas warms up */}
      <img
        src={clip.posterImage}
        alt=""
        aria-hidden="true"
        loading={isNearActive ? 'eager' : 'lazy'}
        referrerPolicy="no-referrer"
        className="absolute inset-0 h-full w-full object-cover"
      />

      {!useDemoCanvas ? (
        <video
          ref={videoRef}
          poster={clip.posterImage}
          playsInline
          loop
          muted={isMuted}
          preload={isNearActive ? 'metadata' : 'none'}
          onWaiting={() => setIsBuffering(true)}
          onPlaying={() => setIsBuffering(false)}
          onCanPlay={() => setIsBuffering(false)}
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
            setUseDemoCanvas(true);
          }}
          className="relative z-[1] h-full w-full object-cover"
        />
      ) : (
        <canvas
          ref={canvasRef}
          width={540}
          height={960}
          className="relative z-[1] h-full w-full object-cover"
        />
      )}

      {/* Subtle top and bottom contrast scrims for legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-b from-[#050B16]/55 via-transparent via-45% to-[#050B16]/95"
      />

      {/* Buffering indicator (non-circular horizontal pulse) */}
      {isBuffering && shouldPlay && (
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[3px] overflow-hidden bg-[#081A38]">
          <div className="fenzo-splash-loader-beam h-full w-1/2 bg-gradient-to-r from-transparent via-[#FFD000] to-[#FFEB38]" />
        </div>
      )}

      {/* Tap-to-unmute prompt if browser blocked unmuted autoplay */}
      {autoplayMutedFallback && isMuted && isActive && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setAutoplayMutedFallback(false);
            onUnmuteHintClick();
          }}
          className="absolute top-4 start-4 z-20 inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-full bg-[#050B16]/82 text-xs font-semibold text-[#FFD000] ring-1 ring-[#FFD000]/60 backdrop-blur-md cursor-pointer"
        >
          <Volume2 className="h-3.5 w-3.5" />
          <span>{copy.tapForSound}</span>
        </button>
      )}

      {/* Paused Center Indicator or Brief Tap Feedback */}
      {(isPausedByUser || tapFeedback) && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#050B16]/72 text-[#FFD000] ring-1 ring-[#FFD000]/55 backdrop-blur-md shadow-[0_12px_32px_rgba(5,11,22,0.85)] transition-transform duration-200">
            {isPausedByUser || tapFeedback === 'pause' ? (
              <Pause className="h-7 w-7 fill-current" />
            ) : (
              <Play className="h-7 w-7 fill-current ms-0.5" />
            )}
          </div>
        </div>
      )}
    </div>
  );
};
