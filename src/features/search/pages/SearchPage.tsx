import React from 'react';
import { Language, MediaItem } from '../../../types/streaming';
import { RatingSystemId } from '../../content-rating/models/contentRatingModel';
import {
  RecommendationSectionsBundle,
  UserTasteProfileModel,
} from '../../recommendations/models/recommendationModel';
import { ActiveFilterChips } from '../components/ActiveFilterChips';
import { FenzoAiDiscoverySection } from '../components/FenzoAiDiscoverySection';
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

  const trendingStartingItems = state.enrichedCatalog.filter((item) => item.trending);

  const jumpToAiSection = () => {
    document
      .getElementById('fenzo-ai-discovery-section')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="pb-28 md:pb-20">
      {/* 1. Cinematic Search Hero */}
      <SearchHero
        language={language}
        query={state.queryInput}
        isLoading={state.isDebouncing}
        suggestionsOpen={state.suggestionsOpen}
        suggestions={state.liveSuggestions}
        highlightedIndex={state.highlightedSuggestionIdx}
        onQueryChange={state.setQueryInput}
        onFocus={() => state.setSuggestionsOpen(true)}
        onBlur={() => window.setTimeout(() => state.setSuggestionsOpen(false), 160)}
        onClear={() => state.removeAppliedFilter({ query: '' })}
        onSubmit={() => state.submitSearchTerm()}
        onHighlightChange={state.setHighlightedSuggestionIdx}
        onSelectSuggestion={(item) => {
          state.setSuggestionsOpen(false);
          onOpenDetails(item);
        }}
        onEscapeSuggestions={() => state.setSuggestionsOpen(false)}
        onJumpToAi={jumpToAiSection}
      />

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 space-y-12 pt-8 sm:pt-10">
        {/* 2. Search History & Popular Terms */}
        {!state.isQueryOrFilterActive && !state.isEmptyCatalog && (
          <SearchHistory
            language={language}
            searchHistory={searchHistory}
            hasCatalogItems={!state.isEmptyCatalog}
            onSelectTerm={(term) => state.submitSearchTerm(term)}
            onRemoveTerm={(term) => onRemoveSearchHistory?.(term)}
            onClearHistory={onClearSearchHistory}
          />
        )}

        {/* 3. Interactive Search Results & Advanced Filters (shown when searching or filtering) */}
        {(state.isQueryOrFilterActive || state.isDebouncing || Boolean(state.searchError)) && (
          <SearchResults
            language={language}
            ratingSystem={ratingSystem}
            isEmptyCatalog={state.isEmptyCatalog}
            isLoading={state.isDebouncing}
            searchError={state.searchError}
            isQueryOrFilterActive={state.isQueryOrFilterActive}
            totalCount={state.results.length}
            visibleResults={state.visibleResults}
            initialTrendingItems={
              trendingStartingItems.length > 0
                ? trendingStartingItems
                : state.enrichedCatalog.slice(0, 10)
            }
            hasMoreResults={state.hasMoreResults}
            watchlist={watchlist}
            metadata={state.availableMetadata}
            sortBy={state.sortBy}
            layoutMode={state.layoutMode}
            desktopFiltersOpen={state.desktopFiltersOpen}
            activeFiltersCount={activeFilterCount}
            onToggleDesktopFilters={() =>
              state.setDesktopFiltersOpen((prev) => !prev)
            }
            onOpenMobileFilters={() => state.setMobileFiltersOpen(true)}
            onChangeSort={state.setSortBy}
            onChangeLayout={state.setLayoutMode}
            onLoadMore={state.loadMoreResults}
            onResetFilters={state.clearAllFilters}
            onRetrySearch={state.retrySearch}
            onOpenDetails={onOpenDetails}
            onPlay={onPlay}
            onToggleWatchlist={onToggleWatchlist}
            activeChipsSlot={
              <ActiveFilterChips
                language={language}
                ratingSystem={ratingSystem}
                filters={state.appliedFilters}
                onRemovePatch={state.removeAppliedFilter}
                onClearAll={state.clearAllFilters}
              />
            }
            filtersSlot={
              <SearchFilters
                language={language}
                ratingSystem={ratingSystem}
                draftFilters={state.draftFilters}
                metadata={state.availableMetadata}
                hasActiveFilters={state.hasActiveFilters}
                desktopOpen={state.desktopFiltersOpen}
                mobileOpen={state.mobileFiltersOpen}
                onCloseMobile={() => state.setMobileFiltersOpen(false)}
                onUpdateDraft={state.updateDraftFilter}
                onToggleDraftGenre={state.toggleDraftGenre}
                onApplyFilters={state.applyDraftFilters}
                onClearAll={state.clearFiltersKeepQuery}
              />
            }
          />
        )}

        {/* 4. Conversational FENZO AI Story Discovery */}
        <FenzoAiDiscoverySection
          language={language}
          ratingSystem={ratingSystem}
          promptInput={state.aiPromptInput}
          isLoading={state.aiLoading}
          isEmptyCatalog={state.isEmptyCatalog}
          turns={state.aiTurns}
          watchlist={watchlist}
          onChangePrompt={state.setAiPromptInput}
          onSubmitPrompt={(p) => void state.runAiDiscovery(p)}
          onRefineIntent={(patch) => void state.refineLatestAiIntent(patch)}
          onApplyToMainCatalog={state.applyLatestAiToMainCatalog}
          onResetSession={state.resetAiSession}
          onOpenDetails={onOpenDetails}
          onPlay={onPlay}
          onToggleWatchlist={onToggleWatchlist}
        />
      </div>
    </div>
  );
};
