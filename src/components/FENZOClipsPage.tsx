import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AppIcon } from './icons';
import {
  ClipFeedCategory,
  FenzoClip,
  Language,
  MediaItem,
  UserAccount,
} from '../types/streaming';
import { FENZO_CLIPS } from '../data/clips';
import { UI_COPY } from '../i18n/translations';
import { DISCOVER_COPY } from '../features/discover/utils/discoverCopy';
import { DiscoverShareModal } from '../features/discover/components/DiscoverShareModal';
import { ExploreCommentsDrawer } from './ExploreCommentsDrawer';
import { VideoCard } from './VideoCard';
import { ratingsReviewsService } from '../features/ratings-reviews/services/ratingsReviewsService';
import '../features/discover/styles/discover.css';

interface FENZOClipsPageProps {
  catalog: MediaItem[];
  language: Language;
  account: UserAccount;
  watchlist: string[];
  isSuspended?: boolean;
  onToggleWatchlist: (id: string) => void;
  onOpenDetails: (item: MediaItem) => void;
  onPlayFullMovie: (item: MediaItem) => void;
  onShowToast: (msg: string) => void;
}

const EXPLORE_SCROLL_KEY = 'fenzo_explore_scroll_v1';
const CLIPS_LIKED_KEY = 'fenzo_clips_liked_v1';

const DEFAULT_FEED_INDICES: Record<ClipFeedCategory, number> = {
  'for-you': 0,
  trending: 0,
  movies: 0,
  series: 0,
  'new-clips': 0,
};

const VALID_FEEDS: ClipFeedCategory[] = [
  'for-you',
  'trending',
  'movies',
  'series',
  'new-clips',
];

function readSavedExploreState(): {
  activeFeed: ClipFeedCategory;
  feedIndices: Record<ClipFeedCategory, number>;
} {
  if (typeof window === 'undefined') {
    return { activeFeed: 'for-you', feedIndices: { ...DEFAULT_FEED_INDICES } };
  }
  try {
    const raw = window.sessionStorage.getItem(EXPLORE_SCROLL_KEY);
    if (!raw) return { activeFeed: 'for-you', feedIndices: { ...DEFAULT_FEED_INDICES } };
    const parsed = JSON.parse(raw) as {
      activeFeed?: ClipFeedCategory;
      feedIndices?: Partial<Record<ClipFeedCategory, number>>;
    };
    const activeFeed =
      parsed.activeFeed && VALID_FEEDS.includes(parsed.activeFeed)
        ? parsed.activeFeed
        : 'for-you';
    const feedIndices = {
      ...DEFAULT_FEED_INDICES,
      ...(parsed.feedIndices ?? {}),
    };
    return { activeFeed, feedIndices };
  } catch {
    return { activeFeed: 'for-you', feedIndices: { ...DEFAULT_FEED_INDICES } };
  }
}

