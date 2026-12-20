import React from 'react';
import { ALL_GENRES } from '../../../data/catalog';
import { AppIcon } from '../../../components/icons';
import { GENRE_LABELS } from '../../../i18n/translations';
import { GenreId, Language, tText } from '../../../types/streaming';
import { DiscoveryRuntimeBucket } from '../../categories/models/categoryModel';
import { RatingSystemId } from '../../content-rating/models/contentRatingModel';
import { RATING_SYSTEMS } from '../../content-rating/data/ratingSystems';
import { COUNTRY_LABELS, LANGUAGE_LABELS } from '../../smart-discovery/data/movieMetadata';
import {
  DiscoveryLayoutMode,
  SearchAvailableMetadata,
  SearchFilterState,
  SearchSortOption,
} from '../models/searchModel';
import { SEARCH_DISCOVERY_COPY } from '../utils/searchCopy';

interface SearchFiltersProps {
  language: Language;
  ratingSystem: RatingSystemId;
  appliedFilters: SearchFilterState;
  metadata: SearchAvailableMetadata;
  hasActiveFilters: boolean;
  sortBy: SearchSortOption;
  layoutMode: DiscoveryLayoutMode;
  showViewControls?: boolean;
  onSetFilter: <K extends keyof SearchFilterState>(
    key: K,
    value: SearchFilterState[K]
  ) => void;
  onChangeSort: (sort: SearchSortOption) => void;
  onChangeLayout: (mode: DiscoveryLayoutMode) => void;
  onClearFilters: () => void;
}

