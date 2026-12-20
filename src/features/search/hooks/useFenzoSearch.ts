import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GenreId, Language, MediaItem } from '../../../types/streaming';
import { RatingSystemId } from '../../content-rating/models/contentRatingModel';
import { categoryDiscoveryService } from '../../categories/services/categoryDiscoveryService';
import {
  aiDiscoveryService,
  AiDiscoveryResult,
} from '../../fenzo-ai/services/aiDiscoveryService';
import {
  extractErrorStatusCode,
  isOfflineConnectionError,
} from '../../../utils/serverError';
import { useNetworkStatus } from '../../../hooks/useNetworkStatus';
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
  const [searchErrorStatus, setSearchErrorStatus] = useState<number | null>(null);
  const [searchEpoch, setSearchEpoch] = useState(0);
  const network = useNetworkStatus();
  const prevRecoveryCountRef = useRef(network.recoveryCount);

  // Live dropdown state
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [highlightedSuggestionIdx, setHighlightedSuggestionIdx] = useState(-1);

  // Unified Search Mode ('catalog' direct search vs 'ai' natural-language story match)
  const [searchMode, setSearchMode] = useState<'catalog' | 'ai'>('catalog');

  // AI discovery state
  const [aiPromptInput, setAiPromptInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiErrorStatus, setAiErrorStatus] = useState<number | null>(null);
  const [lastAiRequest, setLastAiRequest] = useState<{
    prompt: string;
    override?: Partial<UserSearchIntent>;
  } | null>(null);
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

  // Debounce text input cleanly (200ms) for direct catalog search mode
  useEffect(() => {
    if (searchMode === 'ai') {
      setIsDebouncing(false);
      return;
    }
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
  }, [queryInput, debouncedQuery, searchMode]);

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

  const { results, computationError, computationErrorStatus } = useMemo(() => {
    if (!isQueryOrFilterActive) {
      return { results: [], computationError: null, computationErrorStatus: null };
    }
    try {
      const found = catalogSearchService.searchCatalog(
        enrichedCatalog,
        appliedFilters,
        sortBy,
        language
      );
      return { results: found, computationError: null, computationErrorStatus: null };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Search error';
      return {
        results: [],
        computationError: msg,
        computationErrorStatus: extractErrorStatusCode(err),
      };
    }
  }, [enrichedCatalog, appliedFilters, sortBy, language, isQueryOrFilterActive, searchEpoch]);

  useEffect(() => {
    setSearchError(computationError);
    setSearchErrorStatus(computationErrorStatus);
  }, [computationError, computationErrorStatus]);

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

  const setAppliedFilter = useCallback(
    <K extends keyof SearchFilterState>(key: K, value: SearchFilterState[K]) => {
      if (key === 'query' && typeof value === 'string') {
        setQueryInput(value);
        setDebouncedQuery(value);
      }
      setAppliedFilters((prev) => ({ ...prev, [key]: value }));
      setDraftFilters((prev) => ({ ...prev, [key]: value }));
      setVisibleCount(PAGE_BATCH_SIZE);
    },
    []
  );

  const toggleAppliedGenre = useCallback((genreId: GenreId) => {
    setAppliedFilters((prev) => {
      const nextGenres = prev.genres.includes(genreId)
        ? prev.genres.filter((g) => g !== genreId)
        : [...prev.genres, genreId];
      return { ...prev, genres: nextGenres };
    });
    setDraftFilters((prev) => {
      const nextGenres = prev.genres.includes(genreId)
        ? prev.genres.filter((g) => g !== genreId)
        : [...prev.genres, genreId];
      return { ...prev, genres: nextGenres };
    });
    setVisibleCount(PAGE_BATCH_SIZE);
  }, []);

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
    setAiTurns([]);
    setAiPromptInput('');
    setAiOverrideIntent(undefined);
    setAiError(null);
    setAiErrorStatus(null);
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
      setLastAiRequest({ prompt: targetPrompt, override });
      setAiLoading(true);
      setAiError(null);
      setAiErrorStatus(null);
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
      } catch (err: unknown) {
        if (isOfflineConnectionError(err)) {
          void network.reportNetworkFailure(err);
        }
        setAiError(err instanceof Error ? err.message : 'Unable to run AI discovery.');
        setAiErrorStatus(extractErrorStatusCode(err));
      } finally {
        setAiLoading(false);
      }
    },
    [aiPromptInput, catalog, network, userId, watchlistIds, watchHistoryIds]
  );

  const retryAiDiscovery = useCallback(async () => {
    if (lastAiRequest) {
      await runAiDiscovery(lastAiRequest.prompt, lastAiRequest.override);
    } else if (aiPromptInput.trim()) {
      await runAiDiscovery(aiPromptInput);
    }
  }, [lastAiRequest, aiPromptInput, runAiDiscovery]);

  // Auto-retry failed search / AI requests upon verified connectivity recovery while keeping user input intact
  useEffect(() => {
    if (network.recoveryCount > prevRecoveryCountRef.current) {
      prevRecoveryCountRef.current = network.recoveryCount;
      if (network.isOnline) {
        if (searchError) {
          setSearchError(null);
          setSearchErrorStatus(null);
          setSearchEpoch((e) => e + 1);
        }
        if (aiError && (lastAiRequest || aiPromptInput.trim())) {
          void retryAiDiscovery();
        }
      }
    }
  }, [
    aiError,
    aiPromptInput,
    lastAiRequest,
    network.isOnline,
    network.recoveryCount,
    retryAiDiscovery,
    searchError,
  ]);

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
    setSearchMode('catalog');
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

  const submitUnifiedSearch = useCallback(
    (term?: string) => {
      const target = (term ?? queryInput).trim();
      setSuggestionsOpen(false);
      if (searchMode === 'ai') {
        if (!target) return;
        setQueryInput(target);
        setAiPromptInput(target);
        void runAiDiscovery(target);
        return;
      }
      submitSearchTerm(target);
    },
    [queryInput, runAiDiscovery, searchMode, submitSearchTerm]
  );

  const submitAiPromptFromBar = useCallback(
    (promptText: string) => {
      const clean = promptText.trim();
      if (!clean) return;
      setSearchMode('ai');
      setQueryInput(clean);
      setAiPromptInput(clean);
      setSuggestionsOpen(false);
      void runAiDiscovery(clean);
    },
    [runAiDiscovery]
  );

  const clearUnifiedSearch = useCallback(() => {
    setQueryInput('');
    setDebouncedQuery('');
    setAppliedFilters((prev) => ({ ...prev, query: '' }));
    setDraftFilters((prev) => ({ ...prev, query: '' }));
    setAiTurns([]);
    setAiPromptInput('');
    setAiOverrideIntent(undefined);
    setAiError(null);
    setAiErrorStatus(null);
    setSuggestionsOpen(false);
  }, []);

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

  const hasActiveAiSession =
    searchMode === 'ai' && (aiLoading || aiTurns.length > 0 || Boolean(aiError));

  return {
    searchMode,
    setSearchMode,
    hasActiveAiSession,
    queryInput,
    setQueryInput,
    debouncedQuery,
    isDebouncing,
    isEmptyCatalog: catalog.length === 0,
    searchError,
    searchErrorStatus,
    retrySearch: () => {
      setSearchError(null);
      setSearchErrorStatus(null);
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
    submitUnifiedSearch,
    submitAiPromptFromBar,
    clearUnifiedSearch,
    setAppliedFilter,
    toggleAppliedGenre,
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
    aiError,
    aiErrorStatus,
    retryAiDiscovery,
    aiTurns,
    aiOverrideIntent,
    runAiDiscovery,
    refineLatestAiIntent,
    resetAiSession: () => {
      setAiTurns([]);
      setAiPromptInput('');
      setAiOverrideIntent(undefined);
      setAiError(null);
      setAiErrorStatus(null);
    },
    applyLatestAiToMainCatalog,
    // Discovery
    genreCategories,
    hiddenGemsItems,
  };
}
