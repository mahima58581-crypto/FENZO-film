import React from 'react';
import { FenzoNeonLoader } from '../loading';
import { SkeletonBase } from './SkeletonBase';
import { SkeletonText } from './SkeletonText';

export interface PlayerSkeletonProps {
  embedded?: boolean;
  showCenterAperture?: boolean;
  className?: string;
}

/**
 * Signature 16:9 Cinema Player Skeleton — deep #080B09 stage with restrained header,
 * concentric aperture focal slot, and minimalist bottom scrub bar placeholders.
 */
export const PlayerSkeleton: React.FC<PlayerSkeletonProps> = React.memo(
  ({ embedded = false, showCenterAperture = true, className = '' }) => (
    <div
      role="status"
      aria-busy="true"
      aria-live="polite"
      aria-label="Loading video player"
      className={`relative w-full overflow-hidden bg-[#080B09] pointer-events-none select-none ${
        embedded ? 'h-full min-h-[260px]' : 'aspect-video rounded-xl border border-white/[0.08]'
      } ${className}`}
    >
      {/* Subtle Ambient Dark Emerald Stage Shimmer */}
      <SkeletonBase
        rounded="none"
        tone="on-dark"
        className="absolute inset-0 opacity-35"
      />

      {/* Cinematic Vignette */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#080B09] via-[#080B09]/45 to-[#080B09]/80"
      />

      {/* Subtle Corner Registration Hairlines */}
      <span aria-hidden="true" className="absolute top-4 start-4 h-3 w-3 border-t border-s border-white/15" />
      <span aria-hidden="true" className="absolute top-4 end-4 h-3 w-3 border-t border-e border-white/15" />
      <span aria-hidden="true" className="absolute bottom-4 start-4 h-3 w-3 border-b border-s border-white/15" />
      <span aria-hidden="true" className="absolute bottom-4 end-4 h-3 w-3 border-b border-e border-white/15" />

      {/* Top Overlay Header Placeholders */}
      <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-4 p-4 sm:p-6">
        <div className="flex items-center gap-3 min-w-0">
          <SkeletonBase rounded="full" tone="on-dark" className="h-9 w-9 shrink-0" />
          <div className="space-y-1.5 min-w-0">
            <SkeletonText size="lg" tone="on-dark" width={168} stagger={1} />
            <SkeletonText size="xs" tone="on-dark" width={104} stagger={2} />
          </div>
        </div>
        <SkeletonBase rounded="full" tone="on-dark" stagger={2} className="h-9 w-9 shrink-0" />
      </div>

      {/* Optional Hexagonal Neon Aperture Center Focal Slot */}
      {showCenterAperture && (
        <div className="absolute inset-0 flex items-center justify-center">
          <FenzoNeonLoader size="md" showLabel={false} showDots={false} />
        </div>
      )}

      {/* Bottom Razor Timeline & Control Bar Placeholders */}
      <div className="absolute inset-x-0 bottom-0 space-y-3 p-4 sm:p-6">
        <div className="flex items-center gap-3">
          <SkeletonBase rounded="xs" tone="on-dark" className="h-2.5 w-10 shrink-0" />
          <div className="relative h-[3px] flex-1 overflow-hidden rounded-full bg-[#151C17]">
            <SkeletonBase
              rounded="full"
              tone="accent"
              className="h-full w-1/3"
            />
          </div>
          <SkeletonBase rounded="xs" tone="on-dark" stagger={1} className="h-2.5 w-10 shrink-0" />
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <SkeletonBase rounded="sm" tone="on-dark" className="h-8 w-8" />
            <SkeletonBase rounded="sm" tone="on-dark" stagger={1} className="h-8 w-8" />
            <SkeletonBase rounded="sm" tone="on-dark" stagger={2} className="hidden sm:block h-8 w-20" />
          </div>
          <div className="flex items-center gap-2.5">
            <SkeletonBase rounded="sm" tone="on-dark" stagger={1} className="h-8 w-8" />
            <SkeletonBase rounded="sm" tone="on-dark" stagger={2} className="h-8 w-8" />
            <SkeletonBase rounded="sm" tone="on-dark" stagger={3} className="h-8 w-8" />
          </div>
        </div>
      </div>
    </div>
  )
);

PlayerSkeleton.displayName = 'PlayerSkeleton';
