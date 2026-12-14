import React from 'react';
import { Language, MediaItem } from '../../../types/streaming';
import { ExpandableMovieCard } from '../../../components/MovieCard';
import { InfiniteCinematicCarousel } from '../../../components/InfiniteCarousel';
import { RatingSystemId } from '../../content-rating/models/contentRatingModel';
import { HOME_REDESIGN_COPY } from '../utils/homeCopy';

interface TrendingNowSectionProps {
  language: Language;
  items: MediaItem[];
  watchlist: string[];
  ratingSystem: RatingSystemId;
  onOpenDetails: (item: MediaItem) => void;
  onPlay: (item: MediaItem) => void;
  onToggleWatchlist: (id: string) => void;
}

export const TrendingNowSection: React.FC<TrendingNowSectionProps> = ({
  language,
  items,
  watchlist,
  ratingSystem,
  onOpenDetails,
  onPlay,
  onToggleWatchlist,
}) => {
  const copy = HOME_REDESIGN_COPY[language];

  if (items.length === 0) return null;

  return (
    <section
      id="section-trending-now"
      aria-label={copy.trendingTitle}
      className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 scroll-mt-24"
    >
      <div className="mb-1">
        <span className="text-xs font-bold font-mono-tabular text-[#4FAD00] dark:text-[#70E000]">
          03
        </span>
      </div>

      <InfiniteCinematicCarousel
        title={copy.trendingTitle}
        subtitle={copy.trendingSubtitle}
        items={items}
        language={language}
        loop={items.length > 4}
        visibleCards={{ base: 1.72, sm: 2.55, md: 3.45, lg: 4.35, xl: 4.75 }}
        speed={1}
        headerContainerClassName="px-0"
        trackPaddingClassName="px-0"
        getItemKey={(item) => `trend-${item.id}`}
        onItemActivate={onOpenDetails}
        renderItem={(item, logicalIndex) => (
          <div className="relative pt-1">
            {/* Subtle numbered rank indicator derived from catalog popularity sorting */}
            <div className="mb-2 flex items-center justify-between text-[11px] font-mono-tabular">
              <span className="font-black text-[#4FAD00] dark:text-[#70E000]">
                {String(logicalIndex + 1).padStart(2, '0')}
              </span>
              <span className="h-px flex-1 mx-2 bg-black/[0.08] dark:bg-white/[0.08]" aria-hidden="true" />
              <span className="text-[#52555E] dark:text-[#92999A]">
                {item.type === 'series' ? copy.seriesLabel : copy.movieLabel}
              </span>
            </div>

            <ExpandableMovieCard
              item={item}
              language={language}
              ratingSystem={ratingSystem}
              variant="featured"
              badge="trending"
              fluid
              isInWatchlist={watchlist.includes(item.id)}
              onOpenDetails={onOpenDetails}
              onPlay={onPlay}
              onToggleWatchlist={onToggleWatchlist}
            />
          </div>
        )}
      />
    </section>
  );
};
