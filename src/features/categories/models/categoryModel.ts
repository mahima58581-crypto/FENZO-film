import { GenreId, LocalizedText, MediaItem } from '../../../types/streaming';
import { NormalizedAgeTier, RatingSystemId, ResolvedAgeRating } from '../../content-rating/models/contentRatingModel';

export type CuratedCollectionSlug =
  | 'fenzo-selection'
  | 'modern-masterpieces'
  | 'hidden-gems'
  | 'award-winning'
  | 'greatest-mystery'
  | 'essential-crime'
  | 'weekend-night'
  | 'timeless-cinema'
  | 'iranian-movies'
  | 'arabic-movies'
  | 'international-movies'
  | 'fenzo-originals'
  | 'popular-series'
  | 'recently-added';

export type DiscoveryRuntimeBucket = 'all' | 'short' | 'medium' | 'long';

export type DiscoverySortOption =
  | 'popular'
  | 'highest-rated'
  | 'recently-added'
  | 'newest'
  | 'oldest'
  | 'alphabetical';

export type DiscoveryLayoutMode = 'grid' | 'list';

export interface EnrichedDiscoveryItem extends MediaItem {
  countries: string[];
  languages: string[];
  tags: string[];
  popularityScore: number;
  numericRating: number;
  resolvedAgeRating: ResolvedAgeRating | null;
  userRatingAverage: number | null;
  userRatingCount: number;
}

export interface CategoryDefinition {
  id: string;
  routeSlug: string;
  kind: 'genre' | 'collection';
  genreId?: GenreId;
  title: LocalizedText;
  description: LocalizedText;
  kicker: LocalizedText;
  artwork: string | null;
  items: EnrichedDiscoveryItem[];
  featuredItem: EnrichedDiscoveryItem | null;
  count: number;
}

export interface DiscoveryFilterState {
  query: string;
  contentType: 'all' | 'movie' | 'series';
  genres: GenreId[];
  country: 'all' | string;
  yearExact: 'all' | number;
  yearFrom: number | null;
  yearTo: number | null;
  minRating: number | null;
  minUserRating: number | null;
  ageTier: 'all' | NormalizedAgeTier;
  language: 'all' | string;
  runtime: DiscoveryRuntimeBucket;
}

export interface AvailableFilterMetadata {
  countries: string[];
  languages: string[];
  years: number[];
  minYear: number;
  maxYear: number;
  ageTiers: NormalizedAgeTier[];
  hasUserRatings: boolean;
  hasImdbScores: boolean;
  hasPopularityScores: boolean;
}

export interface CategoryDiscoveryServiceInterface {
  enrichCatalog(
    catalog: MediaItem[],
    ratingSystem: RatingSystemId,
    userId?: string
  ): EnrichedDiscoveryItem[];
  getGenreCategories(
    catalog: MediaItem[],
    ratingSystem: RatingSystemId
  ): CategoryDefinition[];
  getCuratedCollections(
    catalog: MediaItem[],
    ratingSystem: RatingSystemId
  ): CategoryDefinition[];
  resolveCategoryBySlug(
    slug: string,
    catalog: MediaItem[],
    ratingSystem: RatingSystemId
  ): CategoryDefinition | null;
  getAvailableFilterMetadata(
    items: EnrichedDiscoveryItem[]
  ): AvailableFilterMetadata;
  filterItems(
    items: EnrichedDiscoveryItem[],
    filters: DiscoveryFilterState,
    locale?: 'en' | 'ar' | 'fa'
  ): EnrichedDiscoveryItem[];
  sortItems(
    items: EnrichedDiscoveryItem[],
    sortBy: DiscoverySortOption,
    locale?: 'en' | 'ar' | 'fa'
  ): EnrichedDiscoveryItem[];
}
