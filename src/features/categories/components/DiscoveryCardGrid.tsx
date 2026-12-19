import React from 'react';
import { AppIcon } from '../../../components/icons';
import { GENRE_LABELS } from '../../../i18n/translations';
import { GenreId, Language, MediaItem, tText } from '../../../types/streaming';
import { PosterCard } from '../../../components/PosterCard';
import { MediaImage } from '../../../components/MediaImage';
import { AgeRatingBadge } from '../../content-rating/components/AgeRatingBadge';
import { RatingSystemId } from '../../content-rating/models/contentRatingModel';
import { RATING_SYSTEMS } from '../../content-rating/data/ratingSystems';
import { COUNTRY_LABELS, LANGUAGE_LABELS } from '../../smart-discovery/data/movieMetadata';
import {
  CategoryDefinition,
  DiscoveryFilterState,
  DiscoveryLayoutMode,
  DiscoverySortOption,
  EnrichedDiscoveryItem,
} from '../models/categoryModel';
import { CATEGORY_DISCOVERY_COPY } from '../utils/categoryCopy';
import { MagneticButton } from '../../../components/ui/MagneticButton';

interface DiscoveryCardGridProps {
  language: Language;
  mode: 'categories' | 'movies' | 'series';
  ratingSystem: RatingSystemId;
  activeCategory: CategoryDefinition | null;
  items: EnrichedDiscoveryItem[];
  watchlist: string[];
  filters: DiscoveryFilterState;
  sortBy: DiscoverySortOption;
  layoutMode: DiscoveryLayoutMode;
  hasActiveFilters: boolean;
  isDesktopPanelExpanded: boolean;
  filterSlot?: React.ReactNode;
  onToggleDesktopPanel: () => void;
  onOpenMobileFilters: () => void;
  onChangeSort: (sort: DiscoverySortOption) => void;
  onChangeLayout: (mode: DiscoveryLayoutMode) => void;
  onUpdateFilter: <K extends keyof DiscoveryFilterState>(
    key: K,
    value: DiscoveryFilterState[K]
  ) => void;
  onToggleGenre: (genreId: GenreId) => void;
  onClearAllFilters: () => void;
  onOpenDetails: (item: MediaItem) => void;
  onPlay: (item: MediaItem) => void;
  onToggleWatchlist: (id: string) => void;
}

