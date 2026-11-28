import React, { useCallback, useRef, useState } from 'react';
import { Language } from '../../../types/streaming';
import { PLAYER_COPY } from '../data/playerCopy';
import { TimelineThumbnailCue } from '../types';
import { clampSeekTime, formatPlaybackTime } from '../utils/timeFormat';

interface SmartTimelineProps {
  language: Language;
  currentTime: number;
  duration: number;
  bufferedPercent: number;
  thumbnailCues: TimelineThumbnailCue[] | null;
  onSeek: (targetSeconds: number) => void;
  onSeekingChange: (seeking: boolean) => void;
}

export const SmartTimeline: React.FC<SmartTimelineProps> = ({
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

  // Only render a thumbnail preview if real thumbnail cues are present in the manifest
  const hoveredThumbnail =
    hoverState && thumbnailCues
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
        className="group relative flex h-8 w-full touch-none items-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFD000] rounded-full"
      >
        {/* Hover Timestamp (& Real Thumbnail Only If Provided) */}
        {hoverState && safeDuration > 0 && (
          <div
            className="pointer-events-none absolute bottom-9 -translate-x-1/2 flex flex-col items-center gap-1.5 z-30"
            style={{ left: `${Math.min(96, Math.max(4, hoverState.percent))}%` }}
          >
            {hoveredThumbnail && (
              <div className="overflow-hidden rounded-lg border border-[#FFD000]/40 bg-[#050B16] shadow-xl">
                <img
                  src={hoveredThumbnail.imageUrl}
                  alt={formatPlaybackTime(hoverState.timeSeconds)}
                  className="h-20 w-36 object-cover"
                />
              </div>
            )}
            <span className="fenzo-player-glass rounded-lg px-2.5 py-1 text-[11px] font-mono-tabular font-semibold text-[#F8FAFC] whitespace-nowrap">
              {formatPlaybackTime(hoverState.timeSeconds)}
            </span>
          </div>
        )}

        {/* Track Rail */}
        <div className="relative h-1.5 group-hover:h-2 transition-all duration-150 w-full overflow-hidden rounded-full bg-[#12366A]/85">
          {/* Buffered Progress */}
          <div
            className="absolute inset-y-0 left-0 bg-[#A9B6CA]/35 transition-[width] duration-150"
            style={{ width: `${Math.min(100, Math.max(progressPercent, bufferedPercent))}%` }}
          />

          {/* Hover Preview Guide */}
          {hoverState && (
            <div
              className="absolute inset-y-0 left-0 bg-[#F8FAFC]/20"
              style={{ width: `${hoverState.percent}%` }}
            />
          )}

          {/* Active Electric Yellow Progress */}
          <div
            className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-[#FFD000] to-[#FFEB38]"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Scrubber Thumb */}
        <div
          className={`pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2 h-3.5 w-3.5 rounded-full bg-[#FFEB38] shadow-[0_0_12px_rgba(255,208,0,0.75)] ring-2 ring-[#081A38] transition-transform duration-150 ${
            isDragging ? 'scale-125' : 'scale-0 group-hover:scale-100 group-focus-visible:scale-100'
          }`}
          style={{ left: `${progressPercent}%` }}
        />
      </div>
    </div>
  );
};
