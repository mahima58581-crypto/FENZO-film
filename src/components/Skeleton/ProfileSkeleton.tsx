import React from 'react';
import { FenzoDoubleLayerLoader, FenzoShieldLoader } from '../loading';
import { MovieGridSkeleton } from './MovieGridSkeleton';
import { ShimmerEffect, SkeletonBase, SkeletonStagger } from './SkeletonBase';

export const ProfileSkeleton: React.FC<{ className?: string }> = React.memo(
  ({ className = '' }) => (
    <div
      role="status"
      aria-busy="true"
      aria-live="polite"
      aria-label="Loading user profile"
      className={`fenzo-shell pt-8 pb-28 md:pb-16 pointer-events-none select-none ${className}`}
    >
      {/* Profile Identity Header Card */}
      <ShimmerEffect className="rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="flex h-20 w-20 sm:h-24 sm:w-24 shrink-0 items-center justify-center rounded-2xl border border-[#70E000]/20 bg-[#080B09]">
            <FenzoShieldLoader size="sm" showLabel={false} showDots={false} />
          </div>
          <div className="space-y-2.5 min-w-0">
            <SkeletonBase rounded="sm" stagger={1} className="h-6 sm:h-7 w-44 sm:w-56" />
            <SkeletonBase rounded="xs" stagger={2} className="h-4 w-48 max-w-full" />
            <div className="flex items-center gap-2 pt-0.5">
              <SkeletonBase rounded="xs" stagger={3} className="h-3.5 w-24" />
              <SkeletonBase rounded="xs" stagger={4} className="h-3.5 w-32" />
            </div>
          </div>
        </div>
      </ShimmerEffect>

      {/* Navigation Tabs Strip */}
      <div className="mt-10 border-b border-[#111412]/10 dark:border-white/10 pb-3 flex items-center gap-2 overflow-hidden">
        {[1, 2, 3, 4, 5, 6].map((idx) => (
          <SkeletonBase
            key={idx}
            rounded="md"
            stagger={((idx % 4) + 1) as SkeletonStagger}
            className="h-[42px] w-28 sm:w-32 shrink-0"
          />
        ))}
      </div>

      {/* Active Tab Grid */}
      <div className="mt-6">
        <MovieGridSkeleton count={10} variant="standard" />
      </div>
    </div>
  )
);

ProfileSkeleton.displayName = 'ProfileSkeleton';

export const WatchlistSkeleton: React.FC<{ count?: number; className?: string }> = React.memo(
  ({ count = 10, className = '' }) => (
    <div
      role="status"
      aria-busy="true"
      aria-live="polite"
      aria-label="Loading watchlist"
      className={`fenzo-shell pt-8 pb-28 md:pb-16 pointer-events-none select-none ${className}`}
    >
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#111412]/10 dark:border-white/10 pb-6">
        <div className="flex items-center gap-3.5">
          <div className="rounded-xl border border-[#70E000]/20 bg-[#080B09] p-1.5">
            <FenzoDoubleLayerLoader size="xs" showLabel={false} showDots={false} />
          </div>
          <div className="space-y-2">
            <SkeletonBase rounded="sm" className="h-7 sm:h-8 w-44" />
            <SkeletonBase rounded="xs" stagger={1} className="h-4 w-72 max-w-full" />
          </div>
        </div>
        <SkeletonBase rounded="xs" stagger={2} className="h-5 w-20" />
      </div>

      <div className="mt-8">
        <MovieGridSkeleton count={count} variant="standard" showGenre />
      </div>
    </div>
  )
);

WatchlistSkeleton.displayName = 'WatchlistSkeleton';

export const WatchHistorySkeleton: React.FC<{ count?: number; className?: string }> = React.memo(
  ({ count = 6, className = '' }) => (
    <div
      role="status"
      aria-busy="true"
      aria-live="polite"
      aria-label="Loading watch history"
      className={`fenzo-shell pt-8 pb-28 md:pb-16 pointer-events-none select-none ${className}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#111412]/10 dark:border-white/10 pb-6">
        <div className="space-y-2">
          <SkeletonBase rounded="xs" className="h-3 w-24" />
          <SkeletonBase rounded="sm" stagger={1} className="h-7 sm:h-8 w-48" />
          <SkeletonBase rounded="xs" stagger={2} className="h-4 w-72 max-w-full" />
        </div>
        <div className="flex items-center gap-3">
          <SkeletonBase rounded="md" stagger={1} className="h-10 w-44" />
          <SkeletonBase rounded="md" stagger={2} className="h-10 w-28" />
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-4">
        {Array.from({ length: count }).map((_, i) => {
          const stagger = ((i % 4) + 1) as SkeletonStagger;
          return (
            <ShimmerEffect key={i} className="flex flex-col sm:flex-row gap-4 rounded-2xl p-3.5 sm:p-4">
              <SkeletonBase
                rounded="lg"
                stagger={stagger}
                className="w-full sm:w-48 aspect-video shrink-0"
              />
              <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                <div className="space-y-2">
                  <SkeletonBase rounded="xs" stagger={stagger} className="h-3 w-28" />
                  <SkeletonBase rounded="sm" stagger={stagger} className="h-5 w-3/4" />
                  <SkeletonBase rounded="xs" stagger={stagger} className="h-3 w-1/2" />
                </div>
                <div className="flex items-center gap-2">
                  <SkeletonBase rounded="md" tone="accent" className="h-9 w-28" />
                  <SkeletonBase rounded="md" stagger={2} className="h-9 w-20" />
                </div>
              </div>
            </ShimmerEffect>
          );
        })}
      </div>
    </div>
  )
);

WatchHistorySkeleton.displayName = 'WatchHistorySkeleton';

export const SubscriptionSkeleton: React.FC<{ className?: string }> = React.memo(
  ({ className = '' }) => (
    <div
      role="status"
      aria-busy="true"
      aria-live="polite"
      aria-label="Loading membership details"
      className={`min-h-screen bg-[#F5F5F7] dark:bg-transparent pb-24 md:pb-16 pointer-events-none select-none ${className}`}
    >
      <div className="fenzo-shell pt-6 sm:pt-8 space-y-10">
        {/* Status Banner */}
        <ShimmerEffect className="rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <SkeletonBase rounded="md" className="h-10 w-10" />
            <div className="space-y-1.5">
              <SkeletonBase rounded="xs" stagger={1} className="h-4 w-44" />
              <SkeletonBase rounded="xs" stagger={2} className="h-3 w-64 max-w-full" />
            </div>
          </div>
          <SkeletonBase rounded="md" tone="accent" className="h-10 w-32" />
        </ShimmerEffect>

        {/* Membership Hero Card Split */}
        <ShimmerEffect onDark className="rounded-3xl p-6 sm:p-8 lg:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <SkeletonBase rounded="xs" tone="on-dark" className="h-3.5 w-36" />
              <SkeletonBase rounded="md" tone="on-dark" stagger={1} className="h-9 sm:h-11 w-3/4" />
              <SkeletonBase rounded="xs" tone="on-dark" stagger={2} className="h-4 w-full max-w-lg" />
              <div className="flex flex-wrap gap-3 pt-2">
                <SkeletonBase rounded="md" tone="accent" className="h-12 w-40" />
                <SkeletonBase rounded="md" tone="on-dark" stagger={2} className="h-12 w-36" />
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="flex aspect-[16/10] w-full items-center justify-center rounded-xl border border-[#70E000]/20 bg-[#080B09]">
                <FenzoShieldLoader size="md" showLabel showDots />
              </div>
            </div>
          </div>
        </ShimmerEffect>

        {/* Countdown Blocks */}
        <ShimmerEffect className="rounded-3xl p-6 sm:p-8 space-y-5">
          <SkeletonBase rounded="sm" className="h-5 w-52" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            {[1, 2, 3, 4].map((idx) => (
              <div key={idx} className="rounded-2xl border border-[#111412]/10 dark:border-white/10 p-4 space-y-2">
                <SkeletonBase rounded="sm" stagger={idx as SkeletonStagger} className="h-8 w-16" />
                <SkeletonBase rounded="xs" stagger={idx as SkeletonStagger} className="h-3 w-20" />
              </div>
            ))}
          </div>
        </ShimmerEffect>

        {/* Benefits Grid + Invoice Rows */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {[1, 2, 3].map((idx) => (
            <ShimmerEffect key={idx} className="rounded-2xl p-5 space-y-3">
              <SkeletonBase rounded="md" stagger={idx as SkeletonStagger} className="h-10 w-10" />
              <SkeletonBase rounded="sm" stagger={idx as SkeletonStagger} className="h-5 w-36" />
              <SkeletonBase rounded="xs" stagger={idx as SkeletonStagger} className="h-3.5 w-full" />
              <SkeletonBase rounded="xs" stagger={idx as SkeletonStagger} className="h-3.5 w-4/5" />
            </ShimmerEffect>
          ))}
        </div>
      </div>
    </div>
  )
);

SubscriptionSkeleton.displayName = 'SubscriptionSkeleton';
