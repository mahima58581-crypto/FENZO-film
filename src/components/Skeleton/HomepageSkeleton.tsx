import React from 'react';
import { FenzoDoubleLayerLoader } from '../loading';
import { HeroSkeleton } from './HeroSkeleton';
import { CarouselRowSkeleton, MovieGridSkeleton } from './MovieGridSkeleton';
import { ShimmerEffect, SkeletonBase } from './SkeletonBase';

export interface HomepageSkeletonProps {
  className?: string;
}

export const HomepageSkeleton: React.FC<HomepageSkeletonProps> = React.memo(
  ({ className = '' }) => (
    <div
      role="status"
      aria-busy="true"
      aria-live="polite"
      aria-label="Loading homepage"
      className={`pb-24 md:pb-16 bg-[#F5F5F7] dark:bg-transparent pointer-events-none select-none ${className}`}
    >
      {/* Hero Section Placeholder (Navbar above remains untouched) */}
      <HeroSkeleton />

      {/* Quick Discovery Categories Bar */}
      <div className="py-8 sm:py-10">
        <div className="fenzo-shell">
          <div className="mb-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="rounded-xl border border-[#70E000]/20 bg-[#080B09] p-1.5">
                <FenzoDoubleLayerLoader size="xs" showLabel={false} showDots={false} />
              </div>
              <span aria-hidden="true" className="h-5 w-1 rounded-full bg-[#E5E9E6] dark:bg-[#292D32]" />
              <SkeletonBase rounded="sm" className="h-5 w-48" />
            </div>
            <SkeletonBase rounded="sm" stagger={1} className="h-8 w-20" />
          </div>
          <div className="flex items-center gap-2.5 overflow-hidden pb-1">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((idx) => (
              <SkeletonBase
                key={idx}
                rounded="md"
                stagger={((idx % 4) + 1) as 1 | 2 | 3 | 4}
                className="h-[42px] w-28 sm:w-32 shrink-0"
              />
            ))}
          </div>
        </div>
      </div>

      {/* Exclusive Originals Spotlight Placeholder */}
      <div className="border-y border-[#111412]/10 dark:border-white/10 py-10 sm:py-12">
        <div className="fenzo-shell">
          <ShimmerEffect onDark className="overflow-hidden rounded-3xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 flex flex-col justify-between space-y-6">
                <div className="space-y-3">
                  <SkeletonBase rounded="xs" tone="on-dark" className="h-4 w-36" />
                  <SkeletonBase rounded="md" tone="on-dark" stagger={1} className="h-8 sm:h-9 w-4/5" />
                  <div className="flex items-center gap-2">
                    <SkeletonBase rounded="xs" tone="on-dark" stagger={1} className="h-3.5 w-12" />
                    <SkeletonBase rounded="xs" tone="on-dark" stagger={2} className="h-3.5 w-10" />
                    <SkeletonBase rounded="xs" tone="on-dark" stagger={3} className="h-3.5 w-24" />
                  </div>
                  <div className="space-y-2 pt-2">
                    <SkeletonBase rounded="xs" tone="on-dark" stagger={1} className="h-3.5 w-full" />
                    <SkeletonBase rounded="xs" tone="on-dark" stagger={2} className="h-3.5 w-11/12" />
                    <SkeletonBase rounded="xs" tone="on-dark" stagger={3} className="h-3.5 w-2/3" />
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <SkeletonBase rounded="md" tone="accent" className="h-12 w-36" />
                  <SkeletonBase rounded="md" tone="on-dark" stagger={2} className="h-12 w-32" />
                  <SkeletonBase rounded="md" tone="on-dark" stagger={3} className="h-12 w-12" />
                </div>
              </div>
              <div className="lg:col-span-7 min-h-[240px] sm:min-h-[320px]">
                <SkeletonBase rounded="none" tone="on-dark" stagger={1} className="h-full w-full" />
              </div>
            </div>
          </ShimmerEffect>
        </div>
      </div>

      {/* Trending Now Horizontal Carousel */}
      <div className="py-10 sm:py-12">
        <CarouselRowSkeleton count={6} variant="standard" />
      </div>

      {/* Most Popular Horizontal Carousel */}
      <div className="border-y border-[#111412]/10 dark:border-white/10 py-10 sm:py-12">
        <CarouselRowSkeleton count={5} variant="featured" />
      </div>

      {/* Popular TV Series 4-Col Grid */}
      <div className="border-b border-[#111412]/10 dark:border-white/10 py-10 sm:py-12">
        <div className="fenzo-shell">
          <div className="mb-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <span aria-hidden="true" className="h-5 w-1 rounded-full bg-[#E5E9E6] dark:bg-[#292D32]" />
              <SkeletonBase rounded="sm" className="h-5 sm:h-6 w-44" />
            </div>
            <SkeletonBase rounded="sm" stagger={1} className="h-8 w-20" />
          </div>
          <MovieGridSkeleton
            count={4}
            variant="series"
            columnsClassName="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6"
          />
        </div>
      </div>

      {/* Personalized Recommendations Horizontal Carousel */}
      <div className="py-10 sm:py-12">
        <CarouselRowSkeleton count={6} variant="compact" showSubtitle />
      </div>

      {/* Genre Collections 3-Col Grid */}
      <div className="py-10 sm:py-12">
        <div className="fenzo-shell">
          <div className="mb-5 space-y-2">
            <div className="flex items-center gap-2.5">
              <span aria-hidden="true" className="h-5 w-1 rounded-full bg-[#E5E9E6] dark:bg-[#292D32]" />
              <SkeletonBase rounded="sm" className="h-5 sm:h-6 w-48" />
            </div>
            <SkeletonBase rounded="xs" stagger={1} className="h-3.5 w-72 max-w-full" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {[1, 2, 3].map((idx) => (
              <ShimmerEffect key={idx} onDark className="rounded-2xl p-5 min-h-[172px] flex flex-col justify-end">
                <SkeletonBase rounded="xs" tone="on-dark" stagger={idx as 1 | 2 | 3} className="h-3 w-24" />
                <SkeletonBase rounded="sm" tone="on-dark" stagger={idx as 1 | 2 | 3} className="mt-2 h-5 w-40" />
                <SkeletonBase rounded="xs" tone="on-dark" stagger={idx as 1 | 2 | 3} className="mt-2 h-3 w-56 max-w-full" />
              </ShimmerEffect>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
);

HomepageSkeleton.displayName = 'HomepageSkeleton';
