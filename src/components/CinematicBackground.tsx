import React, { useEffect, useRef, useState } from 'react';
import cinemaBg4kWebp from '../assets/images/fenzo_cinema_backdrop_4k_uhd.webp';
import cinemaBg4kJpg from '../assets/images/fenzo_cinema_backdrop_4k_1797687327323.jpg';
import { ResolvedTheme } from '../features/theme/models/themeModel';

interface CinematicBackgroundProps {
  resolvedTheme: ResolvedTheme;
}

const PUBLIC_4K_WEBP_FALLBACK = '/images/backgrounds/fenzo-cinema-bg-4k.webp';

export const CinematicBackground: React.FC<CinematicBackgroundProps> = ({
  resolvedTheme,
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const primaryImgRef = useRef<HTMLImageElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [usePublicFallback, setUsePublicFallback] = useState(false);

  useEffect(() => {
    if (resolvedTheme !== 'dark') return;
    const img = primaryImgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setIsLoaded(true);
    }
  }, [resolvedTheme]);

  useEffect(() => {
    if (resolvedTheme !== 'dark') return;
    const root = rootRef.current;
    if (!root) return;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');

    const state = {
      targetX: 0,
      targetY: 0,
      currentX: 0,
      currentY: 0,
      rafId: 0,
      running: false,
    };

    const resetParallaxVars = () => {
      root.style.setProperty('--fenzo-bg-px', '0px');
      root.style.setProperty('--fenzo-bg-py', '0px');
      root.style.setProperty('--fenzo-bg-rx', '0deg');
      root.style.setProperty('--fenzo-bg-ry', '0deg');
    };

    const isParallaxEnabled = () =>
      !reducedMotionQuery.matches &&
      finePointerQuery.matches &&
      window.innerWidth > 768 &&
      !document.hidden;

    const applyParallax = () => {
      const shiftX = -state.currentX * 14;
      const shiftY = -state.currentY * 9;
      const rotateY = state.currentX * 1.75;
      const rotateX = -state.currentY * 1.25;

      root.style.setProperty('--fenzo-bg-px', `${shiftX.toFixed(2)}px`);
      root.style.setProperty('--fenzo-bg-py', `${shiftY.toFixed(2)}px`);
      root.style.setProperty('--fenzo-bg-rx', `${rotateX.toFixed(3)}deg`);
      root.style.setProperty('--fenzo-bg-ry', `${rotateY.toFixed(3)}deg`);
    };

    const tick = () => {
      if (!isParallaxEnabled()) {
        state.running = false;
        state.rafId = 0;
        resetParallaxVars();
        return;
      }

      const ease = 0.055;
      state.currentX += (state.targetX - state.currentX) * ease;
      state.currentY += (state.targetY - state.currentY) * ease;

      applyParallax();

      const dx = Math.abs(state.targetX - state.currentX);
      const dy = Math.abs(state.targetY - state.currentY);

      if (dx > 0.0008 || dy > 0.0008) {
        state.rafId = window.requestAnimationFrame(tick);
      } else {
        state.currentX = state.targetX;
        state.currentY = state.targetY;
        applyParallax();
        state.running = false;
        state.rafId = 0;
      }
    };

    const ensureLoop = () => {
      if (!state.running && isParallaxEnabled()) {
        state.running = true;
        state.rafId = window.requestAnimationFrame(tick);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || !isParallaxEnabled()) return;
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      state.targetX = Math.max(-1, Math.min(1, nx));
      state.targetY = Math.max(-1, Math.min(1, ny));
      ensureLoop();
    };

    const handlePointerLeave = () => {
      state.targetX = 0;
      state.targetY = 0;
      ensureLoop();
    };

    const handleVisibilityChange = () => {
      if (document.hidden && state.rafId) {
        window.cancelAnimationFrame(state.rafId);
        state.rafId = 0;
        state.running = false;
      }
    };

    const handleMediaChange = () => {
      if (!isParallaxEnabled()) {
        state.targetX = 0;
        state.targetY = 0;
        state.currentX = 0;
        state.currentY = 0;
        if (state.rafId) {
          window.cancelAnimationFrame(state.rafId);
          state.rafId = 0;
          state.running = false;
        }
        resetParallaxVars();
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    reducedMotionQuery.addEventListener('change', handleMediaChange);
    finePointerQuery.addEventListener('change', handleMediaChange);
    window.addEventListener('resize', handleMediaChange, { passive: true });

    return () => {
      if (state.rafId) window.cancelAnimationFrame(state.rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      reducedMotionQuery.removeEventListener('change', handleMediaChange);
      finePointerQuery.removeEventListener('change', handleMediaChange);
      window.removeEventListener('resize', handleMediaChange);
    };
  }, [resolvedTheme]);

  if (resolvedTheme !== 'dark') {
    return null;
  }

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="fenzo-cinema-bg-root"
    >
      <div className={`fenzo-cinema-bg-stage${isLoaded ? ' is-ready' : ''}`}>
        <div className="fenzo-cinema-bg-parallax">
          <div className="fenzo-cinema-bg-zoom">
            {/* Layer 1: Crisp 4K UHD Remastered Artwork (exact original design & palette) */}
            {usePublicFallback ? (
              <img
                ref={primaryImgRef}
                src={PUBLIC_4K_WEBP_FALLBACK}
                alt=""
                draggable={false}
                decoding="async"
                fetchPriority="high"
                referrerPolicy="no-referrer"
                onLoad={() => setIsLoaded(true)}
                onError={() => setIsLoaded(true)}
                className="fenzo-cinema-bg-img"
              />
            ) : (
              <picture className="fenzo-cinema-bg-picture">
                <source srcSet={cinemaBg4kWebp} type="image/webp" />
                <img
                  ref={primaryImgRef}
                  src={cinemaBg4kJpg}
                  alt=""
                  draggable={false}
                  decoding="async"
                  fetchPriority="high"
                  referrerPolicy="no-referrer"
                  onLoad={() => setIsLoaded(true)}
                  onError={() => setUsePublicFallback(true)}
                  className="fenzo-cinema-bg-img"
                />
              </picture>
            )}

            {/* Layer 2: Organic Glow Breathing directly on the artwork's real neon green lines */}
            <div className="fenzo-cinema-bg-glow-echo">
              {usePublicFallback ? (
                <img
                  src={PUBLIC_4K_WEBP_FALLBACK}
                  alt=""
                  draggable={false}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="fenzo-cinema-bg-img"
                />
              ) : (
                <picture className="fenzo-cinema-bg-picture">
                  <source srcSet={cinemaBg4kWebp} type="image/webp" />
                  <img
                    src={cinemaBg4kJpg}
                    alt=""
                    draggable={false}
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="fenzo-cinema-bg-img"
                  />
                </picture>
              )}
            </div>

            {/* Layer 3: Subtle drifting neon green light pools inside the image's luminous zones */}
            <div className="fenzo-cinema-bg-ambient">
              <div className="fenzo-cinema-bg-ambient-left" />
              <div className="fenzo-cinema-bg-ambient-right" />
            </div>
          </div>
        </div>

        {/* Layer 4: Periodic soft diagonal emerald light wave sweeping across the backdrop */}
        <div className="fenzo-cinema-bg-wave-track">
          <div className="fenzo-cinema-bg-wave" />
        </div>

        {/* Layer 5: Subtle edge vignette & legibility veil without obscuring artwork clarity */}
        <div className="fenzo-cinema-bg-scrim" />
      </div>
    </div>
  );
};
