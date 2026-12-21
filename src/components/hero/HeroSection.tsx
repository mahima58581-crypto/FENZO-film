import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion, useScroll, useTransform } from 'motion/react';
import { Language, MediaItem, isRtlLanguage, tText } from '../../types/streaming';
import { RatingSystemId } from '../../features/content-rating/models/contentRatingModel';
import { HeroBackground } from './HeroBackground';
import { FeaturedMovieInfo } from './FeaturedMovieInfo';
import { HeroActionButtons } from './HeroActionButtons';
import { HeroNavigation } from './HeroNavigation';
import { SingleCardHeroSlot } from './SingleCardHeroSlot';
import { FenzoLightPass } from './FenzoLightPass';
import { MobileHeroCoverflow } from './MobileHeroCoverflow';
import {
  HeroEntry,
  buildHeroScheduleEntries,
} from './heroScheduleData';

const AUTO_ADVANCE_MS = 10000;

export interface HeroSectionProps {
  catalog: MediaItem[];
  language: Language;
  ratingSystem?: RatingSystemId;
  watchlist?: string[];
  onPlay: (item: MediaItem) => void;
  onOpenDetails: (item: MediaItem) => void;
  onToggleWatchlist?: (id: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  catalog,
  language,
  ratingSystem = 'US',
  watchlist = [],
  onPlay,
  onOpenDetails,
  onToggleWatchlist,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const isRtl = isRtlLanguage(language);
  const heroRef = useRef<HTMLElement>(null);
  const touchStartXRef = useRef<number | null>(null);
  const didSwipeRef = useRef(false);

  const { allEntries } = useMemo(
    () => buildHeroScheduleEntries(catalog),
    [catalog]
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isInViewport, setIsInViewport] = useState(true);

  const safeIndex =
    allEntries.length > 0 ? ((activeIndex % allEntries.length) + allEntries.length) % allEntries.length : 0;
  const activeEntry: HeroEntry | undefined = allEntries[safeIndex];

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const backgroundY = useTransform(scrollYProgress, [0, 1], ['0%', '15%']);
  const backgroundScale = useTransform(scrollYProgress, [0, 1], [1, 1.05]);

  useEffect(() => {
    const el = heroRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInViewport(entry.isIntersecting);
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const goNext = useCallback(() => {
    if (allEntries.length <= 1) return;
    setActiveIndex((prev) => (prev + 1) % allEntries.length);
  }, [allEntries.length]);

  const goPrev = useCallback(() => {
    if (allEntries.length <= 1) return;
    setActiveIndex((prev) => (prev - 1 + allEntries.length) % allEntries.length);
  }, [allEntries.length]);

  useEffect(() => {
    if (allEntries.length <= 1 || isPaused || !isInViewport || prefersReducedMotion) return;
    const timer = window.setInterval(goNext, AUTO_ADVANCE_MS);
    return () => window.clearInterval(timer);
  }, [allEntries.length, goNext, isPaused, isInViewport, prefersReducedMotion]);

  if (!activeEntry) return null;

  const activeEntryKey = `${activeEntry.day}:${activeEntry.media.id}`;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      if (isRtl) goNext();
      else goPrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      if (isRtl) goPrev();
      else goNext();
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    didSwipeRef.current = false;
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    if (touchStartXRef.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const delta = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(delta) < 48) return;
    didSwipeRef.current = true;
    if (delta > 0) {
      if (isRtl) goNext();
      else goPrev();
    } else {
      if (isRtl) goPrev();
      else goNext();
    }
  };

  const handleHeroCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (didSwipeRef.current) {
      didSwipeRef.current = false;
      return;
    }
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, a, [role="button"], [data-hero-interactive="true"]')) {
      return;
    }
    onOpenDetails(activeEntry.media);
  };

  return (
    <section
      ref={heroRef}
      tabIndex={0}
      aria-label={tText(activeEntry.media.title, language)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      onKeyDown={handleKeyDown}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative -mt-14 md:-mt-[74px] w-full min-h-[100dvh] md:h-[100dvh] md:min-h-[680px] overflow-hidden bg-[#101114] focus:outline-none"
    >
      {/* Dedicated Mobile Cinematic Coverflow Hero (< md) */}
      <MobileHeroCoverflow
        entries={allEntries}
        activeIndex={safeIndex}
        catalog={catalog}
        language={language}
        watchlist={watchlist}
        prefersReducedMotion={prefersReducedMotion}
        onSelectIndex={setActiveIndex}
        onPrev={goPrev}
        onNext={goNext}
        onPlay={onPlay}
        onOpenDetails={onOpenDetails}
        onToggleWatchlist={onToggleWatchlist}
      />

      {/* Existing Desktop Hero — Preserved Pixel-for-Pixel (md+) */}
      <div
        onClick={handleHeroCanvasClick}
        className="hidden md:flex relative w-full h-full md:min-h-[680px] flex-col justify-end cursor-pointer"
      >
        <HeroBackground
          activeMedia={activeEntry.media}
          language={language}
          prefersReducedMotion={prefersReducedMotion}
          backgroundY={backgroundY}
          backgroundScale={backgroundScale}
        />

        <FenzoLightPass triggerKey={activeEntryKey} prefersReducedMotion={prefersReducedMotion} />

        <div
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="relative z-10 w-full px-3 sm:px-5 lg:px-6 pt-24 sm:pt-28 pb-8 sm:pb-12 lg:pb-14"
        >
          <div className="w-full grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_auto] items-end justify-between gap-8 lg:gap-12 pt-12 sm:pt-16 lg:pt-20">
            <div className="space-y-5 sm:space-y-6 max-w-2xl">
              <FeaturedMovieInfo
                media={activeEntry.media}
                activeDay={activeEntry.day}
                dayIndex={activeEntry.dayIndex}
                language={language}
                ratingSystem={ratingSystem}
                prefersReducedMotion={prefersReducedMotion}
                onSelectTitle={() => onOpenDetails(activeEntry.media)}
              />

              <HeroActionButtons
                language={language}
                onWatchOnline={() => onPlay(activeEntry.media)}
                onViewDetails={() => onOpenDetails(activeEntry.media)}
              />
            </div>

            <div className="flex items-end justify-center lg:justify-end">
              <SingleCardHeroSlot
                activeEntry={activeEntry}
                language={language}
                prefersReducedMotion={prefersReducedMotion}
                onSelectEntry={(entry) => onOpenDetails(entry.media)}
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => setIsPaused(false)}
              />
            </div>
          </div>

          <div className="pt-6 sm:pt-8 w-full flex justify-center">
            <HeroNavigation
              language={language}
              activeKey={activeEntryKey}
              autoAdvanceMs={AUTO_ADVANCE_MS}
              isPaused={isPaused}
              prefersReducedMotion={prefersReducedMotion}
              onPrev={goPrev}
              onNext={goNext}
            />
          </div>
        </div>
      </div>
    </section>
  );
};
