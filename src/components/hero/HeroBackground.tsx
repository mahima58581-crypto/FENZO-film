import React from 'react';
import { motion, AnimatePresence, MotionValue } from 'motion/react';
import { MediaItem, Language, tText } from '../../types/streaming';
import { MediaImage } from '../MediaImage';

interface HeroBackgroundProps {
  activeMedia: MediaItem;
  language: Language;
  prefersReducedMotion: boolean | null;
  backgroundY: MotionValue<string>;
  backgroundScale: MotionValue<number>;
}

export const HeroBackground: React.FC<HeroBackgroundProps> = ({
  activeMedia,
  language,
  prefersReducedMotion,
  backgroundY,
  backgroundScale,
}) => {
  const titleText = tText(activeMedia.title, language);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[#101114]"
    >
      <motion.div
        style={prefersReducedMotion ? undefined : { y: backgroundY, scale: backgroundScale }}
        className="absolute inset-0 will-change-transform origin-center"
      >
        <AnimatePresence mode="sync" initial={false}>
          <motion.div
            key={activeMedia.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: 'easeInOut' }}
            className="absolute inset-0"
          >
            <MediaImage
              src={activeMedia.backdrop}
              alt={titleText}
              contentId={activeMedia.id}
              loading="eager"
              fetchPriority="high"
              sizes="100vw"
              className="h-full w-full [&_img]:object-cover [&_img]:brightness-[0.85]"
            />
          </motion.div>
        </AnimatePresence>
      </motion.div>

      <div className="absolute inset-0 bg-[#101114]/30" />
      <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#101114]/80 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#101114]/90 via-[#101114]/50 to-transparent rtl:bg-gradient-to-l" />
      <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-[#101114] via-[#101114]/80 to-transparent" />
    </div>
  );
};
