import React, { useRef } from 'react';

interface VideoProgressProps {
  currentTime: number;
  duration: number;
  bufferedPercent?: number;
  onSeek: (targetSeconds: number) => void;
}

const formatDuration = (secs: number): string => {
  const safe = Math.max(0, Math.floor(secs));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
};

export const VideoProgress: React.FC<VideoProgressProps> = ({
  currentTime,
  duration,
  bufferedPercent = 100,
  onSeek,
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const safeDuration = Math.max(duration, 1);
  const pct = Math.min(100, Math.max(0, (currentTime / safeDuration) * 100));

  const handlePointerSeek = (clientX: number) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    onSeek(ratio * safeDuration);
  };

  return (
    <div dir="ltr" className="w-full select-none">
      <div className="mb-1 flex items-center justify-between text-[11px] font-mono-tabular text-[#555E58] dark:text-[#92999A]">
        <span className="font-semibold text-[#141815] dark:text-[#F5F7F5]">{formatDuration(currentTime)}</span>
        <span>{formatDuration(safeDuration)}</span>
      </div>

      <div
        ref={trackRef}
        role="slider"
        tabIndex={0}
        aria-label="Clip playback progress"
        aria-valuemin={0}
        aria-valuemax={Math.round(safeDuration)}
        aria-valuenow={Math.round(currentTime)}
        onClick={(e) => {
          e.stopPropagation();
          handlePointerSeek(e.clientX);
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') {
            e.stopPropagation();
            onSeek(Math.min(safeDuration, currentTime + 3));
          } else if (e.key === 'ArrowLeft') {
            e.stopPropagation();
            onSeek(Math.max(0, currentTime - 3));
          }
        }}
        className="group relative flex h-5 w-full items-center cursor-pointer focus-visible:outline-none"
      >
        <div className="relative h-[3px] group-hover:h-[5px] w-full overflow-hidden rounded-full bg-[#ECEFED] dark:bg-[#202426] transition-all duration-150">
          <div
            className="absolute inset-y-0 left-0 bg-[#92999A]/35 transition-[width] duration-200"
            style={{ width: `${Math.min(100, bufferedPercent)}%` }}
          />
          <div
            className="absolute inset-y-0 left-0 rounded-full bg-[#70E000] shadow-[0_0_10px_rgba(112,224,0,0.6)]"
            style={{ width: `${pct}%` }}
          />
        </div>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute h-3 w-3 -translate-x-1/2 rounded-full bg-[#70E000] shadow-[0_0_10px_rgba(112,224,0,0.9)] opacity-0 group-hover:opacity-100 transition-opacity"
          style={{ left: `${pct}%` }}
        />
      </div>
    </div>
  );
};