export const SearchFilters: React.FC<SearchFiltersProps> = ({
  language,
  ratingSystem,
  appliedFilters,
  metadata,
  hasActiveFilters,
  sortBy,
  layoutMode,
  showViewControls = true,
  onSetFilter,
  onChangeSort,
  onChangeLayout,
  onClearFilters,
}) => {
  const copy = SEARCH_DISCOVERY_COPY[language].filters;
  const rCopy = SEARCH_DISCOVERY_COPY[language].results;
  const ratingSystemConfig = RATING_SYSTEMS[ratingSystem] || RATING_SYSTEMS.US;

  const availableSortOptions: SearchSortOption[] = [
    'relevance',
    ...(metadata.years.length > 0 ? (['newest'] as const) : []),
    ...(metadata.hasImdbScores ? (['highest-rated'] as const) : []),
    'alphabetical',
  ];

  const selectBase =
    'h-9 rounded-lg border px-2.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#70E000]';
  const selectInactive =
    'bg-[#F4F6F5] dark:bg-[#080B09] border-[#111412]/12 dark:border-white/[0.08] text-[#141815] dark:text-[#F5F7F4] hover:border-white/[0.16]';
  const selectActive =
    'bg-[#70E000]/12 border-[#70E000]/45 text-[#2D6200] dark:text-[#70E000]';

  const hasGenre = appliedFilters.genres.length > 0;
  const selectedGenre: string = hasGenre ? appliedFilters.genres[0] : 'all';

  return (
    <div
      role="region"
      aria-label={copy.toggleButton}
      className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 rounded-xl border border-[#111412]/10 dark:border-white/[0.08] bg-white/90 dark:bg-[#111713] px-3 py-2.5"
    >
      {/* Left / Start: Scrollable Horizontal Filter Row */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5 min-w-0">
        {/* Content Type Segmented Pills */}
        <div
          role="group"
          aria-label={copy.contentType}
          className="inline-flex h-9 items-center rounded-lg border border-[#111412]/10 dark:border-white/[0.08] bg-[#F4F6F5] dark:bg-[#080B09] p-0.5 shrink-0"
        >
          {(
            [
              { id: 'all', label: copy.allTypes },
              { id: 'movie', label: copy.moviesOnly },
              { id: 'series', label: copy.seriesOnly },
            ] as const
          ).map((opt) => {
            const active = appliedFilters.contentType === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSetFilter('contentType', opt.id)}
                className={`h-7 rounded-md px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#70E000] text-[#080B09] font-semibold'
                    : 'text-[#555E58] dark:text-[#A0AAA2] hover:text-[#141815] dark:hover:text-[#F5F7F4]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Genre Select */}
        <select
          aria-label={copy.genresLabel}
          value={selectedGenre}
          onChange={(e) => {
            const val = e.target.value;
            onSetFilter('genres', val === 'all' ? [] : [val as GenreId]);
          }}
          className={`${selectBase} ${hasGenre ? selectActive : selectInactive}`}
        >
          <option value="all">{copy.allGenres}</option>
          {ALL_GENRES.map((genreId) => (
            <option key={genreId} value={genreId}>
              {GENRE_LABELS[genreId][language]}
            </option>
          ))}
        </select>

        {/* Release Year Select */}
        {metadata.years.length > 0 && (
          <select
            aria-label={copy.yearExactLabel}
            value={
              appliedFilters.yearExact === 'all'
                ? 'all'
                : String(appliedFilters.yearExact)
            }
            onChange={(e) =>
              onSetFilter(
                'yearExact',
                e.target.value === 'all' ? 'all' : Number(e.target.value)
              )
            }
            className={`${selectBase} ${
              appliedFilters.yearExact !== 'all' ? selectActive : selectInactive
            }`}
          >
            <option value="all">{copy.allYears}</option>
            {metadata.years.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>
        )}

        {/* Minimum Rating Select (only when catalog has IMDb scores) */}
        {metadata.hasImdbScores && (
          <select
            aria-label={copy.minRatingLabel}
            value={
              appliedFilters.minRating === null
                ? ''
                : String(appliedFilters.minRating)
            }
            onChange={(e) =>
              onSetFilter(
                'minRating',
                e.target.value ? Number(e.target.value) : null
              )
            }
            className={`${selectBase} ${
              appliedFilters.minRating !== null ? selectActive : selectInactive
            }`}
          >
            <option value="">{copy.anyRating}</option>
            <option value="7.5">IMDb 7.5+</option>
            <option value="8.0">IMDb 8.0+</option>
            <option value="8.5">IMDb 8.5+</option>
          </select>
        )}

        {/* Original Language Select */}
        {metadata.languages.length > 0 && (
          <select
            aria-label={copy.originalLanguageLabel}
            value={appliedFilters.language}
            onChange={(e) => onSetFilter('language', e.target.value)}
            className={`${selectBase} ${
              appliedFilters.language !== 'all' ? selectActive : selectInactive
            }`}
          >
            <option value="all">{copy.allLanguages}</option>
            {metadata.languages.map((l) => (
              <option key={l} value={l}>
                {LANGUAGE_LABELS[l] ? tText(LANGUAGE_LABELS[l], language) : l}
              </option>
            ))}
          </select>
        )}

        {/* Country Select */}
        {metadata.countries.length > 0 && (
          <select
            aria-label={copy.countryLabel}
            value={appliedFilters.country}
            onChange={(e) => onSetFilter('country', e.target.value)}
            className={`${selectBase} ${
              appliedFilters.country !== 'all' ? selectActive : selectInactive
            }`}
          >
            <option value="all">{copy.allCountries}</option>
            {metadata.countries.map((c) => (
              <option key={c} value={c}>
                {COUNTRY_LABELS[c] ? tText(COUNTRY_LABELS[c], language) : c}
              </option>
            ))}
          </select>
        )}

        {/* Runtime Select */}
        <select
          aria-label={copy.runtimeLabel}
          value={appliedFilters.runtime}
          onChange={(e) =>
            onSetFilter('runtime', e.target.value as DiscoveryRuntimeBucket)
          }
          className={`${selectBase} ${
            appliedFilters.runtime !== 'all' ? selectActive : selectInactive
          }`}
        >
          {(['all', 'short', 'medium', 'long'] as DiscoveryRuntimeBucket[]).map(
            (bucket) => (
              <option key={bucket} value={bucket}>
                {copy.runtimeOptions[bucket]}
              </option>
            )
          )}
        </select>

        {/* Age Rating Select */}
        {metadata.ageTiers.length > 0 && (
          <select
            aria-label={copy.ageRatingLabel}
            value={appliedFilters.ageTier}
            onChange={(e) =>
              onSetFilter('ageTier', e.target.value as SearchFilterState['ageTier'])
            }
            className={`${selectBase} ${
              appliedFilters.ageTier !== 'all' ? selectActive : selectInactive
            }`}
          >
            <option value="all">{copy.allAges}</option>
            {metadata.ageTiers.map((tier) => (
              <option key={tier} value={tier}>
                {ratingSystemConfig.tiers[tier]?.code ?? tier}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Right / End: Reset + Sort + View Layout */}
      <div className="flex items-center justify-between lg:justify-end gap-2 shrink-0 pt-1 lg:pt-0 border-t lg:border-t-0 border-[#111412]/8 dark:border-white/[0.06]">
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/[0.08] px-2.5 text-xs font-medium text-[#2D6200] dark:text-[#70E000] hover:bg-[#70E000]/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <AppIcon name="ui.reset" size={13} />
            <span>{copy.resetShort}</span>
          </button>
        )}

        <select
          aria-label={rCopy.sortLabel}
          value={sortBy}
          onChange={(e) => onChangeSort(e.target.value as SearchSortOption)}
          className={`${selectBase} ${selectInactive}`}
        >
          {availableSortOptions.map((opt) => (
            <option key={opt} value={opt}>
              {rCopy.sortOptions[opt]}
            </option>
          ))}
        </select>

        {showViewControls && (
          <div
            role="group"
            aria-label="Results view layout"
            className="inline-flex h-9 items-center gap-0.5 rounded-lg border border-[#111412]/10 dark:border-white/[0.08] bg-[#F4F6F5] dark:bg-[#080B09] p-0.5 shrink-0"
          >
            <button
              type="button"
              onClick={() => onChangeLayout('grid')}
              aria-label={rCopy.gridView}
              aria-pressed={layoutMode === 'grid'}
              className={`inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors cursor-pointer ${
                layoutMode === 'grid'
                  ? 'bg-[#70E000] text-[#080B09]'
                  : 'text-[#555E58] dark:text-[#A0AAA2] hover:text-[#141815] dark:hover:text-[#F5F7F4]'
              }`}
            >
              <AppIcon name="nav.categories" size="xs" />
            </button>
            <button
              type="button"
              onClick={() => onChangeLayout('list')}
              aria-label={rCopy.listView}
              aria-pressed={layoutMode === 'list'}
              className={`inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors cursor-pointer ${
                layoutMode === 'list'
                  ? 'bg-[#70E000] text-[#080B09]'
                  : 'text-[#555E58] dark:text-[#A0AAA2] hover:text-[#141815] dark:hover:text-[#F5F7F4]'
              }`}
            >
              <AppIcon name="ui.list" size="xs" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
