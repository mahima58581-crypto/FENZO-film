import React, { useEffect, useRef, useState } from 'react';

interface RouteTransitionBarProps {
  /** Key representing current active route/view */
  routeKey: string;
}

/**
 * Lightweight, non-blocking neon-green route transition trace at top of viewport.
 * Renders briefly on real route transitions without obstructing user interaction.
 */
export const RouteTransitionBar: React.FC<RouteTransitionBarProps> = ({ routeKey }) => {
  const hasMountedRef = useRef(false);
  const [traceId, setTraceId] = useState(0);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    setTraceId((prev) => prev + 1);
    setActive(true);
  }, [routeKey]);

  useEffect(() => {
    if (!active) return;
    const timer = window.setTimeout(() => setActive(false), 360);
    return () => window.clearTimeout(timer);
  }, [active, traceId]);

  if (!active) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px] overflow-hidden"
    >
      <div
        key={traceId}
        className="fenzo-route-trace-beam h-full w-2/3 bg-gradient-to-r from-transparent via-[#70E000] to-[#F5F7F5] shadow-[0_0_12px_rgba(112,224,0,0.85)]"
      />
    </div>
  );
};
