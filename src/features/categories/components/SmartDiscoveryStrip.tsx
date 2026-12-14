import React from 'react';
import { Sparkles } from 'lucide-react';
import { Language, MediaItem, tText } from '../../../types/streaming';
import { CarouselRow } from '../../../components/CarouselRow';
import { PosterCard } from '../../../components/PosterCard';
import { RatingSystemId } from '../../content-rating/models/contentRatingModel';
import {
  RecommendationSectionsBundle,
  RecommendedMovieItem,
  UserTasteProfileModel,
} from '../../recommendations/models/recommendationModel';
import { EnrichedDiscoveryItem } from '../models/categoryModel';
import { CATEGORY_DISCOVERY_COPY } from '../utils/categoryCopy';

interface SmartDiscoveryStripProps {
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

export const SmartDiscoveryStrip: React.FC<SmartDiscoveryStripProps> = ({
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
  const copy = CATEGORY_DISCOVERY_COPY[language].sections;
  const hasPersonalization = Boolean(tasteProfile?.hasPreferences);

  const recommendedItems = recommendationBundle?.pickedForYou ?? [];
  const genreMatchItems = recommendationBundle?.basedOnFavoriteGenres?.items ?? [];
  const favoriteSimilarItems = recommendationBundle?.moreLikeYourFavorites?.items ?? [];
  const discoverNewItems = recommendationBundle?.discoverSomethingNew ?? [];

  if (
    recommendedItems.length === 0 &&
    genreMatchItems.length === 0 &&
    favoriteSimilarItems.length === 0 &&
    discoverNewItems.length === 0 &&
    hiddenGemsItems.length === 0
  ) {
    return null;
  }

  const renderRecommendedRow = (title: string, list: RecommendedMovieItem[]) => {
    if (list.length === 0) return null;
    return (
      <CarouselRow title={title} language={language}>
        {list.map((entry) => (
          <div key={entry.movie.id} className="shrink-0 snap-start w-[162px] sm:w-[190px] lg:w-[210px]">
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
    <section aria-labelledby="fenzo-smart-discovery-heading" className="space-y-8 pt-4">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#3E414A] dark:text-[#70E000]">
          <Sparkles className="h-4 w-4 text-[#3E414A] dark:text-[#70E000]" />
          <span>FENZO Discovery</span>
        </div>
        <h2
          id="fenzo-smart-discovery-heading"
          className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#101114] dark:text-[#F5F5F7]"
        >
          {copy.smartDiscoveryTitle}
        </h2>
        <p className="mt-1.5 text-sm text-[#191A1F]/80 dark:text-[#9D9FA8] max-w-2xl">
          {hasPersonalization
            ? copy.smartDiscoveryPersonalizedSub
            : copy.smartDiscoveryGeneralSub}
        </p>
      </div>

      <div className="mx-auto max-w-[1440px] space-y-10">
        {renderRecommendedRow(copy.pickedForYou, recommendedItems)}
        {hasPersonalization && renderRecommendedRow(copy.basedOnTaste, genreMatchItems)}
        {hasPersonalization && renderRecommendedRow(copy.similarToFavorites, favoriteSimilarItems)}
        {renderRecommendedRow(copy.discoverNew, discoverNewItems)}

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
      </div>
    </section>
  );
};
