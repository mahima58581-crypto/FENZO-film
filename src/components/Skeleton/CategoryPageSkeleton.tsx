import React from 'react';
import { MovieGridSkeleton, CarouselRowSkeleton } from './MovieGridSkeleton';
import { ShimmerEffect, SkeletonBase, SkeletonStagger } from './SkeletonBase';

export interface CategoryPageSkeletonProps {
  mode?: 'overview' | 'detail';
  className?: string;
}

export const CategoryPageSkeleton: React.FC<CategoryPageSkeletonProps> = React.memo(
  ({ mode = 'detail', className = '' }) => (
    <div
      role="status"
      aria-busy="true"
      aria-live="polite"
      aria-label="Loading category page"
      className={`min-h-screen bg-[#F5F5F7] dark:bg-transparent pb-28 md:pb-20 pointer-events-none select-none ${className}`}
    >
      {/* Cinematic Category Hero / Header */}
      <section className="relative overflow-hidden border-b border-white/10 bg-[#17191D]">
        <SkeletonBase rounded="none" tone="on-dark" className="absolute inset-0 opacity-45" />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#17191D] via-[#17191D]/82 to-[#17191D]/70"
        />

        <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 pt-8 pb-10 sm:py-12">
          {mode === 'detail' && (
            <SkeletonBase rounded="md" tone="on-dark" className="mb-6 h-11 w-36" />
          )}

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="max-w-3xl space-y-2.5 flex-1">
              <SkeletonBase rounded="xs" tone="on-dark" className="h-3.5 w-32" />
              <SkeletonBase rounded="md" tone="on-dark" stagger={1} className="h-9 sm:h-11 w-64 sm:w-80 max-w-full" />
              <SkeletonBase rounded="xs" tone="on-dark" stagger={2} className="h-4 w-full max-w-xl" />
              <SkeletonBase rounded="xs" tone="on-dark" stagger={3} className="h-4 w-2/3 max-w-md" />
            </div>

            {mode === 'overview' && (
              <div className="flex items-center gap-2 shrink-0">
                <SkeletonBase rounded="md" tone="on-dark" stagger={1} className="h-10 w-28" />
                <SkeletonBase rounded="md" tone="on-dark" stagger={2} className="h-10 w-32" />
              </div>
            )}
          </div>
        </div>
      </section>

      {mode === 'overview' ? (
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 space-y-12 pt-8">
          {/* Featured Editorial Collections Grid */}
          <div className="space-y-5">
            <div className="flex items-end justify-between border-b border-white/10 pb-4">
              <div className="space-y-2">
                <SkeletonBase rounded="xs" className="h-3.5 w-28" />
                <SkeletonBase rounded="sm" stagger={1} className="h-7 w-56" />
                <SkeletonBase rounded="xs" stagger={2} className="h-3.5 w-72 max-w-full" />
              </div>
              <SkeletonBase rounded="xs" stagger={1} className="h-4 w-20" />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5 sm:gap-4">
              {[1, 2, 3, 4, 5].map((idx) => (
                <ShimmerEffect
                  key={idx}
                  onDark
                  className="rounded-2xl aspect-[4/3] p-4 flex flex-col justify-end"
                >
                  <SkeletonBase
                    rounded="sm"
                    tone="on-dark"
                    stagger={((idx % 4) + 1) as SkeletonStagger}
                    className="h-4 w-28"
                  />
                  <SkeletonBase
                    rounded="xs"
                    tone="on-dark"
                    stagger={((idx % 4) + 1) as SkeletonStagger}
                    className="mt-1.5 h-3 w-16"
                  />
                </ShimmerEffect>
              ))}
            </div>
          </div>

          {/* Genre Worlds Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5 sm:gap-4">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((idx) => (
              <ShimmerEffect
                key={idx}
                onDark
                className="rounded-2xl aspect-[16/10] p-4 flex flex-col justify-end"
              >
                <SkeletonBase
                  rounded="sm"
                  tone="on-dark"
                  stagger={((idx % 4) + 1) as SkeletonStagger}
                  className="h-4 w-24"
                />
                <SkeletonBase
                  rounded="xs"
                  tone="on-dark"
                  stagger={((idx % 4) + 1) as SkeletonStagger}
                  className="mt-1.5 h-3 w-14"
                />
              </ShimmerEffect>
            ))}
          </div>
        </div>
      ) : (
        <div className="mx-auto max-w-[1440px] pt-8 space-y-10">
          {/* Trending Carousel in Category */}
          <CarouselRowSkeleton count={6} variant="standard" />

          {/* Filter Tabs, Search Bar & Sort Controls */}
          <section className="px-4 sm:px-6 lg:px-10 space-y-6">
            <ShimmerEffect className="rounded-2xl p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <SkeletonBase rounded="md" className="h-10 w-20" />
                <SkeletonBase rounded="md" stagger={1} className="h-10 w-24" />
                <SkeletonBase rounded="md" stagger={2} className="h-10 w-24" />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <SkeletonBase rounded="xs" stagger={1} className="h-4 w-24" />
                <SkeletonBase rounded="md" stagger={2} className="h-9 w-24" />
                <SkeletonBase rounded="md" stagger={3} className="h-9 w-24" />
                <SkeletonBase rounded="md" stagger={4} className="h-9 w-24" />
              </div>
            </ShimmerEffect>

            <MovieGridSkeleton count={10} variant="standard" showGenre />

            <div className="pt-4 flex justify-center">
              <SkeletonBase rounded="md" stagger={2} className="h-11 w-40" />
            </div>
          </section>
        </div>
      )}
    </div>
  )
);

CategoryPageSkeleton.displayName = 'CategoryPageSkeleton';
