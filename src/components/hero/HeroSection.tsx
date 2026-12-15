import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion, useScroll, useTransform } from 'motion/react';
import { Language, MediaItem, isRtlLanguage, tText } from '../../types/streaming';
import { RatingSystemId } from '../../features/content-rating/models/contentRatingModel';
import { HeroBackground } from './HeroBackground';
import { FeaturedMovieInfo } from './FeaturedMovieInfo';
import { HeroActionButtons } from './HeroActionButtons';
import { HeroNavigation } from './HeroNavigation';
import { SingleCardHeroSlot } from './SingleCardHeroSlot';
import {
  HeroEntry,
  buildHeroScheduleEntries,
} from './heroScheduleData';

const AUTO_ADVANCE_MS = 10000;

export interface HeroSectionProps {
  catalog: MediaItem[];
  language: Language;
  ratingSystem?: RatingSystemId;
  onPlay: (item: MediaItem) => void;
  onOpenDetails: (item: MediaItem) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  catalog,
  language,
  ratingSystem = 'US',
  onPlay,
  onOpenDetails,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const isRtl = isRtlLanguage(language);
  const heroRef = useRef<HTMLElement>(null);
  const touchStartXRef = useRef<number | null>(null);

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
  const backgroundY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const backgroundScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.07]);

  // Track viewport visibility to pause auto-advance when scrolled past hero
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

  // Smooth Auto-Advance paused while hovering, interacting, or when hero is off-screen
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
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    if (touchStartXRef.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const delta = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(delta) < 48) return;
    if (delta > 0) {
      if (isRtl) goNext();
      else goPrev();
    } else {
      if (isRtl) goPrev();
      else goNext();
    }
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
      className="relative -mt-14 md:-mt-[74px] w-full h-[100dvh] min-h-[680px] sm:min-h-[740px] lg:min-h-[820px] overflow-hidden bg-[#17191D] focus:outline-none"
    >
      <div className="relative w-full h-full min-h-[100dvh] flex flex-col justify-end">
        {/* Full-Bleed Cinema Backdrop & Layered Gradients */}
        <HeroBackground
          activeMedia={activeEntry.media}
          language={language}
          prefersReducedMotion={prefersReducedMotion}
          backgroundY={backgroundY}
          backgroundScale={backgroundScale}
        />

        {/* Hero Content Container */}
        <div className="relative z-10 fenzo-shell w-full pt-24 sm:pt-28 lg:pt-32 pb-10 sm:pb-14 lg:pb-16 xl:pb-20">
          {/* Main Asymmetric Grid: Start Side (Info + CTAs) | End Side (Poster Card) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 items-end gap-8 lg:gap-12 w-full">
            {/* Start Column (Right in Persian RTL) */}
            <div className="lg:col-span-5 space-y-5 min-w-0">
              <FeaturedMovieInfo
                media={activeEntry.media}
                activeDay={activeEntry.day}
                dayIndex={activeEntry.dayIndex}
                language={language}
                ratingSystem={ratingSystem}
                prefersReducedMotion={prefersReducedMotion}
                onSelectTitle={() => onOpenDetails(activeEntry.media)}
              />

              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <HeroActionButtons
                  language={language}
                  onWatchOnline={() => onOpenDetails(activeEntry.media)}
                />

                <div className="lg:hidden">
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

            {/* End Column (Left in Persian RTL): Desktop Navigation + Floating Vertical Poster Cards */}
            <div className="lg:col-span-7 min-w-0 flex flex-col gap-4">
              <SingleCardHeroSlot
                activeEntry={activeEntry}
                language={language}
                prefersReducedMotion={prefersReducedMotion}
                onSelectEntry={(entry) => onOpenDetails(entry.media)}
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => setIsPaused(false)}
              />

              <div className="hidden lg:flex items-center justify-between gap-4 pt-1">
                <HeroNavigation
                  language={language}
                  activeKey={activeEntryKey}
                  autoAdvanceMs={AUTO_ADVANCE_MS}
                  isPaused={isPaused}
                  prefersReducedMotion={prefersReducedMotion}
                  onPrev={goPrev}
                  onNext={goNext}
                />
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] bg-[#70E000]/15 hover:bg-[#70E000]/25 border border-[#70E000]/30 hover:border-[#70E000]/60 backdrop-blur-md shadow-[0_8px_24px_-6px_rgba(112,224,0,0.2)] transition-all duration-300 font-mono-tabular text-xs font-medium text-[#A0A4AB]">
                  <span className="text-[#70E000] font-bold">
                    {String(safeIndex + 1).padStart(2, '0')}
                  </span>
                  <span className="text-white/25">/</span>
                  <span>{String(allEntries.length).padStart(2, '0')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
