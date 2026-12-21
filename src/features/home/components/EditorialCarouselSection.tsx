import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { AppIcon, FenzoIconName } from '../../../components/icons';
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
  showSignature?: boolean;
  title: string;
  subtitle?: string;
  count?: number;
  countUnit?: string;
  showCount?: boolean;
  tone?: EditorialSectionTone;
  identityLayout?: 'editorial' | 'centered-spotlight';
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
  mobileSplitLayout?: boolean;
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
  showSignature = true,
  title,
  subtitle,
  count,
  countUnit,
  showCount = true,
  tone = 'editorial',
  identityLayout = 'editorial',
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
  mobileSplitLayout = true,
  className = '',
}: EditorialCarouselSectionProps<T>) {
  const isRtl = isRtlLanguage(language);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const generatedHeadingId = useId();
  const headingId = id ? `${id}-heading` : generatedHeadingId;
  const copy = LABELS[language];
  const homeCopy = HOME_REDESIGN_COPY[language];
  const directionalArrowName: FenzoIconName = isRtl ? 'ui.back' : 'ui.forward';
  const sectionRef = useRef<HTMLElement>(null);
  const identityRef = useRef<HTMLDivElement>(null);
  const [isNearViewport, setIsNearViewport] = useState(false);

  const { scrollYProgress } = useScroll({
    target: identityRef,
    offset: ['start end', 'end start'],
  });
  const spotlightWatermarkY = useTransform(scrollYProgress, [0, 1], [14, -14]);
  const spotlightContentY = useTransform(scrollYProgress, [0, 1], [10, -10]);
  const spotlightDriftX = useTransform(
    scrollYProgress,
    [0, 1],
    isRtl ? [12, -10] : [-12, 10]
  );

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

      <div
        className={`grid ${
          mobileSplitLayout
            ? 'grid-cols-[106px_minmax(0,1fr)] sm:grid-cols-[152px_minmax(0,1fr)] md:grid-cols-[216px_minmax(0,1fr)] lg:grid-cols-[252px_minmax(0,1fr)] xl:grid-cols-[280px_minmax(0,1fr)] 2xl:grid-cols-[312px_minmax(0,1fr)] gap-2.5 sm:gap-4 md:gap-7 lg:gap-9 2xl:gap-11'
            : 'grid-cols-1 md:grid-cols-[216px_minmax(0,1fr)] lg:grid-cols-[252px_minmax(0,1fr)] xl:grid-cols-[280px_minmax(0,1fr)] 2xl:grid-cols-[312px_minmax(0,1fr)] gap-5 md:gap-7 lg:gap-9 2xl:gap-11'
        } items-stretch`}
      >
        {/* COLUMN A — CLEAN TRANSLUCENT FLOATING DIRECTIONAL TITLE BLOCK */}
        <motion.div
          ref={identityRef}
          initial={
            prefersReducedMotion
              ? false
              : { opacity: 0, x: isRtl ? 28 : -28, y: 12 }
          }
          whileInView={{ opacity: 1, x: 0, y: 0 }}
          viewport={{ once: true, amount: 0.22 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className={`fenzo-trending-identity group/identity relative flex flex-col items-center justify-center text-center ${
            mobileSplitLayout
              ? 'px-2 py-2.5 sm:px-4 sm:py-4 md:px-6 md:py-6 rounded-2xl md:rounded-[20px]'
              : 'px-5 py-5 sm:px-6 sm:py-6'
          }`}
        >
          {/* Floating Content Stack Drifting Gently Toward Cards on Scroll */}
          <motion.div
            style={
              prefersReducedMotion
                ? undefined
                : { y: spotlightContentY, x: spotlightDriftX }
            }
            className={`relative z-10 flex w-full flex-col items-center justify-center text-center ${
              mobileSplitLayout ? 'gap-1.5 sm:gap-2.5 md:gap-3' : 'gap-3'
            }`}
          >
            {/* 1. Complete, Crystal-Clear Sculpted Numeral with Scroll & Hover Kinetic Animation */}
            {indexLabel && (
              <motion.div
                initial={
                  prefersReducedMotion
                    ? false
                    : { opacity: 0, scale: 0.72, y: 16 }
                }
                whileInView={{ opacity: 1, scale: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.58, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col items-center justify-center gap-0.5 md:gap-1 select-none"
              >
                <motion.span
                  style={
                    prefersReducedMotion
                      ? undefined
                      : { y: spotlightWatermarkY }
                  }
                  className={`fenzo-trending-watermark block font-black transition-transform duration-500 group-hover/identity:scale-110 group-hover/identity:translate-x-1.5 rtl:group-hover/identity:-translate-x-1.5 ${
                    mobileSplitLayout
                      ? 'text-[30px] sm:text-[42px] md:text-[60px] lg:text-[68px] leading-none'
                      : 'text-[52px] sm:text-[60px] lg:text-[68px]'
                  }`}
                >
                  {indexLabel}
                </motion.span>
                {totalSectionsLabel && (
                  <span
                    className={`font-mono-tabular font-bold text-[#4FAD00] dark:text-[#70E000] ${
                      mobileSplitLayout
                        ? 'text-[9px] sm:text-[10px] md:text-[11px] tracking-[0.12em] md:tracking-[0.2em]'
                        : 'text-[11px] tracking-[0.2em]'
                    }`}
                  >
                    {indexLabel}
                    <span className="text-[#52555E] dark:text-[#92999A]/80 font-semibold">
                      {' '}
                      / {totalSectionsLabel}
                    </span>
                  </span>
                )}
              </motion.div>
            )}

            {/* 2. Commanding Centered Headline */}
            <h2
              id={headingId}
              className={`font-black leading-[1.2] tracking-tight text-center text-[#101114] dark:text-[#F5F7F5] text-balance transition-transform duration-300 group-hover/identity:translate-x-1.5 rtl:group-hover/identity:-translate-x-1.5 ${
                mobileSplitLayout
                  ? isBoldTone
                    ? 'text-[13px] sm:text-[17px] md:text-[26px] lg:text-[31px] xl:text-[34px]'
                    : 'text-[12.5px] sm:text-[16px] md:text-[24px] lg:text-[28px] xl:text-[31px]'
                  : isBoldTone
                  ? 'text-2xl sm:text-[26px] md:text-[26px] lg:text-[31px] xl:text-[34px]'
                  : 'text-xl sm:text-2xl md:text-[24px] lg:text-[28px] xl:text-[31px]'
              }`}
            >
              {title}
            </h2>

            {/* 3. Optional Supporting Copy & Count (Only if provided) */}
            {(subtitle || (showCount && resolvedCount > 0) || showSignature) && (
              <div className={mobileSplitLayout ? 'space-y-0.5 sm:space-y-1 text-center' : 'space-y-1 text-center'}>
                {showSignature && (
                  <p
                    className={`${
                      mobileSplitLayout ? 'hidden sm:block ' : ''
                    }text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#52555E] dark:text-[#92999A]`}
                  >
                    {signatureText}
                  </p>
                )}
                {subtitle && (
                  <p
                    className={`${
                      mobileSplitLayout ? 'hidden sm:block ' : ''
                    }mx-auto text-xs text-[#52555E] dark:text-[#9CA3A5] leading-relaxed max-w-[26ch]`}
                  >
                    {subtitle}
                  </p>
                )}
                {showCount && resolvedCount > 0 && (
                  <p
                    className={`font-mono-tabular font-semibold text-[#52555E] dark:text-[#92999A] ${
                      mobileSplitLayout ? 'text-[9.5px] sm:text-[11px]' : 'text-[11px]'
                    }`}
                  >
                    {resolvedCount} {countUnit ?? homeCopy.titlesUnit}
                  </p>
                )}
              </div>
            )}

            {identityExtraSlot && <div className="pt-0.5">{identityExtraSlot}</div>}

            {/* 4. Sleek Laser Directional Connector Pointing Straight to the Cards */}
            <div
              className={`flex items-center justify-center ${
                mobileSplitLayout ? 'mt-0.5 gap-1.5 md:mt-1 md:gap-2.5' : 'mt-1 gap-2.5'
              }`}
            >
              {hasMultiple && (
                <span
                  aria-live="polite"
                  className={`font-mono-tabular font-semibold text-[#52555E] dark:text-[#A0A4AB] ${
                    mobileSplitLayout ? 'text-[9.5px] sm:text-[10.5px] md:text-[11px]' : 'text-[11px]'
                  }`}
                >
                  <span className="text-[#4FAD00] dark:text-[#70E000] font-bold">
                    {String(activeIndex + 1).padStart(2, '0')}
                  </span>
                  <span className="mx-0.5 md:mx-1 opacity-40">/</span>
                  <span>{String(items.length).padStart(2, '0')}</span>
                </span>
              )}

              <span
                aria-hidden="true"
                className={`fenzo-card-connector-line h-[1.5px] rounded-full transition-all duration-400 group-hover/identity:w-12 ${
                  mobileSplitLayout ? 'w-3.5 sm:w-5 md:w-7' : 'w-7'
                }`}
              />

              <AppIcon
                name={directionalArrowName}
                size={mobileSplitLayout ? 12 : 14}
                className="text-[#4FAD00] dark:text-[#70E000] transition-transform duration-300 group-hover/identity:translate-x-1.5 rtl:group-hover/identity:-translate-x-1.5 md:w-[14px] md:h-[14px]"
              />
            </div>

            {actionLabel && onActionClick && (
              <button
                type="button"
                onClick={onActionClick}
                className={`group/explore mt-0.5 inline-flex items-center justify-center font-extrabold text-[#101114] dark:text-[#F5F7F5] hover:text-[#4FAD00] dark:hover:text-[#70E000] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#70E000] rounded-sm ${
                  mobileSplitLayout
                    ? 'gap-1 sm:gap-1.5 py-0.5 sm:py-1 text-[10px] sm:text-xs leading-tight max-w-full text-center whitespace-normal sm:whitespace-nowrap'
                    : 'gap-1.5 py-1 text-xs whitespace-nowrap'
                }`}
              >
                {actionIcon}
                <span>{actionLabel}</span>
                <AppIcon
                  name={directionalArrowName}
                  size={mobileSplitLayout ? 11 : 14}
                  className="shrink-0 text-[#4FAD00] dark:text-[#70E000] transition-transform duration-200 group-hover/explore:translate-x-1 rtl:group-hover/explore:-translate-x-1 sm:w-[14px] sm:h-[14px]"
                />
              </button>
            )}
          </motion.div>
        </motion.div>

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
                      className={`absolute top-[44%] -translate-y-1/2 z-30 transition-all duration-200 ${
                        mobileSplitLayout
                          ? '-start-3 md:-start-[19px]'
                          : 'start-0 md:-start-[19px]'
                      } ${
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
                        className={`fenzo-editorial-nav-btn group/nav backdrop-blur-md shadow-[0_12px_28px_-6px_rgba(0,0,0,0.85)] ${
                          mobileSplitLayout ? 'max-md:!h-[30px] max-md:!w-[30px]' : ''
                        }`}
                      >
                        {isRtl ? (
                          <AppIcon
                            name="ui.chevronRight"
                            size="xs"
                            className="transition-transform duration-200 group-hover/nav:translate-x-0.5"
                          />
                        ) : (
                          <AppIcon
                            name="ui.chevronLeft"
                            size="xs"
                            className="transition-transform duration-200 group-hover/nav:-translate-x-0.5"
                          />
                        )}
                      </MagneticButton>
                    </div>

                    <div
                      className={`absolute top-[44%] -translate-y-1/2 z-30 transition-all duration-200 ${
                        mobileSplitLayout
                          ? '-end-1.5 md:-end-2.5 lg:-end-3.5'
                          : 'end-0 md:-end-2.5 lg:-end-3.5'
                      } ${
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
                        className={`fenzo-editorial-nav-btn group/nav backdrop-blur-md shadow-[0_12px_28px_-6px_rgba(0,0,0,0.85)] ${
                          mobileSplitLayout ? 'max-md:!h-[30px] max-md:!w-[30px]' : ''
                        }`}
                      >
                        {isRtl ? (
                          <AppIcon
                            name="ui.chevronLeft"
                            size="xs"
                            className="transition-transform duration-200 group-hover/nav:-translate-x-0.5"
                          />
                        ) : (
                          <AppIcon
                            name="ui.chevronRight"
                            size="xs"
                            className="transition-transform duration-200 group-hover/nav:translate-x-0.5"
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
