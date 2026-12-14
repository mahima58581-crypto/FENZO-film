import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Language, tText } from '../../types/streaming';
import { MediaImage } from '../MediaImage';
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
    <div className="relative flex items-center justify-center lg:justify-end w-full py-2">
      <AnimatePresence mode="wait">
        <motion.div
          key={`${activeEntry.day}:${activeEntry.media.id}`}
          initial={
            prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.94, y: 14 }
          }
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={
            prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -10 }
          }
          transition={{
            duration: prefersReducedMotion ? 0.01 : 0.65,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="flex flex-col items-center lg:items-end gap-1.5 w-full max-w-[210px] sm:max-w-[230px]"
        >
          {/* Sequence Number above Single Active Card */}
          <span className="font-mono-tabular text-[11px] font-bold tracking-wider text-[#70E000]">
            {formatPadIndex(activeEntry.dayIndex)}
          </span>

          {/* Single Active Vertical Poster Card */}
          <div
            onClick={() => onSelectEntry(activeEntry)}
            onMouseEnter={onMouseEnter}
            onMouseLeave={onMouseLeave}
            className="group relative w-full aspect-[2/3] overflow-hidden rounded-[12px] bg-[#24272D] text-start border-[1.5px] border-[#70E000] shadow-[0_18px_40px_-10px_rgba(112,224,0,0.38)] cursor-pointer focus-visible:outline-none"
          >
            <MediaImage
              src={activeEntry.media.poster}
              alt={titleText}
              className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
            />

            {/* Cinematic Gradient over Poster */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#17191D] via-[#17191D]/40 to-transparent opacity-95"
            />

            {/* Top Green Specular Rim */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-[#70E000]"
            />

            {/* Bottom Card Title & Meta */}
            <div className="absolute inset-x-0 bottom-0 p-3">
              <h3 className="text-xs sm:text-[13px] font-extrabold leading-snug line-clamp-1 text-[#F5F5F5]">
                {titleText}
              </h3>
              <div className="mt-1 flex items-center justify-between gap-1 text-[11px] font-mono-tabular text-[#A0A4AB]">
                <span>{subLabel}</span>
                <span className="text-[#70E000] font-bold">★ {activeEntry.media.imdbScore}</span>
              </div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
