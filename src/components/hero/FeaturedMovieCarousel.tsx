import React, { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { Language, tText } from '../../types/streaming';
import { MediaImage } from '../MediaImage';
import { AppIcon } from '../icons';
import {
  HeroEntry,
  HeroScheduleDay,
  HERO_COPY,
  formatPadIndex,
} from './heroScheduleData';

interface FeaturedMovieCarouselProps {
  todayEntries: HeroEntry[];
  tomorrowEntries: HeroEntry[];
  activeDay: HeroScheduleDay;
  activeMediaId: string;
  language: Language;
  prefersReducedMotion: boolean | null;
  onSelectEntry: (entry: HeroEntry) => void;
  onSelectDay: (day: HeroScheduleDay) => void;
}

export const FeaturedMovieCarousel: React.FC<FeaturedMovieCarouselProps> = ({
  todayEntries,
  tomorrowEntries,
  activeDay,
  activeMediaId,
  language,
  prefersReducedMotion,
  onSelectEntry,
  onSelectDay,
}) => {
  const copy = HERO_COPY[language];
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    const key = `${activeDay}:${activeMediaId}`;
    const targetEl = cardRefs.current[key];
    const container = scrollContainerRef.current;
    if (!targetEl || !container) return;

    const containerRect = container.getBoundingClientRect();
    const cardRect = targetEl.getBoundingClientRect();

    // Scroll horizontally inside the carousel only if active card falls near/outside horizontal bounds
    if (cardRect.left < containerRect.left + 8 || cardRect.right > containerRect.right - 8) {
      const cardCenterRelativeToContainer =
        cardRect.left - containerRect.left + cardRect.width / 2;
      const containerCenter = containerRect.width / 2;
      const scrollDelta = cardCenterRelativeToContainer - containerCenter;

      container.scrollBy({
        left: scrollDelta,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    }
  }, [activeDay, activeMediaId, prefersReducedMotion]);

  const renderCard = (entry: HeroEntry, indexOffset: number) => {
    const isSelected =
      activeDay === entry.day && activeMediaId === entry.media.id;
    const titleText = tText(entry.media.title, language);

    const subLabel =
      entry.media.type === 'series'
        ? `${entry.media.seasons?.length || 1} ${copy.seasonsLabel}`
        : `${entry.media.year}`;

    return (
      <motion.div
        key={`${entry.day}:${entry.media.id}`}
        initial={
          prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }
        }
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: prefersReducedMotion ? 0.01 : 0.36,
          delay: prefersReducedMotion ? 0 : Math.min(indexOffset * 0.04, 0.25),
          ease: [0.16, 1, 0.3, 1],
        }}
        className="flex flex-col items-start gap-1.5 shrink-0"
      >
        {/* Sequence Number above Card */}
        <span
          className={`font-mono-tabular text-[11px] font-semibold tracking-wider transition-colors duration-200 ${
            isSelected ? 'text-[#2D6200] dark:text-[#70E000]' : 'text-[#555E58]/80 dark:text-[#A0A4AB]/80'
          }`}
        >
          {formatPadIndex(entry.dayIndex)}
        </span>

        {/* Vertical Poster Card */}
        <button
          ref={(el) => {
            cardRefs.current[`${entry.day}:${entry.media.id}`] = el;
          }}
          type="button"
          onClick={() => onSelectEntry(entry)}
          aria-pressed={isSelected}
          aria-label={titleText}
          className={`group relative w-[124px] sm:w-[138px] xl:w-[152px] aspect-[2/3] overflow-hidden rounded-[8px] bg-[#E5E9E6] dark:bg-[#24272D] text-start transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#70E000] ${
            isSelected
              ? '-translate-y-1.5 scale-[1.03] ring-[1.5px] ring-[#70E000] shadow-[0_18px_36px_-10px_rgba(112,224,0,0.38)]'
              : 'border border-[#111412]/10 dark:border-white/10 opacity-82 hover:opacity-100 hover:-translate-y-1 hover:scale-[1.02] hover:border-[#70E000]/60 shadow-[0_14px_30px_-14px_rgba(16,17,20,0.9)]'
          }`}
        >
          <MediaImage
            src={entry.media.poster}
            alt={titleText}
            contentId={entry.media.id}
            titleFallback={titleText}
            loading={indexOffset < 5 ? 'eager' : 'lazy'}
            fetchPriority={isSelected ? 'high' : 'auto'}
            sizes="(max-width: 640px) 124px, 152px"
            className="h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
          />

          {/* Subtle Dark Gradient over Poster */}
          <div
            aria-hidden="true"
            className={`absolute inset-0 transition-opacity duration-300 ${
              isSelected
                ? 'bg-gradient-to-t from-[#17191D] via-[#17191D]/35 to-transparent opacity-92'
                : 'bg-gradient-to-t from-white dark:from-[#17191D] via-[#17191D]/45 to-[#17191D]/15 opacity-95 group-hover:opacity-85'
            }`}
          />

          {/* Subtle Top Green Indicator Rim when Selected */}
          {isSelected && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-[#70E000]"
            />
          )}

          {/* Bottom Card Title & Meta */}
          <div className="absolute inset-x-0 bottom-0 p-2.5 sm:p-3">
            <h3
              className={`text-xs sm:text-[13px] font-bold leading-snug line-clamp-2 transition-colors duration-200 ${
                isSelected
                  ? 'text-[#141815] dark:text-[#F5F5F5]'
                  : 'text-[#141815]/90 dark:text-[#F5F5F5]/90 group-hover:text-[#141815] dark:group-hover:text-[#F5F5F5]'
              }`}
            >
              {titleText}
            </h3>
            <div className="mt-1 flex items-center justify-between gap-1 text-[10px] font-mono-tabular text-[#555E58] dark:text-[#A0A4AB]">
              <span>{subLabel}</span>
              <span className={`inline-flex items-center gap-1 ${isSelected ? 'text-[#2D6200] dark:text-[#70E000] font-semibold' : ''}`}>
                <AppIcon name="media.rating" size={10} filled />
                <span>{entry.media.imdbScore}</span>
              </span>
            </div>
          </div>
        </button>
      </motion.div>
    );
  };

  return (
    <div
      ref={scrollContainerRef}
      className="flex items-end gap-4 sm:gap-5 overflow-x-auto no-scrollbar pb-2 pt-3 px-1 snap-x snap-mandatory"
    >
      {/* Group 1: امروز (Today) */}
      <div className="flex flex-col gap-2.5 shrink-0">
        <button
          type="button"
          onClick={() => onSelectDay('today')}
          className="group inline-flex items-center gap-2 self-start cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#70E000] rounded"
        >
          <span
            className={`h-2 w-2 rounded-full transition-all duration-200 ${
              activeDay === 'today'
                ? 'bg-[#70E000] shadow-[0_0_10px_rgba(112,224,0,0.85)]'
                : 'bg-[#A0A4AB]/50 group-hover:bg-[#F5F5F5]'
            }`}
          />
          <span
            className={`text-xs font-semibold tracking-wide transition-colors ${
              activeDay === 'today'
                ? 'text-[#141815] dark:text-[#F5F5F5]'
                : 'text-[#555E58] dark:text-[#A0A4AB] group-hover:text-[#141815] dark:group-hover:text-[#F5F5F5]'
            }`}
          >
            {copy.today}
          </span>
        </button>

        <div className="flex items-end gap-3 sm:gap-3.5">
          {todayEntries.map((entry, idx) => renderCard(entry, idx))}
        </div>
      </div>

      {/* Vertical Timeline Rail Separating Today and Tomorrow */}
      <div
        aria-hidden="true"
        className="flex flex-col items-center self-stretch shrink-0 pt-1 pb-1"
      >
        <span
          className={`h-2 w-2 rounded-full transition-colors duration-300 ${
            activeDay === 'tomorrow'
              ? 'bg-[#70E000] shadow-[0_0_10px_rgba(112,224,0,0.85)]'
              : 'bg-white/25'
          }`}
        />
        <span className="mt-1.5 flex-1 w-px bg-gradient-to-b from-white/25 via-white/12 to-transparent" />
      </div>

      {/* Group 2: فردا (Tomorrow) */}
      <div className="flex flex-col gap-2.5 shrink-0">
        <button
          type="button"
          onClick={() => onSelectDay('tomorrow')}
          className="group inline-flex items-center gap-2 self-start cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#70E000] rounded"
        >
          <span
            className={`h-2 w-2 rounded-full transition-all duration-200 ${
              activeDay === 'tomorrow'
                ? 'bg-[#70E000] shadow-[0_0_10px_rgba(112,224,0,0.85)]'
                : 'bg-[#A0A4AB]/50 group-hover:bg-[#F5F5F5]'
            }`}
          />
          <span
            className={`text-xs font-semibold tracking-wide transition-colors ${
              activeDay === 'tomorrow'
                ? 'text-[#141815] dark:text-[#F5F5F5]'
                : 'text-[#555E58] dark:text-[#A0A4AB] group-hover:text-[#141815] dark:group-hover:text-[#F5F5F5]'
            }`}
          >
            {copy.tomorrow}
          </span>
        </button>

        <div className="flex items-end gap-3 sm:gap-3.5">
          {tomorrowEntries.map((entry, idx) =>
            renderCard(entry, todayEntries.length + idx)
          )}
        </div>
      </div>
    </div>
  );
};
