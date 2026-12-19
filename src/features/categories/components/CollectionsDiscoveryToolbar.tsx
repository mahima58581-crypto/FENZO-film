import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AppIcon } from '../../../components/icons';
import { isRtlLanguage, Language } from '../../../types/streaming';
import { COLLECTIONS_EDITORIAL_COPY } from '../utils/collectionsArtDirection';

export type OverviewContentFilter = 'all' | 'movie' | 'series';
export type OverviewSortOption = 'curated' | 'count' | 'alpha';

interface CollectionsDiscoveryToolbarProps {
  language: Language;
  query: string;
  contentType: OverviewContentFilter;
  sortBy: OverviewSortOption;
  filteredCollectionsCount: number;
  filteredGenresCount: number;
  onQueryChange: (value: string) => void;
  onContentTypeChange: (value: OverviewContentFilter) => void;
  onSortChange: (value: OverviewSortOption) => void;
  onReset: () => void;
}

export const CollectionsDiscoveryToolbar: React.FC<CollectionsDiscoveryToolbarProps> = ({
  language,
  query,
  contentType,
  sortBy,
  filteredCollectionsCount,
  filteredGenresCount,
  onQueryChange,
  onContentTypeChange,
  onSortChange,
  onReset,
}) => {
  const copy = COLLECTIONS_EDITORIAL_COPY[language];
  const prefersReducedMotion = useReducedMotion();
  const isRtl = isRtlLanguage(language);
  const [sortMenuOpen, setSortMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!sortMenuOpen) return;
    const handleOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setSortMenuOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSortMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [sortMenuOpen]);

  const sortOptions: Array<{ id: OverviewSortOption; label: string }> = [
    { id: 'curated', label: copy.toolbarSortCurated },
    { id: 'count', label: copy.toolbarSortMostTitles },
    { id: 'alpha', label: copy.toolbarSortAlphabetical },
  ];

  const activeSortLabel =
    sortOptions.find((opt) => opt.id === sortBy)?.label ?? copy.toolbarSortCurated;

  const formatOptions: Array<{ id: OverviewContentFilter; label: string }> = [
    { id: 'all', label: copy.toolbarAllTypes },
    { id: 'movie', label: copy.toolbarMoviesType },
    { id: 'series', label: copy.toolbarSeriesType },
  ];

  const hasActive = Boolean(query.trim()) || contentType !== 'all' || sortBy !== 'curated';
  const activeFilterCount =
    (query.trim() ? 1 : 0) + (contentType !== 'all' ? 1 : 0) + (sortBy !== 'curated' ? 1 : 0);

  return (
    <section aria-label={copy.toolbarSearchPlaceholder} className="relative z-20">
      <div className="fenzo-collections-surface rounded-[20px] p-3 sm:p-4 flex flex-col lg:flex-row lg:items-center gap-3">
        {/* Search Input */}
        <div className="relative flex-1 min-w-0">
          <AppIcon
            name="nav.search"
            size="xs"
            stateMotion="search"
            className="pointer-events-none absolute top-1/2 start-3.5 -translate-y-1/2 text-[#555E58] dark:text-[#92999A]"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder={copy.toolbarSearchPlaceholder}
            aria-label={copy.toolbarSearchPlaceholder}
            className="h-11 w-full rounded-[13px] border border-[#111412]/10 dark:border-white/10 bg-[#F4F6F5]/90 dark:bg-[#0B0D0E]/90 ps-10 pe-10 text-xs sm:text-sm font-medium text-[#141815] dark:text-[#F5F7F5] placeholder:text-[#555E58]/75 dark:placeholder:text-[#92999A]/75 focus:border-[#70E000]/70 focus:outline-none focus:ring-2 focus:ring-[#70E000]/25 transition-colors"
          />
          {query && (
            <button
              type="button"
              onClick={() => onQueryChange('')}
              aria-label={copy.toolbarReset}
              className="absolute top-1/2 end-2.5 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-lg bg-white dark:bg-[#181C1E] text-[#555E58] dark:text-[#92999A] hover:text-[#141815] dark:hover:text-[#F5F7F5] transition-colors cursor-pointer"
            >
              <AppIcon name="ui.close" size={14} />
            </button>
          )}
        </div>

        {/* Controls Group: Format Segmented Switch + Custom Sort Dropdown + Status/Reset */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Format Segmented Filter */}
          <div
            role="group"
            aria-label={copy.toolbarAllTypes}
            className="inline-flex h-11 items-center gap-1 rounded-[13px] border border-[#111412]/10 dark:border-white/10 bg-[#F4F6F5]/90 dark:bg-[#0B0D0E]/90 p-1"
          >
            {formatOptions.map((opt) => {
              const active = contentType === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onContentTypeChange(opt.id)}
                  aria-pressed={active}
                  className={`min-h-[34px] rounded-[9px] px-3 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#70E000] text-[#0B0D0E]'
                      : 'text-[#555E58] dark:text-[#92999A] hover:text-[#141815] dark:hover:text-[#F5F7F5] hover:bg-white dark:hover:bg-[#181C1E]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {/* Custom Animated Sort Dropdown */}
          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              onClick={() => setSortMenuOpen((prev) => !prev)}
              aria-expanded={sortMenuOpen}
              aria-haspopup="listbox"
              className={`inline-flex h-11 min-w-[162px] items-center justify-between gap-2.5 rounded-[13px] border px-3.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                sortMenuOpen || sortBy !== 'curated'
                  ? 'border-[#70E000]/55 bg-white dark:bg-[#181C1E] text-[#141815] dark:text-[#F5F7F5]'
                  : 'border-[#111412]/10 dark:border-white/10 bg-[#F4F6F5]/90 dark:bg-[#0B0D0E]/90 text-[#141815] dark:text-[#F5F7F5] hover:border-[#111412]/25 dark:hover:border-white/25'
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                <AppIcon name="ui.filter" size={14} tone="active" />
                <span className="text-[#555E58] dark:text-[#92999A] font-semibold">{copy.toolbarSortLabel}:</span>
                <span>{activeSortLabel}</span>
              </span>
              <AppIcon
                name="ui.chevronDown"
                size="xs"
                className={`transition-transform duration-200 ${
                  sortMenuOpen ? 'rotate-180 text-[#2D6200] dark:text-[#70E000]' : 'text-[#555E58] dark:text-[#92999A]'
                }`}
              />
            </button>

            <AnimatePresence>
              {sortMenuOpen && (
                <motion.div
                  role="listbox"
                  aria-label={copy.toolbarSortLabel}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.98 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className={`absolute top-full mt-2 w-52 rounded-[14px] border border-[#111412]/14 dark:border-white/14 bg-white dark:bg-[#181C1E] p-1.5 shadow-[0_24px_56px_-12px_rgba(0,0,0,0.92)] z-40 ${
                    isRtl ? 'left-0' : 'right-0'
                  }`}
                >
                  {sortOptions.map((opt) => {
                    const selected = sortBy === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onClick={() => {
                          onSortChange(opt.id);
                          setSortMenuOpen(false);
                        }}
                        className={`flex w-full items-center justify-between gap-2 rounded-[10px] px-3 py-2 text-xs font-bold text-start transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#70E000]/16 text-[#2D6200] dark:text-[#70E000]'
                            : 'text-[#141815]/85 dark:text-[#F5F7F5]/85 hover:bg-[#ECEFED] dark:hover:bg-[#202426] hover:text-[#141815] dark:hover:text-[#F5F7F5]'
                        }`}
                      >
                        <span>{opt.label}</span>
                        {selected && <AppIcon name="ui.check" size={14} tone="active" />}
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Live Filtered Readout & Reset */}
          <div className="flex items-center gap-2 ms-auto lg:ms-0">
            <span className="hidden xl:inline-flex items-center gap-1.5 text-xs font-mono-tabular text-[#555E58] dark:text-[#92999A] px-1">
              <span className="font-bold text-[#141815] dark:text-[#F5F7F5]">{filteredCollectionsCount}</span>
              <span>+</span>
              <span className="font-bold text-[#141815] dark:text-[#F5F7F5]">{filteredGenresCount}</span>
            </span>

            {hasActive && (
              <button
                type="button"
                onClick={onReset}
                className="inline-flex h-11 items-center gap-1.5 rounded-[13px] border border-[#70E000]/45 bg-[#70E000]/12 px-3.5 text-xs font-bold text-[#2D6200] dark:text-[#70E000] hover:bg-[#70E000]/22 transition-colors cursor-pointer whitespace-nowrap"
              >
                <AppIcon name="ui.reset" size={14} />
                <span>{copy.toolbarReset}</span>
                <span className="font-mono-tabular text-[11px] opacity-90">
                  ({activeFilterCount})
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
