import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export interface ResponsiveVisibleCards {
  base?: number;
  sm?: number;
  md?: number;
  lg?: number;
  xl?: number;
}

export interface UseInfiniteCarouselOptions {
  itemCount: number;
  isRtl: boolean;
  loop?: boolean;
  visibleCards?: ResponsiveVisibleCards;
  gap?: number;
  speed?: number;
  autoPlay?: boolean | number;
  reducedMotion?: boolean;
  onActivateIndex?: (index: number) => void;
}

export interface UseInfiniteCarouselResult {
  viewportRef: React.RefObject<HTMLDivElement | null>;
  trackRef: React.RefObject<HTMLDivElement | null>;
  progressFillRef: React.RefObject<HTMLDivElement | null>;
  isDragging: boolean;
  isFocused: boolean;
  isInfinite: boolean;
  activeIndex: number;
  visibleCount: number;
  cardWidth: number;
  gapPx: number;
  stepPx: number;
  cycles: number;
  anchorCycle: number;
  windowStartSlot: number;
  windowEndSlot: number;
  totalSlots: number;
  stepBy: (deltaItems: number) => void;
  goToIndex: (targetIndex: number) => void;
  handlePointerDown: (e: React.PointerEvent<HTMLDivElement>) => void;
  handleClickCapture: (e: React.MouseEvent<HTMLDivElement>) => void;
  handleKeyDown: (e: React.KeyboardEvent<HTMLDivElement>) => void;
  handleFocusCapture: () => void;
  handleBlurCapture: (e: React.FocusEvent<HTMLDivElement>) => void;
  handleMouseEnter: () => void;
  handleMouseLeave: () => void;
}

const DEFAULT_VISIBLE: Required<ResponsiveVisibleCards> = {
  base: 1,
  sm: 1,
  md: 1,
  lg: 1,
  xl: 1,
};

function resolveVisibleCount(
  viewportWidth: number,
  config?: ResponsiveVisibleCards
): number {
  const merged = { ...DEFAULT_VISIBLE, ...config };
  if (viewportWidth >= 1280) return Math.max(1, merged.xl);
  if (viewportWidth >= 1024) return Math.max(1, merged.lg);
  if (viewportWidth >= 768) return Math.max(1, merged.md);
  if (viewportWidth >= 640) return Math.max(1, merged.sm);
  return Math.max(1, merged.base);
}

