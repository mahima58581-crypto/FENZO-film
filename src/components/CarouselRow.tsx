import React, { useMemo } from 'react';
import { Language } from '../types/streaming';
import {
  InfiniteCinematicCarousel,
  ResponsiveVisibleCards,
} from './InfiniteCarousel';

export interface CarouselRowProps {
  title: string;
  subtitle?: string;
  language: Language;
  children: React.ReactNode;
  actionSlot?: React.ReactNode;
  id?: string;
  visibleCards?: ResponsiveVisibleCards;
  speed?: number;
  gap?: number;
  loop?: boolean;
  autoPlay?: boolean | number;
  showProgress?: boolean;
}

export const CarouselRow: React.FC<CarouselRowProps> = ({
  title,
  subtitle,
  language,
  children,
  actionSlot,
  id,
  visibleCards,
  speed = 1,
  gap = 18,
  loop = true,
  autoPlay = false,
  showProgress = true,
}) => {
  const childArray = useMemo(
    () => React.Children.toArray(children).filter(Boolean),
    [children]
  );

  return (
    <InfiniteCinematicCarousel
      id={id}
      title={title}
      subtitle={subtitle}
      items={childArray}
      language={language}
      visibleCards={visibleCards}
      speed={speed}
      gap={gap}
      loop={loop}
      autoPlay={autoPlay}
      showProgress={showProgress}
      actionSlot={actionSlot}
      getItemKey={(child, idx) =>
        React.isValidElement(child) && child.key !== null
          ? String(child.key)
          : String(idx)
      }
      renderItem={(child) => child}
    />
  );
};
