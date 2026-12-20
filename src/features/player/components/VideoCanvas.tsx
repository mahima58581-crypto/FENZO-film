import React, { useRef } from 'react';
import { Language, tText } from '../../../types/streaming';
import { SubtitleTrackOption } from '../types';

interface VideoCanvasProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  sourceUrl: string;
  posterUrl: string;
  title: string;
  subtitles: SubtitleTrackOption[];
  language: Language;
  hasStartedPlayback: boolean;
  onPrimaryTap: () => void;
  onDoubleClickDesktop: () => void;
  onDoubleTapSeek: (direction: 'back' | 'forward') => void;
}

/**
 * VideoCanvas renders the real HTML5 <video> element with custom poster overlay
 * before playback, desktop click/double-click actions, and mobile double-tap seek zones.
 */
export const VideoCanvas: React.FC<VideoCanvasProps> = React.memo(({
  videoRef,
  sourceUrl,
  posterUrl,
  title,
  subtitles,
  language,
  hasStartedPlayback,
  onPrimaryTap,
  onDoubleClickDesktop,
  onDoubleTapSeek,
}) => {
  const lastTapRef = useRef<{ time: number; zone: 'left' | 'center' | 'right' } | null>(null);
  const singleTapTimerRef = useRef<number | null>(null);

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.changedTouches[0];
    if (!touch) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = rect.width > 0 ? (touch.clientX - rect.left) / rect.width : 0.5;
    const zone: 'left' | 'center' | 'right' =
      relX < 0.3 ? 'left' : relX > 0.7 ? 'right' : 'center';

    const now = Date.now();
    const prev = lastTapRef.current;

    if (prev && now - prev.time < 280 && prev.zone === zone && zone !== 'center') {
      if (singleTapTimerRef.current !== null) {
        window.clearTimeout(singleTapTimerRef.current);
        singleTapTimerRef.current = null;
      }
      lastTapRef.current = null;
      onDoubleTapSeek(zone === 'left' ? 'back' : 'forward');
      return;
    }

    lastTapRef.current = { time: now, zone };
    if (singleTapTimerRef.current !== null) {
      window.clearTimeout(singleTapTimerRef.current);
    }
    singleTapTimerRef.current = window.setTimeout(() => {
      onPrimaryTap();
      singleTapTimerRef.current = null;
    }, 240);
  };

  return (
    <div
      className="absolute inset-0 bg-[#080B09]"
      onClick={onPrimaryTap}
      onDoubleClick={onDoubleClickDesktop}
      onTouchEnd={handleTouchEnd}
    >
      <video
        ref={videoRef}
        src={sourceUrl || undefined}
        poster={posterUrl}
        playsInline
        preload="metadata"
        crossOrigin="anonymous"
        aria-label={title}
        className="h-full w-full object-contain bg-[#080B09]"
      >
        {subtitles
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

      {/* Custom Cinema Poster before active playback begins */}
      {!hasStartedPlayback && posterUrl && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[#080B09]"
        >
          <img
            src={posterUrl}
            alt=""
            className="h-full w-full object-cover opacity-55 transition-opacity duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080B09] via-[#080B09]/45 to-[#080B09]/70" />
        </div>
      )}
    </div>
  );
});

VideoCanvas.displayName = 'VideoCanvas';
