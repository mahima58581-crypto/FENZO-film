import React from 'react';
import { SkeletonBase, SkeletonRadius, SkeletonStagger, SkeletonTone } from './SkeletonBase';

export type SkeletonImageAspect =
  | 'poster'
  | 'card'
  | 'video'
  | 'backdrop'
  | 'square'
  | 'banner'
  | 'auto';

const ASPECT_CLASSES: Record<SkeletonImageAspect, string> = {
  poster: 'aspect-[2/3]',
  card: 'aspect-[3/4]',
  video: 'aspect-video',
  backdrop: 'aspect-[16/10]',
  square: 'aspect-square',
  banner: 'aspect-[21/9]',
  auto: '',
};

export interface SkeletonImageProps {
  aspect?: SkeletonImageAspect;
  width?: string | number;
  height?: string | number;
  rounded?: SkeletonRadius;
  tone?: SkeletonTone;
  stagger?: SkeletonStagger;
  glow?: boolean;
  className?: string;
  children?: React.ReactNode;
}

/**
 * Aspect-ratio preserving media placeholder for posters, stills, and backdrops.
 */
export const SkeletonImage: React.FC<SkeletonImageProps> = React.memo(
  ({
    aspect = 'poster',
    width,
    height,
    rounded = 'md',
    tone = 'default',
    stagger = 0,
    glow = false,
    className = '',
    children,
  }) => {
    const inlineStyle: React.CSSProperties | undefined =
      width !== undefined || height !== undefined
        ? {
            ...(width !== undefined ? { width } : {}),
            ...(height !== undefined ? { height } : {}),
          }
        : undefined;

    return (
      <div
        aria-hidden="true"
        style={inlineStyle}
        className={`relative overflow-hidden ${ASPECT_CLASSES[aspect]} ${width === undefined ? 'w-full' : ''} ${className}`}
      >
        <SkeletonBase
          rounded={rounded}
          tone={tone}
          stagger={stagger}
          glow={glow}
          className="fenzo-skeleton-media h-full w-full"
        />
        {children}
      </div>
    );
  }
);

SkeletonImage.displayName = 'SkeletonImage';
