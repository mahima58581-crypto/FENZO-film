import React from 'react';
import { GENRE_LABELS } from '../../../i18n/translations';
import { Language, MediaItem, tText } from '../../../types/streaming';
import { AppIcon } from '../../../components/icons';
import { MediaImage } from '../../../components/MediaImage';
import { PosterCard } from '../../../components/PosterCard';
import { AgeRatingBadge } from '../../content-rating/components/AgeRatingBadge';
import { RatingSystemId } from '../../content-rating/models/contentRatingModel';
import { EnrichedDiscoveryItem } from '../../categories/models/categoryModel';
import {
  DiscoveryLayoutMode,
  SearchAvailableMetadata,
  SearchResultItem,
  SearchSortOption,
} from '../models/searchModel';
import { SEARCH_DISCOVERY_COPY } from '../utils/searchCopy';
import { SearchEmptyState } from './SearchEmptyState';
import { SearchSkeleton } from './SearchSkeleton';
import { MagneticButton } from '../../../components/ui/MagneticButton';

interface SearchResultsProps {
  language: Language;
  ratingSystem: RatingSystemId;
  isEmptyCatalog: boolean;
  isLoading: boolean;
  searchError: string | null;
  isQueryOrFilterActive: boolean;
  totalCount: number;
  visibleResults: SearchResultItem[];
  initialTrendingItems: EnrichedDiscoveryItem[];
  hasMoreResults: boolean;
  watchlist: string[];
  metadata: SearchAvailableMetadata;
  sortBy: SearchSortOption;
  layoutMode: DiscoveryLayoutMode;
  desktopFiltersOpen: boolean;
  activeFiltersCount: number;
  activeChipsSlot?: React.ReactNode;
  filtersSlot?: React.ReactNode;
  onToggleDesktopFilters: () => void;
  onOpenMobileFilters: () => void;
  onChangeSort: (sort: SearchSortOption) => void;
  onChangeLayout: (mode: DiscoveryLayoutMode) => void;
  onLoadMore: () => void;
  onResetFilters: () => void;
  onRetrySearch: () => void;
  onOpenDetails: (item: MediaItem) => void;
  onPlay: (item: MediaItem) => void;
  onToggleWatchlist: (id: string) => void;
}