function readSavedLikes(): Record<string, boolean> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(CLIPS_LIKED_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, boolean>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export const FENZOClipsPage: React.FC<FENZOClipsPageProps> = ({
  catalog,
  language,
  account,
  watchlist,
  isSuspended = false,
  onToggleWatchlist,
  onOpenDetails,
  onPlayFullMovie,
  onShowToast,
}) => {
  const copy = UI_COPY[language].clips;
  const discoverCopy = DISCOVER_COPY[language];
  const prefersReducedMotion = useReducedMotion();

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const navLockRef = useRef(0);
  const dragStartRef = useRef<{ y: number; active: boolean } | null>(null);

  const [initialExploreState] = useState(() => readSavedExploreState());
  const [activeFeed] = useState<ClipFeedCategory>(initialExploreState.activeFeed);
  const [feedIndices, setFeedIndices] = useState<Record<ClipFeedCategory, number>>(
    initialExploreState.feedIndices
  );
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>(() =>
    readSavedLikes()
  );
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [togglePlaySeq, setTogglePlaySeq] = useState(0);
  const [commentsMedia, setCommentsMedia] = useState<MediaItem | null>(null);
  const [shareTarget, setShareTarget] = useState<{
    clip: FenzoClip;
    media: MediaItem;
  } | null>(null);
  const [commentCounts, setCommentCounts] = useState<Record<string, number>>({});

  const [clipRounds, setClipRounds] = useState(10);

  const feedClips = useMemo(() => {
    const base = FENZO_CLIPS;
    const list: FenzoClip[] = [];
    for (let round = 0; round < clipRounds; round++) {
      for (const clip of base) {
        list.push({
          ...clip,
          id: round === 0 ? clip.id : `${clip.id}_inf_${round}`,
          likesCount: clip.likesCount + round * 17,
          sharesCount: clip.sharesCount + round * 5,
        });
      }
    }
    return list;
  }, [clipRounds]);

  const activeIndex = Math.min(
    feedIndices[activeFeed] ?? 0,
    Math.max(0, feedClips.length - 1)
  );

  useEffect(() => {
    if (activeIndex >= feedClips.length - 6) {
      setClipRounds((prev) => Math.min(prev + 10, 300));
    }
  }, [activeIndex, feedClips.length]);

  // Persist active feed + per-feed scroll index across Details navigation
  useEffect(() => {
    try {
      window.sessionStorage.setItem(
        EXPLORE_SCROLL_KEY,
        JSON.stringify({ activeFeed, feedIndices })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [activeFeed, feedIndices]);

  // Persist liked clip IDs across sessions
  useEffect(() => {
    try {
      window.localStorage.setItem(CLIPS_LIKED_KEY, JSON.stringify(likedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [likedIds]);

  // Load real comment/review counts per clip mediaId from ratingsReviewsService
  useEffect(() => {
    let cancelled = false;
    const uniqueMediaIds = Array.from(new Set(FENZO_CLIPS.map((c) => c.mediaId)));

    Promise.all(
      uniqueMediaIds.map(async (mediaId) => {
        try {
          const reviews = await ratingsReviewsService.getReviewsForMovie(mediaId);
          return [mediaId, reviews.length] as const;
        } catch {
          return [mediaId, 0] as const;
        }
      })
    ).then((entries) => {
      if (cancelled) return;
      const next: Record<string, number> = {};
      for (const [id, count] of entries) {
        next[id] = count;
      }
      setCommentCounts(next);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleReviewsUpdated = useCallback((movieId: string, count: number) => {
    setCommentCounts((prev) =>
      prev[movieId] === count ? prev : { ...prev, [movieId]: count }
    );
  }, []);

  const scrollToSlide = useCallback(
    (index: number, behavior: ScrollBehavior = 'smooth') => {
      const clamped = Math.max(0, Math.min(feedClips.length - 1, index));
      const target = slideRefs.current[clamped];
      if (target) {
        target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : behavior, block: 'start' });
      }
      setFeedIndices((prev) => ({ ...prev, [activeFeed]: clamped }));
    },
    [activeFeed, feedClips.length, prefersReducedMotion]
  );

  // Restore saved index cleanly when mounting
  useEffect(() => {
    slideRefs.current = slideRefs.current.slice(0, feedClips.length);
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
  }, [activeFeed, feedClips.length]); // eslint-disable-line react-hooks/exhaustive-deps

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

  // Keyboard navigation (ArrowUp / ArrowDown / M mute / Space play-pause)
  useEffect(() => {
    if (isSuspended || commentsMedia || shareTarget) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        tag === 'BUTTON' ||
        target?.isContentEditable
      ) {
        return;
      }

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        const now = performance.now();
        if (now - navLockRef.current < 320) return;
        navLockRef.current = now;
        scrollToSlide(activeIndex + 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const now = performance.now();
        if (now - navLockRef.current < 320) return;
        navLockRef.current = now;
        scrollToSlide(activeIndex - 1);
      } else if (e.key === ' ' || e.code === 'Space') {
        e.preventDefault();
        setTogglePlaySeq((prev) => prev + 1);
      } else if (e.key.toLowerCase() === 'm') {
        setIsMuted((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, commentsMedia, shareTarget, isSuspended, scrollToSlide]);

  // Desktop discrete wheel snapping preventing accidental multi-skip during transitions
  const handleWheel = useCallback(
    (e: React.WheelEvent<HTMLDivElement>) => {
      if (commentsMedia || shareTarget) return;
      if (Math.abs(e.deltaY) < 28) return;
      const now = performance.now();
      if (now - navLockRef.current < 460) return;
      navLockRef.current = now;

      if (e.deltaY > 0 && activeIndex < feedClips.length - 1) {
        scrollToSlide(activeIndex + 1);
      } else if (e.deltaY < 0 && activeIndex > 0) {
        scrollToSlide(activeIndex - 1);
      }
    },
    [activeIndex, commentsMedia, shareTarget, feedClips.length, scrollToSlide]
  );

  // Desktop mouse-drag vertical navigation support (touch uses native snap scrolling)
  const handlePointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, a, input, textarea, [role="slider"]')) return;
    dragStartRef.current = { y: e.clientY, active: true };
  }, []);

  const handlePointerUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!dragStartRef.current?.active) return;
      const deltaY = e.clientY - dragStartRef.current.y;
      dragStartRef.current = null;
      if (Math.abs(deltaY) < 56) return;
      const now = performance.now();
      if (now - navLockRef.current < 420) return;
      navLockRef.current = now;

      if (deltaY < 0 && activeIndex < feedClips.length - 1) {
        scrollToSlide(activeIndex + 1);
      } else if (deltaY > 0 && activeIndex > 0) {
        scrollToSlide(activeIndex - 1);
      }
    },
    [activeIndex, feedClips.length, scrollToSlide]
  );

  const handleToggleLike = useCallback((clipId: string) => {
    setLikedIds((prev) => ({ ...prev, [clipId]: !prev[clipId] }));
  }, []);

  const resolveMediaForClip = useCallback(
    (clip: FenzoClip): MediaItem =>
      catalog.find((m) => m.id === clip.mediaId) || catalog[0],
    [catalog]
  );

  const handleOpenShareModal = useCallback(
    (clip: FenzoClip) => {
      const media = resolveMediaForClip(clip);
      setShareTarget({ clip, media });
    },
    [resolveMediaForClip]
  );

  return (
    <section
      aria-label={copy.pageTitle}
      className="fenzo-discover-canvas relative h-[calc(100dvh-3.5rem)] md:h-[calc(100dvh-4.625rem)] w-full overflow-hidden"
    >
      {/* 1st Child Div: Desktop Vertical Discovery Navigation Console & Animated Position Counter */}
      <div className="pointer-events-none hidden lg:flex flex-col items-center gap-3 fixed top-1/2 -translate-y-1/2 end-7 z-30">
        <button
          type="button"
          onClick={() => scrollToSlide(activeIndex - 1)}
          disabled={activeIndex === 0}
          aria-label={copy.prevClip}
          className="fenzo-discover-glass pointer-events-auto flex h-11 w-11 items-center justify-center rounded-[14px] text-[#F5F7F5] transition-all duration-200 hover:border-[#70E000]/65 hover:text-[#70E000] active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
        >
          <AppIcon name="ui.chevronUp" size="md" />
        </button>

        {/* Animated Numeric Position Indicator */}
        <div className="fenzo-discover-glass pointer-events-auto flex flex-col items-center gap-2 rounded-[16px] px-3 py-3 select-none">
          <div className="flex items-center gap-1 text-xs font-mono-tabular font-bold">
            <div className="relative h-4 w-5 overflow-hidden text-center text-[#70E000]">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={activeIndex}
                  initial={prefersReducedMotion ? false : { y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { y: -10, opacity: 0 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="block"
                >
                  {String(activeIndex + 1).padStart(2, '0')}
                </motion.span>
              </AnimatePresence>
            </div>
            <span className="text-[#92999A]">/</span>
            <span className="text-[#92999A]">
              {String(Math.max(1, feedClips.length)).padStart(2, '0')}
            </span>
          </div>

          {/* Subtle Vertical Segment Indicator */}
          <div className="flex flex-col items-center gap-1" aria-hidden="true">
            {feedClips.map((c, idx) => {
              const isCurrent = idx === activeIndex;
              return (
                <button
                  key={c.id}
                  type="button"
                  tabIndex={-1}
                  onClick={() => scrollToSlide(idx)}
                  className={`w-1 rounded-full transition-all duration-200 cursor-pointer ${
                    isCurrent
                      ? 'h-4 bg-[#70E000] shadow-[0_0_8px_rgba(112,224,0,0.75)]'
                      : 'h-1.5 bg-white/20 hover:bg-white/45'
                  }`}
                />
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => scrollToSlide(activeIndex + 1)}
          disabled={activeIndex >= feedClips.length - 1}
          aria-label={copy.nextClip}
          className="fenzo-discover-glass pointer-events-auto flex h-11 w-11 items-center justify-center rounded-[14px] text-[#F5F7F5] transition-all duration-200 hover:border-[#70E000]/65 hover:text-[#70E000] active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
        >
          <AppIcon name="ui.chevronDown" size="md" />
        </button>
      </div>

      {/* 2nd Child Div: Subtle Desktop Interaction Hints */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden xl:flex flex-col gap-1 fixed bottom-6 start-8 z-20 text-[11px] font-medium text-[#92999A]"
      >
        <span>{discoverCopy.dragHint}</span>
        <span className="text-[#92999A]/75">{discoverCopy.keyboardHint}</span>
      </div>

      {/* 3rd Child Div: Vertical Snap-Scrolling Discovery Feed */}
      <div
        ref={scrollContainerRef}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          dragStartRef.current = null;
        }}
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
                commentsCount={commentCounts[media.id] ?? 0}
                isInWatchlist={watchlist.includes(media.id)}
                isMuted={isMuted}
                togglePlaySignal={isActive ? togglePlaySeq : 0}
                onToggleLike={() => handleToggleLike(clip.id)}
                onToggleWatchlist={() => onToggleWatchlist(media.id)}
                onOpenComments={() => setCommentsMedia(media)}
                onShare={() => handleOpenShareModal(clip)}
                onOpenDetails={() => onOpenDetails(media)}
                onWatchFull={() => onPlayFullMovie(media)}
                onToggleMute={() => setIsMuted((prev) => !prev)}
                onUnmuteFromHint={() => setIsMuted(false)}
              />
            </div>
          );
        })}
      </div>

      {/* Comments Drawer synced with Movie Details */}
      <ExploreCommentsDrawer
        media={commentsMedia}
        language={language}
        account={account}
        onClose={() => setCommentsMedia(null)}
        onReviewsUpdated={handleReviewsUpdated}
      />

      {/* Refined Share Modal */}
      <DiscoverShareModal
        clip={shareTarget?.clip ?? null}
        media={shareTarget?.media ?? null}
        language={language}
        onClose={() => setShareTarget(null)}
        onShowToast={onShowToast}
      />
    </section>
  );
};
