import React from 'react';
import { GENRE_LABELS } from '../../../i18n/translations';
import { AppIcon } from '../../../components/icons';
import { Language, tText } from '../../../types/streaming';
import { RatingSystemId } from '../../content-rating/models/contentRatingModel';
import { RATING_SYSTEMS } from '../../content-rating/data/ratingSystems';
import { COUNTRY_LABELS, LANGUAGE_LABELS } from '../../smart-discovery/data/movieMetadata';
import { SearchFilterState } from '../models/searchModel';
import { SEARCH_DISCOVERY_COPY } from '../utils/searchCopy';

interface ActiveFilterChipsProps {
  language: Language;
  ratingSystem: RatingSystemId;
  filters: SearchFilterState;
  onRemovePatch: (patch: Partial<SearchFilterState>) => void;
  onClearAll: () => void;
}

export const ActiveFilterChips: React.FC<ActiveFilterChipsProps> = ({
  language,
  ratingSystem,
  filters,
  onRemovePatch,
  onClearAll,
}) => {
  const copy = SEARCH_DISCOVERY_COPY[language].filters;
  const ratingSystemConfig = RATING_SYSTEMS[ratingSystem] || RATING_SYSTEMS.US;

  const chips: Array<{ id: string; label: string; onClear: () => void }> = [];

  if (filters.query.trim()) {
    chips.push({
      id: 'query',
      label: `"${filters.query.trim()}"`,
      onClear: () => onRemovePatch({ query: '' }),
    });
  }
  if (filters.contentType !== 'all') {
    chips.push({
      id: 'type',
      label: filters.contentType === 'movie' ? copy.moviesOnly : copy.seriesOnly,
      onClear: () => onRemovePatch({ contentType: 'all' }),
    });
  }
  for (const genre of filters.genres) {
    chips.push({
      id: `genre-${genre}`,
      label: GENRE_LABELS[genre][language],
      onClear: () =>
        onRemovePatch({ genres: filters.genres.filter((g) => g !== genre) }),
    });
  }
  if (filters.country !== 'all') {
    const label = COUNTRY_LABELS[filters.country]
      ? tText(COUNTRY_LABELS[filters.country], language)
      : filters.country;
    chips.push({
      id: 'country',
      label,
      onClear: () => onRemovePatch({ country: 'all' }),
    });
  }
  if (filters.language !== 'all') {
    const label = LANGUAGE_LABELS[filters.language]
      ? tText(LANGUAGE_LABELS[filters.language], language)
      : filters.language;
    chips.push({
      id: 'language',
      label,
      onClear: () => onRemovePatch({ language: 'all' }),
    });
  }
  if (filters.yearExact !== 'all') {
    chips.push({
      id: 'yearExact',
      label: String(filters.yearExact),
      onClear: () => onRemovePatch({ yearExact: 'all' }),
    });
  }
  if (filters.yearFrom !== null || filters.yearTo !== null) {
    chips.push({
      id: 'yearRange',
      label: `${filters.yearFrom ?? '…'}–${filters.yearTo ?? '…'}`,
      onClear: () => onRemovePatch({ yearFrom: null, yearTo: null }),
    });
  }
  if (filters.minRating !== null) {
    chips.push({
      id: 'minRating',
      label: `IMDb ${filters.minRating}+`,
      onClear: () => onRemovePatch({ minRating: null }),
    });
  }
  if (filters.ageTier !== 'all') {
    chips.push({
      id: 'ageTier',
      label: ratingSystemConfig.tiers[filters.ageTier]?.code ?? filters.ageTier,
      onClear: () => onRemovePatch({ ageTier: 'all' }),
    });
  }
  if (filters.runtime !== 'all') {
    chips.push({
      id: 'runtime',
      label: copy.runtimeOptions[filters.runtime],
      onClear: () => onRemovePatch({ runtime: 'all' }),
    });
  }

  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-medium text-[#555E58] dark:text-[#A0AAA2]">
        {copy.activePrefix}
      </span>
      {chips.map((chip) => (
        <button
          key={chip.id}
          type="button"
          onClick={chip.onClear}
          className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-[#70E000]/35 bg-[#70E000]/10 px-2.5 text-xs font-medium text-[#2D6200] dark:text-[#70E000] hover:bg-[#70E000]/18 transition-colors cursor-pointer whitespace-nowrap"
        >
          <span>{chip.label}</span>
          <AppIcon name="ui.close" size={11} />
        </button>
      ))}
      <button
        type="button"
        onClick={onClearAll}
        className="inline-flex h-7 items-center gap-1 rounded-lg px-2 text-xs font-medium text-[#555E58] dark:text-[#A0AAA2] hover:text-[#141815] dark:hover:text-[#F5F7F4] transition-colors cursor-pointer whitespace-nowrap"
      >
        <AppIcon name="ui.reset" size={12} />
        <span>{copy.clearAll}</span>
      </button>
    </div>
  );
};
