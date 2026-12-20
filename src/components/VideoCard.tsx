import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { AppIcon } from './icons';
import { FenzoHexagonLoader } from './loading';
import { FenzoClip, Language, MediaItem, tText } from '../types/streaming';
import { GENRE_LABELS, UI_COPY } from '../i18n/translations';
import { DISCOVER_COPY } from '../features/discover/utils/discoverCopy';
import { useInteractivePlanCard } from '../features/membership/components/plans/useInteractivePlanCard';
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
  commentsCount: number;
  isInWatchlist: boolean;
  isMuted: boolean;
  togglePlaySignal?: number;
  onToggleLike: () => void;
  onToggleWatchlist: () => void;
  onOpenComments: () => void;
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
  commentsCount,
  isInWatchlist,
  isMuted,
  togglePlaySignal = 0,
  onToggleLike,
  onToggleWatchlist,
  onOpenComments,
  onShare,
  onOpenDetails,
  onWatchFull,
  onToggleMute,
  onUnmuteFromHint,
}) => {
  const copy = UI_COPY[language].clips;
  const discoverCopy = DISCOVER_COPY[language];
  const prefersReducedMotion = useReducedMotion();

  const {
    cardRef,
    canHoverDesktop,
    isHovered,
    glareX,
    glareY,
    parallaxX,
    parallaxY,
    bind,
  } = useInteractivePlanCard({
    tiltStrength: 1.6,
    parallaxStrength: 7,
  });

  const [progress, setProgress] = useState({
    currentTime: 0,
    duration: clip.durationSeconds,
    bufferedPct: 100,
  });
  const [seekSignal, setSeekSignal] = useState<{ seq: number; seconds: number } | null>(null);
  const [localPlaySignal, setLocalPlaySignal] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [hasVideoStream, setHasVideoStream] = useState(
    Boolean(clip.videoUrl && clip.videoUrl.trim().length > 0 && !clip.isDemoContent)
  );
  const [thumbError, setThumbError] = useState(false);
  const [isLaunching, setIsLaunching] = useState(false);
  const [ctaOffset, setCtaOffset] = useState({ x: 0, y: 0 });

  const launchTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setThumbError(false);
    setIsLaunching(false);
  }, [clip.id, media.id]);

  useEffect(() => {
    return () => {
      if (launchTimerRef.current) window.clearTimeout(launchTimerRef.current);
    };
  }, []);

  const handleProgressUpdate = useCallback(
    (currentTime: number, duration: number, bufferedPct: number) => {
      setProgress({ currentTime, duration, bufferedPct });
    },
    []
  );

  const handleSeek = useCallback((targetSeconds: number) => {
    setSeekSignal((prev) => ({ seq: (prev?.seq ?? 0) + 1, seconds: targetSeconds }));
  }, []);

  const handleLaunchFullMovie = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (isLaunching) return;
      setIsLaunching(true);
      if (launchTimerRef.current) window.clearTimeout(launchTimerRef.current);
      launchTimerRef.current = window.setTimeout(() => {
        setIsLaunching(false);
        onWatchFull();
      }, 190);
    },
    [isLaunching, onWatchFull]
  );

  const handleCtaMouseMove = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      if (!canHoverDesktop || prefersReducedMotion) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 8;
      const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 6;
      setCtaOffset({ x: dx, y: dy });
    },
    [canHoverDesktop, prefersReducedMotion]
  );

  const kindLabel = copy.kinds[clip.clipKind];
  const typeLabel = media.type === 'series' ? copy.typeSeries : copy.typeMovie;
  const genreNames = media.genres
    .slice(0, 2)
    .map((g) => GENRE_LABELS[g]?.[language] ?? g)
    .join(' · ');

  const seriesSeasonLabel =
    clip.episodeLabel
      ? tText(clip.episodeLabel, language)
      : media.type === 'series' && media.seasons?.[0]
        ? `${language === 'fa' ? 'فصل' : language === 'ar' ? 'الموسم' : 'S'}${media.seasons[0].seasonNumber}`
        : null;

  const descriptionText =
    tText(clip.description, language) || tText(media.synopsis, language);

  return (
    <div className="relative flex h-full w-full items-center justify-center md:px-10 md:py-4">
      {/* Desktop Ambient Cinema Backdrop matching active artwork */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden md:block absolute inset-0 overflow-hidden"
      >
        {isNearActive && !thumbError && (
          <img
            src={clip.posterImage}
            alt=""
            className="h-full w-full object-cover opacity-22 blur-3xl scale-110 transition-opacity duration-700"
          />
        )}
        <div className="absolute inset-0 bg-[#F4F6F5]/86 dark:bg-[#0B0D0E]/86" />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 42% 56% at 50% 50%, rgba(112, 224, 0, 0.06) 0%, rgba(11, 13, 14, 0) 72%)',
          }}
        />
      </div>

      {/* Centered Vertical Stage + Adjacent Desktop Action Rail */}
      <div className="relative z-10 flex h-full w-full items-center justify-center md:gap-5 lg:gap-7">
        {/* Main Cinematic Vertical Media Card */}
        <motion.article
          ref={cardRef}
          {...bind}
          animate={
            prefersReducedMotion
              ? { opacity: 1 }
              : {
                  opacity: isActive ? 1 : 0.72,
                  scale: isActive ? 1 : 0.965,
                }
          }
          transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
          className="fenzo-discover-card relative h-full w-full md:h-[min(calc(100dvh-118px),820px)] md:w-auto md:aspect-[9/16] md:rounded-[26px] overflow-hidden"
        >
          {/* Media Layer */}
          <VerticalVideoPlayer
            clip={clip}
            language={language}
            isActive={isActive}
            isNearActive={isNearActive}
            isMuted={isMuted}
            parallaxX={isHovered ? parallaxX : 0}
            parallaxY={isHovered ? parallaxY : 0}
            onUnmuteHintClick={onUnmuteFromHint}
            onProgressUpdate={handleProgressUpdate}
            seekToSignal={seekSignal}
            togglePlaySignal={togglePlaySignal + localPlaySignal}
            onPlaybackStateChange={setIsPaused}
            onHasVideoStreamChange={setHasVideoStream}
          />

          {/* Subtle Desktop Cursor-Following Reflection */}
          {canHoverDesktop && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[4] transition-opacity duration-300"
              style={{
                opacity: isHovered ? 1 : 0,
                background: `radial-gradient(circle 280px at ${glareX}% ${glareY}%, rgba(112, 224, 0, 0.11), rgba(245, 247, 245, 0.04) 40%, transparent 72%)`,
              }}
            />
          )}

          {/* Upper Editorial Header Strip — unboxed typographic hierarchy */}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-2 px-4 pt-3.5 sm:px-5 sm:pt-4 text-[11px] font-medium text-[#555E58] dark:text-[#92999A]">
            <div className="flex items-center gap-1.5 min-w-0 truncate">
              <span className="text-[#141815]/90 dark:text-[#F5F7F5]/90 font-semibold truncate">
                {tText(clip.creatorSource, language)}
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0 font-mono-tabular">
              <span className="text-[#2D6200] dark:text-[#70E000] font-semibold">
                {hasVideoStream ? discoverCopy.videoPreviewLabel : discoverCopy.editorialPosterNote}
              </span>
              <span aria-hidden="true">·</span>
              <span>{media.quality}</span>
            </div>
          </div>

          {/* Lower Editorial Information Scrim + Metadata + Primary CTA */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-col justify-end bg-gradient-to-t from-[#0B0D0E] via-[#0B0D0E]/90 to-transparent pt-32 px-4 pb-6 md:px-5 md:pt-28 md:pb-5">
            <div className="flex items-end justify-between gap-3">
              <motion.div
                key={`${clip.id}-${isActive ? 'active' : 'idle'}`}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="pointer-events-auto min-w-0 flex-1 space-y-2.5 text-start"
              >
                {/* Compact Poster + Metadata + Prominent Title */}
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenDetails();
                    }}
                    aria-label={tText(media.title, language)}
                    className="relative h-16 w-11 shrink-0 overflow-hidden rounded-[9px] border border-[#111412]/15 dark:border-white/15 bg-white dark:bg-[#181C1E] shadow-lg transition-transform duration-200 hover:scale-[1.03] hover:border-[#70E000]/60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#70E000]"
                  >
                    {!thumbError ? (
                      <img
                        src={media.poster}
                        alt={tText(media.title, language)}
                        referrerPolicy="no-referrer"
                        onError={() => setThumbError(true)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[#555E58] dark:text-[#92999A]">
                        <AppIcon name="nav.movies" size="xs" />
                      </div>
                    )}
                  </button>

                  <div className="min-w-0 flex-1 space-y-1">
                    {/* Unboxed Typographic Metadata + Signature Green Rating */}
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-medium">
                      <span className="font-bold text-[#2D6200] dark:text-[#70E000]">{typeLabel}</span>
                      <span aria-hidden="true" className="text-[#555E58]/60 dark:text-[#92999A]/60">·</span>
                      <span className="text-[#141815]/90 dark:text-[#F5F7F5]/90">{kindLabel}</span>
                      <span aria-hidden="true" className="text-[#555E58]/60 dark:text-[#92999A]/60">·</span>
                      <span className="font-mono-tabular text-[#555E58] dark:text-[#92999A]">{media.year}</span>
                      <span aria-hidden="true" className="text-[#555E58]/60 dark:text-[#92999A]/60">·</span>
                      <span className="inline-flex items-center gap-1 font-mono-tabular font-bold text-[#2D6200] dark:text-[#70E000]">
                        <AppIcon name="media.rating" size={12} filled className="text-[#2D6200] dark:text-[#70E000]" />
                        <span>{media.imdbScore}</span>
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenDetails();
                      }}
                      className="block text-start group cursor-pointer focus-visible:outline-none"
                    >
                      <h2 className="text-lg sm:text-xl font-black tracking-tight text-[#141815] dark:text-[#F5F7F5] group-hover:text-[#2D6200] dark:group-hover:text-[#70E000] transition-colors line-clamp-1 text-balance">
                        {tText(media.title, language)}
                      </h2>
                    </button>

                    <div className="flex flex-wrap items-center gap-x-1.5 text-[11px] font-medium text-[#555E58] dark:text-[#92999A] truncate">
                      {genreNames && <span>{genreNames}</span>}
                      {seriesSeasonLabel && (
                        <>
                          {genreNames && <span aria-hidden="true">·</span>}
                          <span className="text-[#141815]/85 dark:text-[#F5F7F5]/85">{seriesSeasonLabel}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Editorial Synopsis */}
                <p className="text-xs sm:text-[13px] text-[#141815]/85 dark:text-[#F5F7F5]/85 line-clamp-2 leading-relaxed max-w-[38ch]">
                  {descriptionText}
                </p>

                {/* Primary Emerald CTA — تماشای کامل */}
                <div className="pt-0.5 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleLaunchFullMovie}
                    onMouseMove={handleCtaMouseMove}
                    onMouseLeave={() => setCtaOffset({ x: 0, y: 0 })}
                    style={
                      prefersReducedMotion
                        ? undefined
                        : { transform: `translate3d(${ctaOffset.x}px, ${ctaOffset.y}px, 0)` }
                    }
                    className="fenzo-discover-cta inline-flex min-h-[40px] items-center justify-center gap-2 rounded-[12px] px-4 py-2 text-xs sm:text-[13px] font-black cursor-pointer whitespace-nowrap"
                  >
                    {isLaunching ? (
                      <FenzoHexagonLoader size="xs" showLabel={false} showDots={false} />
                    ) : (
                      <AppIcon name="media.play" size="xs" filled stateMotion="play" />
                    )}
                    <span>{isLaunching ? discoverCopy.openingPlayer : copy.watchFull}</span>
                  </button>
                </div>
              </motion.div>

              {/* Mobile Action Rail Spacer inside card so bottom text doesn't collide with mobile rail */}
              <div className="w-14 shrink-0 md:hidden" aria-hidden="true" />
            </div>

            {/* Real Playback Progress Bar — rendered strictly when actual video stream exists */}
            {hasVideoStream && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="pointer-events-auto mt-3.5 flex items-center gap-2.5"
              >
                <button
                  type="button"
                  onClick={() => setLocalPlaySignal((prev) => prev + 1)}
                  aria-label={isPaused ? copy.playVideo : copy.pauseVideo}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-white/95 dark:bg-[#181C1E]/95 text-[#141815] dark:text-[#F5F7F5] border border-[#111412]/12 dark:border-white/12 hover:border-[#70E000]/65 hover:text-[#2D6200] dark:hover:text-[#70E000] transition-colors cursor-pointer"
                >
                  {isPaused ? (
                    <AppIcon name="player.play" size={14} filled stateMotion="play" className="ms-0.5" />
                  ) : (
                    <AppIcon name="player.pause" size={14} filled stateMotion="play" />
                  )}
                </button>
                <div className="flex-1 min-w-0">
                  <VideoProgress
                    currentTime={progress.currentTime}
                    duration={progress.duration}
                    bufferedPercent={progress.bufferedPct}
                    onSeek={handleSeek}
                  />
                </div>
              </div>
            )}
          </div>
        </motion.article>

        {/* Responsive Cinematic Action Rail: floats bottom-end on mobile, sits cleanly beside card on tablet/desktop */}
        <div className="pointer-events-auto absolute bottom-20 end-3 z-20 md:static md:self-end md:pb-5">
          <VideoControls
            language={language}
            isLiked={isLiked}
            likesCount={clip.likesCount}
            commentsCount={commentsCount}
            isInWatchlist={isInWatchlist}
            isMuted={isMuted}
            hasVideoAudio={hasVideoStream}
            onToggleLike={onToggleLike}
            onToggleWatchlist={onToggleWatchlist}
            onOpenComments={onOpenComments}
            onShare={onShare}
            onOpenDetails={onOpenDetails}
            onToggleMute={onToggleMute}
          />
        </div>
      </div>
    </div>
  );
};
