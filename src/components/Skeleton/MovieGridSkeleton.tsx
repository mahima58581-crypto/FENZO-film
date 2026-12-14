import React from 'react';
import { MovieCardVariant } from '../MovieCard';
import { MovieCardSkeleton } from './MovieCardSkeleton';
import { SkeletonBase, SkeletonStagger } from './SkeletonBase';

export interface MovieGridSkeletonProps {
  count?: number;
  variant?: MovieCardVariant;
  columnsClassName?: string;
  showGenre?: boolean;
  className?: string;
}

export const MovieGridSkeleton: React.FC<MovieGridSkeletonProps> = React.memo(
  ({
    count = 10,
    variant = 'standard',
    columnsClassName = 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6',
    showGenre = false,
    className = '',
  }) => (
    <div
      aria-busy="true"
      aria-label="Loading catalog"
      className={`${columnsClassName} ${className}`}
    >
      {Array.from({ length: count }).map((_, i) => (
        <MovieCardSkeleton
          key={i}
          variant={variant}
          fluid
          showGenre={showGenre}
          stagger={((i % 4) + 1) as SkeletonStagger}
        />
      ))}
    </div>
  )
);

MovieGridSkeleton.displayName = 'MovieGridSkeleton';

export interface CarouselRowSkeletonProps {
  count?: number;
  variant?: MovieCardVariant;
  showSubtitle?: boolean;
  showAction?: boolean;
  className?: string;
}

export const CarouselRowSkeleton: React.FC<CarouselRowSkeletonProps> = React.memo(
  ({
    count = 6,
    variant = 'standard',
    showSubtitle = false,
    showAction = true,
    className = '',
  }) => (
    <section
      aria-busy="true"
      aria-label="Loading section"
      className={`mx-auto max-w-[1440px] ${className}`}
    >
      <div className="mb-4 flex items-end justify-between gap-4 px-4 sm:px-6 lg:px-10">
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="h-5 w-1 rounded-full bg-[#292D32] shrink-0"
            />
            <SkeletonBase rounded="sm" className="h-5 sm:h-6 w-44 sm:w-56" />
          </div>
          {showSubtitle && <SkeletonBase rounded="xs" stagger={1} className="h-3.5 w-64 max-w-full" />}
        </div>
        {showAction && (
          <div className="flex items-center gap-1.5 shrink-0">
            <SkeletonBase rounded="md" stagger={2} className="h-9 w-9" />
            <SkeletonBase rounded="md" stagger={3} className="hidden md:block h-9 w-9" />
          </div>
        )}
      </div>

      <div className="flex gap-4 sm:gap-5 overflow-hidden px-4 sm:px-6 lg:px-10 pt-2 pb-4">
        {Array.from({ length: count }).map((_, i) => (
          <MovieCardSkeleton
            key={i}
            variant={variant}
            stagger={((i % 4) + 1) as SkeletonStagger}
          />
        ))}
      </div>
    </section>
  )
);

CarouselRowSkeleton.displayName = 'CarouselRowSkeleton';
