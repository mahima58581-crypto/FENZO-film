import React, { useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ALL_GENRES } from '../../../data/catalog';
import { AppIcon } from '../../../components/icons';
import { GENRE_LABELS } from '../../../i18n/translations';
import { GenreId, isRtlLanguage, Language, tText } from '../../../types/streaming';
import { DiscoveryRuntimeBucket } from '../../categories/models/categoryModel';
import { RATING_SYSTEMS } from '../../content-rating/data/ratingSystems';
import {
  NormalizedAgeTier,
  RatingSystemId,
} from '../../content-rating/models/contentRatingModel';
import { COUNTRY_LABELS, LANGUAGE_LABELS } from '../../smart-discovery/data/movieMetadata';
import { SearchAvailableMetadata, SearchFilterState } from '../models/searchModel';
import { SEARCH_DISCOVERY_COPY } from '../utils/searchCopy';
import { MagneticButton } from '../../../components/ui/MagneticButton';

interface SearchFiltersProps {
  language: Language;
  ratingSystem: RatingSystemId;
  draftFilters: SearchFilterState;
  metadata: SearchAvailableMetadata;
  hasActiveFilters: boolean;
  desktopOpen: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onUpdateDraft: <K extends keyof SearchFilterState>(
    key: K,
    value: SearchFilterState[K]
  ) => void;
  onToggleDraftGenre: (genreId: GenreId) => void;
  onApplyFilters: () => void;
  onClearAll: () => void;
}

