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
    'appearance-none h-9 rounded-xl border ps-3 pe-8 text-xs font-medium transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#70E000]';
  const selectInactive =
    'bg-[#F4F6F5]/90 dark:bg-[#0A0F0C]/90 border-[#111412]/10 dark:border-white/[0.1] text-[#101114] dark:text-[#E5ECE6] hover:border-[#70E000]/45 hover:text-[#101114] dark:hover:text-[#F5F7F4]';
  const selectActive =
    'bg-[#70E000]/14 border-[#70E000]/55 text-[#2D6200] dark:text-[#70E000] font-semibold';

  const hasGenre = appliedFilters.genres.length > 0;
  const selectedGenre: string = hasGenre ? appliedFilters.genres[0] : 'all';

  const renderSelect = (
    ariaLabel: string,
    value: string,
    onChange: (val: string) => void,
    isActive: boolean,
    options: React.ReactNode
  ) => (
    <div className="relative shrink-0">
      <select
        aria-label={ariaLabel}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${selectBase} ${isActive ? selectActive : selectInactive}`}
      >
        {options}
      </select>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 end-2.5 flex items-center ${
          isActive ? 'text-[#2D6200] dark:text-[#70E000]' : 'text-[#52555E] dark:text-[#8E9890]'
        }`}
      >
        <AppIcon name="ui.chevronDown" size={13} />
      </span>
    </div>
  );

  return (
    <div
      role="region"
      aria-label={copy.toggleButton}
      className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 rounded-2xl border border-[#111412]/10 dark:border-white/[0.09] bg-white/85 dark:bg-[#0D130F]/82 backdrop-blur-xl px-3.5 py-3 shadow-[0_14px_38px_-24px_rgba(0,0,0,0.22)] dark:shadow-[0_18px_46px_-24px_rgba(0,0,0,0.85)]"
    >
      {/* Start: Scrollable Horizontal Filter Row */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5 min-w-0">
        {/* Content Type Segmented Control */}
        <div
          role="group"
          aria-label={copy.contentType}
          className="inline-flex h-9 items-center rounded-xl border border-[#111412]/10 dark:border-white/[0.09] bg-[#F4F6F5] dark:bg-[#080B09] p-1 shrink-0"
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
                className={`h-7 rounded-lg px-3.5 text-xs font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#70E000] text-[#080B09] font-bold shadow-[0_4px_12px_-4px_rgba(112,224,0,0.55)]'
                    : 'text-[#52555E] dark:text-[#9CA69E] hover:text-[#101114] dark:hover:text-[#F5F7F4]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Genre Select */}
        {renderSelect(
          copy.genresLabel,
          selectedGenre,
          (val) => onSetFilter('genres', val === 'all' ? [] : [val as GenreId]),
          hasGenre,
          <>
            <option value="all">{copy.allGenres}</option>
            {ALL_GENRES.map((genreId) => (
              <option key={genreId} value={genreId}>
                {GENRE_LABELS[genreId][language]}
              </option>
            ))}
          </>
        )}

        {/* Release Year Select */}
        {metadata.years.length > 0 &&
          renderSelect(
            copy.yearExactLabel,
            appliedFilters.yearExact === 'all' ? 'all' : String(appliedFilters.yearExact),
            (val) => onSetFilter('yearExact', val === 'all' ? 'all' : Number(val)),
            appliedFilters.yearExact !== 'all',
            <>
              <option value="all">{copy.allYears}</option>
              {metadata.years.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </>
          )}

        {/* Minimum Rating Select */}
        {metadata.hasImdbScores &&
          renderSelect(
            copy.minRatingLabel,
            appliedFilters.minRating === null ? '' : String(appliedFilters.minRating),
            (val) => onSetFilter('minRating', val ? Number(val) : null),
            appliedFilters.minRating !== null,
            <>
              <option value="">{copy.anyRating}</option>
              <option value="7.5">IMDb 7.5+</option>
              <option value="8.0">IMDb 8.0+</option>
              <option value="8.5">IMDb 8.5+</option>
            </>
          )}

        {/* Original Language Select */}
        {metadata.languages.length > 0 &&
          renderSelect(
            copy.originalLanguageLabel,
            appliedFilters.language,
            (val) => onSetFilter('language', val),
            appliedFilters.language !== 'all',
            <>
              <option value="all">{copy.allLanguages}</option>
              {metadata.languages.map((l) => (
                <option key={l} value={l}>
                  {LANGUAGE_LABELS[l] ? tText(LANGUAGE_LABELS[l], language) : l}
                </option>
              ))}
            </>
          )}

        {/* Country Select */}
        {metadata.countries.length > 0 &&
          renderSelect(
            copy.countryLabel,
            appliedFilters.country,
            (val) => onSetFilter('country', val),
            appliedFilters.country !== 'all',
            <>
              <option value="all">{copy.allCountries}</option>
              {metadata.countries.map((c) => (
                <option key={c} value={c}>
                  {COUNTRY_LABELS[c] ? tText(COUNTRY_LABELS[c], language) : c}
                </option>
              ))}
            </>
          )}

        {/* Runtime Select */}
        {renderSelect(
          copy.runtimeLabel,
          appliedFilters.runtime,
          (val) => onSetFilter('runtime', val as DiscoveryRuntimeBucket),
          appliedFilters.runtime !== 'all',
          (['all', 'short', 'medium', 'long'] as DiscoveryRuntimeBucket[]).map((bucket) => (
            <option key={bucket} value={bucket}>
              {copy.runtimeOptions[bucket]}
            </option>
          ))
        )}

        {/* Age Rating Select */}
        {metadata.ageTiers.length > 0 &&
          renderSelect(
            copy.ageRatingLabel,
            appliedFilters.ageTier,
            (val) => onSetFilter('ageTier', val as SearchFilterState['ageTier']),
            appliedFilters.ageTier !== 'all',
            <>
              <option value="all">{copy.allAges}</option>
              {metadata.ageTiers.map((tier) => (
                <option key={tier} value={tier}>
                  {ratingSystemConfig.tiers[tier]?.code ?? tier}
                </option>
              ))}
            </>
          )}
      </div>

      {/* End: Reset + Sort + View Layout */}
      <div className="flex items-center justify-between lg:justify-end gap-2 shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-[#111412]/8 dark:border-white/[0.06]">
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#70E000]/35 bg-[#70E000]/10 px-3 text-xs font-semibold text-[#2D6200] dark:text-[#70E000] hover:bg-[#70E000]/18 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <AppIcon name="ui.reset" size={13} />
            <span>{copy.resetShort}</span>
          </button>
        )}

        {renderSelect(
          rCopy.sortLabel,
          sortBy,
          (val) => onChangeSort(val as SearchSortOption),
          false,
          availableSortOptions.map((opt) => (
            <option key={opt} value={opt}>
              {rCopy.sortOptions[opt]}
            </option>
          ))
        )}

        {showViewControls && (
          <div
            role="group"
            aria-label="Results view layout"
            className="inline-flex h-9 items-center gap-0.5 rounded-xl border border-[#111412]/10 dark:border-white/[0.09] bg-[#F4F6F5] dark:bg-[#080B09] p-1 shrink-0"
          >
            <button
              type="button"
              onClick={() => onChangeLayout('grid')}
              aria-label={rCopy.gridView}
              aria-pressed={layoutMode === 'grid'}
              className={`inline-flex h-7 w-7 items-center justify-center rounded-lg transition-all cursor-pointer ${
                layoutMode === 'grid'
                  ? 'bg-[#70E000] text-[#080B09] shadow-sm'
                  : 'text-[#52555E] dark:text-[#9CA69E] hover:text-[#101114] dark:hover:text-[#F5F7F4]'
              }`}
            >
              <AppIcon name="nav.categories" size="xs" />
            </button>
            <button
              type="button"
              onClick={() => onChangeLayout('list')}
              aria-label={rCopy.listView}
              aria-pressed={layoutMode === 'list'}
              className={`inline-flex h-7 w-7 items-center justify-center rounded-lg transition-all cursor-pointer ${
                layoutMode === 'list'
                  ? 'bg-[#70E000] text-[#080B09] shadow-sm'
                  : 'text-[#52555E] dark:text-[#9CA69E] hover:text-[#101114] dark:hover:text-[#F5F7F4]'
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
