import React, { useCallback, useRef, useState } from 'react';
import { Language } from '../../../types/streaming';
import { PLAYER_COPY } from '../data/playerCopy';
import { TimelineThumbnailCue } from '../types';
import { clampSeekTime, formatPlaybackTime } from '../utils/timeFormat';

interface PlayerTimelineProps {
  language: Language;
  currentTime: number;
  duration: number;
  bufferedPercent: number;
  thumbnailCues: TimelineThumbnailCue[] | null;
  onSeek: (targetSeconds: number) => void;
  onSeekingChange: (seeking: boolean) => void;
}

/**
 * Signature Razor Timeline:
 * Ultra-fine 2px rail with vertical luminous lime cinema-needle playhead and floating unboxed timecode.
 */
export const PlayerTimeline: React.FC<PlayerTimelineProps> = React.memo(({
  language,
  currentTime,
  duration,
  bufferedPercent,
  thumbnailCues,
  onSeek,
  onSeekingChange,
}) => {
  const copy = PLAYER_COPY[language];
  const trackRef = useRef<HTMLDivElement>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [hoverState, setHoverState] = useState<{
    percent: number;
    timeSeconds: number;
  } | null>(null);

  const safeDuration = Number.isFinite(duration) && duration > 0 ? duration : 0;
  const progressPercent =
    safeDuration > 0 ? Math.min(100, Math.max(0, (currentTime / safeDuration) * 100)) : 0;

  const computeTimeFromClientX = useCallback(
    (clientX: number) => {
      const el = trackRef.current;
      if (!el || safeDuration <= 0) return { percent: 0, timeSeconds: 0 };
      const rect = el.getBoundingClientRect();
      const rawRatio = rect.width > 0 ? (clientX - rect.left) / rect.width : 0;
      const ratio = Math.min(1, Math.max(0, rawRatio));
      return {
        percent: ratio * 100,
        timeSeconds: clampSeekTime(ratio * safeDuration, safeDuration),
      };
    },
    [safeDuration]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (safeDuration <= 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    onSeekingChange(true);
    const point = computeTimeFromClientX(e.clientX);
    setHoverState(point);
    onSeek(point.timeSeconds);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (safeDuration <= 0) return;
    const point = computeTimeFromClientX(e.clientX);
    setHoverState(point);
    if (isDragging) {
      onSeek(point.timeSeconds);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isDragging) {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      setIsDragging(false);
      onSeekingChange(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (safeDuration <= 0) return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      e.stopPropagation();
      onSeek(clampSeekTime(currentTime - 5, safeDuration));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      e.stopPropagation();
      onSeek(clampSeekTime(currentTime + 5, safeDuration));
    } else if (e.key === 'Home') {
      e.preventDefault();
      onSeek(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      onSeek(safeDuration);
    }
  };

  const hoveredThumbnail =
    hoverState && thumbnailCues && thumbnailCues.length > 0
      ? thumbnailCues.find(
          (cue) =>
            hoverState.timeSeconds >= cue.startSeconds &&
            hoverState.timeSeconds <= cue.endSeconds
        ) || null
      : null;

  return (
    <div dir="ltr" className="w-full select-none">
      <div
        ref={trackRef}
        role="slider"
        tabIndex={0}
        aria-label={copy.timelineLabel}
        aria-valuemin={0}
        aria-valuemax={Math.round(safeDuration)}
        aria-valuenow={Math.round(currentTime)}
        aria-valuetext={`${formatPlaybackTime(currentTime)} / ${formatPlaybackTime(safeDuration)}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={() => {
          if (!isDragging) setHoverState(null);
        }}
        onKeyDown={handleKeyDown}
        className="group relative flex h-10 md:h-6 w-full touch-none items-center cursor-pointer focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#70E000] rounded-sm"
      >
        {/* Floating Timecode Tooltip & Optional Real Storyboard Preview */}
        {hoverState && safeDuration > 0 && (
          <div
            className="pointer-events-none absolute bottom-10 md:bottom-7 -translate-x-1/2 flex flex-col items-center gap-1.5 z-30"
            style={{ left: `${Math.min(95, Math.max(5, hoverState.percent))}%` }}
          >
            {hoveredThumbnail && (
              <div className="overflow-hidden rounded border border-white/15 bg-[#080B09] shadow-2xl">
                <img
                  src={hoveredThumbnail.imageUrl}
                  alt={formatPlaybackTime(hoverState.timeSeconds)}
                  className="h-20 w-36 object-cover"
                />
              </div>
            )}
            <span className="text-[11px] font-medium tabular-nums tracking-wider text-[#F5F7F4] drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)] whitespace-nowrap">
              {formatPlaybackTime(hoverState.timeSeconds)}
            </span>
          </div>
        )}

        {/* Razor Graphite Track (slightly thicker on touch mobile) */}
        <div className="relative h-[3px] md:h-[2px] md:group-hover:h-[3px] rounded-full transition-[height] duration-150 w-full overflow-hidden bg-white/20">
          {/* Buffered Range */}
          <div
            className="absolute inset-y-0 left-0 bg-white/28 transition-[width] duration-200"
            style={{ width: `${Math.min(100, Math.max(progressPercent, bufferedPercent))}%` }}
          />

          {/* Subtle Hover Illumination */}
          {hoverState && (
            <div
              className="absolute inset-y-0 left-0 bg-white/22"
              style={{ width: `${hoverState.percent}%` }}
            />
          )}

          {/* Lime Filament Progress */}
          <div
            className="absolute inset-y-0 left-0 bg-[#70E000] shadow-[0_0_8px_rgba(112,224,0,0.55)]"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Circular Touch Thumb on Mobile · Vertical Cinema-Needle Playhead on Desktop */}
        <div
          className={`pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#70E000] shadow-[0_0_12px_rgba(112,224,0,0.85)] transition-all duration-150 max-md:h-3.5 max-md:w-3.5 max-md:opacity-100 max-md:ring-2 max-md:ring-[#080B09] md:w-[2.5px] ${
            isDragging
              ? 'max-md:scale-125 md:h-[16px] md:opacity-100'
              : 'md:h-[10px] md:opacity-85 md:group-hover:h-[14px] md:group-hover:opacity-100 md:group-focus-visible:h-[14px]'
          }`}
          style={{ left: `${progressPercent}%` }}
        />
      </div>
    </div>
  );
});

PlayerTimeline.displayName = 'PlayerTimeline';
