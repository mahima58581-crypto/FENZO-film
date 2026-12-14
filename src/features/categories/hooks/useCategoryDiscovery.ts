import { useCallback, useEffect, useMemo, useState } from 'react';
import { GenreId, Language, MediaItem, tText } from '../../../types/streaming';
import { RatingSystemId } from '../../content-rating/models/contentRatingModel';
import { buildFenzoPath } from '../../movie-detail/utils/routeHelper';
import {
  RecommendationSectionsBundle,
  UserTasteProfileModel,
} from '../../recommendations/models/recommendationModel';
import {
  CategoryDefinition,
  DiscoveryFilterState,
  DiscoveryLayoutMode,
  DiscoverySortOption,
} from '../models/categoryModel';
import {
  categoryDiscoveryService,
  DEFAULT_DISCOVERY_FILTERS,
  parseDiscoveryParamsFromSearch,
  serializeDiscoveryParamsToSearch,
} from '../services/categoryDiscoveryService';

interface UseCategoryDiscoveryParams {
  catalog: MediaItem[];
  language: Language;
  ratingSystem: RatingSystemId;
  mode: 'categories' | 'movies' | 'series';
  initialCategorySlug?: string | null;
  recommendationBundle?: RecommendationSectionsBundle | null;
  tasteProfile?: UserTasteProfileModel | null;
  onCategoryRouteChange?: (categorySlug: string | null) => void;
}

