import React from 'react';
import { FenzoRotatingLoader } from '../loading';
import { ShimmerEffect, SkeletonBase, SkeletonStagger } from './SkeletonBase';
import { SkeletonImage } from './SkeletonImage';
import { SkeletonText } from './SkeletonText';

export interface CastSkeletonProps {
  mode?: 'explorer' | 'carousel' | 'profile';
  count?: number;
  className?: string;
}

/**
 * Reusable Cast & Person Skeleton supporting explorer grids, detail carousels, and profile pages.
 */
export const CastSkeleton: React.FC<CastSkeletonProps> = React.memo(
  ({ mode = 'explorer', count = 5, className = '' }) => {
    if (mode === 'carousel') {
      return (
        <div
          role="status"
          aria-busy="true"
          aria-label="Loading cast"
          className={`flex items-center gap-4 overflow-hidden pb-2 pt-1 pointer-events-none select-none ${className}`}
        >
          {Array.from({ length: count }).map((_, idx) => {
            const stagger = ((idx % 4) + 1) as SkeletonStagger;
            return (
              <ShimmerEffect
                key={idx}
                className="flex flex-col items-center shrink-0 w-28 sm:w-32 rounded-2xl p-2.5"
              >
                <SkeletonImage
                  aspect="square"
                  rounded="lg"
                  stagger={stagger}
                  className="w-24 sm:w-28"
                />
                <div className="mt-2.5 w-full flex flex-col items-center space-y-1.5">
                  <SkeletonText size="sm" width="80%" stagger={stagger} />
                  <SkeletonText size="xs" width="60%" stagger={stagger} />
                </div>
              </ShimmerEffect>
            );
          })}
        </div>
      );
    }

    if (mode === 'profile') {
      return (
        <div
          role="status"
          aria-busy="true"
          aria-live="polite"
          aria-label="Loading person profile"
          className={`fenzo-shell py-10 space-y-10 pointer-events-none select-none ${className}`}
        >
          <ShimmerEffect className="rounded-3xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-4">
              <div className="flex max-w-[320px] aspect-[3/4] items-center justify-center rounded-xl border border-[#70E000]/20 bg-[#080B09]">
                <FenzoRotatingLoader size="md" showLabel showDots />
              </div>
            </div>
            <div className="lg:col-span-8 space-y-4">
              <SkeletonText size="md" width={144} />
              <SkeletonText size="title" width="72%" stagger={1} />
              <SkeletonText lines={3} size="md" lastLineWidth="68%" stagger={2} />
              <div className="flex flex-wrap gap-3 pt-2">
                <SkeletonBase rounded="md" tone="accent" className="h-11 w-36" />
                <SkeletonBase rounded="md" stagger={2} className="h-11 w-28" />
              </div>
            </div>
          </ShimmerEffect>

          {/* Filmography Row */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <span aria-hidden="true" className="h-5 w-1 rounded-full bg-[#151C17] dark:bg-[#27382A]" />
              <SkeletonText size="xl" width={180} />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {Array.from({ length: count }).map((_, idx) => {
                const stagger = ((idx % 4) + 1) as SkeletonStagger;
                return (
                  <div key={idx} className="space-y-2.5">
                    <SkeletonImage aspect="poster" rounded="md" stagger={stagger} />
                    <SkeletonText size="md" width="82%" stagger={stagger} />
                    <SkeletonText size="xs" width="48%" stagger={stagger} />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      );
    }

    // Default: Explorer Grid Mode
    return (
      <div
        role="status"
        aria-busy="true"
        aria-live="polite"
        aria-label="Loading cast directory"
        className={`fenzo-shell py-10 space-y-10 pointer-events-none select-none ${className}`}
      >
        <ShimmerEffect className="rounded-3xl p-6 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex-1 space-y-4">
            <SkeletonText size="md" width={176} />
            <SkeletonText size="title" width="68%" stagger={1} className="max-w-xl" />
            <SkeletonText size="md" width="58%" stagger={2} className="max-w-lg" />
            <SkeletonBase rounded="lg" stagger={3} className="h-12 w-full mt-4" />
          </div>
          <div className="hidden sm:flex shrink-0 items-center justify-center rounded-2xl border border-[#70E000]/20 bg-[#080B09] p-5">
            <FenzoRotatingLoader size="sm" showLabel showDots />
          </div>
        </ShimmerEffect>

        {[0, 1].map((row) => (
          <div key={row} className="space-y-4">
            <div className="flex items-center gap-2.5">
              <span aria-hidden="true" className="h-5 w-1 rounded-full bg-[#E4E9E5] dark:bg-[#27382A]" />
              <SkeletonText size="xl" width={192} stagger={row as SkeletonStagger} />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {Array.from({ length: count }).map((_, card) => {
                const stagger = (((row * 2 + card) % 4) + 1) as SkeletonStagger;
                return (
                  <ShimmerEffect key={card} className="rounded-2xl p-3 space-y-3">
                    <SkeletonImage aspect="card" rounded="lg" stagger={stagger} />
                    <div className="space-y-1.5">
                      <SkeletonText size="lg" width="76%" stagger={stagger} />
                      <SkeletonText size="xs" width="52%" stagger={stagger} />
                    </div>
                    <SkeletonBase rounded="md" stagger={stagger} className="h-8 w-full" />
                  </ShimmerEffect>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    );
  }
);

CastSkeleton.displayName = 'CastSkeleton';
