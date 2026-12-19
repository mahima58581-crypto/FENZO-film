import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { POPULAR_SEARCHES } from '../../data/catalog';
import { RatingSystemId } from '../../features/content-rating/models/contentRatingModel';
import { catalogSearchService } from '../../features/search/services/searchService';
import { isRtlLanguage, Language, MediaItem, ScreenView, tText } from '../../types/streaming';
import { MediaImage } from '../MediaImage';
import { AppIcon, FenzoIconName } from '../icons';
import { NAVBAR_COPY } from './navConfig';

interface NavbarSearchExpandProps {
  language: Language;
  catalog: MediaItem[];
  ratingSystem: RatingSystemId;
  activeScreen: ScreenView;
  useHeroOverlay: boolean;
  prefersReducedMotion: boolean | null;
  onQuickSearch: (query: string) => void;
  onOpenDetails: (item: MediaItem) => void;
  onNavigateScreen: (screen: ScreenView) => void;
  onOpenChange?: (open: boolean) => void;
}

export const NavbarSearchExpand: React.FC<NavbarSearchExpandProps> = ({
  language,
  catalog,
  ratingSystem,
  activeScreen,
  useHeroOverlay,
  prefersReducedMotion,
  onQuickSearch,
  onOpenDetails,
  onNavigateScreen,
  onOpenChange,
}) => {
  const copy = NAVBAR_COPY[language];
  const isRtl = isRtlLanguage(language);
  const directionalArrowName: FenzoIconName = isRtl ? 'ui.back' : 'ui.forward';

  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [highlightedIdx, setHighlightedIdx] = useState(-1);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const enrichedCatalog = useMemo(
    () => catalogSearchService.enrichForSearch(catalog, ratingSystem),
    [catalog, ratingSystem]
  );

  const suggestions = useMemo(
    () => catalogSearchService.getLiveSuggestions(enrichedCatalog, query, language, 6),
    [enrichedCatalog, query, language]
  );

  const setOpenState = (next: boolean) => {
    setIsOpen(next);
    onOpenChange?.(next);
    if (!next) {
      setHighlightedIdx(-1);
    }
  };

  useEffect(() => {
    if (isOpen) {
      const timer = window.setTimeout(() => inputRef.current?.focus(), 60);
      return () => window.clearTimeout(timer);
    }
  }, [isOpen]);

  useEffect(() => {
    setHighlightedIdx(-1);
  }, [query]);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpenState(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpenState(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const submitSearch = (overrideQuery?: string) => {
    const clean = (overrideQuery ?? query).trim();
    setOpenState(false);
    if (clean) {
      onQuickSearch(clean);
    } else {
      onNavigateScreen('search');
    }
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (suggestions.length > 0) {
        setHighlightedIdx((prev) => (prev + 1) % suggestions.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (suggestions.length > 0) {
        setHighlightedIdx((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (highlightedIdx >= 0 && suggestions[highlightedIdx]) {
        const picked = suggestions[highlightedIdx].item;
        setOpenState(false);
        onOpenDetails(picked);
      } else {
        submitSearch();
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setOpenState(false);
    }
  };

  const popularList = POPULAR_SEARCHES[language].slice(0, 5);

  return (
    <div ref={containerRef} className="relative flex items-center">
      <button
        type="button"
        onClick={() => setOpenState(true)}
        aria-expanded={isOpen}
        aria-label={copy.searchLabel}
        className={`fenzo-btn h-9 sm:h-10 px-2.5 sm:px-3.5 text-xs xl:text-[13px] ${
          isOpen ? 'opacity-0 pointer-events-none' : 'opacity-100'
        } ${
          activeScreen === 'search'
            ? 'fenzo-btn-primary'
            : useHeroOverlay
            ? 'fenzo-btn-secondary fenzo-btn-on-dark'
            : 'fenzo-btn-secondary'
        }`}
      >
        <AppIcon
          name="nav.search"
          size="md"
          interactive
          stateMotion={activeScreen === 'search' ? 'search' : undefined}
          className="shrink-0"
        />
        <span className="hidden sm:inline">{copy.searchLabel}</span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, width: 120 }}
            animate={{ opacity: 1, width: 'min(84vw, 370px)' }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, width: 120 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="absolute end-0 top-1/2 -translate-y-1/2 z-40 flex items-center h-9 sm:h-10 rounded-[10px] bg-white dark:bg-[#191A1F] backdrop-blur-2xl border border-[#9D9FA8]/70 shadow-[0_14px_36px_-8px_rgba(16,17,20,0.9)]"
          >
            <button
              type="button"
              onClick={() => submitSearch()}
              aria-label={copy.searchLabel}
              className="flex h-full items-center ps-3 pe-2 text-[#3D4540] dark:text-[#C4C8D0] shrink-0 cursor-pointer"
            >
              <AppIcon name="nav.search" size="sm" interactive stateMotion="search" />
            </button>

            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleInputKeyDown}
              placeholder={copy.searchPlaceholder}
              aria-label={copy.searchLabel}
              className="w-full min-w-0 bg-transparent text-xs sm:text-[13px] text-[#141815] dark:text-[#F5F5F7] placeholder:text-[#555E58] dark:placeholder:text-[#9D9FA8] focus:outline-none"
            />

            {query ? (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  inputRef.current?.focus();
                }}
                aria-label={copy.clearSearch}
                className="fenzo-btn fenzo-btn-icon fenzo-btn-on-dark h-7 w-7 shrink-0 me-1"
              >
                <AppIcon name="ui.close" size="xs" interactive />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setOpenState(false)}
                aria-label={copy.closeSearch}
                className="fenzo-btn fenzo-btn-icon fenzo-btn-on-dark h-7 w-7 shrink-0 me-1"
              >
                <AppIcon name="ui.close" size="xs" interactive />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Live Suggestions Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="absolute end-0 top-full mt-2 w-[min(92vw,400px)] overflow-hidden rounded-2xl border border-[#111412]/10 dark:border-[#9D9FA8]/30 bg-white/98 dark:bg-[#191A1F]/98 backdrop-blur-2xl shadow-[0_22px_52px_-14px_rgba(17,20,18,0.2)] dark:shadow-[0_24px_56px_-12px_rgba(16,17,20,0.92)] z-50"
          >
            {query.trim() ? (
              <div className="p-2">
                {suggestions.length > 0 ? (
                  <div className="space-y-1">
                    {suggestions.map((entry, idx) => {
                      const isHighlighted = idx === highlightedIdx;
                      return (
                        <button
                          key={entry.item.id}
                          type="button"
                          onMouseEnter={() => setHighlightedIdx(idx)}
                          onClick={() => {
                            setOpenState(false);
                            onOpenDetails(entry.item);
                          }}
                          className={`flex w-full items-center gap-3 p-2 rounded-[10px] text-start transition-colors cursor-pointer ${
                            isHighlighted
                              ? 'bg-[#ECEFED] dark:bg-[#101114] text-[#141815] dark:text-[#F5F5F7] ring-1 ring-[#4FAD00]/45 dark:ring-[#9D9FA8]'
                              : 'hover:bg-[#F4F6F5] dark:hover:bg-[#101114]'
                          }`}
                        >
                          <MediaImage
                            src={entry.item.poster}
                            alt={tText(entry.item.title, language)}
                            className="h-12 w-9 rounded-lg shrink-0"
                            loading="eager"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs sm:text-[13px] font-bold text-[#101114] dark:text-[#F5F5F7] truncate">
                              {tText(entry.item.title, language)}
                            </p>
                            <p className="mt-0.5 text-[11px] text-[#191A1F] dark:text-[#9D9FA8] truncate">
                              <span className="text-[#3E414A] dark:text-[#F5F5F7] font-medium">
                                {copy.matchedBy[entry.matchedBy]}
                              </span>
                              {' · '}
                              <span>{entry.matchedDetail}</span>
                            </p>
                          </div>
                          <span className="inline-flex items-center gap-1 font-mono-tabular text-[11px] font-semibold text-[#3E414A] dark:text-[#70E000] shrink-0">
                            <AppIcon name="media.rating" size={11} filled />
                            <span>{entry.item.imdbScore}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="px-3 py-4 text-center text-xs text-[#191A1F] dark:text-[#9D9FA8]">
                    {copy.noSuggestions}
                  </p>
                )}

                <div className="mt-1.5 pt-1.5 border-t border-[#9D9FA8]/22 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => submitSearch()}
                    className="fenzo-btn fenzo-btn-secondary flex-1 justify-between px-3 py-2 text-xs"
                  >
                    <span className="truncate">
                      {copy.viewAllResults} «{query.trim()}»
                    </span>
                    <AppIcon name={directionalArrowName} size="xs" className="fenzo-btn-arrow shrink-0" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-3.5 space-y-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#191A1F] dark:text-[#9D9FA8] mb-2">
                    {copy.popularSuggestions}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {popularList.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => submitSearch(term)}
                        className="fenzo-btn fenzo-btn-chip px-2.5 py-1.5 text-xs"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-2.5 border-t border-[#9D9FA8]/20 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setOpenState(false);
                      onNavigateScreen('fenzo-ai');
                    }}
                    className="fenzo-btn fenzo-btn-ghost px-2.5 py-1 text-xs"
                  >
                    <AppIcon name="ui.ai" size={16} tone="active" />
                    <span>{copy.smartAiDiscovery}</span>
                  </button>
                  <span className="text-[10px] text-[#555E58] dark:text-[#9D9FA8] hidden sm:inline">
                    {copy.searchHint}
                  </span>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
