import React from 'react';
import { SkeletonBase, SkeletonRadius, SkeletonStagger, SkeletonTone } from './SkeletonBase';

export type SkeletonTextSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'title';
export type SkeletonTextGap = 'tight' | 'normal' | 'relaxed';

const SIZE_HEIGHT_CLASSES: Record<SkeletonTextSize, string> = {
  xs: 'h-2.5',
  sm: 'h-3',
  md: 'h-3.5',
  lg: 'h-4',
  xl: 'h-6',
  title: 'h-8 sm:h-10',
};

const GAP_CLASSES: Record<SkeletonTextGap, string> = {
  tight: 'space-y-1.5',
  normal: 'space-y-2',
  relaxed: 'space-y-3',
};

export interface SkeletonTextProps {
  lines?: number;
  size?: SkeletonTextSize;
  gap?: SkeletonTextGap;
  width?: string | number;
  lastLineWidth?: string | number;
  widths?: Array<string | number>;
  rounded?: SkeletonRadius;
  tone?: SkeletonTone;
  stagger?: SkeletonStagger;
  className?: string;
  lineClassName?: string;
}

/**
 * Multi-line typographic skeleton placeholder matching FENZO hierarchy.
 */
export const SkeletonText: React.FC<SkeletonTextProps> = React.memo(
  ({
    lines = 1,
    size = 'md',
    gap = 'normal',
    width = '100%',
    lastLineWidth = '72%',
    widths,
    rounded = 'xs',
    tone = 'default',
    stagger = 0,
    className = '',
    lineClassName = '',
  }) => {
    const safeLines = Math.max(1, Math.floor(lines));

    if (safeLines === 1) {
      return (
        <SkeletonBase
          rounded={rounded}
          tone={tone}
          stagger={stagger}
          width={widths?.[0] ?? width}
          className={`${SIZE_HEIGHT_CLASSES[size]} ${className} ${lineClassName}`}
        />
      );
    }

    return (
      <div aria-hidden="true" className={`${GAP_CLASSES[gap]} ${className}`}>
        {Array.from({ length: safeLines }).map((_, index) => {
          const isLast = index === safeLines - 1;
          const lineWidth = widths?.[index] ?? (isLast ? lastLineWidth : width);
          const lineStagger = Math.min(4, (stagger + index) % 5) as SkeletonStagger;
          return (
            <SkeletonBase
              key={index}
              rounded={rounded}
              tone={tone}
              stagger={lineStagger}
              width={lineWidth}
              className={`${SIZE_HEIGHT_CLASSES[size]} ${lineClassName}`}
            />
          );
        })}
      </div>
    );
  }
);

SkeletonText.displayName = 'SkeletonText';