export const DiscoveryCardGrid: React.FC<DiscoveryCardGridProps> = ({
  language,
  mode,
  ratingSystem,
  activeCategory,
  items,
  watchlist,
  filters,
  sortBy,
  layoutMode,
  hasActiveFilters,
  isDesktopPanelExpanded,
  filterSlot,
  onToggleDesktopPanel,
  onOpenMobileFilters,
  onChangeSort,
  onChangeLayout,
  onUpdateFilter,
  onToggleGenre,
  onClearAllFilters,
  onOpenDetails,
  onPlay,
  onToggleWatchlist,
}) => {
  const copy = CATEGORY_DISCOVERY_COPY[language];
  const fCopy = copy.filters;
  const ratingSystemConfig = RATING_SYSTEMS[ratingSystem] || RATING_SYSTEMS.US;

  const sectionTitle = activeCategory
    ? tText(activeCategory.title, language)
    : mode === 'movies'
    ? fCopy.moviesOnly
    : mode === 'series'
    ? fCopy.seriesOnly
    : copy.sections.discoveryTitle;

  const sectionSubtitle = activeCategory
    ? tText(activeCategory.description, language)
    : copy.sections.discoveryAllSubtitle;

  const activeChips: Array<{ id: string; label: string; onClear: () => void }> = [];

  if (filters.query.trim()) {
    activeChips.push({
      id: 'query',
      label: `"${filters.query.trim()}"`,
      onClear: () => onUpdateFilter('query', ''),
    });
  }
  if (mode === 'categories' && filters.contentType !== 'all') {
    activeChips.push({
      id: 'type',
      label: filters.contentType === 'movie' ? fCopy.moviesOnly : fCopy.seriesOnly,
      onClear: () => onUpdateFilter('contentType', 'all'),
    });
  }
  for (const g of filters.genres) {
    activeChips.push({
      id: `genre-${g}`,
      label: GENRE_LABELS[g][language],
      onClear: () => onToggleGenre(g),
    });
  }
  if (filters.country !== 'all') {
    const label = COUNTRY_LABELS[filters.country]
      ? tText(COUNTRY_LABELS[filters.country], language)
      : filters.country;
    activeChips.push({
      id: 'country',
      label,
      onClear: () => onUpdateFilter('country', 'all'),
    });
  }
  if (filters.language !== 'all') {
    const label = LANGUAGE_LABELS[filters.language]
      ? tText(LANGUAGE_LABELS[filters.language], language)
      : filters.language;
    activeChips.push({
      id: 'lang',
      label,
      onClear: () => onUpdateFilter('language', 'all'),
    });
  }
  if (filters.yearExact !== 'all') {
    activeChips.push({
      id: 'yearExact',
      label: String(filters.yearExact),
      onClear: () => onUpdateFilter('yearExact', 'all'),
    });
  }
  if (filters.yearFrom !== null || filters.yearTo !== null) {
    activeChips.push({
      id: 'yearRange',
      label: `${filters.yearFrom ?? '…'}–${filters.yearTo ?? '…'}`,
      onClear: () => {
        onUpdateFilter('yearFrom', null);
        onUpdateFilter('yearTo', null);
      },
    });
  }
  if (filters.minRating !== null) {
    activeChips.push({
      id: 'minRating',
      label: `IMDb ${filters.minRating}+`,
      onClear: () => onUpdateFilter('minRating', null),
    });
  }
  if (filters.minUserRating !== null) {
    activeChips.push({
      id: 'minUserRating',
      label: `${copy.card.userScorePrefix} ${filters.minUserRating}+`,
      onClear: () => onUpdateFilter('minUserRating', null),
    });
  }
  if (filters.ageTier !== 'all') {
    activeChips.push({
      id: 'ageTier',
      label: ratingSystemConfig.tiers[filters.ageTier]?.code ?? filters.ageTier,
      onClear: () => onUpdateFilter('ageTier', 'all'),
    });
  }
  if (filters.runtime !== 'all') {
    activeChips.push({
      id: 'runtime',
      label: fCopy.runtimeOptions[filters.runtime],
      onClear: () => onUpdateFilter('runtime', 'all'),
    });
  }

  return (
    <section
      id="fenzo-discovery-catalog"
      aria-labelledby="fenzo-discovery-catalog-heading"
      className="space-y-5 scroll-mt-24"
    >
      {/* Dynamic Header & Count */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#111412]/[0.08] dark:border-white/[0.08] pb-4">
        <div>
          <h2
            id="fenzo-discovery-catalog-heading"
            className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#141815] dark:text-[#F5F7F5]"
          >
            {sectionTitle}
          </h2>
          <p className="mt-1 text-sm text-[#555E58] dark:text-[#92999A] max-w-2xl">
            {sectionSubtitle}
          </p>
        </div>

        <span className="font-mono-tabular text-sm font-semibold text-[#2D6200] dark:text-[#70E000]">
          {items.length}{' '}
          {items.length === 1 ? fCopy.resultsSingular : fCopy.resultsPlural}
        </span>
      </div>

      {/* Discovery Controls Bar: Search, Filters, Sort, View Toggle */}
      <div className="fenzo-surface rounded-2xl p-3 sm:p-4 flex flex-col lg:flex-row lg:items-center gap-3">
        {/* Search within active discovery scope */}
        <div className="relative flex-1">
          <AppIcon name="nav.search" size="xs" stateMotion="search" className="pointer-events-none absolute top-1/2 start-3.5 -translate-y-1/2 text-[#555E58] dark:text-[#9D9FA8]" />
          <input
            type="search"
            value={filters.query}
            onChange={(e) => onUpdateFilter('query', e.target.value)}
            placeholder={fCopy.searchPlaceholder}
            aria-label={fCopy.searchPlaceholder}
            className="fenzo-input h-11 w-full rounded-xl ps-10 pe-9 text-sm"
          />
          {filters.query && (
            <MagneticButton
              type="button"
              variant="custom"
              magneticStrength="subtle"
              maxOffset={3}
              onClick={() => onUpdateFilter('query', '')}
              aria-label="Clear search"
              className="fenzo-btn fenzo-btn-icon !absolute top-1/2 end-2.5 -translate-y-1/2 h-7 w-7"
            >
              <AppIcon name="ui.close" size={14} />
            </MagneticButton>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Desktop Filter Toggle */}
          <MagneticButton
            type="button"
            variant="custom"
            magneticStrength="medium"
            onClick={onToggleDesktopPanel}
            aria-expanded={isDesktopPanelExpanded}
            className={`fenzo-btn ${
              isDesktopPanelExpanded || activeChips.length > 0
                ? 'fenzo-btn-primary'
                : 'fenzo-btn-secondary'
            } hidden md:inline-flex h-11 px-4 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0`}
          >
            <AppIcon name="ui.filter" size="xs" />
            <span>{fCopy.togglePanel}</span>
            {activeChips.length > 0 && (
              <span className="font-mono-tabular inline-flex h-5 min-w-[20px] items-center justify-center rounded-[4px] bg-[#F4F6F5] dark:bg-[#101114] px-1.5 text-[11px] font-bold text-[#2D6200] dark:text-[#70E000] border border-[#9D9FA8]/60">
                {activeChips.length}
              </span>
            )}
          </MagneticButton>

          {/* Mobile Filter Drawer Trigger */}
          <MagneticButton
            type="button"
            variant="custom"
            magneticStrength="medium"
            onClick={onOpenMobileFilters}
            className={`fenzo-btn ${
              activeChips.length > 0 ? 'fenzo-btn-primary' : 'fenzo-btn-secondary'
            } md:hidden h-11 px-4 text-xs font-semibold`}
          >
            <AppIcon name="ui.filter" size="xs" />
            <span>{fCopy.togglePanel}</span>
            {activeChips.length > 0 && (
              <span className="font-mono-tabular inline-flex h-5 min-w-[20px] items-center justify-center rounded-[4px] bg-[#F4F6F5] dark:bg-[#101114] px-1.5 text-[11px] font-bold text-[#2D6200] dark:text-[#70E000] border border-[#9D9FA8]/60">
                {activeChips.length}
              </span>
            )}
          </MagneticButton>

          {/* Sort Select */}
          <select
            aria-label={fCopy.sortLabel}
            value={sortBy}
            onChange={(e) => onChangeSort(e.target.value as DiscoverySortOption)}
            className="fenzo-input h-11 rounded-xl px-3.5 text-xs sm:text-sm font-medium cursor-pointer"
          >
            {(Object.keys(fCopy.sortOptions) as DiscoverySortOption[]).map((opt) => (
              <option key={opt} value={opt}>
                {fCopy.sortOptions[opt]}
              </option>
            ))}
          </select>

          {/* Grid / List View Switcher */}
          <div
            role="group"
            aria-label="Layout mode"
            className="inline-flex h-11 items-center rounded-[6px] bg-white dark:bg-[#191A1F] p-1 border border-[#9D9FA8]/30"
          >
            <MagneticButton
              type="button"
              variant="custom"
              magneticStrength="subtle"
              onClick={() => onChangeLayout('grid')}
              aria-label={fCopy.gridView}
              aria-pressed={layoutMode === 'grid'}
              className={`fenzo-btn fenzo-btn-icon ${
                layoutMode === 'grid' ? 'fenzo-btn-icon-gold is-active' : ''
              } h-9 w-9`}
            >
              <AppIcon name="nav.categories" size="xs" />
            </MagneticButton>
          </div>
        </div>
      </div>

      {/* Expandable Filter Panel Slot */}
      {filterSlot}

      {/* Active Filter Summary */}
      {activeChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs font-semibold text-[#555E58] dark:text-[#9D9FA8]">
            {fCopy.activeFiltersPrefix}
          </span>
          {activeChips.map((chip) => (
            <MagneticButton
              key={chip.id}
              type="button"
              variant="custom"
              magneticStrength="subtle"
              maxOffset={3}
              onClick={chip.onClear}
              className="fenzo-btn fenzo-btn-chip is-active min-h-[30px] px-2.5 text-xs font-medium"
            >
              <span>{chip.label}</span>
              <AppIcon name="ui.close" size={12} className="text-[#141815] dark:text-[#F5F5F7]" />
            </MagneticButton>
          ))}
          {hasActiveFilters && (
            <MagneticButton
              type="button"
              variant="custom"
              magneticStrength="subtle"
              onClick={onClearAllFilters}
              className="fenzo-btn fenzo-btn-ghost min-h-[30px] px-2.5 text-xs font-semibold text-[#2D6200] dark:text-[#70E000]"
            >
              <AppIcon name="ui.reset" size={12} />
              <span>{fCopy.clearAll}</span>
            </MagneticButton>
          )}
        </div>
      )}

      {/* Results Content */}
      {items.length === 0 ? (
        <div className="fenzo-surface rounded-2xl px-6 py-14 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F4F6F5] dark:bg-[#111416] text-[#2D6200] dark:text-[#70E000] border border-[#111412]/10 dark:border-white/10">
            <AppIcon name="nav.movies" size="xl" />
          </div>
          <h3 className="mt-4 text-lg font-bold text-[#141815] dark:text-[#F5F7F5]">
            {copy.empty.noMatchesTitle}
          </h3>
          <p className="mt-1.5 text-sm text-[#555E58] dark:text-[#92999A] max-w-md mx-auto">
            {copy.empty.noMatchesBody}
          </p>
          {hasActiveFilters && (
            <MagneticButton
              type="button"
              variant="custom"
              magneticStrength="strong"
              onClick={onClearAllFilters}
              className="fenzo-btn fenzo-btn-primary mt-5 min-h-[42px] px-5 text-xs sm:text-sm"
            >
              <AppIcon name="ui.reset" size="xs" />
              <span>{copy.empty.resetAction}</span>
            </MagneticButton>
          )}
        </div>
      ) : layoutMode === 'grid' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
          {items.map((item) => (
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
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const title = tText(item.title, language);
            const tagline = tText(item.tagline, language);
            const inWatchlist = watchlist.includes(item.id);
            const genresLine = item.genres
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
                      className="text-start text-base sm:text-lg font-bold text-[#141815] dark:text-[#F5F7F5] hover:text-[#2D6200] dark:hover:text-[#70E000] transition-colors cursor-pointer"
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

                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#555E58] dark:text-[#92999A]">
                    <span className="inline-flex items-center gap-1 font-mono-tabular font-semibold text-[#141815] dark:text-[#F5F7F5]">
                      <AppIcon name="media.rating" size={14} filled tone="active" />
                      {item.imdbScore}
                    </span>
                    {item.userRatingAverage !== null && item.userRatingCount > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular text-[#2D6200] dark:text-[#70E000]">
                          {copy.card.userScorePrefix} {item.userRatingAverage.toFixed(1)}/10
                        </span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">{item.year}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">
                      {item.durationMinutes} {copy.card.minutesUnit}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{item.type === 'movie' ? copy.card.film : copy.card.series}</span>
                    <span aria-hidden="true">·</span>
                    <span>{genresLine}</span>
                  </div>

                  <p className="text-xs sm:text-sm text-[#555E58] dark:text-[#92999A] line-clamp-2">
                    {tagline}
                  </p>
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
                    <span>{copy.card.watchNow}</span>
                  </MagneticButton>

                  <MagneticButton
                    type="button"
                    variant="custom"
                    magneticStrength="subtle"
                    onClick={() => onOpenDetails(item)}
                    className="fenzo-btn fenzo-btn-secondary min-h-[38px] px-3.5 text-xs"
                  >
                    <AppIcon name="media.info" size={14} className="text-[#3E414A] dark:text-[#70E000]" />
                    <span>{copy.card.details}</span>
                  </MagneticButton>

                  <MagneticButton
                    type="button"
                    variant="custom"
                    magneticStrength="subtle"
                    maxOffset={3}
                    onClick={() => onToggleWatchlist(item.id)}
                    aria-label={inWatchlist ? copy.card.inWatchlist : copy.card.addWatchlist}
                    aria-pressed={inWatchlist}
                    className={`fenzo-btn fenzo-btn-icon ${
                      inWatchlist ? 'fenzo-btn-icon-gold is-active' : ''
                    } h-[38px] w-[38px]`}
                  >
                    <AppIcon name={inWatchlist ? 'ui.check' : 'media.watchlist'} size="xs" />
                  </MagneticButton>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
