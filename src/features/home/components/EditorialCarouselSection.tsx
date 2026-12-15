import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { isRtlLanguage, Language } from '../../../types/streaming';
import { MagneticButton } from '../../../components/ui/MagneticButton';
import { preloadAdjacentImages } from '../../../utils/imageCache';
import {
  ResponsiveVisibleCards,
  useInfiniteCarousel,
} from '../../../components/InfiniteCarousel/useInfiniteCarousel';
import '../../../components/InfiniteCarousel/InfiniteCinematicCarousel.css';
import { HOME_REDESIGN_COPY } from '../utils/homeCopy';

export interface EditorialCarouselRenderMeta {
  isActive: boolean;
  isClone: boolean;
  isDragging: boolean;
  logicalIndex: number;
}

export type EditorialSectionTone =
  | 'editorial'
  | 'continue'
  | 'personalized'
  | 'trending'
  | 'releases'
  | 'originals'
  | 'series'
  | 'genres'
  | 'topRated'
  | 'hiddenGems'
  | 'upcoming'
  | 'cast'
  | 'collections';

export interface EditorialCarouselSectionProps<T> {
  id?: string;
  indexLabel?: string;
  totalSectionsLabel?: string;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  count?: number;
  countUnit?: string;
  tone?: EditorialSectionTone;
  showChapterDivider?: boolean;
  items: T[];
  language: Language;
  renderItem: (
    item: T,
    index: number,
    meta: EditorialCarouselRenderMeta
  ) => React.ReactNode;
  getItemKey?: (item: T, index: number) => string;
  getItemImageUrl?: (item: T) => string | undefined;
  onItemActivate?: (item: T, index: number) => void;
  visibleCards?: ResponsiveVisibleCards;
  gap?: number;
  speed?: number;
  loop?: boolean;
  autoPlay?: boolean | number;
  showProgress?: boolean;
  showEdgeFades?: boolean;
  actionLabel?: string;
  actionIcon?: React.ReactNode;
  onActionClick?: () => void;
  identityExtraSlot?: React.ReactNode;
  emptySlot?: React.ReactNode;
  className?: string;
}

const LABELS: Record<
  Language,
  {
    previous: string;
    next: string;
    carouselHint: string;
    of: string;
    signature: string;
    chapter: string;
  }
> = {
  fa: {
    previous: 'اسلاید قبلی',
    next: 'اسلاید بعدی',
    carouselHint: 'برای پیمایش از کلیدهای جهت‌دار، کشیدن موس یا لمس استفاده کنید',
    of: 'از',
    signature: 'تحریریه FENZO',
    chapter: 'فصل',
  },
  ar: {
    previous: 'الشريحة السابقة',
    next: 'الشريحة التالية',
    carouselHint: 'استخدم الأسهم أو السحب بالماوس أو اللمس للتنقل',
    of: 'من',
    signature: 'تحرير FENZO',
    chapter: 'فصل',
  },
  en: {
    previous: 'Previous slide',
    next: 'Next slide',
    carouselHint: 'Use arrow keys, drag, or swipe to browse titles',
    of: 'of',
    signature: 'FENZO EDITORIAL',
    chapter: 'CH',
  },
};

const DEFAULT_EDITORIAL_VISIBLE_CARDS: ResponsiveVisibleCards = {
  base: 2,
  sm: 3,
  md: 3,
  lg: 4,
  xl: 5,
  xxl: 6,
  xxxl: 7,
};

