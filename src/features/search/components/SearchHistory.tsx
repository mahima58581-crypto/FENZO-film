import React from 'react';
import { POPULAR_SEARCHES } from '../../../data/catalog';
import { isRtlLanguage, Language } from '../../../types/streaming';
import { AppIcon } from '../../../components/icons';
import { SEARCH_DISCOVERY_COPY } from '../utils/searchCopy';

interface SearchHistoryProps {
  language: Language;
  searchHistory: string[];
  hasCatalogItems: boolean;
  onSelectTerm: (term: string) => void;
  onRemoveTerm: (term: string) => void;
  onClearHistory: () => void;
}

export const SearchHistory: React.FC<SearchHistoryProps> = ({
  language,
  searchHistory,
  hasCatalogItems,
  onSelectTerm,
  onRemoveTerm,
  onClearHistory,
}) => {
  const copy = SEARCH_DISCOVERY_COPY[language].history;
  const isRtl = isRtlLanguage(language);

  const popularTerms = hasCatalogItems ? POPULAR_SEARCHES[language] : [];

  if (searchHistory.length === 0 && popularTerms.length === 0) {
    return null;
  }

  return (
    <div className="pt-2">
      {/* Open Editorial Strip: Trending Searches & Recent Searches */}
      <section
        aria-label={copy.popularTitle}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10"
      >
        {popularTerms.length > 0 && (
          <div className={searchHistory.length > 0 ? 'lg:col-span-7 space-y-4' : 'lg:col-span-12 space-y-4'}>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-[#101114] dark:text-[#F5F7F4]">
                {copy.popularTitle}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-1">
              {popularTerms.slice(0, 8).map((term, idx) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => onSelectTerm(term)}
                  className="group flex items-center justify-between gap-3 py-2.5 border-b border-[#111412]/8 dark:border-white/[0.06] text-start transition-colors hover:border-[#70E000]/55 cursor-pointer"
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span className="font-mono-tabular text-xs font-bold text-[#2D6200] dark:text-[#70E000] shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="text-sm font-semibold text-[#101114] dark:text-[#E8EFE9] group-hover:text-[#2D6200] dark:group-hover:text-[#70E000] transition-colors truncate">
                      {term}
                    </span>
                  </span>
                  <AppIcon
                    name={isRtl ? 'ui.upLeft' : 'ui.upRight'}
                    size={14}
                    className="text-[#52555E] dark:text-[#8E9890] group-hover:text-[#2D6200] dark:group-hover:text-[#70E000] transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 shrink-0"
                  />
                </button>
              ))}
            </div>
          </div>
        )}

        {searchHistory.length > 0 && (
          <div className={popularTerms.length > 0 ? 'lg:col-span-5 space-y-4 lg:ps-8 lg:border-s lg:border-[#111412]/10 dark:lg:border-white/[0.08]' : 'lg:col-span-12 space-y-4'}>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-[#101114] dark:text-[#F5F7F4]">
                {copy.recentTitle}
              </h2>
              <button
                type="button"
                onClick={onClearHistory}
                className="text-xs font-semibold text-[#52555E] dark:text-[#9CA69E] hover:text-[#2D6200] dark:hover:text-[#70E000] transition-colors cursor-pointer"
              >
                {copy.clearHistory}
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {searchHistory.map((term) => (
                <div
                  key={term}
                  className="inline-flex items-center rounded-xl border border-[#111412]/10 dark:border-white/[0.1] bg-white/80 dark:bg-[#101612]/90 overflow-hidden transition-colors hover:border-[#70E000]/45"
                >
                  <button
                    type="button"
                    onClick={() => onSelectTerm(term)}
                    className="min-h-[36px] ps-3.5 pe-2.5 text-xs font-semibold text-[#101114] dark:text-[#E8EFE9] hover:text-[#2D6200] dark:hover:text-[#70E000] transition-colors cursor-pointer"
                  >
                    {term}
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveTerm(term)}
                    aria-label={`${copy.removeEntryAria}: ${term}`}
                    className="flex h-[36px] w-8 items-center justify-center text-[#52555E] dark:text-[#8E9890] hover:text-[#101114] dark:hover:text-[#F5F7F4] border-s border-[#111412]/8 dark:border-white/[0.08] transition-colors cursor-pointer"
                  >
                    <AppIcon name="ui.close" size={12} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
