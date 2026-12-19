import React, { useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AppIcon } from '../../../components/icons';
import { ALL_GENRES } from '../../../data/catalog';
import { GENRE_LABELS } from '../../../i18n/translations';
import { GenreId, isRtlLanguage, Language, tText } from '../../../types/streaming';
import {
  NormalizedAgeTier,
  RatingSystemId,
} from '../../content-rating/models/contentRatingModel';
import { RATING_SYSTEMS } from '../../content-rating/data/ratingSystems';
import { COUNTRY_LABELS, LANGUAGE_LABELS } from '../../smart-discovery/data/movieMetadata';
import {
  AvailableFilterMetadata,
  DiscoveryFilterState,
  DiscoveryRuntimeBucket,
} from '../models/categoryModel';
import { CATEGORY_DISCOVERY_COPY } from '../utils/categoryCopy';
import { MagneticButton } from '../../../components/ui/MagneticButton';

interface FilterPanelProps {
  language: Language;
  mode: 'categories' | 'movies' | 'series';
  ratingSystem: RatingSystemId;
  filters: DiscoveryFilterState;
  metadata: AvailableFilterMetadata;
  hasActiveFilters: boolean;
  mobileOpen: boolean;
  isDesktopPanelExpanded: boolean;
  onCloseMobile: () => void;
  onUpdateFilter: <K extends keyof DiscoveryFilterState>(
    key: K,
    value: DiscoveryFilterState[K]
  ) => void;
  onToggleGenre: (genreId: GenreId) => void;
  onClearAll: () => void;
}