export const SearchFilters: React.FC<SearchFiltersProps> = ({
  language,
  ratingSystem,
  draftFilters,
  metadata,
  hasActiveFilters,
  desktopOpen,
  mobileOpen,
  onCloseMobile,
  onUpdateDraft,
  onToggleDraftGenre,
  onApplyFilters,
  onClearAll,
}) => {
  const copy = SEARCH_DISCOVERY_COPY[language].filters;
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

  const renderFilterBody = () => (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Content Type */}
        <div className="space-y-1.5">
          <span className="block text-xs font-semibold text-[#191A1F] dark:text-[#9D9FA8]">
            {copy.contentType}
          </span>
          <div className="grid grid-cols-3 gap-1 rounded-[6px] bg-white dark:bg-[#191A1F] p-1 border border-[#9D9FA8]/30">
            {(
              [
                { id: 'all', label: copy.allTypes },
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
                aria-pressed={draftFilters.contentType === opt.id}
                onClick={() => onUpdateDraft('contentType', opt.id)}
                className={`fenzo-btn fenzo-btn-chip h-8 text-xs font-semibold ${
                  draftFilters.contentType === opt.id ? 'is-active' : ''
                }`}
              >
                {opt.label}
              </MagneticButton>
            ))}
          </div>
        </div>

        {/* Country (only when metadata exists) */}
        {metadata.countries.length > 0 && (
          <div className="space-y-1.5">
            <label
              htmlFor="fenzo-search-country"
              className="block text-xs font-semibold text-[#191A1F] dark:text-[#9D9FA8]"
            >
              {copy.countryLabel}
            </label>
            <select
              id="fenzo-search-country"
              value={draftFilters.country}
              onChange={(e) => onUpdateDraft('country', e.target.value)}
              className={selectClass}
            >
              <option value="all">{copy.allCountries}</option>
              {metadata.countries.map((c) => (
                <option key={c} value={c}>
                  {COUNTRY_LABELS[c] ? tText(COUNTRY_LABELS[c], language) : c}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Original Language (only when metadata exists) */}
        {metadata.languages.length > 0 && (
          <div className="space-y-1.5">
            <label
              htmlFor="fenzo-search-lang"
              className="block text-xs font-semibold text-[#191A1F] dark:text-[#9D9FA8]"
            >
              {copy.originalLanguageLabel}
            </label>
            <select
              id="fenzo-search-lang"
              value={draftFilters.language}
              onChange={(e) => onUpdateDraft('language', e.target.value)}
              className={selectClass}
            >
              <option value="all">{copy.allLanguages}</option>
              {metadata.languages.map((l) => (
                <option key={l} value={l}>
                  {LANGUAGE_LABELS[l] ? tText(LANGUAGE_LABELS[l], language) : l}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Audio Language (hidden unless per-title audio metadata exists) */}
        {metadata.audioLanguages.length > 0 && (
          <div className="space-y-1.5">
            <label
              htmlFor="fenzo-search-audio"
              className="block text-xs font-semibold text-[#191A1F] dark:text-[#9D9FA8]"
            >
              {copy.audioLanguageLabel}
            </label>
            <select
              id="fenzo-search-audio"
              value={draftFilters.audioLanguage}
              onChange={(e) => onUpdateDraft('audioLanguage', e.target.value)}
              className={selectClass}
            >
              <option value="all">{copy.allLanguages}</option>
              {metadata.audioLanguages.map((al) => (
                <option key={al} value={al}>
                  {al}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Subtitle Language (hidden unless per-title subtitle metadata exists) */}
        {metadata.subtitleLanguages.length > 0 && (
          <div className="space-y-1.5">
            <label
              htmlFor="fenzo-search-sub"
              className="block text-xs font-semibold text-[#191A1F] dark:text-[#9D9FA8]"
            >
              {copy.subtitleLanguageLabel}
            </label>
            <select
              id="fenzo-search-sub"
              value={draftFilters.subtitleLanguage}
              onChange={(e) => onUpdateDraft('subtitleLanguage', e.target.value)}
              className={selectClass}
            >
              <option value="all">{copy.allLanguages}</option>
              {metadata.subtitleLanguages.map((sl) => (
                <option key={sl} value={sl}>
                  {sl}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Release Status (hidden unless per-title status metadata exists) */}
        {metadata.releaseStatuses.length > 0 && (
          <div className="space-y-1.5">
            <label
              htmlFor="fenzo-search-status"
              className="block text-xs font-semibold text-[#191A1F] dark:text-[#9D9FA8]"
            >
              {copy.releaseStatusLabel}
            </label>
            <select
              id="fenzo-search-status"
              value={draftFilters.releaseStatus}
              onChange={(e) => onUpdateDraft('releaseStatus', e.target.value)}
              className={selectClass}
            >
              <option value="all">{copy.allTypes}</option>
              {metadata.releaseStatuses.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Age Rating (only when resolved ratings exist) */}
        {metadata.ageTiers.length > 0 && (
          <div className="space-y-1.5">
            <label
              htmlFor="fenzo-search-age"
              className="block text-xs font-semibold text-[#191A1F] dark:text-[#9D9FA8]"
            >
              {copy.ageRatingLabel} ({ratingSystem})
            </label>
            <select
              id="fenzo-search-age"
              value={draftFilters.ageTier}
              onChange={(e) =>
                onUpdateDraft('ageTier', e.target.value as 'all' | NormalizedAgeTier)
              }
              className={selectClass}
            >
              <option value="all">{copy.allAges}</option>
              {metadata.ageTiers.map((tier) => (
                <option key={tier} value={tier}>
                  {ratingSystemConfig.tiers[tier]?.code ?? tier}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Runtime */}
        <div className="space-y-1.5">
          <label
            htmlFor="fenzo-search-runtime"
            className="block text-xs font-semibold text-[#191A1F] dark:text-[#9D9FA8]"
          >
            {copy.runtimeLabel}
          </label>
          <select
            id="fenzo-search-runtime"
            value={draftFilters.runtime}
            onChange={(e) =>
              onUpdateDraft('runtime', e.target.value as DiscoveryRuntimeBucket)
            }
            className={selectClass}
          >
            {(['all', 'short', 'medium', 'long'] as DiscoveryRuntimeBucket[]).map(
              (bucket) => (
                <option key={bucket} value={bucket}>
                  {copy.runtimeOptions[bucket]}
                </option>
              )
            )}
          </select>
        </div>

        {/* Exact Release Year */}
        {metadata.years.length > 0 && (
          <div className="space-y-1.5">
            <label
              htmlFor="fenzo-search-year"
              className="block text-xs font-semibold text-[#191A1F] dark:text-[#9D9FA8]"
            >
              {copy.yearExactLabel}
            </label>
            <select
              id="fenzo-search-year"
              value={
                draftFilters.yearExact === 'all' ? 'all' : String(draftFilters.yearExact)
              }
              onChange={(e) =>
                onUpdateDraft(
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
                value={draftFilters.yearFrom ?? ''}
                onChange={(e) =>
                  onUpdateDraft(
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
                value={draftFilters.yearTo ?? ''}
                onChange={(e) =>
                  onUpdateDraft(
                    'yearTo',
                    e.target.value ? Number(e.target.value) : null
                  )
                }
                className={selectClass}
              />
            </div>
          </div>
        )}

        {/* Minimum Rating (only when catalog carries IMDb scores) */}
        {metadata.hasImdbScores && (
          <div className="space-y-1.5">
            <label
              htmlFor="fenzo-search-min-rating"
              className="block text-xs font-semibold text-[#191A1F] dark:text-[#9D9FA8]"
            >
              {copy.minRatingLabel}
            </label>
            <select
              id="fenzo-search-min-rating"
              value={draftFilters.minRating === null ? '' : String(draftFilters.minRating)}
              onChange={(e) =>
                onUpdateDraft(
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
      </div>

      {/* Multi-Genre Selection */}
      <div className="space-y-2 pt-3 border-t border-[#9D9FA8]/22 dark:border-[#9D9FA8]/20">
        <span className="block text-xs font-semibold text-[#191A1F] dark:text-[#9D9FA8]">
          {copy.genresLabel}
        </span>
        <div className="flex flex-wrap gap-1.5">
          {ALL_GENRES.map((genreId) => {
            const selected = draftFilters.genres.includes(genreId);
            return (
              <MagneticButton
                key={genreId}
                type="button"
                variant="custom"
                magneticStrength="subtle"
                maxOffset={3}
                aria-pressed={selected}
                onClick={() => onToggleDraftGenre(genreId)}
                className={`fenzo-btn fenzo-btn-chip min-h-[34px] px-3 text-xs font-semibold ${
                  selected ? 'is-active' : ''
                }`}
              >
                {GENRE_LABELS[genreId][language]}
              </MagneticButton>
            );
          })}
        </div>
      </div>

      {/* Desktop Action Row: Clear All + Apply Filters */}
      <div className="hidden md:flex items-center justify-end gap-2.5 pt-2 border-t border-[#9D9FA8]/22 dark:border-[#9D9FA8]/20">
        {hasActiveFilters && (
          <MagneticButton
            type="button"
            variant="custom"
            magneticStrength="medium"
            onClick={onClearAll}
            className="fenzo-btn fenzo-btn-secondary min-h-[40px] px-4 text-xs"
          >
            <AppIcon name="ui.reset" size={14} />
            <span>{copy.clearAll}</span>
          </MagneticButton>
        )}
        <MagneticButton
          type="button"
          variant="custom"
          magneticStrength="strong"
          onClick={onApplyFilters}
          className="fenzo-btn fenzo-btn-primary min-h-[40px] px-5 text-xs"
        >
          <AppIcon name="ui.check" size={14} />
          <span>{copy.applyFilters}</span>
        </MagneticButton>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Expandable Filter Panel */}
      <AnimatePresence initial={false}>
        {desktopOpen && (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="fenzo-surface hidden md:block rounded-2xl p-5"
          >
            {renderFilterBody()}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Slide-Over Filter Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={copy.mobileTitle}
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
                    <span>{copy.mobileTitle}</span>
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

                {renderFilterBody()}
              </div>

              <div className="sticky bottom-0 pt-3 pb-safe bg-[#F5F5F7] dark:bg-[#101114]/95 border-t border-[#9D9FA8]/22 dark:border-[#9D9FA8]/20 flex items-center gap-2.5">
                <MagneticButton
                  type="button"
                  variant="custom"
                  magneticStrength="medium"
                  onClick={onClearAll}
                  className="fenzo-btn fenzo-btn-secondary min-h-[44px] px-4 text-xs"
                >
                  {copy.clearAll}
                </MagneticButton>
                <MagneticButton
                  type="button"
                  variant="custom"
                  magneticStrength="strong"
                  onClick={onApplyFilters}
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
