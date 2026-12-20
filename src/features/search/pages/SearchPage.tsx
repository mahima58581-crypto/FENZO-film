import React from 'react';
import { Language, MediaItem } from '../../../types/streaming';
import { RatingSystemId } from '../../content-rating/models/contentRatingModel';
import {
  RecommendationSectionsBundle,
  UserTasteProfileModel,
} from '../../recommendations/models/recommendationModel';
import { ActiveFilterChips } from '../components/ActiveFilterChips';
import { SearchFilters } from '../components/SearchFilters';
import { SearchHero } from '../components/SearchHero';
import { SearchHistory } from '../components/SearchHistory';
import { SearchResults } from '../components/SearchResults';
import { useFenzoSearch } from '../hooks/useFenzoSearch';

export interface SearchPageProps {
  catalog: MediaItem[];
  language: Language;
  watchlist: string[];
  searchHistory: string[];
  initialQuery?: string;
  ratingSystem?: RatingSystemId;
  userId?: string;
  watchHistoryIds?: string[];
  recommendationBundle?: RecommendationSectionsBundle | null;
  tasteProfile?: UserTasteProfileModel | null;
  onAddSearchHistory: (term: string) => void;
  onRemoveSearchHistory?: (term: string) => void;
  onClearSearchHistory: () => void;
  onSelectCategoryRoute?: (routeSlug: string) => void;
  onBackToHome?: () => void;
  onOpenDetails: (item: MediaItem) => void;
  onPlay: (item: MediaItem) => void;
  onToggleWatchlist: (id: string) => void;
}

