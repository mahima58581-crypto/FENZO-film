import React from 'react';
import { SkeletonBase } from './SkeletonBase';

export interface HeroSkeletonProps {
  className?: string;
}

export const HeroSkeleton: React.FC<HeroSkeletonProps> = React.memo(({ className = '' }) => (
  <section
    aria-busy="true"
    aria-label="Loading featured showcase"
    className={`relative -mt-14 md:-mt-[74px] w-full overflow-hidden bg-white dark:bg-[#080B09] pointer-events-none select-none ${className}`}
  >
    <div className="relative min-h-[640px] sm:min-h-[680px] lg:min-h-[760px] flex flex-col justify-end">
      {/* Cinematic Backdrop Shimmer Surface */}
      <SkeletonBase rounded="none" tone="on-dark" className="absolute inset-0 opacity-65" />

      {/* Layered Contrast Gradients Matching Real HeroSection */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#080B09] via-[#080B09]/74 to-[#080B09]/45"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#080B09]/92 via-[#080B09]/45 to-transparent rtl:bg-gradient-to-l"
      />

      {/* Content Container Matching HeroSection Grid */}
      <div className="relative z-10 fenzo-shell pt-20 sm:pt-24 lg:pt-28 pb-8 sm:pb-10 lg:pb-12">
        {/* Top Timeline Switcher Bar */}
        <div className="mb-5 lg:mb-6 flex items-center gap-4">
          <SkeletonBase rounded="sm" tone="on-dark" className="h-8 w-24" />
          <SkeletonBase rounded="sm" tone="on-dark" stagger={1} className="h-8 w-28" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 items-end gap-8 lg:gap-10">
          {/* Start Column: Featured Title, Metadata, Synopsis, Showtimes & Buttons */}
          <div className="lg:col-span-5 space-y-5 min-w-0">
            {/* Editorial Day Index + Title */}
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <SkeletonBase rounded="sm" tone="on-dark" className="h-9 w-12" />
                <SkeletonBase rounded="xs" tone="on-dark" stagger={1} className="h-3.5 w-28" />
              </div>
              <SkeletonBase rounded="md" tone="on-dark" stagger={1} className="h-9 sm:h-11 w-4/5" />
              <SkeletonBase rounded="md" tone="on-dark" stagger={2} className="h-9 sm:h-11 w-3/5" />
            </div>

            {/* IMDb, Year, Genre, Runtime Metadata Row */}
            <div className="flex flex-wrap items-center gap-2.5">
              <SkeletonBase rounded="xs" tone="on-dark" stagger={1} className="h-4 w-16" />
              <SkeletonBase rounded="xs" tone="on-dark" stagger={2} className="h-4 w-12" />
              <SkeletonBase rounded="xs" tone="on-dark" stagger={3} className="h-4 w-28" />
              <SkeletonBase rounded="xs" tone="on-dark" stagger={4} className="h-4 w-12" />
            </div>

            {/* Description Lines */}
            <div className="space-y-2 max-w-lg">
              <SkeletonBase rounded="xs" tone="on-dark" stagger={1} className="h-3.5 w-full" />
              <SkeletonBase rounded="xs" tone="on-dark" stagger={2} className="h-3.5 w-11/12" />
              <SkeletonBase rounded="xs" tone="on-dark" stagger={3} className="h-3.5 w-3/4" />
            </div>

            {/* Showtimes Strip */}
            <div className="space-y-2">
              <SkeletonBase rounded="xs" tone="on-dark" className="h-3 w-24" />
              <div className="flex flex-wrap gap-2">
                {[1, 2, 3, 4].map((idx) => (
                  <SkeletonBase
                    key={idx}
                    rounded="sm"
                    tone="on-dark"
                    stagger={(idx % 4) as 1 | 2 | 3}
                    className="h-9 w-16"
                  />
                ))}
              </div>
            </div>

            {/* Primary & Secondary Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
              <div className="flex flex-wrap items-center gap-3">
                <SkeletonBase rounded="md" tone="accent" className="h-12 w-40" />
                <SkeletonBase rounded="md" tone="on-dark" stagger={2} className="h-12 w-32" />
              </div>

              <div className="flex lg:hidden items-center gap-2">
                <SkeletonBase rounded="full" tone="on-dark" className="h-10 w-10" />
                <SkeletonBase rounded="full" tone="on-dark" stagger={1} className="h-10 w-10" />
              </div>
            </div>
          </div>

          {/* End Column: Floating Poster Cards & Carousel Navigation */}
          <div className="lg:col-span-7 min-w-0 flex flex-col gap-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className={`rounded-[8px] overflow-hidden border p-1.5 bg-[#ECEFED]/85 dark:bg-[#202329]/85 ${
                    idx === 0 ? 'border-[#70E000]/35' : 'border-[#111412]/10 dark:border-white/10'
                  }`}
                >
                  <SkeletonBase
                    rounded="sm"
                    tone="on-dark"
                    stagger={((idx % 4) + 1) as 1 | 2 | 3 | 4}
                    className="aspect-[3/4] w-full"
                  />
                  <div className="mt-2 px-1 pb-1 space-y-1">
                    <SkeletonBase rounded="xs" tone="on-dark" className="h-3 w-4/5" />
                    <SkeletonBase rounded="xs" tone="on-dark" stagger={1} className="h-2.5 w-1/2" />
                  </div>
                </div>
              ))}
            </div>

            <div className="hidden lg:flex items-center justify-between gap-4 pt-1">
              <div className="flex items-center gap-2">
                <SkeletonBase rounded="full" tone="on-dark" className="h-10 w-10" />
                <SkeletonBase rounded="full" tone="on-dark" stagger={1} className="h-10 w-10" />
              </div>
              <SkeletonBase rounded="xs" tone="on-dark" className="h-3.5 w-12" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
));

HeroSkeleton.displayName = 'HeroSkeleton';