export const FilterPanel: React.FC<FilterPanelProps> = ({
  language,
  mode,
  ratingSystem,
  filters,
  metadata,
  hasActiveFilters,
  mobileOpen,
  isDesktopPanelExpanded,
  onCloseMobile,
  onUpdateFilter,
  onToggleGenre,
  onClearAll,
}) => {
  const copy = CATEGORY_DISCOVERY_COPY[language].filters;
  const isRtl = isRtlLanguage(language);
  const prefersReducedMotion = useReducedMotion();
  const ratingSystemConfig = RATING_SYSTEMS[ratingSystem] || RATING_SYSTEMS.US;

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseMobile();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen, onCloseMobile]);

  const selectClass =
    'fenzo-input h-10 w-full rounded-xl px-3 text-xs font-medium cursor-pointer';

  const getCountryLabel = (country: string) => {
    const entry = COUNTRY_LABELS[country];
    return entry ? tText(entry, language) : country;
  };

  const getLangLabel = (lang: string) => {
    const entry = LANGUAGE_LABELS[lang];
    return entry ? tText(entry, language) : lang;
  };

  const renderFilterControls = () => (
    <div className="space-y-5">
      {/* Multi-Attribute Selectors */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Content Type (hidden when already inside dedicated /movies or /series) */}
        {mode === 'categories' && (
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#191A1F] dark:text-[#9D9FA8]">
              {copy.contentType}
            </label>
            <div className="grid grid-cols-3 gap-1 rounded-[6px] bg-white dark:bg-[#191A1F] p-1 border border-[#9D9FA8]/30">
              {(
                [
                  { id: 'all', label: copy.allFormats },
                  { id: 'movie', label: copy.moviesOnly },
                  { id: 'series', label: copy.seriesOnly },
                ] as const
              ).map((opt) => (
                <MagneticButton
                  key={opt.id}
                  type="button"
                  variant="custom"
                  magneticStrength="subtle"
                  maxOffset={3}
                  aria-pressed={filters.contentType === opt.id}
                  onClick={() => onUpdateFilter('contentType', opt.id)}
                  className={`fenzo-btn fenzo-btn-chip h-8 text-xs font-semibold ${
                    filters.contentType === opt.id ? 'is-active' : ''
                  }`}
                >
                  {opt.label}
                </MagneticButton>
              ))}
            </div>
          </div>
        )}

        {/* Country (only if > 0 countries exist) */}
        {metadata.countries.length > 0 && (
          <div className="space-y-1.5">
            <label
              htmlFor="fenzo-cat-country"
              className="block text-xs font-semibold text-[#191A1F] dark:text-[#9D9FA8]"
            >
              {copy.countryLabel}
            </label>
            <select
              id="fenzo-cat-country"
              value={filters.country}
              onChange={(e) => onUpdateFilter('country', e.target.value)}
              className={selectClass}
            >
              <option value="all">{copy.allCountries}</option>
              {metadata.countries.map((c) => (
                <option key={c} value={c}>
                  {getCountryLabel(c)}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Original Language (only if > 0 languages exist) */}
        {metadata.languages.length > 0 && (
          <div className="space-y-1.5">
            <label
              htmlFor="fenzo-cat-lang"
              className="block text-xs font-semibold text-[#191A1F] dark:text-[#9D9FA8]"
            >
              {copy.originalLanguageLabel}
            </label>
            <select
              id="fenzo-cat-lang"
              value={filters.language}
              onChange={(e) => onUpdateFilter('language', e.target.value)}
              className={selectClass}
            >
              <option value="all">{copy.allLanguages}</option>
              {metadata.languages.map((l) => (
                <option key={l} value={l}>
                  {getLangLabel(l)}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Age Classification (only if verified age ratings exist) */}
        {metadata.ageTiers.length > 0 && (
          <div className="space-y-1.5">
            <label
              htmlFor="fenzo-cat-age"
              className="block text-xs font-semibold text-[#191A1F] dark:text-[#9D9FA8]"
            >
              {copy.ageRatingLabel} ({ratingSystem})
            </label>
            <select
              id="fenzo-cat-age"
              value={filters.ageTier}
              onChange={(e) =>
                onUpdateFilter(
                  'ageTier',
                  e.target.value as 'all' | NormalizedAgeTier
                )
              }
              className={selectClass}
            >
              <option value="all">{copy.allAgeRatings}</option>
              {metadata.ageTiers.map((tier) => (
                <option key={tier} value={tier}>
                  {ratingSystemConfig.tiers[tier]?.code ?? tier}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Runtime Bucket */}
        <div className="space-y-1.5">
          <label
            htmlFor="fenzo-cat-runtime"
            className="block text-xs font-semibold text-[#191A1F] dark:text-[#9D9FA8]"
          >
            {copy.runtimeLabel}
          </label>
          <select
            id="fenzo-cat-runtime"
            value={filters.runtime}
            onChange={(e) =>
              onUpdateFilter('runtime', e.target.value as DiscoveryRuntimeBucket)
            }
            className={selectClass}
          >
            {(
              ['all', 'short', 'medium', 'long'] as DiscoveryRuntimeBucket[]
            ).map((bucket) => (
              <option key={bucket} value={bucket}>
                {copy.runtimeOptions[bucket]}
              </option>
            ))}
          </select>
        </div>

        {/* Exact Release Year */}
        {metadata.years.length > 0 && (
          <div className="space-y-1.5">
            <label
              htmlFor="fenzo-cat-year"
              className="block text-xs font-semibold text-[#191A1F] dark:text-[#9D9FA8]"
            >
              {copy.yearExactLabel}
            </label>
            <select
              id="fenzo-cat-year"
              value={filters.yearExact === 'all' ? 'all' : String(filters.yearExact)}
              onChange={(e) =>
                onUpdateFilter(
                  'yearExact',
                  e.target.value === 'all' ? 'all' : Number(e.target.value)
                )
              }
              className={selectClass}
            >
              <option value="all">{copy.allYears}</option>
              {metadata.years.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Year Range */}
        {metadata.years.length > 1 && (
          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-[#191A1F] dark:text-[#9D9FA8]">
              {copy.yearRangeLabel}
            </span>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min={metadata.minYear}
                max={metadata.maxYear}
                placeholder={`${copy.yearFrom} (${metadata.minYear})`}
                aria-label={copy.yearFrom}
                value={filters.yearFrom ?? ''}
                onChange={(e) =>
                  onUpdateFilter(
                    'yearFrom',
                    e.target.value ? Number(e.target.value) : null
                  )
                }
                className={selectClass}
              />
              <input
                type="number"
                min={metadata.minYear}
                max={metadata.maxYear}
                placeholder={`${copy.yearTo} (${metadata.maxYear})`}
                aria-label={copy.yearTo}
                value={filters.yearTo ?? ''}
                onChange={(e) =>
                  onUpdateFilter(
                    'yearTo',
                    e.target.value ? Number(e.target.value) : null
                  )
                }
                className={selectClass}
              />
            </div>
          </div>
        )}

        {/* Minimum IMDb / Catalog Rating */}
        {metadata.hasImdbScores && (
          <div className="space-y-1.5">
            <label
              htmlFor="fenzo-cat-min-rating"
              className="block text-xs font-semibold text-[#191A1F] dark:text-[#9D9FA8]"
            >
              {copy.minRatingLabel}
            </label>
            <select
              id="fenzo-cat-min-rating"
              value={filters.minRating === null ? '' : String(filters.minRating)}
              onChange={(e) =>
                onUpdateFilter(
                  'minRating',
                  e.target.value ? Number(e.target.value) : null
                )
              }
              className={selectClass}
            >
              <option value="">{copy.anyRating}</option>
              <option value="7.5">7.5+</option>
              <option value="8.0">8.0+</option>
              <option value="8.5">8.5+</option>
            </select>
          </div>
        )}

        {/* Minimum User Rating (shown ONLY when real user ratings exist) */}
        {metadata.hasUserRatings && (
          <div className="space-y-1.5">
            <label
              htmlFor="fenzo-cat-user-rating"
              className="block text-xs font-semibold text-[#191A1F] dark:text-[#9D9FA8]"
            >
              {copy.minUserRatingLabel}
            </label>
            <select
              id="fenzo-cat-user-rating"
              value={
                filters.minUserRating === null ? '' : String(filters.minUserRating)
              }
              onChange={(e) =>
                onUpdateFilter(
                  'minUserRating',
                  e.target.value ? Number(e.target.value) : null
                )
              }
              className={selectClass}
            >
              <option value="">{copy.anyRating}</option>
              <option value="6">6.0+ / 10</option>
              <option value="7">7.0+ / 10</option>
              <option value="8">8.0+ / 10</option>
              <option value="9">9.0+ / 10</option>
            </select>
          </div>
        )}
      </div>

      {/* Multi-Genre Selection */}
      <div className="space-y-2 pt-2 border-t border-[#9D9FA8]/22 dark:border-[#9D9FA8]/20">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[#191A1F] dark:text-[#9D9FA8]">
            {copy.genresLabel}
          </span>
          {hasActiveFilters && (
            <MagneticButton
              type="button"
              variant="custom"
              magneticStrength="subtle"
              onClick={onClearAll}
              className="fenzo-btn fenzo-btn-ghost min-h-[28px] px-2 text-xs font-semibold text-[#3E414A] dark:text-[#70E000]"
            >
              <AppIcon name="ui.reset" size={12} />
              <span>{copy.clearAll}</span>
            </MagneticButton>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {ALL_GENRES.map((genreId) => {
            const active = filters.genres.includes(genreId);
            return (
              <MagneticButton
                key={genreId}
                type="button"
                variant="custom"
                magneticStrength="subtle"
                maxOffset={3}
                onClick={() => onToggleGenre(genreId)}
                aria-pressed={active}
                className={`fenzo-btn fenzo-btn-chip min-h-[34px] px-3 text-xs font-semibold ${
                  active ? 'is-active' : ''
                }`}
              >
                {GENRE_LABELS[genreId][language]}
              </MagneticButton>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Expandable Filter Surface */}
      <AnimatePresence initial={false}>
        {isDesktopPanelExpanded && (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="fenzo-surface hidden md:block rounded-2xl p-5"
          >
            {renderFilterControls()}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Slide-Over Filter Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={copy.mobileDrawerTitle}
            className="fenzo-modal-backdrop fixed inset-0 z-50 md:hidden flex justify-end"
            onClick={onCloseMobile}
          >
            <motion.div
              initial={prefersReducedMotion ? false : { x: isRtl ? '-100%' : '100%' }}
              animate={{ x: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { x: isRtl ? '-100%' : '100%' }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="fenzo-modal-panel h-full w-full max-w-sm overflow-y-auto p-5 flex flex-col justify-between gap-6 border-0"
            >
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#9D9FA8]/22 dark:border-[#9D9FA8]/20">
                  <div className="flex items-center gap-2 text-base font-bold text-[#101114] dark:text-[#F5F5F7]">
                    <AppIcon name="ui.filter" size="xs" className="text-[#3E414A] dark:text-[#70E000]" />
                    <span>{copy.mobileDrawerTitle}</span>
                  </div>
                  <MagneticButton
                    type="button"
                    variant="custom"
                    magneticStrength="subtle"
                    onClick={onCloseMobile}
                    aria-label="Close"
                    className="fenzo-btn fenzo-btn-icon h-9 w-9"
                  >
                    <AppIcon name="ui.close" size="xs" />
                  </MagneticButton>
                </div>

                {renderFilterControls()}
              </div>

              <div className="sticky bottom-0 pt-3 pb-safe bg-[#F5F5F7] dark:bg-[#101114]/95 border-t border-[#9D9FA8]/22 dark:border-[#9D9FA8]/20 flex items-center gap-2.5">
                {hasActiveFilters && (
                  <MagneticButton
                    type="button"
                    variant="custom"
                    magneticStrength="medium"
                    onClick={onClearAll}
                    className="fenzo-btn fenzo-btn-secondary min-h-[44px] px-4 text-xs"
                  >
                    {copy.clearAll}
                  </MagneticButton>
                )}
                <MagneticButton
                  type="button"
                  variant="custom"
                  magneticStrength="strong"
                  onClick={onCloseMobile}
                  className="fenzo-btn fenzo-btn-primary flex-1 min-h-[44px] px-5 text-sm"
                >
                  {copy.applyFilters}
                </MagneticButton>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
