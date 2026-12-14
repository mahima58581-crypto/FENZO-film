import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check, ChevronDown, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { Language } from '../../../types/streaming';
import { SoundtrackGenre } from '../models/soundtrackModel';
import { SOUNDTRACKS_COPY } from '../utils/soundtrackCopy';

export type SoundtrackSortMode = 'featured' | 'newest' | 'oldest' | 'tracks' | 'duration';
export type SoundtrackMediaTypeFilter = 'all' | 'movie' | 'series';

interface DropdownOption<T extends string> {
  value: T;
  label: string;
}

interface CustomDropdownProps<T extends string> {
  label: string;
  value: T;
  options: DropdownOption<T>[];
  onChange: (val: T) => void;
}

function CustomFilterDropdown<T extends string>({
  label,
  value,
  options,
  onChange,
}: CustomDropdownProps<T>) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const activeOption = options.find((opt) => opt.value === value) ?? options[0];
  const isFiltered = options[0] && value !== options[0].value;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`inline-flex h-11 w-full sm:w-auto items-center justify-between gap-2.5 rounded-[12px] border px-3.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
          isFiltered
            ? 'border-[#70E000]/55 bg-[#70E000]/10 text-[#F5F7F5]'
            : 'border-white/12 bg-[#0B0D0E]/90 text-[#F5F7F5] hover:border-white/25'
        }`}
      >
        <span className="truncate max-w-[160px]">
          {activeOption?.label ?? label}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-[#92999A] transition-transform duration-200 ${
            open ? 'rotate-180 text-[#70E000]' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="listbox"
            aria-label={label}
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="absolute start-0 z-30 mt-2 min-w-[210px] max-h-64 overflow-y-auto no-scrollbar rounded-[13px] border border-white/12 bg-[#181C1E]/98 p-1.5 shadow-[0_22px_50px_rgba(0,0,0,0.88)] backdrop-blur-xl"
          >
            {options.map((opt) => {
              const selected = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-3 rounded-[9px] px-3 py-2 text-start text-xs font-semibold transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#70E000]/15 text-[#70E000]'
                      : 'text-[#F5F7F5] hover:bg-white/[0.06]'
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {selected && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface SoundtracksFilterBarProps {
  language: Language;
  searchQuery: string;
  selectedGenre: SoundtrackGenre | 'all';
  selectedComposer: string | 'all';
  selectedMediaType: SoundtrackMediaTypeFilter;
  selectedYear: string;
  sortMode: SoundtrackSortMode;
  composers: string[];
  years: number[];
  hasActiveFilters: boolean;
  filteredCount: number;
  onSearchChange: (q: string) => void;
  onGenreChange: (g: SoundtrackGenre | 'all') => void;
  onComposerChange: (c: string | 'all') => void;
  onMediaTypeChange: (m: SoundtrackMediaTypeFilter) => void;
  onYearChange: (y: string) => void;
  onSortChange: (s: SoundtrackSortMode) => void;
  onResetFilters: () => void;
}

export const SoundtracksFilterBar: React.FC<SoundtracksFilterBarProps> = ({
  language,
  searchQuery,
  selectedGenre,
  selectedComposer,
  selectedMediaType,
  selectedYear,
  sortMode,
  composers,
  years,
  hasActiveFilters,
  filteredCount,
  onSearchChange,
  onGenreChange,
  onComposerChange,
  onMediaTypeChange,
  onYearChange,
  onSortChange,
  onResetFilters,
}) => {
  const copy = SOUNDTRACKS_COPY[language];

  const genreOptions: DropdownOption<SoundtrackGenre | 'all'>[] = [
    { value: 'all', label: copy.allGenres },
    { value: 'orchestral', label: copy.genres.orchestral },
    { value: 'cinematic-score', label: copy.genres['cinematic-score'] },
    { value: 'ambient', label: copy.genres.ambient },
    { value: 'electronic', label: copy.genres.electronic },
    { value: 'persian-traditional', label: copy.genres['persian-traditional'] },
    { value: 'synthwave', label: copy.genres.synthwave },
  ];

  const composerOptions: DropdownOption<string>[] = [
    { value: 'all', label: copy.allComposers },
    ...composers.map((c) => ({ value: c, label: c })),
  ];

  const mediaTypeOptions: DropdownOption<SoundtrackMediaTypeFilter>[] = [
    { value: 'all', label: copy.allMediaTypes },
    { value: 'movie', label: copy.moviesOnly },
    { value: 'series', label: copy.seriesOnly },
  ];

  const yearOptions: DropdownOption<string>[] = [
    { value: 'all', label: copy.allYears },
    ...years.map((y) => ({ value: String(y), label: String(y) })),
  ];

  const sortOptions: DropdownOption<SoundtrackSortMode>[] = [
    { value: 'featured', label: copy.sortFeatured },
    { value: 'newest', label: copy.sortNewest },
    { value: 'oldest', label: copy.sortOldest },
    { value: 'tracks', label: copy.sortTracks },
    { value: 'duration', label: copy.sortDuration },
  ];

  return (
    <div className="fenzo-st-surface rounded-[18px] p-4 sm:p-5 space-y-3.5">
      <div className="flex flex-col xl:flex-row items-stretch xl:items-center gap-3">
        {/* Search Input */}
        <div className="relative flex-1 min-w-[240px]">
          <Search
            className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#92999A]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={copy.searchPlaceholder}
            aria-label={copy.searchPlaceholder}
            className="fenzo-st-input h-11 w-full rounded-[12px] ps-10 pe-9 text-xs sm:text-sm"
          />
          {searchQuery.trim().length > 0 && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label={copy.resetFilters}
              className="absolute end-2.5 top-1/2 -translate-y-1/2 rounded-[7px] p-1 text-[#92999A] hover:bg-white/10 hover:text-[#F5F7F5] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Custom Filter Dropdowns Row */}
        <div className="flex flex-wrap items-center gap-2">
          <CustomFilterDropdown
            label={copy.genreLabel}
            value={selectedGenre}
            options={genreOptions}
            onChange={onGenreChange}
          />
          <CustomFilterDropdown
            label={copy.composerLabel}
            value={selectedComposer}
            options={composerOptions}
            onChange={onComposerChange}
          />
          <CustomFilterDropdown
            label={copy.allMediaTypes}
            value={selectedMediaType}
            options={mediaTypeOptions}
            onChange={onMediaTypeChange}
          />
          <CustomFilterDropdown
            label={copy.releaseYear}
            value={selectedYear}
            options={yearOptions}
            onChange={onYearChange}
          />
          <CustomFilterDropdown
            label={copy.sortLabel}
            value={sortMode}
            options={sortOptions}
            onChange={onSortChange}
          />
        </div>
      </div>

      {/* Active Filter Status & Reset Strip */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/[0.08] text-xs">
          <div className="flex items-center gap-2 text-[#92999A]">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#70E000]" aria-hidden="true" />
            <span>{copy.activeResultsLabel}:</span>
            <span className="font-mono-tabular font-bold text-[#F5F7F5]">{filteredCount}</span>
          </div>

          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1.5 rounded-[9px] border border-[#70E000]/35 bg-[#70E000]/10 px-3 py-1.5 text-[11px] font-bold text-[#70E000] hover:bg-[#70E000]/20 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>{copy.resetFilters}</span>
          </button>
        </div>
      )}
    </div>
  );
};
