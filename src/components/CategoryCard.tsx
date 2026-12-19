import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { AppIcon } from './icons';
import { MediaImage } from './MediaImage';

interface CategoryCardProps {
  index: number;
  title: string;
  subtitle: string;
  artwork: string;
  countLabel: string;
  kickerLabel?: string;
  isRtl?: boolean;
  className?: string;
  minHeightClass?: string;
  onClick: () => void;
}

export const CategoryCard: React.FC<CategoryCardProps> = ({
  index,
  title,
  subtitle,
  artwork,
  countLabel,
  kickerLabel,
  isRtl = false,
  className = '',
  minHeightClass = 'min-h-[190px] sm:min-h-[225px]',
  onClick,
}) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.button
      type="button"
      onClick={onClick}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
      whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.45,
        delay: Math.min(index * 0.035, 0.28),
        ease: [0.16, 1, 0.3, 1],
      }}
      className={`group relative overflow-hidden rounded-2xl bg-white dark:bg-[#191A1F] text-start ring-1 ring-[#9D9FA8]/25 hover:ring-[#9D9FA8] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 hover:shadow-[0_24px_50px_-14px_rgba(157,159,168,0.45)] flex flex-col justify-end p-5 sm:p-6 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#70E000] ${minHeightClass} ${className}`}
    >
      <MediaImage
        src={artwork}
        alt={title}
        titleFallback={title}
        loading="lazy"
        className="absolute inset-0 h-full w-full opacity-65 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-107 group-hover:opacity-80"
      />

      {/* Electric Noir Atmospheric Scrim */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#101114] via-[#191A1F]/78 to-[#3E414A]/22 transition-opacity duration-300"
      />

      {/* Electric Blue & Lime Edge Illumination */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-12 -end-12 h-36 w-36 rounded-full bg-[#3E414A]/28 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#70E000]/75 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
      />

      <div className="relative z-10 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono-tabular text-[#555E58] dark:text-[#9D9FA8]">
            <span className="text-[#2D6200] dark:text-[#70E000] font-semibold">{String(index + 1).padStart(2, '0')}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#141815]/90 dark:text-[#F5F5F7]/90">{countLabel}</span>
            {kickerLabel && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-sans font-medium text-[#555E58] dark:text-[#9D9FA8]">{kickerLabel}</span>
              </>
            )}
          </div>

          <h2 className="mt-1.5 text-xl sm:text-2xl font-bold tracking-tight text-[#141815] dark:text-[#F5F5F7] group-hover:text-[#2D6200] dark:group-hover:text-[#70E000] transition-colors duration-200">
            {title}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[#555E58] dark:text-[#9D9FA8] line-clamp-2 max-w-[36ch]">
            {subtitle}
          </p>
        </div>

        <span
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4F6F5]/85 dark:bg-[#101114]/85 text-[#141815] dark:text-[#F5F5F7] ring-1 ring-[#9D9FA8]/30 group-hover:bg-[#3E414A] group-hover:text-[#141815] dark:group-hover:text-[#F5F5F7] group-hover:ring-[#9D9FA8] transition-all duration-200"
        >
          <AppIcon name={isRtl ? 'ui.upLeft' : 'ui.upRight'} size="xs" />
        </span>
      </div>
    </motion.button>
  );
};