export const SearchPage: React.FC<SearchPageProps> = ({
  catalog,
  language,
  watchlist,
  searchHistory,
  initialQuery = '',
  ratingSystem = 'US',
  userId = 'active-member',
  watchHistoryIds = [],
  onAddSearchHistory,
  onRemoveSearchHistory,
  onClearSearchHistory,
  onBackToHome,
  onOpenDetails,
  onPlay,
  onToggleWatchlist,
}) => {
  const state = useFenzoSearch({
    catalog,
    language,
    ratingSystem,
    initialQuery,
    userId,
    watchlistIds: watchlist,
    watchHistoryIds,
    onAddSearchHistory,
  });

  const activeFilterCount =
    (state.appliedFilters.contentType !== 'all' ? 1 : 0) +
    state.appliedFilters.genres.length +
    (state.appliedFilters.country !== 'all' ? 1 : 0) +
    (state.appliedFilters.language !== 'all' ? 1 : 0) +
    (state.appliedFilters.yearExact !== 'all' ? 1 : 0) +
    (state.appliedFilters.yearFrom !== null || state.appliedFilters.yearTo !== null ? 1 : 0) +
    (state.appliedFilters.minRating !== null ? 1 : 0) +
    (state.appliedFilters.ageTier !== 'all' ? 1 : 0) +
    (state.appliedFilters.runtime !== 'all' ? 1 : 0);

  const showResultsSection =
    state.searchMode === 'ai'
      ? state.hasActiveAiSession
      : state.isQueryOrFilterActive || state.isDebouncing || Boolean(state.searchError);

  const isLoadingActive =
    state.searchMode === 'ai' ? state.aiLoading : state.isDebouncing;
  const activeError =
    state.searchMode === 'ai' ? state.aiError : state.searchError;
  const activeErrorStatus =
    state.searchMode === 'ai' ? state.aiErrorStatus : state.searchErrorStatus;

  const latestAiTurn =
    state.aiTurns.length > 0 ? state.aiTurns[state.aiTurns.length - 1] : null;

  const focusSearchInput = () => {
    const input = document.getElementById(
      'fenzo-search-main-input'
    ) as HTMLInputElement | null;
    if (!input) return;
    input.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.setTimeout(() => {
      input.focus();
      const end = input.value.length;
      if (typeof input.setSelectionRange === 'function') {
        input.setSelectionRange(end, end);
      }
    }, 180);
  };

  return (
    <div className="min-h-[65vh] pb-24 md:pb-16">
      {/* 1. Compact Signature Search Hero */}
      <SearchHero
        language={language}
        query={state.queryInput}
        searchMode={state.searchMode}
        isLoading={isLoadingActive}
        suggestionsOpen={state.suggestionsOpen}
        suggestions={state.liveSuggestions}
        highlightedIndex={state.highlightedSuggestionIdx}
        onQueryChange={state.setQueryInput}
        onToggleMode={() => {
          const nextMode = state.searchMode === 'ai' ? 'catalog' : 'ai';
          state.setSearchMode(nextMode);
          state.setSuggestionsOpen(false);
          if (nextMode === 'ai' && state.queryInput.trim()) {
            void state.runAiDiscovery(state.queryInput.trim());
          }
        }}
        onFocus={() => {
          if (state.searchMode === 'catalog') state.setSuggestionsOpen(true);
        }}
        onBlur={() => window.setTimeout(() => state.setSuggestionsOpen(false), 160)}
        onClear={state.clearUnifiedSearch}
        onSubmit={() => state.submitUnifiedSearch()}
        onSubmitAiPrompt={state.submitAiPromptFromBar}
        onHighlightChange={state.setHighlightedSuggestionIdx}
        onSelectSuggestion={(item) => {
          state.setSuggestionsOpen(false);
          onOpenDetails(item);
        }}
        onEscapeSuggestions={() => state.setSuggestionsOpen(false)}
      />

      {/* 2. Unified Content Container */}
      <div className="fenzo-shell space-y-6 pt-6 sm:pt-7">
        {/* Horizontal Filter & Sort Toolbar (always aligned cleanly) */}
        {!state.isEmptyCatalog && (
          <div className="space-y-3">
            <SearchFilters
              language={language}
              ratingSystem={ratingSystem}
              appliedFilters={state.appliedFilters}
              metadata={state.availableMetadata}
              hasActiveFilters={state.hasActiveFilters}
              sortBy={state.sortBy}
              layoutMode={state.layoutMode}
              showViewControls={showResultsSection}
              onSetFilter={(key, value) => {
                if (state.searchMode === 'ai') state.setSearchMode('catalog');
                state.setAppliedFilter(key, value);
              }}
              onChangeSort={state.setSortBy}
              onChangeLayout={state.setLayoutMode}
              onClearFilters={state.clearFiltersKeepQuery}
            />

            {state.searchMode === 'catalog' && (
              <ActiveFilterChips
                language={language}
                ratingSystem={ratingSystem}
                filters={state.appliedFilters}
                onRemovePatch={state.removeAppliedFilter}
                onClearAll={state.clearAllFilters}
              />
            )}
          </div>
        )}

        {/* Compact Pre-Search Discovery (when no search/filter is active) */}
        {!showResultsSection && !state.isEmptyCatalog && (
          <SearchHistory
            language={language}
            searchHistory={searchHistory}
            hasCatalogItems={!state.isEmptyCatalog}
            genreCategories={state.genreCategories}
            onSelectTerm={(term) => {
              state.setSearchMode('catalog');
              state.submitSearchTerm(term);
            }}
            onRemoveTerm={(term) => onRemoveSearchHistory?.(term)}
            onClearHistory={onClearSearchHistory}
            onSelectGenre={(genreId) => {
              state.setSearchMode('catalog');
              state.setAppliedFilter('genres', [genreId]);
            }}
          />
        )}

        {/* Unified Search Results (Catalog + Natural Language Story Match) */}
        {showResultsSection && (
          <SearchResults
            language={language}
            ratingSystem={ratingSystem}
            searchMode={state.searchMode}
            isEmptyCatalog={state.isEmptyCatalog}
            isLoading={isLoadingActive}
            searchError={activeError}
            searchErrorStatus={activeErrorStatus}
            queryText={state.debouncedQuery}
            totalCount={state.results.length}
            visibleResults={state.visibleResults}
            hasMoreResults={state.hasMoreResults}
            aiTurn={latestAiTurn}
            watchlist={watchlist}
            layoutMode={state.layoutMode}
            activeFiltersCount={activeFilterCount}
            onLoadMore={state.loadMoreResults}
            onClearSearch={state.clearAllFilters}
            onResetFilters={state.clearFiltersKeepQuery}
            onRetrySearch={
              state.searchMode === 'ai'
                ? () => void state.retryAiDiscovery()
                : state.retrySearch
            }
            onRefineAiIntent={(patch) => void state.refineLatestAiIntent(patch)}
            onApplyAiToCatalog={state.applyLatestAiToMainCatalog}
            onBackToSearch={focusSearchInput}
            onBackToHome={onBackToHome}
            onOpenDetails={onOpenDetails}
            onPlay={onPlay}
            onToggleWatchlist={onToggleWatchlist}
          />
        )}
      </div>
    </div>
  );
};
