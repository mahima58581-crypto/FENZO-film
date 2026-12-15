import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { isRtlLanguage, Language } from '../../types/streaming';
import { preloadAdjacentImages } from '../../utils/imageCache';
import { MagneticButton } from '../ui/MagneticButton';
import {
  ResponsiveVisibleCards,
  useInfiniteCarousel,
} from './useInfiniteCarousel';

export type { ResponsiveVisibleCards };

export interface InfiniteCarouselRenderMeta {
  isActive: boolean;
  isClone: boolean;
  isDragging: boolean;
  logicalIndex: number;
}

export interface InfiniteCinematicCarouselProps<T> {
  title: string;
  subtitle?: string;
  items: T[];
  language: Language;
  renderItem: (
    item: T,
    index: number,
    meta: InfiniteCarouselRenderMeta
  ) => React.ReactNode;
  getItemKey?: (item: T, index: number) => string;
  getItemImageUrl?: (item: T) => string | undefined;
  onItemActivate?: (item: T, index: number) => void;
  visibleCards?: ResponsiveVisibleCards;
  speed?: number;
  gap?: number;
  loop?: boolean;
  autoPlay?: boolean | number;
  showProgress?: boolean;
  showEdgeFades?: boolean;
  actionSlot?: React.ReactNode;
  eyebrowSlot?: React.ReactNode;
  indexLabel?: string;
  headerVariant?: 'default' | 'editorial';
  emptySlot?: React.ReactNode;
  headerContainerClassName?: string;
  trackPaddingClassName?: string;
  id?: string;
  className?: string;
}

const LABELS: Record<
  Language,
  {
    previous: string;
    next: string;
    carouselHint: string;
    of: string;
  }
> = {
  fa: {
    previous: 'اسلاید قبلی',
    next: 'اسلاید بعدی',
    carouselHint: 'برای پیمایش از کلیدهای جهت‌دار، کشیدن موس یا لمس استفاده کنید',
    of: 'از',
  },
  ar: {
    previous: 'الشريحة السابقة',
    next: 'الشريحة التالية',
    carouselHint: 'استخدم الأسهم أو السحب بالماوس أو اللمس للتنقل',
    of: 'من',
  },
  en: {
    previous: 'Previous slide',
    next: 'Next slide',
    carouselHint: 'Use arrow keys, drag, or swipe to browse titles',
    of: 'of',
  },
};

