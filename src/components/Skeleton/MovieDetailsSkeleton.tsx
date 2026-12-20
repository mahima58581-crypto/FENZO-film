import React from 'react';
import { FenzoDoubleLayerLoader } from '../loading';
import { CarouselRowSkeleton } from './MovieGridSkeleton';
import { ShimmerEffect, SkeletonBase, SkeletonStagger } from './SkeletonBase';

export interface MovieDetailsSkeletonProps {
  className?: string;
}

export const MovieDetailsSkeleton: React.FC<MovieDetailsSkeletonProps> = React.memo(
  ({ className = '' }) => (
    <div
      role="status"
      aria-busy="true"
      aria-live="polite"
      aria-label="Loading movie details"
      className={`pb-24 md:pb-16 bg-[#F5F5F7] dark:bg-[#080B09] pointer-events-none select-none ${className}`}
    >
      {/* 1. Large Cinematic Hero Backdrop + Poster + Metadata + Actions */}
      <section className="relative min-h-[540px] sm:min-h-[610px] lg:min-h-[680px] flex items-end overflow-hidden bg-white dark:bg-[#080B09]">
        <SkeletonBase rounded="none" tone="on-dark" className="absolute inset-0 opacity-60" />

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#080B09] via-[#080B09]/78 to-[#080B09]/45"
        />

        <div className="pointer-events-none absolute top-24 inset-x-0 z-10 flex justify-center">
          <FenzoDoubleLayerLoader size="md" showLabel showDots />
        </div>

        <div className="relative z-10 fenzo-shell pt-24 pb-10 sm:pb-14">
          {/* Top Back Action */}
          <div className="mb-8">
            <SkeletonBase rounded="md" tone="on-dark" className="h-10 w-28" />
          </div>

          <div className="grid gap-8 lg:grid-cols-[240px_1fr] xl:grid-cols-[260px_1fr] items-end">
            {/* Poster Placeholder Matching 3:4 Card Ratio */}
            <div className="hidden lg:block">
              <ShimmerEffect onDark className="rounded-[8px] overflow-hidden shadow-2xl">
                <SkeletonBase rounded="none" tone="on-dark" className="aspect-[3/4] w-full" />
              </ShimmerEffect>
            </div>

            {/* Metadata, Title, Description & Action Buttons */}
            <div className="space-y-4 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2.5">
                <SkeletonBase rounded="xs" tone="on-dark" className="h-4 w-16" />
                <SkeletonBase rounded="xs" tone="on-dark" stagger={1} className="h-4 w-12" />
                <SkeletonBase rounded="xs" tone="on-dark" stagger={2} className="h-4 w-32" />
                <SkeletonBase rounded="xs" tone="on-dark" stagger={3} className="h-4 w-14" />
                <SkeletonBase rounded="xs" tone="on-dark" stagger={4} className="h-5 w-12" />
              </div>

              <SkeletonBase rounded="md" tone="on-dark" stagger={1} className="h-10 sm:h-12 w-3/4 max-w-xl" />
              <SkeletonBase rounded="xs" tone="on-dark" stagger={2} className="h-4 w-64 max-w-full" />

              <div className="space-y-2 pt-1 max-w-2xl">
                <SkeletonBase rounded="xs" tone="on-dark" stagger={1} className="h-3.5 w-full" />
                <SkeletonBase rounded="xs" tone="on-dark" stagger={2} className="h-3.5 w-11/12" />
                <SkeletonBase rounded="xs" tone="on-dark" stagger={3} className="h-3.5 w-3/4" />
              </div>

              {/* Action Buttons Bar */}
              <div className="pt-3 flex flex-wrap items-center gap-3">
                <SkeletonBase rounded="md" tone="accent" className="h-[50px] w-44" />
                <SkeletonBase rounded="md" tone="on-dark" stagger={2} className="h-[50px] w-36" />
                <SkeletonBase rounded="md" tone="on-dark" stagger={3} className="h-[50px] w-[50px]" />
                <SkeletonBase rounded="md" tone="on-dark" stagger={4} className="h-[50px] w-[50px]" />
                <SkeletonBase rounded="md" tone="on-dark" stagger={4} className="h-[50px] w-[50px]" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Body */}
      <div className="w-full space-y-14 pt-10 sm:pt-12">
        {/* 2. Movie Information Spec Grid */}
        <section className="px-4 sm:px-6 lg:px-10 space-y-5">
          <div className="flex items-center gap-2.5">
            <span aria-hidden="true" className="h-5 w-1 rounded-full bg-[#E5E9E6] dark:bg-[#292D32]" />
            <SkeletonBase rounded="sm" className="h-6 w-48" />
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {[1, 2, 3, 4].map((idx) => (
              <ShimmerEffect key={idx} className="rounded-2xl p-4 space-y-2">
                <SkeletonBase rounded="xs" stagger={idx as SkeletonStagger} className="h-3 w-20" />
                <SkeletonBase rounded="sm" stagger={idx as SkeletonStagger} className="h-5 w-32" />
              </ShimmerEffect>
            ))}
          </div>
        </section>

        {/* 3. Story & Synopsis Block */}
        <section className="px-4 sm:px-6 lg:px-10 space-y-4">
          <div className="flex items-center gap-2.5">
            <span aria-hidden="true" className="h-5 w-1 rounded-full bg-[#E5E9E6] dark:bg-[#292D32]" />
            <SkeletonBase rounded="sm" className="h-6 w-40" />
          </div>
          <ShimmerEffect className="rounded-2xl p-5 sm:p-6 space-y-2.5">
            <SkeletonBase rounded="xs" className="h-3.5 w-full" />
            <SkeletonBase rounded="xs" stagger={1} className="h-3.5 w-11/12" />
            <SkeletonBase rounded="xs" stagger={2} className="h-3.5 w-4/5" />
          </ShimmerEffect>
        </section>

        {/* 4. Cast & Crew Placeholders Matching CastCarousel & CrewList */}
        <section className="px-4 sm:px-6 lg:px-10 space-y-8">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span aria-hidden="true" className="h-4 w-1 rounded-full bg-[#E5E9E6] dark:bg-[#292D32]" />
                <SkeletonBase rounded="sm" className="h-5 w-36" />
              </div>
              <div className="flex items-center gap-1.5">
                <SkeletonBase rounded="md" className="h-9 w-9" />
                <SkeletonBase rounded="md" stagger={1} className="h-9 w-9" />
              </div>
            </div>

            <div className="flex items-center gap-4 overflow-hidden pb-2 pt-1">
              {[1, 2, 3, 4, 5, 6, 7].map((idx) => (
                <ShimmerEffect
                  key={idx}
                  className="flex flex-col items-center shrink-0 w-28 sm:w-32 rounded-2xl p-2.5"
                >
                  <SkeletonBase
                    rounded="lg"
                    stagger={((idx % 4) + 1) as SkeletonStagger}
                    className="h-24 w-24 sm:h-28 sm:w-28"
                  />
                  <div className="mt-2.5 w-full space-y-1.5 flex flex-col items-center">
                    <SkeletonBase rounded="xs" className="h-3 w-4/5" />
                    <SkeletonBase rounded="xs" stagger={1} className="h-2.5 w-3/5" />
                  </div>
                </ShimmerEffect>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <span aria-hidden="true" className="h-4 w-1 rounded-full bg-[#E5E9E6] dark:bg-[#292D32]" />
              <SkeletonBase rounded="sm" className="h-5 w-44" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {[1, 2, 3].map((idx) => (
                <ShimmerEffect
                  key={idx}
                  className="flex items-center justify-between gap-3 rounded-xl p-3.5"
                >
                  <div className="space-y-1.5 flex-1">
                    <SkeletonBase rounded="xs" stagger={idx as SkeletonStagger} className="h-3.5 w-32" />
                    <SkeletonBase rounded="xs" stagger={idx as SkeletonStagger} className="h-2.5 w-20" />
                  </div>
                  <SkeletonBase rounded="xs" stagger={idx as SkeletonStagger} className="h-3 w-14" />
                </ShimmerEffect>
              ))}
            </div>
          </div>
        </section>

        {/* 5. Similar Movies Skeleton Carousel */}
        <CarouselRowSkeleton count={6} variant="compact" showSubtitle />
      </div>
    </div>
  )
);

MovieDetailsSkeleton.displayName = 'MovieDetailsSkeleton';
