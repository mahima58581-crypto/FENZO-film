import React from 'react';

export type SkeletonRadius = 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'full';
export type SkeletonStagger = 0 | 1 | 2 | 3 | 4;
export type SkeletonTone = 'default' | 'on-dark' | 'accent';

const RADIUS_CLASSES: Record<SkeletonRadius, string> = {
  none: 'rounded-none',
  xs: 'rounded-[4px]',
  sm: 'rounded-[6px]',
  md: 'rounded-[8px]',
  lg: 'rounded-xl',
  full: 'rounded-full',
};

const STAGGER_CLASSES: Record<SkeletonStagger, string> = {
  0: '',
  1: 'fenzo-skeleton-stagger-1',
  2: 'fenzo-skeleton-stagger-2',
  3: 'fenzo-skeleton-stagger-3',
  4: 'fenzo-skeleton-stagger-4',
};

export interface SkeletonBaseProps {
  className?: string;
  rounded?: SkeletonRadius;
  stagger?: SkeletonStagger;
  tone?: SkeletonTone;
  width?: string | number;
  height?: string | number;
  glow?: boolean;
  style?: React.CSSProperties;
}

export const SkeletonBase: React.FC<SkeletonBaseProps> = React.memo(
  ({
    className = '',
    rounded = 'sm',
    stagger = 0,
    tone = 'default',
    width,
    height,
    glow = false,
    style,
  }) => {
    const toneClass =
      tone === 'accent'
        ? 'fenzo-skeleton-accent'
        : tone === 'on-dark'
        ? 'fenzo-skeleton-on-dark'
        : '';

    const inlineStyle: React.CSSProperties | undefined =
      width !== undefined || height !== undefined || style
        ? {
            ...style,
            ...(width !== undefined ? { width } : {}),
            ...(height !== undefined ? { height } : {}),
          }
        : undefined;

    return (
      <div
        aria-hidden="true"
        style={inlineStyle}
        className={`fenzo-skeleton ${RADIUS_CLASSES[rounded]} ${STAGGER_CLASSES[stagger]} ${toneClass} ${glow ? 'fenzo-skeleton-glow' : ''} ${className}`}
      />
    );
  }
);

SkeletonBase.displayName = 'SkeletonBase';

export interface ShimmerEffectProps {
  children: React.ReactNode;
  className?: string;
  onDark?: boolean;
}

export const ShimmerEffect: React.FC<ShimmerEffectProps> = React.memo(
  ({ children, className = '', onDark = false }) => (
    <div
      aria-hidden="true"
      className={`fenzo-shimmer ${onDark ? 'fenzo-shimmer-on-dark' : ''} ${className}`}
    >
      {children}
    </div>
  )
);

ShimmerEffect.displayName = 'ShimmerEffect';
