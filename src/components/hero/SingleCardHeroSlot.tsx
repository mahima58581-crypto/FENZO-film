import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Language, tText } from '../../types/streaming';
import { MediaImage } from '../MediaImage';
import { AppIcon } from '../icons';
import {
  HeroEntry,
  formatPadIndex,
} from './heroScheduleData';

interface SingleCardHeroSlotProps {
  activeEntry: HeroEntry;
  language: Language;
  prefersReducedMotion: boolean | null;
  onSelectEntry: (entry: HeroEntry) => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}

export const SingleCardHeroSlot: React.FC<SingleCardHeroSlotProps> = ({
  activeEntry,
  language,
  prefersReducedMotion,
  onSelectEntry,
  onMouseEnter,
  onMouseLeave,
}) => {
  const titleText = tText(activeEntry.media.title, language);
  const subLabel =
    activeEntry.media.type === 'series'
      ? `${activeEntry.media.seasons?.length || 1} فصل`
      : `${activeEntry.media.year}`;

  return (
    <div className="relative flex items-center justify-center lg:justify-end w-full py-2 [perspective:1200px]">
      <AnimatePresence mode="wait">
        <motion.div
          key={`${activeEntry.day}:${activeEntry.media.id}`}
          initial={
            prefersReducedMotion
              ? { opacity: 1 }
              : {
                  opacity: 0,
                  scale: 0.88,
                  y: 28,
                  rotateX: -12,
                  rotateY: 14,
                  filter: 'blur(10px)',
                }
          }
          animate={{
            opacity: 1,
            scale: 1,
            y: 0,
            rotateX: 0,
            rotateY: 0,
            filter: 'blur(0px)',
          }}
          exit={
            prefersReducedMotion
              ? { opacity: 0 }
              : {
                  opacity: 0,
                  scale: 0.9,
                  y: -22,
                  rotateX: 10,
                  rotateY: -12,
                  filter: 'blur(8px)',
                  transition: { duration: 0.3, ease: [0.4, 0, 1, 1] },
                }
          }
          transition={{
            duration: prefersReducedMotion ? 0.01 : 0.72,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="flex flex-col items-center lg:items-end gap-2 w-full max-w-[210px] sm:max-w-[230px] lg:max-w-[250px] xl:max-w-[275px] [transform-style:preserve-3d]"
        >
          {/* Sequence Number above Single Active Card */}
          <motion.span
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.45, delay: 0.08 }}
            className="font-mono-tabular text-xs font-extrabold tracking-widest text-[#70E000] drop-shadow-[0_0_12px_rgba(112,224,0,0.8)]"
          >
            {formatPadIndex(activeEntry.dayIndex)}
          </motion.span>

          {/* Single Active Vertical Poster Card */}
          <div
            onClick={() => onSelectEntry(activeEntry)}
            onMouseEnter={onMouseEnter}
            onMouseLeave={onMouseLeave}
            className="group relative w-full aspect-[2/3] overflow-hidden rounded-[12px] bg-[#24272D] text-start border-[1.5px] border-[#70E000] shadow-[0_20px_48px_-10px_rgba(112,224,0,0.45),0_0_24px_-6px_rgba(112,224,0,0.3)] cursor-pointer focus-visible:outline-none"
          >
            <motion.div
              initial={prefersReducedMotion ? { scale: 1 } : { scale: 1.14 }}
              animate={{ scale: 1 }}
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="h-full w-full"
            >
              <MediaImage
                src={activeEntry.media.poster}
                alt={titleText}
                contentId={activeEntry.media.id}
                titleFallback={titleText}
                loading="eager"
                fetchPriority="high"
                sizes="(max-width: 640px) 210px, 230px"
                className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
              />
            </motion.div>

            {/* Cinematic Light Sheen Sweep on Card Entry */}
            {!prefersReducedMotion && (
              <motion.span
                aria-hidden="true"
                initial={{ x: '-140%', opacity: 0 }}
                animate={{ x: '240%', opacity: [0, 0.75, 0] }}
                transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1], delay: 0.12 }}
                className="pointer-events-none absolute inset-y-0 -inset-x-8 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/35 to-transparent z-10"
              />
            )}

            {/* Cinematic Gradient over Poster */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#17191D] via-[#17191D]/40 to-transparent opacity-95"
            />

            {/* Top Green Specular Rim */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-[#70E000] shadow-[0_0_12px_#70E000] z-20"
            />

            {/* Bottom Card Title & Meta */}
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.5, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-x-0 bottom-0 p-3 z-20"
            >
              <h3 className="text-xs sm:text-[13px] font-extrabold leading-snug line-clamp-1 text-[#F5F5F5]">
                {titleText}
              </h3>
              <div className="mt-1 flex items-center justify-between gap-1 text-[11px] font-mono-tabular text-[#A0A4AB]">
                <span>{subLabel}</span>
                <span className="inline-flex items-center gap-1 text-[#70E000] font-bold">
                  <AppIcon name="media.rating" size={11} filled />
                  <span>{activeEntry.media.imdbScore}</span>
                </span>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