export function InfiniteCinematicCarousel<T>({
  title,
  subtitle,
  items,
  language,
  renderItem,
  getItemKey,
  getItemImageUrl,
  onItemActivate,
  visibleCards,
  speed = 1,
  gap = 18,
  loop = true,
  autoPlay = false,
  showProgress = true,
  showEdgeFades = true,
  actionSlot,
  eyebrowSlot,
  indexLabel,
  headerVariant = 'default',
  emptySlot,
  headerContainerClassName = 'px-4 sm:px-6 lg:px-10',
  trackPaddingClassName = 'px-4 sm:px-6 lg:px-10',
  id,
  className = '',
}: InfiniteCinematicCarouselProps<T>) {
  const isRtl = isRtlLanguage(language);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const copy = LABELS[language];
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
    loop,
    visibleCards,
    gap,
    speed,
    autoPlay,
    reducedMotion: prefersReducedMotion,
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

  const handleProgressBarClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!hasMultiple) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const relX = e.clientX - rect.left;
    const rawRatio = Math.min(1, Math.max(0, relX / rect.width));
    const ratio = isRtl ? 1 - rawRatio : rawRatio;
    const targetIdx = Math.min(
      items.length - 1,
      Math.max(0, Math.round(ratio * (items.length - 1)))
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
      aria-label={title}
      className={`fenzo-carousel-root relative scroll-mt-24 ${className}`}
      onFocusCapture={handleFocusCapture}
      onBlurCapture={handleBlurCapture}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Header Row */}
      {headerVariant === 'editorial' ? (
        <div
          className={`mb-5 sm:mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-black/[0.07] dark:border-white/[0.08] pb-3.5 ${headerContainerClassName}`}
        >
          <div className="min-w-0 space-y-1">
            {(indexLabel || eyebrowSlot) && (
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#4FAD00] dark:text-[#70E000]">
                {indexLabel && (
                  <>
                    <span className="font-mono-tabular">{indexLabel}</span>
                    <span
                      aria-hidden="true"
                      className="h-px w-5 bg-[#4FAD00]/45 dark:bg-[#70E000]/50"
                    />
                  </>
                )}
                {eyebrowSlot}
              </div>
            )}
            <div className="flex items-baseline gap-3">
              <h2 className="text-xl sm:text-2xl lg:text-[26px] font-extrabold tracking-tight text-[#101114] dark:text-[#F5F7F5] text-balance truncate">
                {title}
              </h2>
              {hasMultiple && (
                <span
                  aria-live="polite"
                  className="hidden sm:inline-flex items-center text-[11px] font-mono-tabular text-[#52555E] dark:text-[#92999A] shrink-0"
                >
                  {String(activeIndex + 1).padStart(2, '0')} /{' '}
                  {String(items.length).padStart(2, '0')}
                </span>
              )}
            </div>
            {subtitle && (
              <p className="text-xs sm:text-sm text-[#52555E] dark:text-[#92999A] max-w-2xl leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0 self-start sm:self-end">
            {actionSlot}
          </div>
        </div>
      ) : (
        <div
          className={`mb-4 sm:mb-5 flex items-end justify-between gap-4 ${headerContainerClassName}`}
        >
          <div className="min-w-0">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="h-5 w-1 rounded-full bg-gradient-to-b from-[#9D9FA8] to-[#70E000] dark:shadow-[0_0_12px_rgba(112,224,0,0.4)] shrink-0"
              />
              <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#101114] dark:text-[#F5F5F7] truncate">
                {title}
              </h2>
              {hasMultiple && (
                <span
                  aria-live="polite"
                  className="hidden sm:inline-flex items-center text-[11px] font-mono-tabular text-[#52555E] dark:text-[#A0A4AB] shrink-0"
                >
                  {String(activeIndex + 1).padStart(2, '0')} /{' '}
                  {String(items.length).padStart(2, '0')}
                </span>
              )}
            </div>
            {subtitle && (
              <p className="mt-1 text-xs sm:text-sm text-[#191A1F]/80 dark:text-[#9D9FA8] max-w-2xl leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {actionSlot}
          </div>
        </div>
      )}

      {items.length === 0 ? (
        emptySlot ?? null
      ) : (
        <>
          {/* Interactive Infinite Track Viewport with Edge Navigation Buttons */}
          <div className={`relative group/carousel ${trackPaddingClassName}`}>
            {showEdgeFades && isInfinite && (
              <>
                <span aria-hidden="true" className="fenzo-carousel-fade-start" />
                <span aria-hidden="true" className="fenzo-carousel-fade-end" />
              </>
            )}

            {/* Left Edge Navigation Button */}
            {hasMultiple && (
              <button
                type="button"
                onClick={() => stepBy(isRtl ? 1 : -1)}
                aria-label={`${copy.previous} — ${title}`}
                className="absolute -start-3 sm:-start-5 top-1/2 -translate-y-1/2 z-30 hidden sm:flex items-center justify-center h-10 w-10 sm:h-12 sm:w-12 rounded-full bg-[#70E000]/15 hover:bg-[#70E000] border border-[#70E000]/35 hover:border-[#70E000] text-[#70E000] hover:text-[#17191D] backdrop-blur-md shadow-[0_8px_24px_rgba(112,224,0,0.25)] hover:shadow-[0_8px_32px_rgba(112,224,0,0.5)] transition-all duration-300 hover:scale-110 active:scale-95 cursor-pointer"
              >
                {isRtl ? (
                  <ChevronRight className="h-5 w-5 stroke-[2.5]" aria-hidden="true" />
                ) : (
                  <ChevronLeft className="h-5 w-5 stroke-[2.5]" aria-hidden="true" />
                )}
              </button>
            )}

            {/* Right Edge Navigation Button */}
            {hasMultiple && (
              <button
                type="button"
                onClick={() => stepBy(isRtl ? -1 : 1)}
                aria-label={`${copy.next} — ${title}`}
                className="absolute -end-3 sm:-end-5 top-1/2 -translate-y-1/2 z-30 hidden sm:flex items-center justify-center h-10 w-10 sm:h-12 sm:w-12 rounded-full bg-[#70E000]/15 hover:bg-[#70E000] border border-[#70E000]/35 hover:border-[#70E000] text-[#70E000] hover:text-[#17191D] backdrop-blur-md shadow-[0_8px_24px_rgba(112,224,0,0.25)] hover:shadow-[0_8px_32px_rgba(112,224,0,0.5)] transition-all duration-300 hover:scale-110 active:scale-95 cursor-pointer"
              >
                {isRtl ? (
                  <ChevronLeft className="h-5 w-5 stroke-[2.5]" aria-hidden="true" />
                ) : (
                  <ChevronRight className="h-5 w-5 stroke-[2.5]" aria-hidden="true" />
                )}
              </button>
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
              className={`fenzo-carousel-viewport pt-3 pb-4 -mt-2 ${
                isDragging ? 'is-dragging' : ''
              }`}
            >
              <div
                ref={trackRef}
                dir={isRtl ? 'rtl' : 'ltr'}
                className="fenzo-carousel-track"
                style={{
                  gap: `${gapPx}px`,
                  paddingInlineStart: leadingPaddingPx > 0 ? `${leadingPaddingPx}px` : undefined,
                  paddingInlineEnd: trailingPaddingPx > 0 ? `${trailingPaddingPx}px` : undefined,
                }}
              >
                {renderedSlots.map((slot) => (
                  <div
                    key={slot.key}
                    aria-hidden={slot.isClone || undefined}
                    data-carousel-slot={slot.logicalIndex}
                    className="fenzo-carousel-slide"
                    style={{ width: `${cardWidth}px` }}
                  >
                    {renderItem(slot.item, slot.logicalIndex, {
                      isActive: !slot.isClone && slot.logicalIndex === activeIndex,
                      isClone: slot.isClone,
                      isDragging,
                      logicalIndex: slot.logicalIndex,
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Subtle Cinematic Progress Indicator */}
          {showProgress && hasMultiple && (
            <div className={`mt-1 ${headerContainerClassName}`}>
              <div
                role="slider"
                tabIndex={-1}
                aria-label={`${title} ${activeIndex + 1} ${copy.of} ${items.length}`}
                aria-valuemin={1}
                aria-valuemax={items.length}
                aria-valuenow={activeIndex + 1}
                onClick={handleProgressBarClick}
                className="py-2 cursor-pointer group"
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
    </section>
  );
}
