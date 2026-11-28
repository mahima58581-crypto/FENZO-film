import React, { useCallback, useState } from 'react';
import { FenzoClip, Language, MediaItem, tText } from '../types/streaming';
import { UI_COPY } from '../i18n/translations';
import { VerticalVideoPlayer } from './VerticalVideoPlayer';
import { VideoControls } from './VideoControls';
import { VideoProgress } from './VideoProgress';

interface VideoCardProps {
  clip: FenzoClip;
  media: MediaItem;
  language: Language;
  isActive: boolean;
  isNearActive: boolean;
  isLiked: boolean;
  isInWatchlist: boolean;
  isMuted: boolean;
  onToggleLike: () => void;
  onToggleWatchlist: () => void;
  onShare: () => void;
  onOpenDetails: () => void;
  onWatchFull: () => void;
  onToggleMute: () => void;
  onUnmuteFromHint: () => void;
}

export const VideoCard: React.FC<VideoCardProps> = ({
  clip,
  media,
  language,
  isActive,
  isNearActive,
  isLiked,
  isInWatchlist,
  isMuted,
  onToggleLike,
  onToggleWatchlist,
  onShare,
  onOpenDetails,
  onWatchFull,
  onToggleMute,
  onUnmuteFromHint,
}) => {
  const copy = UI_COPY[language].clips;
  const [progress, setProgress] = useState({
    currentTime: 0,
    duration: clip.durationSeconds,
    bufferedPct: 100,
  });
  const [seekSignal, setSeekSignal] = useState<{ seq: number; seconds: number } | null>(null);

  const handleProgressUpdate = useCallback(
    (currentTime: number, duration: number, bufferedPct: number) => {
      setProgress({ currentTime, duration, bufferedPct });
    },
    []
  );

  const handleSeek = useCallback((targetSeconds: number) => {
    setSeekSignal((prev) => ({ seq: (prev?.seq ?? 0) + 1, seconds: targetSeconds }));
  }, []);

  const kindLabel = copy.kinds[clip.clipKind];

  return (
    <div className="relative flex h-full w-full items-center justify-center md:py-4">
      {/* Desktop Ambient Cinema Glow matching active clip */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden md:block absolute inset-0 overflow-hidden"
      >
        {isNearActive && (
          <img
            src={clip.posterImage}
            alt=""
            className="h-full w-full object-cover opacity-18 blur-3xl scale-110 transition-opacity duration-700"
          />
        )}
        <div className="absolute inset-0 bg-[#050B16]/78" />
      </div>

      {/* 9:16 Vertical Stage: full-screen on mobile, theater-framed 9:16 on tablet/desktop */}
      <article className="relative z-10 h-full w-full md:h-[min(calc(100dvh-138px),780px)] md:w-auto md:aspect-[9/16] md:rounded-3xl overflow-hidden bg-[#050B16] md:ring-1 md:ring-[#12366A] md:shadow-[0_32px_90px_-18px_rgba(5,11,22,0.95)]">
        <VerticalVideoPlayer
          clip={clip}
          language={language}
          isActive={isActive}
          isNearActive={isNearActive}
          isMuted={isMuted}
          onUnmuteHintClick={onUnmuteFromHint}
          onProgressUpdate={handleProgressUpdate}
          seekToSignal={seekSignal}
        />

        {/* Controls + Info + Progress Overlay */}
        <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-end p-4 pb-20 md:p-5 md:pb-5">
          <div className="flex items-end justify-between gap-3">
            {/* Bottom-Start Metadata Block */}
            <div className="pointer-events-auto min-w-0 flex-1 space-y-1.5 text-start">
              <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-[#FFD000]">
                <span>{kindLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">{clip.durationSeconds}s</span>
                {clip.episodeLabel && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#F8FAFC]">{tText(clip.episodeLabel, language)}</span>
                  </>
                )}
                {clip.isDemoContent && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#A9B6CA]">{copy.demoLabel}</span>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenDetails();
                }}
                className="block text-start group cursor-pointer focus-visible:outline-none"
              >
                <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#F8FAFC] group-hover:text-[#FFD000] transition-colors line-clamp-2 drop-shadow">
                  {tText(clip.title, language)}
                </h2>
              </button>

              <p className="text-xs font-medium text-[#A9B6CA] truncate">
                {tText(clip.creatorSource, language)}
              </p>

              <p className="text-xs sm:text-sm text-[#F8FAFC]/88 line-clamp-2 leading-relaxed max-w-[34ch]">
                {tText(clip.description, language)}
              </p>
            </div>

            {/* Bottom-End Interactive Rail */}
            <div className="pointer-events-auto shrink-0">
              <VideoControls
                language={language}
                media={media}
                isLiked={isLiked}
                likesCount={clip.likesCount}
                isInWatchlist={isInWatchlist}
                isMuted={isMuted}
                onToggleLike={onToggleLike}
                onToggleWatchlist={onToggleWatchlist}
                onShare={onShare}
                onOpenDetails={onOpenDetails}
                onWatchFull={onWatchFull}
                onToggleMute={onToggleMute}
              />
            </div>
          </div>

          <div className="pointer-events-auto mt-3">
            <VideoProgress
              currentTime={progress.currentTime}
              duration={progress.duration}
              bufferedPercent={progress.bufferedPct}
              onSeek={handleSeek}
            />
          </div>
        </div>
      </article>
    </div>
  );
};
