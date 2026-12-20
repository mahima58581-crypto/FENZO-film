import React from 'react';
import {
  CategorySlug,
  GenreId,
  Language,
  MediaItem,
  SpecialCollectionId,
} from '../types/streaming';
import { ALL_GENRES } from '../data/catalog';
import { RatingSystemId } from '../features/content-rating/models/contentRatingModel';
import { CategoryDiscoveryPage } from '../features/categories/pages/CategoryDiscoveryPage';
import {
  RecommendationSectionsBundle,
  UserTasteProfileModel,
} from '../features/recommendations/models/recommendationModel';
import { toCategoryRouteSlug } from '../features/categories/services/categoryDiscoveryService';

interface CategoriesPageProps {
  catalog: MediaItem[];
  language: Language;
  watchlist: string[];
  ratingSystem?: RatingSystemId;
  mode?: 'categories' | 'movies' | 'series';
  initialGenre?: GenreId | null;
  initialCategorySlug?: string | null;
  recommendationBundle?: RecommendationSectionsBundle | null;
  tasteProfile?: UserTasteProfileModel | null;
  isLoading?: boolean;
  error?: string | null;
  errorStatus?: number | null;
  onRetry?: () => void;
  onBackToHome?: () => void;
  onCategoryRouteChange?: (categorySlug: string | null) => void;
  onClearInitialGenre?: () => void;
  onOpenDetails: (item: MediaItem) => void;
  onPlay: (item: MediaItem) => void;
  onToggleWatchlist: (id: string) => void;
}

const isGenreSlug = (slug: CategorySlug): slug is GenreId =>
  (ALL_GENRES as string[]).includes(slug);

export function filterCatalogByCategory(
  catalog: MediaItem[],
  slug: CategorySlug
): MediaItem[] {
  if (isGenreSlug(slug)) {
    return catalog.filter((item) => item.genres.includes(slug));
  }

  switch (slug as SpecialCollectionId) {
    case 'iranian-movies':
      return catalog.filter((item) => item.region === 'iranian');
    case 'arabic-movies':
      return catalog.filter((item) => item.region === 'arabic');
    case 'international-movies':
      return catalog.filter(
        (item) => item.region === 'international' && item.type === 'movie'
      );
    case 'fenzo-originals':
      return catalog.filter((item) => item.isExclusive);
    case 'popular-series':
      return catalog.filter((item) => item.type === 'series');
    case 'award-winning':
      return catalog.filter((item) => item.awardWinning);
    case 'recently-added':
      return catalog.filter((item) => item.recentlyAdded || item.year >= 2023);
    default:
      return catalog;
  }
}

export const CategoriesPage: React.FC<CategoriesPageProps> = ({
  catalog,
  language,
  watchlist,
  ratingSystem = 'US',
  mode = 'categories',
  initialGenre = null,
  initialCategorySlug = null,
  recommendationBundle = null,
  tasteProfile = null,
  isLoading = false,
  error = null,
  errorStatus = null,
  onRetry,
  onBackToHome,
  onCategoryRouteChange,
  onClearInitialGenre,
  onOpenDetails,
  onPlay,
  onToggleWatchlist,
}) => {
  const resolvedSlug =
    initialCategorySlug ?? (initialGenre ? toCategoryRouteSlug(initialGenre) : null);

  return (
    <CategoryDiscoveryPage
      catalog={catalog}
      language={language}
      watchlist={watchlist}
      ratingSystem={ratingSystem}
      mode={mode}
      initialCategorySlug={resolvedSlug}
      recommendationBundle={recommendationBundle}
      tasteProfile={tasteProfile}
      isLoading={isLoading}
      error={error}
      errorStatus={errorStatus}
      onRetry={onRetry}
      onBackToHome={onBackToHome}
      onCategoryRouteChange={(slug) => {
        if (!slug) onClearInitialGenre?.();
        onCategoryRouteChange?.(slug);
      }}
      onOpenDetails={onOpenDetails}
      onPlay={onPlay}
      onToggleWatchlist={onToggleWatchlist}
    />
  );
};
