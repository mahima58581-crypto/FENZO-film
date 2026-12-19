import React from 'react';
import { AppIcon } from '../../../../components/icons';
import { GENRE_LABELS } from '../../../../i18n/translations';
import { GenreId, Language } from '../../../../types/streaming';
import {
  ReleaseFilterState,
  ReleaseStatus,
  ReleaseType,
} from '../../models/releaseModel';
import { RELEASE_CALENDAR_COPY } from '../../utils/releaseCalendarCopy';
import { formatLocalizedNumber, getCalendarLocale } from '../../utils/timezoneUtils';

interface ReleaseFiltersProps {
  language: Language;
  filters: ReleaseFilterState;
  options: {
    genres: string[];
    countries: string[];
    years: number[];
  };
  resultsCount: number;
  onChangeFilter: <K extends keyof ReleaseFilterState>(
    key: K,
    value: ReleaseFilterState[K]
  ) => void;
  onReset: () => void;
}

export const ReleaseFilters: React.FC<ReleaseFiltersProps> = ({
  language,
  filters,
  options,
  resultsCount,
  onChangeFilter,
  onReset,
}) => {
  const copy = RELEASE_CALENDAR_COPY[language];
  const locale = getCalendarLocale(language);

  const monthNames = Array.from({ length: 12 }, (_, idx) => ({
    value: idx + 1,
    label: new Intl.DateTimeFormat(locale, { month: 'long' }).format(
      new Date(2026, idx, 15, 12, 0, 0)
    ),
  }));

  const hasActiveFilters =
    filters.query !== '' ||
    filters.contentType !== 'all' ||
    filters.releaseType !== 'all' ||
    filters.status !== 'all' ||
    filters.genre !== 'all' ||
    filters.country !== 'all' ||
    filters.month !== 'all' ||
    filters.year !== 'all' ||
    filters.followedOnly;

  const selectClass =
    'h-10 rounded-xl bg-[#111412]/6 dark:bg-[#101114] px-3 text-xs font-medium text-[#101114] dark:text-[#F5F5F7] ring-1 ring-[#9D9FA8]/25 dark:ring-[#9D9FA8]/25 focus:outline-none focus:ring-2 focus:ring-[#9D9FA8] cursor-pointer';

  return (
    <section
      aria-label="Release Filters"
      className="rounded-2xl border border-[#9D9FA8]/25 dark:border-[#9D9FA8]/20 bg-[#F5F5F7] dark:bg-[#191A1F]/88 p-4 space-y-3"
    >
      <div className="flex flex-wrap items-center gap-3">
        {/* Search Input */}
        <div className="relative flex-1 min-w-[220px]">
          <AppIcon name="nav.search" size="xs" stateMotion="search" className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-[#555E58] dark:text-[#9D9FA8]" />
          <input
            type="search"
            value={filters.query}
            onChange={(e) => onChangeFilter('query', e.target.value)}
            placeholder={copy.filters.searchPlaceholder}
            aria-label={copy.filters.searchPlaceholder}
            className="h-10 w-full rounded-xl bg-[#111412]/6 dark:bg-[#101114] ps-10 pe-3.5 text-xs sm:text-sm text-[#101114] dark:text-[#F5F5F7] placeholder-[#707A73]/70 dark:placeholder-[#9D9FA8]/70 ring-1 ring-[#9D9FA8]/25 dark:ring-[#9D9FA8]/25 focus:outline-none focus:ring-2 focus:ring-[#9D9FA8]"
          />
        </div>

        {/* Followed Series Toggle */}
        <button
          type="button"
          onClick={() => onChangeFilter('followedOnly', !filters.followedOnly)}
          aria-pressed={filters.followedOnly}
          className={`fenzo-btn fenzo-btn-chip h-10 px-3.5 text-xs ${
            filters.followedOnly ? 'is-active' : ''
          }`}
        >
          <AppIcon name="ui.filter" size={14} />
          <span>{copy.filters.followedOnly}</span>
        </button>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="fenzo-btn fenzo-btn-secondary h-10 px-3 text-xs"
          >
            <AppIcon name="ui.reset" size={14} />
            <span>{copy.filters.reset}</span>
          </button>
        )}

        <span className="ms-auto font-mono-tabular text-xs text-[#555E58] dark:text-[#9D9FA8]">
          {formatLocalizedNumber(resultsCount, language)} {copy.filters.resultsCount}
        </span>
      </div>

      {/* Multi-Attribute Dropdown Filters */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-2.5">
        <select
          aria-label={copy.filters.allTypes}
          value={filters.contentType}
          onChange={(e) =>
            onChangeFilter(
              'contentType',
              e.target.value as ReleaseFilterState['contentType']
            )
          }
          className={selectClass}
        >
          <option value="all">{copy.filters.allTypes}</option>
          <option value="movie">{copy.filters.moviesOnly}</option>
          <option value="series">{copy.filters.seriesOnly}</option>
        </select>

        <select
          aria-label={copy.filters.allReleaseTypes}
          value={filters.releaseType}
          onChange={(e) =>
            onChangeFilter(
              'releaseType',
              e.target.value as ReleaseFilterState['releaseType']
            )
          }
          className={selectClass}
        >
          <option value="all">{copy.filters.allReleaseTypes}</option>
          {(['theatrical', 'digital', 'episode', 'season'] as ReleaseType[]).map(
            (rt) => (
              <option key={rt} value={rt}>
                {copy.releaseTypeLabels[rt]}
              </option>
            )
          )}
        </select>

        <select
          aria-label={copy.filters.allStatuses}
          value={filters.status}
          onChange={(e) =>
            onChangeFilter('status', e.target.value as ReleaseFilterState['status'])
          }
          className={selectClass}
        >
          <option value="all">{copy.filters.allStatuses}</option>
          {(
            ['upcoming', 'today', 'released', 'delayed', 'cancelled', 'unknown'] as ReleaseStatus[]
          ).map((st) => (
            <option key={st} value={st}>
              {copy.statusLabels[st]}
            </option>
          ))}
        </select>

        <select
          aria-label={copy.filters.allGenres}
          value={filters.genre}
          onChange={(e) =>
            onChangeFilter('genre', e.target.value as ReleaseFilterState['genre'])
          }
          className={selectClass}
        >
          <option value="all">{copy.filters.allGenres}</option>
          {options.genres.map((g) => {
            const labelObj = GENRE_LABELS[g as GenreId];
            const label = labelObj
              ? language === 'ar'
                ? labelObj.ar
                : language === 'fa'
                ? labelObj.fa
                : labelObj.en
              : g;
            return (
              <option key={g} value={g}>
                {label}
              </option>
            );
          })}
        </select>

        <select
          aria-label={copy.filters.allCountries}
          value={filters.country}
          onChange={(e) => onChangeFilter('country', e.target.value)}
          className={selectClass}
        >
          <option value="all">{copy.filters.allCountries}</option>
          {options.countries.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          aria-label={copy.filters.allMonths}
          value={filters.month === 'all' ? 'all' : String(filters.month)}
          onChange={(e) =>
            onChangeFilter(
              'month',
              e.target.value === 'all' ? 'all' : Number(e.target.value)
            )
          }
          className={selectClass}
        >
          <option value="all">{copy.filters.allMonths}</option>
          {monthNames.map((m) => (
            <option key={m.value} value={m.value}>
              {m.label}
            </option>
          ))}
        </select>

        <select
          aria-label={copy.filters.allYears}
          value={filters.year === 'all' ? 'all' : String(filters.year)}
          onChange={(e) =>
            onChangeFilter(
              'year',
              e.target.value === 'all' ? 'all' : Number(e.target.value)
            )
          }
          className={selectClass}
        >
          <option value="all">{copy.filters.allYears}</option>
          {options.years.map((y) => (
            <option key={y} value={y}>
              {formatLocalizedNumber(y, language)}
            </option>
          ))}
        </select>
      </div>
    </section>
  );
};
