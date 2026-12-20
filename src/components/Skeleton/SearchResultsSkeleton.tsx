import React from 'react';
import { DiscoveryLayoutMode } from '../../features/search/models/searchModel';
import { FenzoNeonLoader } from '../loading';
import { MovieGridSkeleton } from './MovieGridSkeleton';
import { ShimmerEffect, SkeletonBase, SkeletonStagger } from './SkeletonBase';

export interface SearchResultsSkeletonProps {
  layoutMode?: DiscoveryLayoutMode;
  count?: number;
  includeHeader?: boolean;
  showPagination?: boolean;
  statusLabel?: string;
  className?: string;
}

export const SearchResultsSkeleton: React.FC<SearchResultsSkeletonProps> = React.memo(
  ({
    layoutMode = 'grid',
    count = 10,
    includeHeader = false,
    showPagination = true,
    statusLabel = 'Loading search results',
    className = '',
  }) => (
    <div
      role="status"
      aria-busy="true"
      aria-live="polite"
      aria-label={statusLabel}
      className={`space-y-6 pointer-events-none select-none ${className}`}
    >
      <div className="flex items-center justify-center rounded-2xl border border-[#70E000]/15 bg-[#080B09] py-4 px-5">
        <FenzoNeonLoader
          size="sm"
          label={statusLabel}
          showLabel
          showDots
        />
      </div>

      {/* Optional Search Results Heading & Filter/Sort Toolbar */}
      {includeHeader && (
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#111412]/10 dark:border-white/10 pb-4">
          <div className="space-y-2">
            <SkeletonBase rounded="sm" className="h-7 sm:h-8 w-52" />
            <SkeletonBase rounded="xs" stagger={1} className="h-4 w-32" />
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <SkeletonBase rounded="md" stagger={1} className="h-10 w-28" />
            <SkeletonBase rounded="md" stagger={2} className="h-10 w-36" />
            <SkeletonBase rounded="md" stagger={3} className="h-10 w-20" />
          </div>
        </div>
      )}

      {/* Results Content: Grid or List Mode */}
      {layoutMode === 'list' ? (
        <div className="space-y-3">
          {Array.from({ length: Math.min(count, 5) }).map((_, i) => {
            const stagger = ((i % 4) + 1) as SkeletonStagger;
            return (
              <ShimmerEffect
                key={i}
                className="flex flex-col sm:flex-row sm:items-center gap-4 rounded-2xl p-3.5 sm:p-4"
              >
                <SkeletonBase
                  rounded="lg"
                  stagger={stagger}
                  className="h-28 sm:h-24 w-full sm:w-40 shrink-0"
                />
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex items-center gap-2">
                    <SkeletonBase rounded="sm" stagger={stagger} className="h-5 w-48 max-w-full" />
                    <SkeletonBase rounded="xs" stagger={stagger} className="h-4 w-10" />
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <SkeletonBase rounded="xs" stagger={stagger} className="h-3 w-12" />
                    <SkeletonBase rounded="xs" stagger={stagger} className="h-3 w-10" />
                    <SkeletonBase rounded="xs" stagger={stagger} className="h-3 w-14" />
                    <SkeletonBase rounded="xs" stagger={stagger} className="h-3 w-28" />
                  </div>
                  <SkeletonBase rounded="xs" stagger={stagger} className="h-3.5 w-4/5 max-w-lg" />
                </div>
                <div className="flex sm:flex-col lg:flex-row items-center gap-2 shrink-0">
                  <SkeletonBase rounded="md" tone="accent" className="h-[38px] w-24" />
                  <SkeletonBase rounded="md" stagger={2} className="h-[38px] w-24" />
                  <SkeletonBase rounded="md" stagger={3} className="h-[38px] w-[38px]" />
                </div>
              </ShimmerEffect>
            );
          })}
        </div>
      ) : (
        <MovieGridSkeleton count={count} variant="standard" showGenre />
      )}

      {/* Pagination / Load More Placeholder */}
      {showPagination && (
        <div className="flex justify-center pt-2">
          <SkeletonBase rounded="md" stagger={2} className="h-11 w-40" />
        </div>
      )}
    </div>
  )
);

SearchResultsSkeleton.displayName = 'SearchResultsSkeleton';
