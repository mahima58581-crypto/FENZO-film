import React from 'react';
import { MovieCardVariant } from '../MovieCard';
import { SkeletonBase, SkeletonStagger } from './SkeletonBase';

const VARIANT_WIDTH_CLASSES: Record<MovieCardVariant, string> = {
  standard: 'w-[172px] sm:w-[196px] lg:w-[216px] shrink-0 snap-start',
  series: 'w-[184px] sm:w-[214px] lg:w-[238px] shrink-0 snap-start',
  featured: 'w-[210px] sm:w-[244px] lg:w-[272px] shrink-0 snap-start',
  compact: 'w-[158px] sm:w-[180px] lg:w-[198px] shrink-0 snap-start',
  continue: 'w-[280px] sm:w-[324px] shrink-0 snap-start',
};

export interface MovieCardSkeletonProps {
  variant?: MovieCardVariant;
  layout?: 'portrait' | 'landscape';
  fluid?: boolean;
  showGenre?: boolean;
  stagger?: SkeletonStagger;
  className?: string;
}

export const MovieCardSkeleton: React.FC<MovieCardSkeletonProps> = React.memo(
  ({
    variant = 'standard',
    layout = 'portrait',
    fluid = false,
    showGenre = false,
    stagger = 0,
    className = '',
  }) => {
    const widthClass = fluid ? 'w-full' : VARIANT_WIDTH_CLASSES[variant];

    if (variant === 'continue') {
      return (
        <div
          aria-hidden="true"
          className={`pointer-events-none select-none ${widthClass} ${className}`}
        >
          <div className="fenzo-shimmer fenzo-shimmer-on-dark relative overflow-hidden rounded-[8px]">
            <div className="relative aspect-video w-full">
              <SkeletonBase rounded="none" stagger={stagger} tone="on-dark" className="h-full w-full fenzo-skeleton-media" />
              <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4 bg-gradient-to-t from-[#080B09]/95 via-[#080B09]/70 to-transparent">
                <SkeletonBase rounded="xs" stagger={stagger} tone="on-dark" className="h-3.5 w-3/5" />
                <SkeletonBase rounded="xs" stagger={stagger} tone="on-dark" className="mt-1.5 h-2.5 w-2/5" />
                <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-[3px] bg-white dark:bg-[#080B09] border border-[#111412]/10 dark:border-white/[0.08]">
                  <div className="h-full w-1/3 rounded-[2px] bg-[#DCE2DD] dark:bg-[#27382A]" />
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    const aspectClass = layout === 'landscape' ? 'aspect-video' : 'aspect-[2/3]';

    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none select-none ${widthClass} ${className}`}
      >
        {/* Card Poster Frame matching ExpandableMovieCard (8px low radius) */}
        <div className="fenzo-shimmer overflow-hidden rounded-[8px] shadow-[0_10px_26px_-14px_rgba(0,0,0,0.55)]">
          <div className={`relative w-full ${aspectClass}`}>
            <SkeletonBase rounded="none" stagger={stagger} className="h-full w-full" />
            {variant === 'series' && (
              <div className="absolute top-2.5 start-2.5">
                <SkeletonBase rounded="xs" stagger={stagger} tone="on-dark" className="h-4 w-16 opacity-80" />
              </div>
            )}
          </div>
        </div>

        {/* Clean Uncrowded Footer Matching Normal Card State */}
        <div className="mt-2.5 space-y-1.5">
          <SkeletonBase
            rounded="xs"
            stagger={stagger}
            className={
              variant === 'featured'
                ? 'h-4 sm:h-[18px] w-4/5'
                : variant === 'compact'
                ? 'h-3.5 w-4/5'
                : 'h-3.5 sm:h-4 w-4/5'
            }
          />
          <div className="flex items-center gap-1.5">
            {/* IMDb placeholder */}
            <SkeletonBase rounded="xs" stagger={stagger} className="h-3 w-9" />
            <span className="text-[10px] text-[#555E58]/30 dark:text-[#A0A4AB]/30">·</span>
            {/* Release year placeholder */}
            <SkeletonBase rounded="xs" stagger={stagger} className="h-3 w-8" />
            {(showGenre || variant === 'series') && (
              <>
                <span className="text-[10px] text-[#555E58]/30 dark:text-[#A0A4AB]/30">·</span>
                <SkeletonBase rounded="xs" stagger={stagger} className="h-3 w-11" />
              </>
            )}
          </div>
        </div>
      </div>
    );
  }
);

MovieCardSkeleton.displayName = 'MovieCardSkeleton';
