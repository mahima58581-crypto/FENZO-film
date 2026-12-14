import { useCallback, useEffect, useMemo, useState } from 'react';
import { GenreId, Language, MediaItem } from '../../../types/streaming';
import { RatingSystemId } from '../../content-rating/models/contentRatingModel';
import { categoryDiscoveryService } from '../../categories/services/categoryDiscoveryService';
import {
  aiDiscoveryService,
  AiDiscoveryResult,
} from '../../fenzo-ai/services/aiDiscoveryService';
import { UserSearchIntent } from '../../fenzo-ai/engine/intentAnalyzer';
import { SearchFilterState, SearchSortOption } from '../models/searchModel';
import {
  catalogSearchService,
  DEFAULT_SEARCH_FILTERS,
  parseSearchQueryParams,
  serializeSearchQueryParams,
} from '../services/searchService';

export interface AiDiscoveryTurn {
  id: string;
  prompt: string;
  result: AiDiscoveryResult;
  createdAt: number;
}

interface UseFenzoSearchParams {
  catalog: MediaItem[];
  language: Language;
  ratingSystem: RatingSystemId;
  initialQuery?: string;
  userId: string;
  watchlistIds: string[];
  watchHistoryIds?: string[];
  onAddSearchHistory: (term: string) => void;
}

const PAGE_BATCH_SIZE = 10;

