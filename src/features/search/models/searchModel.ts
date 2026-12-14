import { GenreId, Language, LocalizedText, MediaItem } from '../../../types/streaming';
import {
  DiscoveryLayoutMode,
  DiscoveryRuntimeBucket,
  EnrichedDiscoveryItem,
} from '../../categories/models/categoryModel';
import { NormalizedAgeTier, RatingSystemId } from '../../content-rating/models/contentRatingModel';

export type SearchSortOption =
  | 'relevance'
  | 'newest'
  | 'highest-rated'
  | 'alphabetical';

export interface SearchFilterState {
  query: string;
  contentType: 'all' | 'movie' | 'series';
  genres: GenreId[];
  yearExact: 'all' | number;
  yearFrom: number | null;
  yearTo: number | null;
  country: 'all' | string;
  language: 'all' | string;
  audioLanguage: 'all' | string;
  subtitleLanguage: 'all' | string;
  minRating: number | null;
  ageTier: 'all' | NormalizedAgeTier;
  runtime: DiscoveryRuntimeBucket;
  releaseStatus: 'all' | string;
}

export interface SearchAvailableMetadata {
  countries: string[];
  languages: string[];
  audioLanguages: string[];
  subtitleLanguages: string[];
  releaseStatuses: string[];
  years: number[];
  minYear: number;
  maxYear: number;
  ageTiers: NormalizedAgeTier[];
  hasImdbScores: boolean;
}

export interface SearchSuggestionItem {
  item: EnrichedDiscoveryItem;
  matchedBy: 'title' | 'original' | 'director' | 'cast' | 'genre' | 'country' | 'tag';
  matchedDetail: string;
}

export interface SearchResultItem {
  item: EnrichedDiscoveryItem;
  relevanceScore: number;
  matchedFields: LocalizedText[];
}

export interface SearchServiceInterface {
  enrichForSearch(catalog: MediaItem[], ratingSystem: RatingSystemId): EnrichedDiscoveryItem[];
  getAvailableMetadata(items: EnrichedDiscoveryItem[]): SearchAvailableMetadata;
  getLiveSuggestions(
    items: EnrichedDiscoveryItem[],
    query: string,
    locale: Language,
    limit?: number
  ): SearchSuggestionItem[];
  searchCatalog(
    items: EnrichedDiscoveryItem[],
    filters: SearchFilterState,
    sortBy: SearchSortOption,
    locale: Language
  ): SearchResultItem[];
}

export type { DiscoveryLayoutMode };
