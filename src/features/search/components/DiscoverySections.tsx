import React from 'react';
import { Language, MediaItem, tText } from '../../../types/streaming';
import { CarouselRow } from '../../../components/CarouselRow';
import { PosterCard } from '../../../components/PosterCard';
import { RatingSystemId } from '../../content-rating/models/contentRatingModel';
import { EnrichedDiscoveryItem } from '../../categories/models/categoryModel';
import {
  RecommendationSectionsBundle,
  RecommendedMovieItem,
  UserTasteProfileModel,
} from '../../recommendations/models/recommendationModel';
import { SEARCH_DISCOVERY_COPY } from '../utils/searchCopy';

interface DiscoverySectionsProps {
  language: Language;
  ratingSystem: RatingSystemId;
  watchlist: string[];
  recommendationBundle?: RecommendationSectionsBundle | null;
  tasteProfile?: UserTasteProfileModel | null;
  hiddenGemsItems: EnrichedDiscoveryItem[];
  onOpenDetails: (item: MediaItem) => void;
  onPlay: (item: MediaItem) => void;
  onToggleWatchlist: (id: string) => void;
}

export const DiscoverySections: React.FC<DiscoverySectionsProps> = ({
  language,
  ratingSystem,
  watchlist,
  recommendationBundle,
  tasteProfile,
  hiddenGemsItems,
  onOpenDetails,
  onPlay,
  onToggleWatchlist,
}) => {
  const copy = SEARCH_DISCOVERY_COPY[language].personalized;
  const hasPersonalization = Boolean(tasteProfile?.hasPreferences);

  const picked = recommendationBundle?.pickedForYou ?? [];
  const byTaste = recommendationBundle?.basedOnFavoriteGenres?.items ?? [];
  const similarFavs = recommendationBundle?.moreLikeYourFavorites?.items ?? [];
  const discoverNew = recommendationBundle?.discoverSomethingNew ?? [];

  if (
    picked.length === 0 &&
    byTaste.length === 0 &&
    similarFavs.length === 0 &&
    discoverNew.length === 0 &&
    hiddenGemsItems.length === 0
  ) {
    return null;
  }

  const renderRecCarousel = (title: string, items: RecommendedMovieItem[]) => {
    if (items.length === 0) return null;
    return (
      <CarouselRow title={title} language={language}>
        {items.map((entry) => (
          <div
            key={entry.movie.id}
            className="shrink-0 snap-start w-[162px] sm:w-[190px] lg:w-[210px]"
          >
            <PosterCard
              item={entry.movie}
              language={language}
              ratingSystem={ratingSystem}
              cardVariant="compact"
              fluid
              isInWatchlist={watchlist.includes(entry.movie.id)}
              onOpenDetails={onOpenDetails}
              onPlay={onPlay}
              onToggleWatchlist={onToggleWatchlist}
            />
            {entry.explanation?.primary && (
              <p className="mt-1 text-[11px] text-[#9D9FA8] truncate">
                {tText(entry.explanation.primary, language)}
              </p>
            )}
          </div>
        ))}
      </CarouselRow>
    );
  };

  return (
    <section aria-labelledby="fenzo-search-personalized-heading" className="space-y-8">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <h2
          id="fenzo-search-personalized-heading"
          className="text-2xl sm:text-3xl font-bold tracking-tight text-[#101114] dark:text-[#F5F5F7]"
        >
          {copy.title}
        </h2>
        <p className="mt-1.5 text-sm text-[#191A1F]/80 dark:text-[#9D9FA8] max-w-2xl">
          {hasPersonalization ? copy.personalizedSub : copy.generalSub}
        </p>
      </div>

      <div className="mx-auto max-w-[1440px] space-y-10">
        {renderRecCarousel(copy.pickedForYou, picked)}
        {hasPersonalization && renderRecCarousel(copy.basedOnTaste, byTaste)}
        {hasPersonalization && renderRecCarousel(copy.similarToFavorites, similarFavs)}

        {hiddenGemsItems.length > 0 && (
          <CarouselRow title={copy.hiddenGems} language={language}>
            {hiddenGemsItems.map((item) => (
              <PosterCard
                key={item.id}
                item={item}
                language={language}
                ratingSystem={ratingSystem}
                isInWatchlist={watchlist.includes(item.id)}
                onOpenDetails={onOpenDetails}
                onPlay={onPlay}
                onToggleWatchlist={onToggleWatchlist}
              />
            ))}
          </CarouselRow>
        )}

        {renderRecCarousel(copy.discoverNew, discoverNew)}
      </div>
    </section>
  );
};
