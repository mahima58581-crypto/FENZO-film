import React from 'react';
import { Language, MediaItem } from '../../../types/streaming';
import { ExpandableMovieCard } from '../../../components/MovieCard';
import { RatingSystemId } from '../../content-rating/models/contentRatingModel';
import { HOME_REDESIGN_COPY } from '../utils/homeCopy';
import { EditorialCarouselSection } from './EditorialCarouselSection';

interface TrendingNowSectionProps {
  language: Language;
  items: MediaItem[];
  watchlist: string[];
  ratingSystem: RatingSystemId;
  indexLabel?: string;
  totalSectionsLabel?: string;
  showChapterDivider?: boolean;
  onOpenDetails: (item: MediaItem) => void;
  onPlay: (item: MediaItem) => void;
  onToggleWatchlist: (id: string) => void;
}

export const TrendingNowSection: React.FC<TrendingNowSectionProps> = ({
  language,
  items,
  watchlist,
  ratingSystem,
  indexLabel = '03',
  totalSectionsLabel,
  showChapterDivider = false,
  onOpenDetails,
  onPlay,
  onToggleWatchlist,
}) => {
  const copy = HOME_REDESIGN_COPY[language];

  if (items.length === 0) return null;

  return (
    <EditorialCarouselSection
      id="section-trending-now"
      indexLabel={indexLabel}
      totalSectionsLabel={totalSectionsLabel}
      showChapterDivider={showChapterDivider}
      showSignature={false}
      showCount={false}
      tone="trending"
      title={copy.trendingTitle}
      items={items}
      language={language}
      loop={false}
      visibleCards={{ base: 2, sm: 3, md: 3, lg: 4, xl: 5, xxl: 6, xxxl: 7 }}
      speed={1}
      getItemKey={(item) => `trend-${item.id}`}
      getItemImageUrl={(item) => item.poster}
      onItemActivate={onOpenDetails}
      renderItem={(item, logicalIndex) => {
        const isTopThree = logicalIndex < 3;
        return (
          <div className="group/rank relative pt-1">
            {/* Prominent Architectural Rank Header */}
            <div className="mb-2 flex items-end justify-between gap-2">
              <span
                className={`fenzo-rank-numeral text-2xl sm:text-[28px] font-black ${
                  isTopThree ? 'is-top' : ''
                }`}
              >
                {String(logicalIndex + 1).padStart(2, '0')}
              </span>
              <span
                className="mb-1.5 h-px flex-1 bg-gradient-to-r from-[#70E000]/35 via-black/10 to-transparent dark:via-white/10 rtl:bg-gradient-to-l"
                aria-hidden="true"
              />
              <span className="mb-0.5 text-[10.5px] font-mono-tabular font-semibold text-[#52555E] dark:text-[#92999A]">
                {item.type === 'series' ? copy.seriesLabel : copy.movieLabel}
              </span>
            </div>

            <ExpandableMovieCard
              item={item}
              language={language}
              ratingSystem={ratingSystem}
              variant="compact"
              badge="trending"
              fluid
              isInWatchlist={watchlist.includes(item.id)}
              onOpenDetails={onOpenDetails}
              onPlay={onPlay}
              onToggleWatchlist={onToggleWatchlist}
            />
          </div>
        );
      }}
    />
  );
};
