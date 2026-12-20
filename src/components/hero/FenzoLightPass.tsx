import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';

interface FenzoLightPassProps {
  triggerKey: string;
  prefersReducedMotion: boolean | null;
}

export const FenzoLightPass: React.FC<FenzoLightPassProps> = ({
  triggerKey,
  prefersReducedMotion,
}) => {
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion) return;
    setActive(true);
    const timer = window.setTimeout(() => setActive(false), 900);
    return () => window.clearTimeout(timer);
  }, [triggerKey, prefersReducedMotion]);

  if (!active || prefersReducedMotion) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
    >
      <motion.div
        initial={{ x: '-130%', opacity: 0 }}
        animate={{ x: '230%', opacity: [0, 0.7, 0] }}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-y-0 w-56 -skew-x-20 bg-gradient-to-r from-transparent via-[#70E000]/32 to-transparent blur-md"
      />
    </div>
  );
};