export function useCategoryDiscovery({
  catalog,
  language,
  ratingSystem,
  mode,
  initialCategorySlug = null,
  recommendationBundle = null,
  tasteProfile = null,
  onCategoryRouteChange,
}: UseCategoryDiscoveryParams) {
  const [activeCategorySlug, setActiveCategorySlug] = useState<string | null>(
    initialCategorySlug
  );

  const initialQueryState = useMemo(() => {
    if (typeof window === 'undefined') {
      return {
        filters: DEFAULT_DISCOVERY_FILTERS,
        sortBy: 'popular' as DiscoverySortOption,
      };
    }
    return parseDiscoveryParamsFromSearch(window.location.search);
  }, []);

  const [filters, setFilters] = useState<DiscoveryFilterState>(() => ({
    ...initialQueryState.filters,
    contentType:
      mode === 'movies'
        ? 'movie'
        : mode === 'series'
        ? 'series'
        : initialQueryState.filters.contentType,
  }));
  const [sortBy, setSortBy] = useState<DiscoverySortOption>(initialQueryState.sortBy);
  const [layoutMode, setLayoutMode] = useState<DiscoveryLayoutMode>('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    setActiveCategorySlug(initialCategorySlug ?? null);
  }, [initialCategorySlug]);

  useEffect(() => {
    if (mode === 'movies') {
      setFilters((prev) => ({ ...prev, contentType: 'movie' }));
    } else if (mode === 'series') {
      setFilters((prev) => ({ ...prev, contentType: 'series' }));
    }
  }, [mode]);

  const enrichedCatalog = useMemo(
    () => categoryDiscoveryService.enrichCatalog(catalog, ratingSystem),
    [catalog, ratingSystem]
  );

  const genreCategories = useMemo(
    () => categoryDiscoveryService.getGenreCategories(catalog, ratingSystem),
    [catalog, ratingSystem]
  );

  const curatedCollections = useMemo(
    () => categoryDiscoveryService.getCuratedCollections(catalog, ratingSystem),
    [catalog, ratingSystem]
  );

  const activeCategoryMeta: CategoryDefinition | null = useMemo(() => {
    if (!activeCategorySlug) return null;
    return categoryDiscoveryService.resolveCategoryBySlug(
      activeCategorySlug,
      catalog,
      ratingSystem
    );
  }, [activeCategorySlug, catalog, ratingSystem]);

  const isUnknownCategory = Boolean(
    mode === 'categories' && activeCategorySlug && !activeCategoryMeta
  );

  const baseDiscoveryItems = useMemo(() => {
    if (mode === 'movies') {
      return enrichedCatalog.filter((item) => item.type === 'movie');
    }
    if (mode === 'series') {
      return enrichedCatalog.filter((item) => item.type === 'series');
    }
    if (activeCategoryMeta) {
      return activeCategoryMeta.items;
    }
    return enrichedCatalog;
  }, [mode, enrichedCatalog, activeCategoryMeta]);

  const availableFilterMeta = useMemo(
    () => categoryDiscoveryService.getAvailableFilterMetadata(baseDiscoveryItems),
    [baseDiscoveryItems]
  );

  const filteredItems = useMemo(() => {
    const matched = categoryDiscoveryService.filterItems(
      baseDiscoveryItems,
      filters,
      language
    );
    return categoryDiscoveryService.sortItems(matched, sortBy, language);
  }, [baseDiscoveryItems, filters, sortBy, language]);

  // Keep URL query parameters synced cleanly without polluting non-category routes
  useEffect(() => {
    if (typeof window === 'undefined' || isUnknownCategory) return;
    const basePath =
      mode === 'movies'
        ? '/movies'
        : mode === 'series'
        ? '/series'
        : buildFenzoPath('categories', null, activeCategoryMeta?.routeSlug ?? null);

    const searchStr = serializeDiscoveryParamsToSearch(
      mode === 'movies' || mode === 'series'
        ? { ...filters, contentType: 'all' }
        : filters,
      sortBy
    );
    const nextUrl = `${basePath}${searchStr}`;
    const currentUrl = `${window.location.pathname}${window.location.search}`;
    if (currentUrl !== nextUrl && window.location.pathname.startsWith(basePath.split('?')[0])) {
      window.history.replaceState(window.history.state, '', nextUrl);
    }
  }, [filters, sortBy, mode, activeCategoryMeta?.routeSlug, isUnknownCategory]);

  // Update SEO document title & meta description dynamically per category
  useEffect(() => {
    if (typeof document === 'undefined' || mode !== 'categories') return;
    if (activeCategoryMeta) {
      const catTitle = tText(activeCategoryMeta.title, language);
      const catDesc = tText(activeCategoryMeta.description, language);
      document.title = `${catTitle} — FENZO`;
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) {
        metaDesc.setAttribute('content', catDesc);
      }
    } else if (!isUnknownCategory) {
      document.title =
        language === 'ar'
          ? 'استكشاف التصنيفات — FENZO'
          : language === 'fa'
          ? 'دسته‌بندی‌ها و کشف آثار — FENZO'
          : 'Categories & Discovery — FENZO';
    }
  }, [mode, activeCategoryMeta, isUnknownCategory, language]);

  const selectCategory = useCallback(
    (slug: string | null) => {
      const resolved = slug
        ? categoryDiscoveryService.resolveCategoryBySlug(slug, catalog, ratingSystem)
        : null;
      const canonical = resolved ? resolved.routeSlug : slug;
      setActiveCategorySlug(canonical);
      setFilters((prev) => ({
        ...DEFAULT_DISCOVERY_FILTERS,
        contentType: prev.contentType,
      }));
      onCategoryRouteChange?.(canonical);
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [catalog, ratingSystem, onCategoryRouteChange]
  );

  const updateFilter = useCallback(
    <K extends keyof DiscoveryFilterState>(key: K, value: DiscoveryFilterState[K]) => {
      setFilters((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const toggleGenreFilter = useCallback((genreId: GenreId) => {
    setFilters((prev) => {
      const exists = prev.genres.includes(genreId);
      return {
        ...prev,
        genres: exists
          ? prev.genres.filter((g) => g !== genreId)
          : [...prev.genres, genreId],
      };
    });
  }, []);

  const clearAllFilters = useCallback(() => {
    setFilters({
      ...DEFAULT_DISCOVERY_FILTERS,
      contentType:
        mode === 'movies' ? 'movie' : mode === 'series' ? 'series' : 'all',
    });
    setSortBy('popular');
  }, [mode]);

  const hiddenGemsItems = useMemo(() => {
    const col = curatedCollections.find((c) => c.id === 'hidden-gems');
    return col?.items ?? [];
  }, [curatedCollections]);

  const hasActiveFilters = useMemo(() => {
    return (
      filters.query.trim() !== '' ||
      (mode === 'categories' && filters.contentType !== 'all') ||
      filters.genres.length > 0 ||
      filters.country !== 'all' ||
      filters.yearExact !== 'all' ||
      filters.yearFrom !== null ||
      filters.yearTo !== null ||
      filters.minRating !== null ||
      filters.minUserRating !== null ||
      filters.ageTier !== 'all' ||
      filters.language !== 'all' ||
      filters.runtime !== 'all'
    );
  }, [filters, mode]);

  return {
    activeCategorySlug,
    activeCategoryMeta,
    isUnknownCategory,
    enrichedCatalog,
    genreCategories,
    curatedCollections,
    baseDiscoveryItems,
    filteredItems,
    availableFilterMeta,
    filters,
    sortBy,
    layoutMode,
    mobileFiltersOpen,
    hasActiveFilters,
    recommendationBundle,
    tasteProfile,
    hiddenGemsItems,
    selectCategory,
    updateFilter,
    toggleGenreFilter,
    clearAllFilters,
    setSortBy,
    setLayoutMode,
    setMobileFiltersOpen,
  };
}
