import React from 'react';
import { SkeletonAvatar } from './SkeletonAvatar';
import { ShimmerEffect, SkeletonBase, SkeletonStagger } from './SkeletonBase';
import { SkeletonText } from './SkeletonText';

export interface ReviewSkeletonProps {
  count?: number;
  showSummary?: boolean;
  className?: string;
}

/**
 * Reusable Review Skeleton — rating summary panel plus avatar, name, score, and comment lines.
 */
export const ReviewSkeleton: React.FC<ReviewSkeletonProps> = React.memo(
  ({ count = 3, showSummary = false, className = '' }) => (
    <div
      role="status"
      aria-busy="true"
      aria-live="polite"
      aria-label="Loading reviews"
      className={`space-y-4 pointer-events-none select-none ${className}`}
    >
      {showSummary && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <ShimmerEffect className="lg:col-span-5 rounded-3xl p-6 space-y-4">
            <div className="flex items-end gap-4">
              <SkeletonBase rounded="md" glow className="h-14 w-20" />
              <div className="space-y-2 pb-1 flex-1">
                <SkeletonText size="md" width={120} stagger={1} />
                <SkeletonText size="xs" width={160} stagger={2} />
              </div>
            </div>
            <div className="space-y-2.5 pt-2">
              {[86, 62, 34, 18, 12].map((pct, i) => (
                <div key={i} className="flex items-center gap-3">
                  <SkeletonBase rounded="xs" stagger={((i % 4) + 1) as SkeletonStagger} className="h-2.5 w-6 shrink-0" />
                  <SkeletonBase
                    rounded="full"
                    stagger={((i % 4) + 1) as SkeletonStagger}
                    className="h-2 flex-1"
                    style={{ opacity: Math.max(0.35, pct / 100) }}
                  />
                  <SkeletonBase rounded="xs" stagger={((i % 4) + 1) as SkeletonStagger} className="h-2.5 w-8 shrink-0" />
                </div>
              ))}
            </div>
          </ShimmerEffect>

          <ShimmerEffect className="lg:col-span-7 rounded-3xl p-6 space-y-4">
            <SkeletonText size="lg" width={180} />
            <SkeletonText size="sm" width="60%" stagger={1} />
            <div className="flex flex-wrap items-center gap-2 pt-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <SkeletonBase
                  key={i}
                  rounded="md"
                  stagger={((i % 4) + 1) as SkeletonStagger}
                  className="h-10 w-10"
                />
              ))}
            </div>
            <SkeletonBase rounded="md" tone="accent" className="h-11 w-40 mt-2" />
          </ShimmerEffect>
        </div>
      )}

      {Array.from({ length: count }).map((_, index) => {
        const stagger = ((index % 4) + 1) as SkeletonStagger;
        return (
          <ShimmerEffect key={index} className="rounded-2xl p-5 space-y-3.5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <SkeletonAvatar size="md" stagger={stagger} />
                <div className="space-y-1.5 min-w-0">
                  <SkeletonText size="md" width={132} stagger={stagger} />
                  <SkeletonText size="xs" width={92} stagger={stagger} />
                </div>
              </div>
              <SkeletonBase rounded="sm" tone="accent" stagger={stagger} className="h-6 w-14 shrink-0" />
            </div>

            <SkeletonText
              lines={index % 2 === 0 ? 3 : 2}
              size="md"
              lastLineWidth={index % 2 === 0 ? '64%' : '78%'}
              stagger={stagger}
            />

            <div className="flex items-center gap-3 pt-1">
              <SkeletonBase rounded="sm" stagger={stagger} className="h-7 w-20" />
              <SkeletonBase rounded="sm" stagger={stagger} className="h-7 w-16" />
            </div>
          </ShimmerEffect>
        );
      })}
    </div>
  )
);

ReviewSkeleton.displayName = 'ReviewSkeleton';
