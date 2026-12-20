import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AppIcon } from '../icons';
import { Language, MediaItem, tText } from '../../types/streaming';
import { RatingSystemId } from '../../features/content-rating/models/contentRatingModel';
import {
  HeroScheduleDay,
  HERO_COPY,
  computeStarCount,
  formatPadIndex,
} from './heroScheduleData';

interface FeaturedMovieInfoProps {
  media: MediaItem;
  activeDay: HeroScheduleDay;
  dayIndex: number;
  language: Language;
  ratingSystem?: RatingSystemId;
  prefersReducedMotion: boolean | null;
  onSelectTitle: () => void;
}

export const FeaturedMovieInfo: React.FC<FeaturedMovieInfoProps> = ({
  media,
  activeDay,
  dayIndex,
  language,
  prefersReducedMotion,
  onSelectTitle,
}) => {
  const copy = HERO_COPY[language];
  const titleText = tText(media.title, language);
  const starCount = computeStarCount(media.imdbScore);

  const seasonsCount = media.seasons?.length || 1;
  const episodesCount = (media.seasons || []).reduce(
    (sum, s) => sum + s.episodes.length,
    0
  );

  const runtimeOrEpisodes =
    media.type === 'series'
      ? language === 'en'
        ? `${seasonsCount}${copy.seasonsLabel} · ${episodesCount} ${copy.episodesLabel}`
        : `${seasonsCount} ${copy.seasonsLabel} · ${episodesCount} ${copy.episodesLabel}`
      : `${media.durationMinutes} ${copy.minutesUnit}`;

  const itemVariants = {
    hidden: prefersReducedMotion
      ? { opacity: 1, y: 0 }
      : { opacity: 0, y: 18, filter: 'blur(6px)' },
    visible: {
      opacity: 1,
      y: 0,
      filter: 'blur(0px)',
      transition: {
        duration: prefersReducedMotion ? 0.01 : 0.52,
        ease: [0.16, 1, 0.3, 1] as const,
      },
    },
  };

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={`${activeDay}-${media.id}`}
        initial="hidden"
        animate="visible"
        exit={{
          opacity: 0,
          y: prefersReducedMotion ? 0 : -14,
          filter: prefersReducedMotion ? 'none' : 'blur(6px)',
          transition: { duration: prefersReducedMotion ? 0.01 : 0.24, ease: 'easeIn' },
        }}
        variants={{
          hidden: { opacity: 1 },
          visible: {
            opacity: 1,
            transition: {
              staggerChildren: prefersReducedMotion ? 0 : 0.07,
            },
          },
        }}
        className="space-y-4"
      >
        <motion.div variants={itemVariants}>
          <h1
            data-hero-interactive="true"
            onClick={(e) => {
              e.stopPropagation();
              onSelectTitle();
            }}
            className="text-2xl sm:text-4xl lg:text-[46px] font-extrabold tracking-tight text-[#F5F5F5] hover:text-[#70E000] transition-colors duration-200 cursor-pointer leading-[1.16] text-balance drop-shadow-[0_4px_20px_rgba(16,17,20,0.9)]"
          >
            {titleText}
          </h1>
        </motion.div>

        {/* 2. Rating & Release Information */}
        <motion.div
          variants={itemVariants}
          className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs sm:text-[13px]"
        >
          <div
            className="inline-flex items-center gap-1"
            aria-label={`${copy.imdbLabel} ${media.imdbScore}`}
          >
            {[1, 2, 3, 4, 5].map((starIdx) => (
              <AppIcon
                key={starIdx}
                name="media.rating"
                size={14}
                filled={starIdx <= starCount}
                className={starIdx <= starCount ? 'text-[#70E000]' : 'text-[#A0A4AB]/35'}
              />
            ))}
            <span className="ms-1.5 font-mono-tabular font-bold text-[#F5F5F5]">
              {media.imdbScore}
            </span>
            <span className="text-[#A0A4AB] font-medium text-[11px]">
              {copy.imdbLabel}
            </span>
          </div>

          <span aria-hidden="true" className="text-[#A0A4AB]/45">·</span>

          <span className="font-mono-tabular font-semibold text-[#F5F5F5]">
            {media.year}
          </span>

          <span aria-hidden="true" className="text-[#A0A4AB]/45">·</span>

          <span className="font-mono-tabular text-[#A0A4AB]">
            {runtimeOrEpisodes}
          </span>

          <span aria-hidden="true" className="text-[#A0A4AB]/45">·</span>

          <span className="font-mono-tabular text-[11px] font-semibold text-[#70E000]">
            {media.quality}
          </span>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