export const SearchResults: React.FC<SearchResultsProps> = ({
  language,
  ratingSystem,
  isEmptyCatalog,
  isLoading,
  searchError,
  isQueryOrFilterActive,
  totalCount,
  visibleResults,
  initialTrendingItems,
  hasMoreResults,
  watchlist,
  metadata,
  sortBy,
  layoutMode,
  desktopFiltersOpen,
  activeFiltersCount,
  activeChipsSlot,
  filtersSlot,
  onToggleDesktopFilters,
  onOpenMobileFilters,
  onChangeSort,
  onChangeLayout,
  onLoadMore,
  onResetFilters,
  onRetrySearch,
  onOpenDetails,
  onPlay,
  onToggleWatchlist,
}) => {
  const copy = SEARCH_DISCOVERY_COPY[language].results;
  const filterCopy = SEARCH_DISCOVERY_COPY[language].filters;

  const availableSortOptions: SearchSortOption[] = [
    'relevance',
    ...(metadata.years.length > 0 ? (['newest'] as const) : []),
    ...(metadata.hasImdbScores ? (['highest-rated'] as const) : []),
    'alphabetical',
  ];

  const renderListCard = (item: EnrichedDiscoveryItem, matchedFields: SearchResultItem['matchedFields']) => {
    const title = tText(item.title, language);
    const tagline = tText(item.tagline, language);
    const inWatchlist = watchlist.includes(item.id);
    const genresStr = item.genres
      .slice(0, 3)
      .map((g) => GENRE_LABELS[g][language])
      .join(' / ');

    return (
      <article
        key={item.id}
        className="fenzo-surface fenzo-surface-interactive group flex flex-col sm:flex-row sm:items-center gap-4 rounded-2xl p-3.5 sm:p-4"
      >
        <button
          type="button"
          onClick={() => onOpenDetails(item)}
          className="relative h-28 sm:h-24 w-full sm:w-40 shrink-0 overflow-hidden rounded-xl bg-[#F4F6F5] dark:bg-[#101114] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D9FA8]"
        >
          <MediaImage
            src={item.backdrop || item.poster}
            alt={title}
            titleFallback={title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </button>

        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <button
              type="button"
              onClick={() => onOpenDetails(item)}
              className="text-start text-base sm:text-lg font-bold text-[#101114] dark:text-[#F5F5F7] hover:text-[#3E414A] dark:hover:text-[#70E000] transition-colors cursor-pointer"
            >
              {title}
            </button>
            <AgeRatingBadge
              rawRating={item.rating}
              systemId={ratingSystem}
              language={language}
              variant="card"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-[#555E58] dark:text-[#9D9FA8]">
            {item.imdbScore && (
              <>
                <span className="inline-flex items-center gap-1 font-mono-tabular font-semibold text-[#101114] dark:text-[#F5F5F7]">
                  <AppIcon name="media.rating" size={14} filled className="text-[#2D6200] dark:text-[#70E000]" />
                  {item.imdbScore}
                </span>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span className="font-mono-tabular">{item.year}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">
              {item.durationMinutes} {copy.minutesUnit}
            </span>
            <span aria-hidden="true">·</span>
            <span>{genresStr}</span>
          </div>

          {matchedFields.length > 0 ? (
            <p className="text-xs text-[#3E414A] dark:text-[#70E000]">
              {matchedFields.map((f) => tText(f, language)).join(' · ')}
            </p>
          ) : (
            <p className="text-xs sm:text-sm text-[#191A1F]/80 dark:text-[#9D9FA8] line-clamp-2">
              {tagline}
            </p>
          )}
        </div>

        <div className="flex sm:flex-col lg:flex-row items-center gap-2 shrink-0">
          <MagneticButton
            type="button"
            variant="custom"
            magneticStrength="medium"
            onClick={() => onOpenDetails(item)}
            className="fenzo-btn fenzo-btn-play flex-1 sm:flex-none min-h-[38px] px-4 text-xs"
          >
            <AppIcon name="media.play" size={14} filled stateMotion="play" />
            <span>{copy.playLabel}</span>
          </MagneticButton>

          <MagneticButton
            type="button"
            variant="custom"
            magneticStrength="subtle"
            onClick={() => onOpenDetails(item)}
            className="fenzo-btn fenzo-btn-secondary min-h-[38px] px-3.5 text-xs"
          >
            <AppIcon name="media.info" size={14} />
            <span>{copy.detailsLabel}</span>
          </MagneticButton>

          <MagneticButton
            type="button"
            variant="custom"
            magneticStrength="subtle"
            maxOffset={3}
            onClick={() => onToggleWatchlist(item.id)}
            aria-label="Toggle watchlist"
            aria-pressed={inWatchlist}
            className={`fenzo-btn h-[38px] w-[38px] ${
              inWatchlist
                ? 'fenzo-btn-icon fenzo-btn-icon-gold is-active'
                : 'fenzo-btn-icon'
            }`}
          >
            {inWatchlist ? <AppIcon name="ui.check" size="xs" /> : <AppIcon name="media.watchlist" size="xs" />}
          </MagneticButton>
        </div>
      </article>
    );
  };

  return (
    <section
      id="fenzo-search-results-anchor"
      aria-labelledby="fenzo-search-results-heading"
      className="space-y-5 scroll-mt-24"
    >
      {/* Toolbar: Dynamic Heading + Result Count + Filter Trigger + Sort + Grid/List */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#9D9FA8]/22 dark:border-[#9D9FA8]/20 pb-4">
        <div>
          <h2
            id="fenzo-search-results-heading"
            className="text-2xl sm:text-3xl font-bold tracking-tight text-[#101114] dark:text-[#F5F5F7]"
          >
            {isQueryOrFilterActive ? copy.heading : copy.initialTitle}
          </h2>
          <p className="mt-1 text-sm text-[#191A1F]/80 dark:text-[#9D9FA8]">
            {isQueryOrFilterActive && !isEmptyCatalog ? (
              <span className="font-mono-tabular font-semibold text-[#3E414A] dark:text-[#70E000]">
                {totalCount} {totalCount === 1 ? copy.countSingular : copy.countPlural}
              </span>
            ) : (
              copy.initialSubtitle
            )}
          </p>
        </div>

        {!isEmptyCatalog && (
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Desktop Filter Drawer Toggle */}
            <MagneticButton
              type="button"
              variant="custom"
              magneticStrength="medium"
              onClick={onToggleDesktopFilters}
              aria-expanded={desktopFiltersOpen}
              className={`hidden md:inline-flex fenzo-btn h-10 px-4 text-xs sm:text-sm ${
                desktopFiltersOpen || activeFiltersCount > 0
                  ? 'fenzo-btn-primary'
                  : 'fenzo-btn-secondary'
              }`}
            >
              <AppIcon name="ui.filter" size="xs" />
              <span>{filterCopy.toggleButton}</span>
              {activeFiltersCount > 0 && (
                <span className="font-mono-tabular inline-flex h-5 min-w-[20px] items-center justify-center rounded-[4px] bg-[#F4F6F5] dark:bg-[#101114] px-1.5 text-[11px] font-bold text-[#2D6200] dark:text-[#70E000] border border-[#9D9FA8]/50">
                  {activeFiltersCount}
                </span>
              )}
            </MagneticButton>

            {/* Mobile Filter Trigger */}
            <MagneticButton
              type="button"
              variant="custom"
              magneticStrength="medium"
              onClick={onOpenMobileFilters}
              className={`md:hidden fenzo-btn h-10 px-4 text-xs ${
                activeFiltersCount > 0 ? 'fenzo-btn-primary' : 'fenzo-btn-secondary'
              }`}
            >
              <AppIcon
                name="ui.filter"
                size="xs"
                className={activeFiltersCount > 0 ? 'text-[#101114]' : 'text-[#3E414A] dark:text-[#70E000]'}
              />
              <span>{filterCopy.toggleButton}</span>
              {activeFiltersCount > 0 && (
                <span className="font-mono-tabular inline-flex h-5 min-w-[20px] items-center justify-center rounded-[4px] bg-[#F4F6F5] dark:bg-[#101114] px-1.5 text-[11px] font-bold text-[#2D6200] dark:text-[#70E000] border border-[#9D9FA8]/50">
                  {activeFiltersCount}
                </span>
              )}
            </MagneticButton>

            {/* Sort Select */}
            <select
              aria-label={copy.sortLabel}
              value={sortBy}
              onChange={(e) => onChangeSort(e.target.value as SearchSortOption)}
              className="fenzo-input h-10 rounded-[5px] px-3 text-xs sm:text-sm font-medium cursor-pointer"
            >
              {availableSortOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {copy.sortOptions[opt]}
                </option>
              ))}
            </select>

            {/* Grid / List View Switcher */}
            <div
              role="group"
              aria-label="Results view layout"
              className="inline-flex h-10 items-center gap-1 rounded-[6px] bg-white dark:bg-[#191A1F] p-1 border border-[#9D9FA8]/30"
            >
              <MagneticButton
                type="button"
                variant="custom"
                magneticStrength="subtle"
                maxOffset={3}
                onClick={() => onChangeLayout('grid')}
                aria-label={copy.gridView}
                aria-pressed={layoutMode === 'grid'}
                className={`fenzo-btn fenzo-btn-chip h-8 w-8 p-0 ${
                  layoutMode === 'grid'
                    ? 'is-active'
                    : 'border-transparent bg-transparent'
                }`}
              >
                <AppIcon name="nav.categories" size="xs" />
              </MagneticButton>
              <MagneticButton
                type="button"
                variant="custom"
                magneticStrength="subtle"
                maxOffset={3}
                onClick={() => onChangeLayout('list')}
                aria-label={copy.listView}
                aria-pressed={layoutMode === 'list'}
                className={`fenzo-btn fenzo-btn-chip h-8 w-8 p-0 ${
                  layoutMode === 'list'
                    ? 'is-active'
                    : 'border-transparent bg-transparent'
                }`}
              >
                <AppIcon name="ui.list" size="xs" />
              </MagneticButton>
            </div>
          </div>
        )}
      </div>

      {/* Expandable Filter Panel + Active Chips */}
      {filtersSlot}
      {activeChipsSlot}

      {/* State Resolution */}
      {isEmptyCatalog ? (
        <SearchEmptyState language={language} variant="empty-catalog" />
      ) : searchError ? (
        <SearchEmptyState
          language={language}
          variant="error"
          onRetry={onRetrySearch}
        />
      ) : isLoading ? (
        <SearchSkeleton
          layoutMode={layoutMode}
          count={layoutMode === 'list' ? 5 : 10}
          showPagination={false}
          statusLabel={copy.loadingLabel}
        />
      ) : isQueryOrFilterActive ? (
        visibleResults.length === 0 ? (
          <SearchEmptyState
            language={language}
            variant="no-results"
            onResetFilters={onResetFilters}
          />
        ) : (
          <div className="space-y-7 fenzo-loaded-reveal">
            {layoutMode === 'grid' ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
                {visibleResults.map((entry) => (
                  <div key={entry.item.id} className="space-y-1">
                    <PosterCard
                      item={entry.item}
                      language={language}
                      ratingSystem={ratingSystem}
                      fluid
                      isInWatchlist={watchlist.includes(entry.item.id)}
                      onOpenDetails={onOpenDetails}
                      onPlay={onPlay}
                      onToggleWatchlist={onToggleWatchlist}
                    />
                    {entry.matchedFields.length > 0 && (
                      <p className="text-[11px] text-[#3E414A] dark:text-[#70E000] truncate">
                        {entry.matchedFields.map((f) => tText(f, language)).join(' · ')}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {visibleResults.map((entry) =>
                  renderListCard(entry.item, entry.matchedFields)
                )}
              </div>
            )}

            {hasMoreResults && (
              <div className="flex justify-center pt-2">
                <MagneticButton
                  type="button"
                  variant="custom"
                  magneticStrength="medium"
                  onClick={onLoadMore}
                  className="fenzo-btn fenzo-btn-secondary min-h-[44px] px-6 text-xs sm:text-sm"
                >
                  {copy.loadMore}
                </MagneticButton>
              </div>
            )}
          </div>
        )
      ) : (
        /* Initial Trending Catalog Shelf */
        <div
          className={
            layoutMode === 'grid'
              ? 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6'
              : 'space-y-3'
          }
        >
          {initialTrendingItems.map((item) =>
            layoutMode === 'grid' ? (
              <PosterCard
                key={item.id}
                item={item}
                language={language}
                ratingSystem={ratingSystem}
                fluid
                isInWatchlist={watchlist.includes(item.id)}
                onOpenDetails={onOpenDetails}
                onPlay={onPlay}
                onToggleWatchlist={onToggleWatchlist}
              />
            ) : (
              renderListCard(item, [])
            )
          )}
        </div>
      )}
    </section>
  );
};
