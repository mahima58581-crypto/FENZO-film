import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from 'motion/react';
import { ScreenView } from '../../types/streaming';
import {
  FENZO_TRANSITION_TOKENS,
  getRouteTransitionProfile,
  NavigationDirection,
} from './transitionConfig';

export interface CinematicPageTransitionProps {
  /** Unique key representing the current route / view instance */
  routeKey: string;
  /** Active screen enum for selecting transition style */
  activeScreen: ScreenView;
  /** Previous screen enum for directional & sweep decisions */
  fromScreen: ScreenView;
  /** Navigation direction (forward vs browser back/return) */
  direction?: NavigationDirection;
  /** RTL layout flag so horizontal motion mirrors naturally */
  isRtl?: boolean;
  /** Whether to reset window scroll to top right between exit and enter */
  scrollToTopOnExit?: boolean;
  children: React.ReactNode;
}

/**
 * FENZO — Cinematic Page Transition System
 * Combines smooth fade, gentle upward reveal, soft optical blur,
 * optional directional slide, and a selective subtle neon-green light sweep.
 *
 * - Prevents white flashes between dark views (#080B09 canvas)
 * - Uses overflow-x: clip so horizontal scrollbars never appear (and sticky elements remain intact)
 * - Uses AnimatePresence mode="wait" to prevent overlapping transitions on rapid navigation
 * - Respects prefers-reduced-motion cleanly
 * - Does not animate on initial first paint (initial={false})
 */
export const CinematicPageTransition: React.FC<CinematicPageTransitionProps> = ({
  routeKey,
  activeScreen,
  fromScreen,
  direction = 'forward',
  isRtl = false,
  scrollToTopOnExit = true,
  children,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const hasMountedRef = useRef(false);
  const [sweepId, setSweepId] = useState(0);
  const [showSweep, setShowSweep] = useState(false);

  const profile = useMemo(
    () => getRouteTransitionProfile(fromScreen, activeScreen, direction, isRtl),
    [fromScreen, activeScreen, direction, isRtl]
  );

  // Selective subtle green light sweep — never runs on first load or every click
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }

    if (prefersReducedMotion || !profile.showLightSweep) {
      return;
    }

    setSweepId((prev) => prev + 1);
    setShowSweep(true);
    const timer = window.setTimeout(() => {
      setShowSweep(false);
    }, 620);

    return () => window.clearTimeout(timer);
  }, [routeKey, profile.showLightSweep, prefersReducedMotion]);

  const initialVariant = prefersReducedMotion
    ? { opacity: 0 }
    : {
        opacity: 0,
        x: profile.xOffset,
        y: profile.yOffset,
        filter: `blur(${profile.blurPx}px)`,
      };

  const animateVariant = prefersReducedMotion
    ? { opacity: 1 }
    : {
        opacity: 1,
        x: 0,
        y: 0,
        filter: 'blur(0px)',
      };

  const exitVariant = prefersReducedMotion
    ? { opacity: 0 }
    : {
        opacity: 0,
        x: profile.xOffset ? -profile.xOffset * 0.4 : 0,
        y: -4,
        filter: 'blur(2px)',
      };

  const handleExitComplete = () => {
    if (scrollToTopOnExit && typeof window !== 'undefined' && window.scrollY > 0) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="fenzo-page-transition-stage">
        {showSweep && !prefersReducedMotion && (
          <div key={`sweep-${sweepId}`} aria-hidden="true" className="fenzo-transition-sweep-layer">
            <div className="fenzo-transition-sweep-beam" />
            <div className="fenzo-transition-edge-glow" />
          </div>
        )}

        <AnimatePresence
          mode="wait"
          initial={false}
          onExitComplete={handleExitComplete}
        >
          <motion.div
            key={routeKey}
            className="fenzo-page-transition-frame"
            initial={initialVariant}
            animate={{
              ...animateVariant,
              transition: {
                duration: prefersReducedMotion ? 0.14 : profile.enterDuration,
                ease: FENZO_TRANSITION_TOKENS.easeCinema,
              },
            }}
            exit={{
              ...exitVariant,
              transition: {
                duration: prefersReducedMotion ? 0.1 : profile.exitDuration,
                ease: FENZO_TRANSITION_TOKENS.easeExit,
              },
            }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
};

export default CinematicPageTransition;
