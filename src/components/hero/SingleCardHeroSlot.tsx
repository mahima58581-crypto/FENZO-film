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
    <div className="relative flex items-center justify-center lg:justify-end w-full py-2">
      <AnimatePresence mode="wait">
        <motion.div
          key={`${activeEntry.day}:${activeEntry.media.id}`}
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.94, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -12 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-center lg:items-end gap-2 w-full max-w-[210px] sm:max-w-[230px] lg:max-w-[250px]"
        >
          <span className="font-mono-tabular text-xs font-bold tracking-widest text-[#70E000] drop-shadow-[0_0_10px_rgba(112,224,0,0.6)]">
            {formatPadIndex(activeEntry.dayIndex)}
          </span>

          <div
            data-hero-interactive="true"
            onClick={(e) => {
              e.stopPropagation();
              onSelectEntry(activeEntry);
            }}
            onMouseEnter={onMouseEnter}
            onMouseLeave={onMouseLeave}
            className="group relative w-full aspect-[2/3] overflow-hidden rounded-xl bg-[#191A1F] text-start border border-[#9D9FA8]/30 shadow-xl transition-all duration-300 hover:-translate-y-2.5 hover:border-[#70E000]/60 hover:shadow-[0_28px_60px_-14px_rgba(112,224,0,0.38),0_0_30px_-8px_rgba(112,224,0,0.25)] cursor-pointer focus-visible:outline-none"
          >
            {/* Hover light sheen sweep animation */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/25 to-transparent z-20"
            />

            <MediaImage
              src={activeEntry.media.poster}
              alt={titleText}
              contentId={activeEntry.media.id}
              titleFallback={titleText}
              loading="eager"
              fetchPriority="high"
              sizes="(max-width: 640px) 210px, 230px"
              className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-108"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-[#101114] via-transparent to-transparent opacity-90 group-hover:opacity-95 transition-opacity" />

            <div className="absolute inset-x-0 bottom-0 p-3 z-30">
              <h3 className="text-xs sm:text-sm font-bold leading-snug line-clamp-1 text-[#F5F5F7] group-hover:text-[#70E000] transition-colors">
                {titleText}
              </h3>
              <div className="mt-1 flex items-center justify-between gap-1 text-[11px] font-mono-tabular text-[#9D9FA8]">
                <span>{subLabel}</span>
                <span className="inline-flex items-center gap-1 text-[#70E000] font-semibold">
                  <AppIcon name="media.rating" size={11} filled />
                  <span>{activeEntry.media.imdbScore}</span>
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
