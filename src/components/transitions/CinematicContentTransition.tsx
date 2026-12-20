import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { FENZO_TRANSITION_TOKENS } from './transitionConfig';

export interface CinematicContentTransitionProps {
  /** Unique key representing the active content state (e.g. filter, layout mode, query status) */
  contentKey: string;
  className?: string;
  children: React.ReactNode;
}

/**
 * Lightweight 200–300ms transition for in-page content switches
 * such as search results, grid/list layout toggles, and review filters.
 */
export const CinematicContentTransition: React.FC<CinematicContentTransitionProps> = ({
  contentKey,
  className = '',
  children,
}) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={contentKey}
        className={className}
        initial={
          prefersReducedMotion
            ? { opacity: 0 }
            : { opacity: 0, y: 6, filter: 'blur(2px)' }
        }
        animate={
          prefersReducedMotion
            ? { opacity: 1 }
            : { opacity: 1, y: 0, filter: 'blur(0px)' }
        }
        exit={
          prefersReducedMotion
            ? { opacity: 0 }
            : { opacity: 0, y: -3, filter: 'blur(1.5px)' }
        }
        transition={{
          duration: prefersReducedMotion ? 0.12 : FENZO_TRANSITION_TOKENS.contentDuration,
          ease: FENZO_TRANSITION_TOKENS.easeCinema,
        }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
};

export default CinematicContentTransition;
