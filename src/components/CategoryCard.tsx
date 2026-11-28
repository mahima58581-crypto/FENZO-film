import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpLeft, ArrowUpRight } from 'lucide-react';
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
      className={`group relative overflow-hidden rounded-2xl bg-[#081A38] text-start ring-1 ring-[#12366A]/90 hover:ring-[#FFD000]/80 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_22px_48px_-14px_rgba(255,208,0,0.26)] flex flex-col justify-end p-5 sm:p-6 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD000] ${minHeightClass} ${className}`}
    >
      <MediaImage
        src={artwork}
        alt={title}
        titleFallback={title}
        loading="lazy"
        className="absolute inset-0 h-full w-full opacity-65 transition-transform duration-700 ease-out group-hover:scale-107 group-hover:opacity-80"
      />

      {/* Glossy Midnight Navy Atmospheric Scrim */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#050B16] via-[#081A38]/72 to-[#12366A]/20 transition-opacity duration-300"
      />

      {/* Subtle Golden Edge Illumination */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-12 -end-12 h-36 w-36 rounded-full bg-[#FFD000]/22 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#FFD000]/65 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
      />

      <div className="relative z-10 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono-tabular text-[#FFD000]">
            <span>{String(index + 1).padStart(2, '0')}</span>
            <span aria-hidden="true">·</span>
            <span>{countLabel}</span>
            {kickerLabel && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-sans font-medium text-[#A9B6CA]">{kickerLabel}</span>
              </>
            )}
          </div>

          <h2
            className="mt-1.5 text-xl sm:text-2xl font-bold tracking-tight text-[#F8FAFC] group-hover:text-[#FFD000] transition-colors duration-200"
            style={{ textWrap: 'balance' }}
          >
            {title}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[#A9B6CA] line-clamp-2 max-w-[36ch]">
            {subtitle}
          </p>
        </div>

        <span
          aria-hidden="true"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#050B16]/75 text-[#A9B6CA] ring-1 ring-[#12366A] group-hover:bg-[#FFD000] group-hover:text-[#081A38] group-hover:ring-[#FFEB38] transition-all duration-200"
        >
          {isRtl ? <ArrowUpLeft className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
        </span>
      </div>
    </motion.button>
  );
};
