import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';

export interface PlanCardPointerState {
  isHovered: boolean;
  glareX: number;
  glareY: number;
  rotateX: number;
  rotateY: number;
  parallaxX: number;
  parallaxY: number;
  canHoverDesktop: boolean;
}

interface UseInteractivePlanCardOptions {
  tiltStrength?: number;
  parallaxStrength?: number;
}

export function useInteractivePlanCard(options: UseInteractivePlanCardOptions = {}) {
  const { tiltStrength = 4.2, parallaxStrength = 7 } = options;
  const prefersReducedMotion = useReducedMotion();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);

  const [canHoverDesktop, setCanHoverDesktop] = useState(false);
  const [state, setState] = useState({
    isHovered: false,
    glareX: 50,
    glareY: 35,
    rotateX: 0,
    rotateY: 0,
    parallaxX: 0,
    parallaxY: 0,
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => setCanHoverDesktop(mq.matches && !prefersReducedMotion);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, [prefersReducedMotion]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const handleMouseEnter = useCallback(() => {
    if (!canHoverDesktop) return;
    setState((prev) => ({ ...prev, isHovered: true }));
  }, [canHoverDesktop]);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!canHoverDesktop || !cardRef.current) return;
      const clientX = e.clientX;
      const clientY = e.clientY;

      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }

      rafRef.current = window.requestAnimationFrame(() => {
        const el = cardRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        const normX = ((clientX - rect.left) / rect.width) * 2 - 1; // -1..1
        const normY = ((clientY - rect.top) / rect.height) * 2 - 1; // -1..1
        const clampedX = Math.max(-1, Math.min(1, normX));
        const clampedY = Math.max(-1, Math.min(1, normY));

        setState({
          isHovered: true,
          glareX: ((clampedX + 1) / 2) * 100,
          glareY: ((clampedY + 1) / 2) * 100,
          rotateX: -clampedY * tiltStrength,
          rotateY: clampedX * tiltStrength,
          parallaxX: -clampedX * parallaxStrength,
          parallaxY: -clampedY * parallaxStrength,
        });
      });
    },
    [canHoverDesktop, tiltStrength, parallaxStrength]
  );

  const handleMouseLeave = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setState({
      isHovered: false,
      glareX: 50,
      glareY: 35,
      rotateX: 0,
      rotateY: 0,
      parallaxX: 0,
      parallaxY: 0,
    });
  }, []);

  return {
    cardRef,
    prefersReducedMotion: Boolean(prefersReducedMotion),
    canHoverDesktop,
    ...state,
    bind: {
      onMouseEnter: handleMouseEnter,
      onMouseMove: handleMouseMove,
      onMouseLeave: handleMouseLeave,
    },
  };
}