function wrapOffset(raw: number, cycleWidth: number): number {
  if (cycleWidth <= 0) return 0;
  const mod = raw % cycleWidth;
  return mod < 0 ? mod + cycleWidth : mod;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

const DRAG_THRESHOLD_PX = 6;
const OVERSCAN_SLOTS = 5;
const VIRTUALIZE_THRESHOLD_SLOTS = 24;

export function useInfiniteCarousel({
  itemCount,
  isRtl,
  loop = true,
  visibleCards,
  gap = 18,
  speed = 1,
  autoPlay = 10000,
  reducedMotion = false,
  onActivateIndex,
}: UseInfiniteCarouselOptions): UseInfiniteCarouselResult {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressFillRef = useRef<HTMLDivElement>(null);

  const [viewportWidth, setViewportWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? Math.min(window.innerWidth, 1360) : 1200
  );
  const [isDragging, setIsDragging] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const isInfinite = loop && itemCount > 1;
  const clampedSpeed = Math.max(0.4, Math.min(2.2, speed));

  // Measure container width cleanly with ResizeObserver
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const updateWidth = () => {
      const next = el.clientWidth;
      if (next > 0) setViewportWidth(next);
    };
    updateWidth();

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', updateWidth, { passive: true });
      return () => window.removeEventListener('resize', updateWidth);
    }

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const next = Math.round(entry.contentRect.width);
        if (next > 0) setViewportWidth(next);
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const visibleCount = useMemo(
    () => resolveVisibleCount(viewportWidth, visibleCards),
    [viewportWidth, visibleCards]
  );

  const gapPx = viewportWidth < 640 ? Math.min(gap, 12) : gap;

  const cardWidth = useMemo(() => {
    const effectiveGaps = Math.max(0, visibleCount - 1) * gapPx;
    const raw = (viewportWidth - effectiveGaps) / visibleCount;
    return Math.max(132, Math.round(raw * 100) / 100);
  }, [viewportWidth, visibleCount, gapPx]);

  const stepPx = cardWidth + gapPx;
  const cycleWidth = itemCount * stepPx;

  const { cycles, anchorCycle } = useMemo(() => {
    if (!isInfinite || cycleWidth <= 0) {
      return { cycles: 1, anchorCycle: 0 };
    }
    const side = Math.max(
      1,
      Math.ceil((viewportWidth + stepPx * 2) / Math.max(1, cycleWidth))
    );
    return { cycles: side * 2 + 1, anchorCycle: side };
  }, [isInfinite, cycleWidth, viewportWidth, stepPx]);

  const totalSlots = itemCount * cycles;

  // Virtual window bounds state (only updates when crossing buffer threshold)
  const [windowBounds, setWindowBounds] = useState<{ start: number; end: number }>({
    start: 0,
    end: Math.max(0, totalSlots - 1),
  });

  // Mutable animation & gesture state refs (no per-frame React re-renders)
  const offsetPxRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const suppressClickRef = useRef(false);
  const suppressTimerRef = useRef<number | null>(null);
  const isDraggingRef = useRef(false);
  const activeIndexRef = useRef(0);

  const syncWindowIfNeeded = useCallback(
    (currentOffset: number) => {
      if (totalSlots <= VIRTUALIZE_THRESHOLD_SLOTS || stepPx <= 0) {
        setWindowBounds((prev) =>
          prev.start === 0 && prev.end === Math.max(0, totalSlots - 1)
            ? prev
            : { start: 0, end: Math.max(0, totalSlots - 1) }
        );
        return;
      }

      const trackStart = anchorCycle * cycleWidth + currentOffset;
      const firstVisible = Math.floor(trackStart / stepPx);
      const lastVisible = Math.ceil((trackStart + viewportWidth) / stepPx);

      setWindowBounds((prev) => {
        const needsLeadUpdate =
          prev.start > 0 && firstVisible - prev.start <= 2;
        const needsTrailUpdate =
          prev.end < totalSlots - 1 && prev.end - lastVisible <= 2;
        const outOfRange =
          firstVisible < prev.start || lastVisible > prev.end;

        if (!needsLeadUpdate && !needsTrailUpdate && !outOfRange) {
          return prev;
        }

        const nextStart = Math.max(0, firstVisible - OVERSCAN_SLOTS);
        const nextEnd = Math.min(totalSlots - 1, lastVisible + OVERSCAN_SLOTS);
        if (nextStart === prev.start && nextEnd === prev.end) return prev;
        return { start: nextStart, end: nextEnd };
      });
    },
    [totalSlots, stepPx, anchorCycle, cycleWidth, viewportWidth]
  );

  // Re-initialize window bounds if itemCount or cycle topology changes
  useEffect(() => {
    if (itemCount <= 0) {
      offsetPxRef.current = 0;
      activeIndexRef.current = 0;
      setActiveIndex(0);
      return;
    }

    if (isInfinite && cycleWidth > 0) {
      offsetPxRef.current = wrapOffset(offsetPxRef.current, cycleWidth);
    } else {
      const maxStatic = Math.max(0, cycleWidth - viewportWidth);
      offsetPxRef.current = Math.max(0, Math.min(maxStatic, offsetPxRef.current));
    }

    syncWindowIfNeeded(offsetPxRef.current);
  }, [itemCount, isInfinite, cycleWidth, viewportWidth, syncWindowIfNeeded]);

  const applyTransform = useCallback(
    (rawOffset: number) => {
      if (itemCount <= 0 || stepPx <= 0) return;

      let resolved = rawOffset;
      if (isInfinite && cycleWidth > 0) {
        resolved = wrapOffset(rawOffset, cycleWidth);
      } else {
        const maxStatic = Math.max(0, cycleWidth - viewportWidth);
        resolved = Math.max(0, Math.min(maxStatic, rawOffset));
      }

      offsetPxRef.current = resolved;

      const trackPos = anchorCycle * cycleWidth + resolved;
      const translateX = isRtl ? trackPos : -trackPos;

      if (trackRef.current) {
        trackRef.current.style.transform = `translate3d(${translateX}px, 0, 0)`;
      }

      // Compute normalized index & progress bar fill
      const nextIndex =
        itemCount > 0 ? Math.round(resolved / stepPx) % itemCount : 0;
      if (nextIndex !== activeIndexRef.current) {
        activeIndexRef.current = nextIndex;
        setActiveIndex(nextIndex);
      }

      if (progressFillRef.current && itemCount > 0) {
        const spanPct = Math.min(100, Math.max(12, (visibleCount / itemCount) * 100));
        const progressNorm =
          cycleWidth > 0 ? Math.min(1, Math.max(0, resolved / cycleWidth)) : 0;
        const maxShiftPct = Math.max(0, 100 - spanPct);
        const translateOwnPct =
          spanPct > 0 ? (progressNorm * maxShiftPct * 100) / spanPct : 0;
        progressFillRef.current.style.width = `${spanPct}%`;
        progressFillRef.current.style.transform = `translate3d(${
          isRtl ? -translateOwnPct : translateOwnPct
        }%, 0, 0)`;
      }

      syncWindowIfNeeded(resolved);
    },
    [
      itemCount,
      stepPx,
      isInfinite,
      cycleWidth,
      viewportWidth,
      anchorCycle,
      isRtl,
      visibleCount,
      syncWindowIfNeeded,
    ]
  );

  // Sync visual position whenever layout dimensions change
  useEffect(() => {
    applyTransform(offsetPxRef.current);
  }, [applyTransform]);

  const stopAnimation = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      stopAnimation();
      if (suppressTimerRef.current !== null) {
        window.clearTimeout(suppressTimerRef.current);
      }
    };
  }, [stopAnimation]);

  // Smooth tween animation over deltaOffset (supports seamless modular wrap across boundaries)
  const animateByDelta = useCallback(
    (deltaOffset: number, durationMs?: number) => {
      if (itemCount <= 1 || stepPx <= 0) return;
      stopAnimation();

      const startOffset = offsetPxRef.current;
      let targetDelta = deltaOffset;

      if (!isInfinite) {
        const maxStatic = Math.max(0, cycleWidth - viewportWidth);
        const clampedTarget = Math.max(
          0,
          Math.min(maxStatic, startOffset + deltaOffset)
        );
        targetDelta = clampedTarget - startOffset;
      }

      if (reducedMotion) {
        applyTransform(startOffset + targetDelta);
        return;
      }

      const resolvedDuration =
        durationMs ??
        Math.round(
          Math.min(540, Math.max(240, 360 / clampedSpeed))
        );
      const startTime = performance.now();

      const tick = (now: number) => {
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / resolvedDuration);
        const eased = easeOutCubic(t);
        applyTransform(startOffset + targetDelta * eased);

        if (t < 1) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          rafRef.current = null;
          applyTransform(startOffset + targetDelta);
        }
      };

      rafRef.current = requestAnimationFrame(tick);
    },
    [
      itemCount,
      stepPx,
      stopAnimation,
      isInfinite,
      cycleWidth,
      viewportWidth,
      reducedMotion,
      applyTransform,
      clampedSpeed,
    ]
  );

  const stepBy = useCallback(
    (deltaItems: number) => {
      if (itemCount <= 1 || stepPx <= 0) return;
      // Snap from nearest boundary so repeated rapid clicks stay crisp
      const currentSnap = Math.round(offsetPxRef.current / stepPx) * stepPx;
      const correction = currentSnap - offsetPxRef.current;
      animateByDelta(correction + deltaItems * stepPx);
    },
    [itemCount, stepPx, animateByDelta]
  );

  const goToIndex = useCallback(
    (targetIndex: number) => {
      if (itemCount <= 1 || stepPx <= 0) return;
      const normalized = ((targetIndex % itemCount) + itemCount) % itemCount;
      const targetOffset = normalized * stepPx;

      if (!isInfinite) {
        animateByDelta(targetOffset - offsetPxRef.current);
        return;
      }

      // Take shortest continuous cyclic path around the ring
      let diff = targetOffset - offsetPxRef.current;
      if (diff > cycleWidth / 2) diff -= cycleWidth;
      if (diff < -cycleWidth / 2) diff += cycleWidth;
      animateByDelta(diff);
    },
    [itemCount, stepPx, isInfinite, cycleWidth, animateByDelta]
  );

  // Inertia coasting after pointer release
  const launchInertia = useCallback(
    (initialVelOffsetPerMs: number, hadDragDistance: number) => {
      if (itemCount <= 1 || stepPx <= 0) return;
      stopAnimation();

      if (reducedMotion || Math.abs(initialVelOffsetPerMs) <= 0.08) {
        // Snap smoothly to nearest card boundary (slightly biased by drag direction)
        const baseIndex = Math.round(
          (offsetPxRef.current + Math.sign(hadDragDistance) * stepPx * 0.14) /
            stepPx
        );
        const snapTarget = baseIndex * stepPx;
        animateByDelta(snapTarget - offsetPxRef.current, 260);
        return;
      }

      let velocity = Math.max(-2.6, Math.min(2.6, initialVelOffsetPerMs * (0.9 + clampedSpeed * 0.12)));
      let current = offsetPxRef.current;
      let lastTime = performance.now();
      const frictionPerFrame = 0.925;

      const coast = (now: number) => {
        const dt = Math.min(34, Math.max(4, now - lastTime));
        lastTime = now;

        current += velocity * dt;
        velocity *= Math.pow(frictionPerFrame, dt / 16.67);

        if (!isInfinite) {
          const maxStatic = Math.max(0, cycleWidth - viewportWidth);
          if (current <= 0 || current >= maxStatic) {
            applyTransform(Math.max(0, Math.min(maxStatic, current)));
            rafRef.current = null;
            return;
          }
        }

        applyTransform(current);

        if (Math.abs(velocity) > 0.055) {
          rafRef.current = requestAnimationFrame(coast);
        } else {
          rafRef.current = null;
          // Settle cleanly onto the nearest card edge
          const snapped = Math.round(offsetPxRef.current / stepPx) * stepPx;
          animateByDelta(snapped - offsetPxRef.current, 240);
        }
      };

      rafRef.current = requestAnimationFrame(coast);
    },
    [
      itemCount,
      stepPx,
      stopAnimation,
      reducedMotion,
      animateByDelta,
      clampedSpeed,
      isInfinite,
      cycleWidth,
      viewportWidth,
      applyTransform,
    ]
  );

  // Unified Pointer Drag + Touch Swipe + Vertical Page Scroll Protection
  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (itemCount <= 1) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;

      stopAnimation();

      const startX = e.clientX;
      const startY = e.clientY;
      const startOffset = offsetPxRef.current;
      let lastX = startX;
      let lastTime = performance.now();
      let velocityOffsetPerMs = 0;
      let gestureAxis: 'pending' | 'x' | 'y' =
        e.pointerType === 'mouse' ? 'pending' : 'pending';
      let totalMovedOffset = 0;

      const clearSuppressionSoon = () => {
        if (suppressTimerRef.current !== null) {
          window.clearTimeout(suppressTimerRef.current);
        }
        suppressTimerRef.current = window.setTimeout(() => {
          suppressClickRef.current = false;
          suppressTimerRef.current = null;
        }, 90);
      };

      const onPointerMove = (moveEvent: PointerEvent) => {
        const dx = moveEvent.clientX - startX;
        const dy = moveEvent.clientY - startY;

        if (gestureAxis === 'pending') {
          if (moveEvent.pointerType !== 'mouse' && Math.abs(dy) > Math.abs(dx) * 1.1 && Math.abs(dy) > 5) {
            // Vertical page scroll takes precedence on touch
            gestureAxis = 'y';
            cleanup();
            return;
          }
          if (Math.abs(dx) >= DRAG_THRESHOLD_PX) {
            gestureAxis = 'x';
            isDraggingRef.current = true;
            suppressClickRef.current = true;
            setIsDragging(true);
          } else {
            return;
          }
        }

        if (gestureAxis !== 'x') return;

        if (moveEvent.cancelable && moveEvent.pointerType === 'mouse') {
          moveEvent.preventDefault();
        }

        const now = performance.now();
        const dt = Math.max(1, now - lastTime);
        const stepClientDx = moveEvent.clientX - lastX;
        const deltaOffset = isRtl ? dx : -dx;
        const stepDeltaOffset = isRtl ? stepClientDx : -stepClientDx;

        totalMovedOffset = deltaOffset;

        // Smooth velocity estimate
        const instantVel = stepDeltaOffset / dt;
        velocityOffsetPerMs = velocityOffsetPerMs * 0.45 + instantVel * 0.55;

        lastX = moveEvent.clientX;
        lastTime = now;

        applyTransform(startOffset + deltaOffset);
      };

      const onPointerUpOrCancel = () => {
        const wasDragging = isDraggingRef.current;
        cleanup();

        if (wasDragging) {
          isDraggingRef.current = false;
          setIsDragging(false);
          clearSuppressionSoon();
          launchInertia(velocityOffsetPerMs, totalMovedOffset);
        }
      };

      const cleanup = () => {
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUpOrCancel);
        window.removeEventListener('pointercancel', onPointerUpOrCancel);
      };

      window.addEventListener('pointermove', onPointerMove, { passive: false });
      window.addEventListener('pointerup', onPointerUpOrCancel);
      window.addEventListener('pointercancel', onPointerUpOrCancel);
    },
    [itemCount, stopAnimation, isRtl, applyTransform, launchInertia]
  );

  // Prevent accidental click on nested buttons/posters right after a drag
  const handleClickCapture = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (suppressClickRef.current) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, []);

  // Scoped Keyboard Control
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepBy(isRtl ? -1 : 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepBy(isRtl ? 1 : -1);
      } else if (e.key === 'Home') {
        e.preventDefault();
        goToIndex(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        goToIndex(Math.max(0, itemCount - 1));
      } else if (
        e.key === 'Enter' &&
        target === viewportRef.current &&
        onActivateIndex &&
        itemCount > 0
      ) {
        e.preventDefault();
        onActivateIndex(activeIndexRef.current);
      }
    },
    [stepBy, isRtl, goToIndex, itemCount, onActivateIndex]
  );

  // Automatic 10-second single card transition (autoPlay defaults to 10000ms)
  useEffect(() => {
    if (!autoPlay || reducedMotion || isDragging || isHovered || isFocused || itemCount <= 1) {
      return;
    }
    const intervalMs = typeof autoPlay === 'number' ? Math.max(3000, autoPlay) : 10000;
    const timer = window.setInterval(() => {
      stepBy(1);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [autoPlay, reducedMotion, isDragging, isHovered, isFocused, itemCount, stepBy]);

  const handleFocusCapture = useCallback(() => setIsFocused(true), []);
  const handleBlurCapture = useCallback((e: React.FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      setIsFocused(false);
    }
  }, []);

  const handleMouseEnter = useCallback(() => setIsHovered(true), []);
  const handleMouseLeave = useCallback(() => setIsHovered(false), []);

  return {
    viewportRef,
    trackRef,
    progressFillRef,
    isDragging,
    isFocused,
    isInfinite,
    activeIndex,
    visibleCount,
    cardWidth,
    gapPx,
    stepPx,
    cycles,
    anchorCycle,
    windowStartSlot: windowBounds.start,
    windowEndSlot: windowBounds.end,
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
  };
}
