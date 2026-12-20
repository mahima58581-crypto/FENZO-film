import React from 'react';
import { SkeletonBase, SkeletonRadius, SkeletonStagger, SkeletonTone } from './SkeletonBase';

export type SkeletonAvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';

const SIZE_CLASSES: Record<SkeletonAvatarSize, string> = {
  xs: 'h-7 w-7',
  sm: 'h-9 w-9',
  md: 'h-11 w-11',
  lg: 'h-14 w-14',
  xl: 'h-20 w-20',
  '2xl': 'h-24 w-24 sm:h-28 sm:w-28',
};

export interface SkeletonAvatarProps {
  size?: SkeletonAvatarSize;
  shape?: 'circle' | 'rounded';
  width?: string | number;
  height?: string | number;
  tone?: SkeletonTone;
  stagger?: SkeletonStagger;
  glow?: boolean;
  className?: string;
}

/**
 * Circular or soft-square avatar placeholder for profiles, reviewers, and cast portraits.
 */
export const SkeletonAvatar: React.FC<SkeletonAvatarProps> = React.memo(
  ({
    size = 'md',
    shape = 'circle',
    width,
    height,
    tone = 'default',
    stagger = 0,
    glow = false,
    className = '',
  }) => {
    const rounded: SkeletonRadius = shape === 'circle' ? 'full' : 'lg';
    const hasCustomDims = width !== undefined || height !== undefined;

    return (
      <SkeletonBase
        rounded={rounded}
        tone={tone}
        stagger={stagger}
        glow={glow}
        width={width}
        height={height}
        className={`fenzo-skeleton-media shrink-0 ${hasCustomDims ? '' : SIZE_CLASSES[size]} ${className}`}
      />
    );
  }
);

SkeletonAvatar.displayName = 'SkeletonAvatar';
