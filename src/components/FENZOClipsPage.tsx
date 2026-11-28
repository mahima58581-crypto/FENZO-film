import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import {
  ClipFeedCategory,
  FenzoClip,
  Language,
  MediaItem,
  tText,
} from '../types/streaming';
import { FENZO_CLIPS } from '../data/clips';
import { UI_COPY } from '../i18n/translations';
import { ClipsNavigation } from './ClipsNavigation';
import { VideoCard } from './VideoCard';

interface FENZOClipsPageProps {
  catalog: MediaItem[];
  language: Language;
  watchlist: string[];
  isSuspended?: boolean;
  onToggleWatchlist: (id: string) => void;
  onOpenDetails: (item: MediaItem) => void;
  onPlayFullMovie: (item: MediaItem) => void;
  onShowToast: (msg: string) => void;
}

export const FENZOClipsPage: React.FC<FENZOClipsPageProps> = ({
  catalog,
  language,
  watchlist,
  isSuspended = false,
  onToggleWatchlist,
  onOpenDetails,
  onPlayFullMovie,
  onShowToast,
}) => {
  const copy = UI_COPY[language].clips;
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const wheelLockRef = useRef(0);

  const [activeFeed, setActiveFeed] = useState<ClipFeedCategory>('for-you');
  const [feedIndices, setFeedIndices] = useState<Record<ClipFeedCategory, number>>({
    'for-you': 0,
    trending: 0,
    movies: 0,
    series: 0,
    'new-clips': 0,
  });
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [isMuted, setIsMuted] = useState<boolean>(true);

  const feedClips = useMemo(
    () => FENZO_CLIPS.filter((c) => c.feedCategories.includes(activeFeed)),
    [activeFeed]
  );

  const activeIndex = Math.min(
    feedIndices[activeFeed] ?? 0,
    Math.max(0, feedClips.length - 1)
  );

  const scrollToSlide = useCallback((index: number, behavior: ScrollBehavior = 'smooth') => {
    const clamped = Math.max(0, Math.min(feedClips.length - 1, index));
    const target = slideRefs.current[clamped];
    if (target) {
      target.scrollIntoView({ behavior, block: 'start' });
    }
    setFeedIndices((prev) => ({ ...prev, [activeFeed]: clamped }));
  }, [activeFeed, feedClips.length]);

  // Restore saved index cleanly when switching between discovery feeds
  useEffect(() => {
    const savedIndex = Math.min(
      feedIndices[activeFeed] ?? 0,
      Math.max(0, feedClips.length - 1)
    );
    const id = window.requestAnimationFrame(() => {
      const target = slideRefs.current[savedIndex];
      if (target) {
        target.scrollIntoView({ behavior: 'auto', block: 'start' });
      }
    });
    return () => window.cancelAnimationFrame(id);
  }, [activeFeed]); // eslint-disable-line react-hooks/exhaustive-deps

  // Track which vertical slide occupies the viewport via IntersectionObserver
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
            const idxAttr = entry.target.getAttribute('data-clip-index');
            if (idxAttr !== null) {
              const parsed = Number(idxAttr);
              if (!Number.isNaN(parsed)) {
                setFeedIndices((prev) =>
                  prev[activeFeed] === parsed ? prev : { ...prev, [activeFeed]: parsed }
                );
              }
            }
          }
        }
      },
      { root: container, threshold: 0.6 }
    );

    slideRefs.current.forEach((node) => {
      if (node) observer.observe(node);
    });

    return () => observer.disconnect();
  }, [activeFeed, feedClips]);

  // Keyboard navigation (ArrowUp / ArrowDown / M mute)
  useEffect(() => {
    if (isSuspended) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        scrollToSlide(activeIndex + 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        scrollToSlide(activeIndex - 1);
      } else if (e.key.toLowerCase() === 'm') {
        setIsMuted((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, isSuspended, scrollToSlide]);

  // Desktop discrete wheel snapping so scrolling moves smoothly one clip at a time
  const handleWheel = useCallback(
    (e: React.WheelEvent<HTMLDivElement>) => {
      if (Math.abs(e.deltaY) < 28) return;
      const now = performance.now();
      if (now - wheelLockRef.current < 420) return;
      wheelLockRef.current = now;

      if (e.deltaY > 0 && activeIndex < feedClips.length - 1) {
        scrollToSlide(activeIndex + 1);
      } else if (e.deltaY < 0 && activeIndex > 0) {
        scrollToSlide(activeIndex - 1);
      }
    },
    [activeIndex, feedClips.length, scrollToSlide]
  );

  const handleToggleLike = useCallback((clipId: string) => {
    setLikedIds((prev) => ({ ...prev, [clipId]: !prev[clipId] }));
  }, []);

  const handleShareClip = useCallback(
    async (clip: FenzoClip) => {
      const clipTitle = tText(clip.title, language);
      const shareUrl = `${window.location.origin}/#clip-${clip.id}`;

      if (navigator.share) {
        try {
          await navigator.share({
            title: clipTitle,
            text: tText(clip.description, language),
            url: shareUrl,
          });
          return;
        } catch {
          // Fall through to clipboard copy if user dismissed native share
        }
      }

      try {
        await navigator.clipboard?.writeText(shareUrl);
      } catch {
        // Ignore clipboard errors in restricted frames
      }
      onShowToast(`${clipTitle} · ${copy.shareCopied}`);
    },
    [copy.shareCopied, language, onShowToast]
  );

  const resolveMediaForClip = useCallback(
    (clip: FenzoClip): MediaItem =>
      catalog.find((m) => m.id === clip.mediaId) || catalog[0],
    [catalog]
  );

  return (
    <section
      aria-label={copy.pageTitle}
      className="relative h-[calc(100dvh-3.5rem)] md:h-[calc(100dvh-4.625rem)] w-full overflow-hidden bg-[#050B16]"
    >
      {/* Floating Discovery Feed Header */}
      <div className="pointer-events-none absolute inset-x-0 top-3 sm:top-4 z-30 px-3 sm:px-6">
        <ClipsNavigation
          activeFeed={activeFeed}
          language={language}
          onSelectFeed={(nextFeed) => setActiveFeed(nextFeed)}
        />
      </div>

      {/* Desktop Theater Up / Down Navigation Controls & Counter */}
      <div className="pointer-events-none hidden lg:flex flex-col items-center gap-3 fixed top-1/2 -translate-y-1/2 end-8 z-30">
        <button
          type="button"
          onClick={() => scrollToSlide(activeIndex - 1)}
          disabled={activeIndex === 0}
          aria-label={copy.prevClip}
          className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#081A38]/85 text-[#F8FAFC] hover:bg-[#FFD000] hover:text-[#081A38] disabled:opacity-30 disabled:pointer-events-none ring-1 ring-[#12366A] backdrop-blur-md transition-colors cursor-pointer"
        >
          <ChevronUp className="h-5 w-5" />
        </button>

        <span className="text-xs font-mono-tabular text-[#FFD000] select-none">
          {String(activeIndex + 1).padStart(2, '0')} / {String(feedClips.length).padStart(2, '0')}
        </span>

        <button
          type="button"
          onClick={() => scrollToSlide(activeIndex + 1)}
          disabled={activeIndex >= feedClips.length - 1}
          aria-label={copy.nextClip}
          className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#081A38]/85 text-[#F8FAFC] hover:bg-[#FFD000] hover:text-[#081A38] disabled:opacity-30 disabled:pointer-events-none ring-1 ring-[#12366A] backdrop-blur-md transition-colors cursor-pointer"
        >
          <ChevronDown className="h-5 w-5" />
        </button>
      </div>

      {/* Subtle Desktop Interaction Hints */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden xl:flex flex-col gap-1 absolute bottom-6 start-8 z-20 text-xs text-[#A9B6CA]/80"
      >
        <span>{copy.swipeHint}</span>
        <span>{copy.tapHint}</span>
      </div>

      {/* Vertical Snap-Scrolling Reel Feed */}
      <div
        ref={scrollContainerRef}
        onWheel={handleWheel}
        className="h-full w-full overflow-y-scroll snap-y snap-mandatory no-scrollbar scroll-smooth"
      >
        {feedClips.map((clip, index) => {
          const media = resolveMediaForClip(clip);
          const isActive = index === activeIndex && !isSuspended;
          const isNearActive = Math.abs(index - activeIndex) <= 1;

          return (
            <div
              key={`${activeFeed}-${clip.id}`}
              ref={(el) => {
                slideRefs.current[index] = el;
              }}
              data-clip-index={index}
              className="h-full w-full shrink-0 snap-start snap-always"
            >
              <VideoCard
                clip={clip}
                media={media}
                language={language}
                isActive={isActive}
                isNearActive={isNearActive}
                isLiked={Boolean(likedIds[clip.id])}
                isInWatchlist={watchlist.includes(media.id)}
                isMuted={isMuted}
                onToggleLike={() => handleToggleLike(clip.id)}
                onToggleWatchlist={() => onToggleWatchlist(media.id)}
                onShare={() => handleShareClip(clip)}
                onOpenDetails={() => onOpenDetails(media)}
                onWatchFull={() => onPlayFullMovie(media)}
                onToggleMute={() => setIsMuted((prev) => !prev)}
                onUnmuteFromHint={() => setIsMuted(false)}
              />
            </div>
          );
        })}
      </div>
    </section>
  );
};
