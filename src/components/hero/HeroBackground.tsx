import React from 'react';
import { AnimatePresence, motion, MotionValue } from 'motion/react';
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
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[#17191D]"
    >
      {/* Parallax & Crossfading 16:9 Cinema Backdrop */}
      <motion.div
        style={prefersReducedMotion ? undefined : { y: backgroundY, scale: backgroundScale }}
        className="absolute inset-0 will-change-transform origin-center"
      >
        <AnimatePresence mode="sync" initial={false}>
          <motion.div
            key={activeMedia.id}
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, scale: 1.04 }
            }
            animate={{ opacity: 1, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0.01 : 0.72,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="absolute inset-0"
          >
            <MediaImage
              src={activeMedia.backdrop}
              alt={titleText}
              contentId={activeMedia.id}
              loading="eager"
              fetchPriority="high"
              sizes="100vw"
              className="h-full w-full [&_img]:object-cover [&_img]:brightness-[0.86] [&_img]:contrast-[1.08] [&_img]:saturate-[1.05]"
            />
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* Subtle Overall Cinema Dark Wash */}
      <div className="absolute inset-0 bg-[#17191D]/28" />

      {/* Top Gradient Scrim preserving untouched Navbar crisp legibility */}
      <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-[#17191D]/88 via-[#17191D]/38 to-transparent" />

      {/* Start-Side Directional Scrim (Right side in RTL / Left side in LTR) */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#17191D]/96 via-[#17191D]/66 via-45% to-[#17191D]/20 rtl:bg-gradient-to-l" />

      {/* Bottom Atmospheric Fade into #101114 Page Canvas */}
      <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#101114] via-[#17191D]/82 via-55% to-transparent" />

      {/* Soft Outer Edge Vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 84% 76% at 52% 44%, transparent 48%, rgba(16, 17, 20, 0.72) 100%)',
        }}
      />

      {/* Subtle Controlled #70E000 Atmospheric Rim Accent */}
      <div
        className="absolute -bottom-24 start-8 h-64 w-96 rounded-full opacity-35 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(112, 224, 0, 0.16) 0%, rgba(23, 25, 29, 0) 72%)',
        }}
      />
    </div>
  );
};