export function useFenzoSearch({
  catalog,
  language,
  ratingSystem,
  initialQuery = '',
  userId,
  watchlistIds,
  watchHistoryIds = [],
  onAddSearchHistory,
}: UseFenzoSearchParams) {
  const initialParsed = useMemo(() => {
    if (typeof window === 'undefined') {
      return {
        filters: DEFAULT_SEARCH_FILTERS,
        sortBy: 'relevance' as SearchSortOption,
      };
    }
    return parseSearchQueryParams(window.location.search);
  }, []);

  const [queryInput, setQueryInput] = useState<string>(
    initialQuery || initialParsed.filters.query
  );
  const [debouncedQuery, setDebouncedQuery] = useState<string>(
    initialQuery || initialParsed.filters.query
  );
  const [isDebouncing, setIsDebouncing] = useState(false);

  const [appliedFilters, setAppliedFilters] = useState<SearchFilterState>(() => ({
    ...initialParsed.filters,
    query: initialQuery || initialParsed.filters.query,
  }));
  const [draftFilters, setDraftFilters] = useState<SearchFilterState>(() => ({
    ...initialParsed.filters,
    query: initialQuery || initialParsed.filters.query,
  }));

  const [sortBy, setSortBy] = useState<SearchSortOption>(initialParsed.sortBy);
  const [layoutMode, setLayoutMode] = useState<'grid' | 'list'>('grid');
  const [desktopFiltersOpen, setDesktopFiltersOpen] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_BATCH_SIZE);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [searchEpoch, setSearchEpoch] = useState(0);

  // Live dropdown state
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [highlightedSuggestionIdx, setHighlightedSuggestionIdx] = useState(-1);

  // AI discovery state
  const [aiPromptInput, setAiPromptInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiTurns, setAiTurns] = useState<AiDiscoveryTurn[]>([]);
  const [aiOverrideIntent, setAiOverrideIntent] = useState<Partial<UserSearchIntent> | undefined>(
    undefined
  );

  // Sync incoming quickSearchQuery from Navbar
  useEffect(() => {
    if (initialQuery) {
      setQueryInput(initialQuery);
      setDebouncedQuery(initialQuery);
      setAppliedFilters((prev) => ({ ...prev, query: initialQuery }));
      setDraftFilters((prev) => ({ ...prev, query: initialQuery }));
    }
  }, [initialQuery]);

  // Debounce text input cleanly (200ms)
  useEffect(() => {
    if (queryInput === debouncedQuery) {
      setIsDebouncing(false);
      return;
    }
    setIsDebouncing(true);
    const timer = window.setTimeout(() => {
      setDebouncedQuery(queryInput);
      setAppliedFilters((prev) => ({ ...prev, query: queryInput }));
      setDraftFilters((prev) => ({ ...prev, query: queryInput }));
      setVisibleCount(PAGE_BATCH_SIZE);
      setIsDebouncing(false);
    }, 200);
    return () => window.clearTimeout(timer);
  }, [queryInput, debouncedQuery]);

  const enrichedCatalog = useMemo(
    () => catalogSearchService.enrichForSearch(catalog, ratingSystem),
    [catalog, ratingSystem]
  );

  const availableMetadata = useMemo(
    () => catalogSearchService.getAvailableMetadata(enrichedCatalog),
    [enrichedCatalog]
  );

  const liveSuggestions = useMemo(
    () =>
      catalogSearchService.getLiveSuggestions(enrichedCatalog, queryInput, language, 6),
    [enrichedCatalog, queryInput, language]
  );

  useEffect(() => {
    setHighlightedSuggestionIdx(-1);
  }, [queryInput]);

  const hasActiveFilters = useMemo(() => {
    return (
      appliedFilters.contentType !== 'all' ||
      appliedFilters.genres.length > 0 ||
      appliedFilters.yearExact !== 'all' ||
      appliedFilters.yearFrom !== null ||
      appliedFilters.yearTo !== null ||
      appliedFilters.country !== 'all' ||
      appliedFilters.language !== 'all' ||
      appliedFilters.minRating !== null ||
      appliedFilters.ageTier !== 'all' ||
      appliedFilters.runtime !== 'all'
    );
  }, [appliedFilters]);

  const isQueryOrFilterActive = Boolean(debouncedQuery.trim()) || hasActiveFilters;

  const { results, computationError } = useMemo(() => {
    if (!isQueryOrFilterActive) {
      return { results: [], computationError: null };
    }
    try {
      const found = catalogSearchService.searchCatalog(
        enrichedCatalog,
        appliedFilters,
        sortBy,
        language
      );
      return { results: found, computationError: null };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Search error';
      return { results: [], computationError: msg };
    }
  }, [enrichedCatalog, appliedFilters, sortBy, language, isQueryOrFilterActive, searchEpoch]);

  useEffect(() => {
    setSearchError(computationError);
  }, [computationError]);

  // Persist URL query parameters cleanly while on /search
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!window.location.pathname.startsWith('/search')) return;
    const searchStr = serializeSearchQueryParams(appliedFilters, sortBy);
    const nextUrl = `/search${searchStr}`;
    const currentUrl = `${window.location.pathname}${window.location.search}`;
    if (currentUrl !== nextUrl) {
      window.history.replaceState(window.history.state, '', nextUrl);
    }
  }, [appliedFilters, sortBy]);

  const visibleResults = useMemo(
    () => results.slice(0, visibleCount),
    [results, visibleCount]
  );
  const hasMoreResults = results.length > visibleCount;

  const loadMoreResults = useCallback(() => {
    setVisibleCount((prev) => prev + PAGE_BATCH_SIZE);
  }, []);

  const submitSearchTerm = useCallback(
    (term?: string) => {
      const target = (term ?? queryInput).trim();
      setQueryInput(target);
      setDebouncedQuery(target);
      setAppliedFilters((prev) => ({ ...prev, query: target }));
      setDraftFilters((prev) => ({ ...prev, query: target }));
      setVisibleCount(PAGE_BATCH_SIZE);
      setSuggestionsOpen(false);
      if (target) {
        onAddSearchHistory(target);
      }
    },
    [queryInput, onAddSearchHistory]
  );

  const updateDraftFilter = useCallback(
    <K extends keyof SearchFilterState>(key: K, value: SearchFilterState[K]) => {
      setDraftFilters((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const toggleDraftGenre = useCallback((genreId: GenreId) => {
    setDraftFilters((prev) => ({
      ...prev,
      genres: prev.genres.includes(genreId)
        ? prev.genres.filter((g) => g !== genreId)
        : [...prev.genres, genreId],
    }));
  }, []);

  const applyDraftFilters = useCallback(() => {
    setAppliedFilters((prev) => ({
      ...draftFilters,
      query: prev.query,
    }));
    setVisibleCount(PAGE_BATCH_SIZE);
    setMobileFiltersOpen(false);
  }, [draftFilters]);

  const removeAppliedFilter = useCallback(
    (patch: Partial<SearchFilterState>) => {
      if (typeof patch.query === 'string') {
        setQueryInput(patch.query);
        setDebouncedQuery(patch.query);
      }
      setAppliedFilters((prev) => ({ ...prev, ...patch }));
      setDraftFilters((prev) => ({ ...prev, ...patch }));
      setVisibleCount(PAGE_BATCH_SIZE);
    },
    []
  );

  const clearAllFilters = useCallback(() => {
    const next: SearchFilterState = {
      ...DEFAULT_SEARCH_FILTERS,
      query: '',
    };
    setQueryInput('');
    setDebouncedQuery('');
    setAppliedFilters(next);
    setDraftFilters(next);
    setSortBy('relevance');
    setVisibleCount(PAGE_BATCH_SIZE);
  }, []);

  const clearFiltersKeepQuery = useCallback(() => {
    const next: SearchFilterState = {
      ...DEFAULT_SEARCH_FILTERS,
      query: debouncedQuery,
    };
    setAppliedFilters(next);
    setDraftFilters(next);
    setVisibleCount(PAGE_BATCH_SIZE);
  }, [debouncedQuery]);

  // AI conversational discovery actions
  const runAiDiscovery = useCallback(
    async (promptText?: string, override?: Partial<UserSearchIntent>) => {
      const targetPrompt = (promptText ?? aiPromptInput).trim();
      if (!targetPrompt) return;
      setAiPromptInput(targetPrompt);
      setAiLoading(true);
      try {
        const result = await aiDiscoveryService.discoverByPrompt({
          prompt: targetPrompt,
          catalog,
          userId,
          watchlistIds,
          watchHistoryIds,
          overrideIntent: override,
        });
        setAiOverrideIntent(override);
        setAiTurns((prev) => [
          ...prev,
          {
            id: `ai-turn-${Date.now()}`,
            prompt: targetPrompt,
            result,
            createdAt: Date.now(),
          },
        ]);
      } finally {
        setAiLoading(false);
      }
    },
    [aiPromptInput, catalog, userId, watchlistIds, watchHistoryIds]
  );

  const refineLatestAiIntent = useCallback(
    async (patch: Partial<UserSearchIntent>) => {
      const latest = aiTurns[aiTurns.length - 1];
      if (!latest) return;
      const merged: Partial<UserSearchIntent> = {
        ...latest.result.intent,
        ...patch,
      };
      await runAiDiscovery(latest.prompt, merged);
    },
    [aiTurns, runAiDiscovery]
  );

  const resetAiSession = useCallback(() => {
    setAiTurns([]);
    setAiPromptInput('');
    setAiOverrideIntent(undefined);
  }, []);

  const applyLatestAiToMainCatalog = useCallback(() => {
    const latest = aiTurns[aiTurns.length - 1];
    if (!latest) return;
    const intent = latest.result.intent;
    const nextFilters: SearchFilterState = {
      ...DEFAULT_SEARCH_FILTERS,
      query: '',
      contentType: intent.contentType ?? 'all',
      genres: intent.genres.length > 0 ? intent.genres : intent.similarHintGenres.slice(0, 1),
      country: intent.countries[0] ?? 'all',
      language: intent.languages[0] ?? 'all',
      yearExact:
        intent.releaseYear && intent.releaseYearOperator === 'eq'
          ? intent.releaseYear
          : 'all',
      yearFrom:
        intent.releaseYear && intent.releaseYearOperator === 'min'
          ? intent.releaseYear
          : null,
      yearTo:
        intent.releaseYear && intent.releaseYearOperator === 'max'
          ? intent.releaseYear
          : null,
    };
    setQueryInput('');
    setDebouncedQuery('');
    setAppliedFilters(nextFilters);
    setDraftFilters(nextFilters);
    setVisibleCount(PAGE_BATCH_SIZE);

    if (typeof document !== 'undefined') {
      document
        .getElementById('fenzo-search-results-anchor')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [aiTurns]);

  const genreCategories = useMemo(
    () => categoryDiscoveryService.getGenreCategories(catalog, ratingSystem),
    [catalog, ratingSystem]
  );

  const hiddenGemsItems = useMemo(() => {
    const collections = categoryDiscoveryService.getCuratedCollections(
      catalog,
      ratingSystem
    );
    return collections.find((c) => c.id === 'hidden-gems')?.items ?? [];
  }, [catalog, ratingSystem]);

  return {
    queryInput,
    setQueryInput,
    debouncedQuery,
    isDebouncing,
    isEmptyCatalog: catalog.length === 0,
    searchError,
    retrySearch: () => {
      setSearchError(null);
      setSearchEpoch((e) => e + 1);
    },
    enrichedCatalog,
    availableMetadata,
    appliedFilters,
    draftFilters,
    hasActiveFilters,
    isQueryOrFilterActive,
    sortBy,
    setSortBy,
    layoutMode,
    setLayoutMode,
    desktopFiltersOpen,
    setDesktopFiltersOpen,
    mobileFiltersOpen,
    setMobileFiltersOpen,
    suggestionsOpen,
    setSuggestionsOpen,
    highlightedSuggestionIdx,
    setHighlightedSuggestionIdx,
    liveSuggestions,
    results,
    visibleResults,
    hasMoreResults,
    loadMoreResults,
    submitSearchTerm,
    updateDraftFilter,
    toggleDraftGenre,
    applyDraftFilters,
    removeAppliedFilter,
    clearAllFilters,
    clearFiltersKeepQuery,
    // AI
    aiPromptInput,
    setAiPromptInput,
    aiLoading,
    aiTurns,
    aiOverrideIntent,
    runAiDiscovery,
    refineLatestAiIntent,
    resetAiSession,
    applyLatestAiToMainCatalog,
    // Discovery
    genreCategories,
    hiddenGemsItems,
  };
}