export function EditorialCarouselSection<T>({
  id,
  indexLabel,
  totalSectionsLabel,
  eyebrow,
  title,
  subtitle,
  count,
  countUnit,
  tone = 'editorial',
  showChapterDivider = true,
  items,
  language,
  renderItem,
  getItemKey,
  getItemImageUrl,
  onItemActivate,
  visibleCards = DEFAULT_EDITORIAL_VISIBLE_CARDS,
  gap = 16,
  speed = 1,
  loop = false,
  autoPlay = false,
  showProgress = true,
  showEdgeFades = false,
  actionLabel,
  actionIcon,
  onActionClick,
  identityExtraSlot,
  emptySlot,
  className = '',
}: EditorialCarouselSectionProps<T>) {
  const isRtl = isRtlLanguage(language);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const generatedHeadingId = useId();
  const headingId = id ? `${id}-heading` : generatedHeadingId;
  const copy = LABELS[language];
  const homeCopy = HOME_REDESIGN_COPY[language];
  const DirectionalArrow = isRtl ? ArrowLeft : ArrowRight;
  const sectionRef = useRef<HTMLElement>(null);
  const [isNearViewport, setIsNearViewport] = useState(false);

  const {
    viewportRef,
    trackRef,
    progressFillRef,
    isDragging,
    isInfinite,
    activeIndex,
    visibleCount,
    cardWidth,
    gapPx,
    stepPx,
    anchorCycle,
    windowStartSlot,
    windowEndSlot,
    totalSlots,
    canStepPrev,
    canStepNext,
    stepBy,
    goToIndex,
    handlePointerDown,
    handleClickCapture,
    handleKeyDown,
    handleFocusCapture,
    handleBlurCapture,
    handleMouseEnter,
    handleMouseLeave,
  } = useInfiniteCarousel({
    itemCount: items.length,
    isRtl,
    loop: loop && items.length > 3,
    visibleCards,
    gap,
    speed,
    autoPlay,
    reducedMotion: prefersReducedMotion,
    breakpointSource: 'window',
    onActivateIndex: (idx) => {
      const target = items[idx];
      if (target && onItemActivate) {
        onItemActivate(target, idx);
      }
    },
  });

  const renderedSlots = useMemo(() => {
    if (items.length === 0 || totalSlots === 0) return [];
    const safeStart = Math.max(0, Math.min(totalSlots - 1, windowStartSlot));
    const safeEnd = Math.max(safeStart, Math.min(totalSlots - 1, windowEndSlot));
    const slots: Array<{
      slotIndex: number;
      cycleIndex: number;
      logicalIndex: number;
      item: T;
      isClone: boolean;
      key: string;
    }> = [];

    for (let slotIndex = safeStart; slotIndex <= safeEnd; slotIndex++) {
      const cycleIndex = Math.floor(slotIndex / items.length);
      const logicalIndex = slotIndex % items.length;
      const item = items[logicalIndex];
      const baseKey = getItemKey ? getItemKey(item, logicalIndex) : String(logicalIndex);
      const isClone = cycleIndex !== anchorCycle;

      slots.push({
        slotIndex,
        cycleIndex,
        logicalIndex,
        item,
        isClone,
        key: `${cycleIndex}-${baseKey}`,
      });
    }

    return slots;
  }, [items, totalSlots, windowStartSlot, windowEndSlot, getItemKey, anchorCycle]);

  const leadingPaddingPx = windowStartSlot * stepPx;
  const trailingPaddingPx = Math.max(0, (totalSlots - 1 - windowEndSlot) * stepPx);
  const hasMultiple = items.length > 1;
  const resolvedCount = typeof count === 'number' ? count : items.length;
  const signatureText = eyebrow || copy.signature;
  const isBoldTone =
    tone === 'trending' || tone === 'originals' || tone === 'collections';

  const handleProgressBarClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!hasMultiple) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const relX = e.clientX - rect.left;
    const rawRatio = Math.min(1, Math.max(0, relX / rect.width));
    const ratio = isRtl ? 1 - rawRatio : rawRatio;
    const maxStepIdx = isInfinite
      ? items.length - 1
      : Math.max(0, items.length - Math.floor(visibleCount));
    const targetIdx = Math.min(
      items.length - 1,
      Math.max(0, Math.round(ratio * maxStepIdx))
    );
    goToIndex(targetIdx);
  };

  const itemImageUrls = useMemo(() => {
    if (!getItemImageUrl) return [];
    return items.map((item) => getItemImageUrl(item));
  }, [items, getItemImageUrl]);

  useEffect(() => {
    if (isNearViewport || itemImageUrls.length === 0) return;
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setIsNearViewport(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsNearViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: '320px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [isNearViewport, itemImageUrls.length]);

  useEffect(() => {
    if (!isNearViewport || itemImageUrls.length === 0) return;
    preloadAdjacentImages(itemImageUrls, activeIndex, visibleCount, 2);
  }, [isNearViewport, itemImageUrls, activeIndex, visibleCount]);

  return (
    <section
      ref={sectionRef}
      id={id}
      data-editorial-tone={tone}
      aria-labelledby={headingId}
      className={`fenzo-carousel-root fenzo-shell scroll-mt-24 ${className}`}
      onFocusCapture={handleFocusCapture}
      onBlurCapture={handleBlurCapture}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Editorial Chapter Separator */}
      {showChapterDivider && (
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="mb-6 sm:mb-7 flex items-center gap-3"
        >
          {indexLabel && (
            <span className="text-[10px] font-mono-tabular font-bold tracking-[0.22em] text-[#4FAD00] dark:text-[#70E000]/85 uppercase shrink-0">
              {copy.chapter} {indexLabel}
            </span>
          )}
          <div className="fenzo-chapter-rule flex-1" aria-hidden="true" />
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-[216px_minmax(0,1fr)] lg:grid-cols-[252px_minmax(0,1fr)] xl:grid-cols-[280px_minmax(0,1fr)] 2xl:grid-cols-[312px_minmax(0,1fr)] gap-5 md:gap-7 lg:gap-9 2xl:gap-11 items-stretch">
        {/* COLUMN A — CINEMATIC EDITORIAL IDENTITY PANEL */}
        <div className="fenzo-editorial-identity relative flex flex-col justify-between gap-4 md:gap-6 py-2 md:py-4 md:pe-6 lg:pe-8 md:border-e md:border-black/[0.08] dark:md:border-white/[0.09]">
          {/* Subtle Architectural Corner Hairlines */}
          <span
            aria-hidden="true"
            className="hidden md:block pointer-events-none absolute top-0 start-0 h-4 w-4 border-t border-s border-[#70E000]/45 rounded-ss-sm"
          />

          {/* Large Sculpted Background Numeral */}
          {indexLabel && (
            <motion.span
              aria-hidden="true"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="fenzo-editorial-watermark hidden md:block absolute top-1 end-5 lg:end-7 text-[68px] lg:text-[84px] font-black select-none"
            >
              {indexLabel}
            </motion.span>
          )}

          {/* Editorial Signature, Typographic Title & Supporting Copy (Staggered Reveal) */}
          <div className="relative z-10 space-y-3 text-start">
            {/* 1. Index + Signature Row */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-wrap items-center gap-2 text-[10.5px] font-bold tracking-[0.14em]"
            >
              {indexLabel && (
                <span className="font-mono-tabular text-[#4FAD00] dark:text-[#70E000]">
                  {indexLabel}
                  {totalSectionsLabel ? (
                    <span className="text-[#52555E] dark:text-[#92999A]/70 font-semibold">
                      {' '}
                      / {totalSectionsLabel}
                    </span>
                  ) : null}
                </span>
              )}

              <motion.span
                aria-hidden="true"
                initial={prefersReducedMotion ? false : { scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="h-[1.5px] w-6 origin-left rtl:origin-right rounded-full bg-gradient-to-r from-[#70E000] to-[#70E000]/20 shrink-0"
              />

              <span className="text-[#52555E] dark:text-[#B6BCBE] uppercase truncate max-w-[19ch]">
                {signatureText}
              </span>
            </motion.div>

            {/* 2. Large Editorial Headline */}
            <motion.h2
              id={headingId}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.48, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
              className={`font-black leading-[1.18] tracking-tight text-[#101114] dark:text-[#F5F7F5] text-balance ${
                isBoldTone
                  ? 'text-2xl sm:text-[26px] md:text-[25px] lg:text-[30px] xl:text-[34px]'
                  : 'text-xl sm:text-2xl md:text-[23px] lg:text-[28px] xl:text-[31px]'
              }`}
            >
              {title}
            </motion.h2>

            {/* 3. Descriptive Copy & Optional Count */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.48, delay: 0.13, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-2"
            >
              {subtitle && (
                <p className="text-xs sm:text-[13px] text-[#52555E] dark:text-[#9CA3A5] leading-[1.68] max-w-[32ch]">
                  {subtitle}
                </p>
              )}

              {resolvedCount > 0 && (
                <div className="inline-flex items-center gap-1.5 text-[11px] font-mono-tabular font-semibold text-[#52555E] dark:text-[#92999A]">
                  <span
                    aria-hidden="true"
                    className="h-1 w-1 rounded-full bg-[#70E000]/80"
                  />
                  <span>
                    {resolvedCount} {countUnit ?? homeCopy.titlesUnit}
                  </span>
                </div>
              )}
            </motion.div>

            {identityExtraSlot && <div className="pt-1">{identityExtraSlot}</div>}
          </div>

          {/* Distinctive Circular FENZO Controls & Subtle Explore Action */}
          {(hasMultiple || (actionLabel && onActionClick)) && (
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.44, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 flex flex-wrap md:flex-col items-center md:items-start justify-between gap-3.5 pt-2 md:pt-4 md:border-t md:border-black/[0.07] dark:md:border-white/[0.08]"
            >
              {hasMultiple && (
                <span
                  aria-live="polite"
                  className="inline-flex items-center text-[11px] font-mono-tabular font-semibold text-[#52555E] dark:text-[#92999A]"
                >
                  <span className="text-[#4FAD00] dark:text-[#70E000] font-bold">
                    {String(activeIndex + 1).padStart(2, '0')}
                  </span>
                  <span className="mx-1 opacity-40">/</span>
                  <span>{String(items.length).padStart(2, '0')}</span>
                </span>
              )}

              {actionLabel && onActionClick && (
                <button
                  type="button"
                  onClick={onActionClick}
                  className="group/explore relative inline-flex items-center gap-2 py-1 text-xs font-extrabold text-[#101114] dark:text-[#F5F7F5] hover:text-[#4FAD00] dark:hover:text-[#70E000] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#70E000] rounded-sm"
                >
                  {actionIcon}
                  <span>{actionLabel}</span>
                  <DirectionalArrow
                    className="h-3.5 w-3.5 text-[#4FAD00] dark:text-[#70E000] transition-transform duration-200 group-hover/explore:translate-x-1 rtl:group-hover/explore:-translate-x-1"
                    aria-hidden="true"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 inset-inline-start-0 h-[1.5px] w-full origin-left rtl:origin-right scale-x-35 bg-[#70E000]/70 transition-transform duration-300 group-hover/explore:scale-x-100"
                  />
                </button>
              )}
            </motion.div>
          )}
        </div>

        {/* COLUMN B — CINEMATIC CONTENT CAROUSEL */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.52, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="min-w-0 flex flex-col justify-center"
        >
          {items.length === 0 ? (
            emptySlot ?? null
          ) : (
            <>
              <div className="relative">
                {showEdgeFades && (
                  <>
                    {canStepPrev && (
                      <span aria-hidden="true" className="fenzo-carousel-fade-start" />
                    )}
                    {canStepNext && (
                      <span aria-hidden="true" className="fenzo-carousel-fade-end" />
                    )}
                  </>
                )}

                {hasMultiple && (
                  <>
                    <div
                      className={`absolute top-[44%] -translate-y-1/2 start-2 sm:start-3 z-30 transition-all duration-200 ${
                        canStepPrev
                          ? 'opacity-100 scale-100'
                          : 'opacity-0 scale-90 pointer-events-none'
                      }`}
                    >
                      <MagneticButton
                        variant="custom"
                        magneticStrength="subtle"
                        maxOffset={4}
                        magneticRadius={12}
                        disabled={!canStepPrev}
                        onClick={() => stepBy(-1)}
                        aria-label={`${copy.previous} — ${title}`}
                        className="fenzo-editorial-nav-btn group/nav backdrop-blur-md shadow-[0_12px_28px_-6px_rgba(0,0,0,0.85)]"
                      >
                        {isRtl ? (
                          <ChevronRight
                            className="h-4 w-4 transition-transform duration-200 group-hover/nav:translate-x-0.5"
                            aria-hidden="true"
                          />
                        ) : (
                          <ChevronLeft
                            className="h-4 w-4 transition-transform duration-200 group-hover/nav:-translate-x-0.5"
                            aria-hidden="true"
                          />
                        )}
                      </MagneticButton>
                    </div>

                    <div
                      className={`absolute top-[44%] -translate-y-1/2 end-2 sm:end-3 z-30 transition-all duration-200 ${
                        canStepNext
                          ? 'opacity-100 scale-100'
                          : 'opacity-0 scale-90 pointer-events-none'
                      }`}
                    >
                      <MagneticButton
                        variant="custom"
                        magneticStrength="subtle"
                        maxOffset={4}
                        magneticRadius={12}
                        disabled={!canStepNext}
                        onClick={() => stepBy(1)}
                        aria-label={`${copy.next} — ${title}`}
                        className="fenzo-editorial-nav-btn group/nav backdrop-blur-md shadow-[0_12px_28px_-6px_rgba(0,0,0,0.85)]"
                      >
                        {isRtl ? (
                          <ChevronLeft
                            className="h-4 w-4 transition-transform duration-200 group-hover/nav:-translate-x-0.5"
                            aria-hidden="true"
                          />
                        ) : (
                          <ChevronRight
                            className="h-4 w-4 transition-transform duration-200 group-hover/nav:translate-x-0.5"
                            aria-hidden="true"
                          />
                        )}
                      </MagneticButton>
                    </div>
                  </>
                )}

                <div
                  ref={viewportRef}
                  role="region"
                  aria-roledescription="carousel"
                  aria-label={`${title}. ${copy.carouselHint}`}
                  tabIndex={0}
                  onPointerDown={handlePointerDown}
                  onClickCapture={handleClickCapture}
                  onKeyDown={handleKeyDown}
                  className={`fenzo-carousel-viewport pt-3 pb-4 -mt-1.5 ${
                    isDragging ? 'is-dragging' : ''
                  }`}
                >
                  <div
                    ref={trackRef}
                    dir={isRtl ? 'rtl' : 'ltr'}
                    className="fenzo-carousel-track"
                    style={{
                      gap: `${gapPx}px`,
                      paddingInlineStart:
                        leadingPaddingPx > 0 ? `${leadingPaddingPx}px` : undefined,
                      paddingInlineEnd:
                        trailingPaddingPx > 0 ? `${trailingPaddingPx}px` : undefined,
                    }}
                  >
                    {renderedSlots.map((slot) => {
                      const isActive = !slot.isClone && slot.logicalIndex === activeIndex;
                      return (
                        <div
                          key={slot.key}
                          aria-hidden={slot.isClone || undefined}
                          data-carousel-slot={slot.logicalIndex}
                          data-active={isActive ? 'true' : undefined}
                          className="fenzo-carousel-slide transition-[filter,transform] duration-300"
                          style={{ width: `${cardWidth}px` }}
                        >
                          {renderItem(slot.item, slot.logicalIndex, {
                            isActive,
                            isClone: slot.isClone,
                            isDragging,
                            logicalIndex: slot.logicalIndex,
                          })}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {showProgress && hasMultiple && (
                <div className="mt-0.5">
                  <div
                    role="slider"
                    tabIndex={-1}
                    aria-label={`${title} ${activeIndex + 1} ${copy.of} ${items.length}`}
                    aria-valuemin={1}
                    aria-valuemax={items.length}
                    aria-valuenow={activeIndex + 1}
                    onClick={handleProgressBarClick}
                    className="py-1.5 cursor-pointer group"
                  >
                    <div className="fenzo-carousel-progress-track">
                      <div
                        ref={progressFillRef}
                        className="fenzo-carousel-progress-fill transition-opacity duration-200 group-hover:opacity-100 opacity-90"
                      />
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </motion.div>
      </div>
    </section>
  );
}
