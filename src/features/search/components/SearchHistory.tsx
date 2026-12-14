import React from 'react';
import { Clock, TrendingUp, X } from 'lucide-react';
import { POPULAR_SEARCHES } from '../../../data/catalog';
import { Language } from '../../../types/streaming';
import { SEARCH_DISCOVERY_COPY } from '../utils/searchCopy';
import { MagneticButton } from '../../../components/ui/MagneticButton';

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
  const popularTerms = hasCatalogItems ? POPULAR_SEARCHES[language] : [];

  if (searchHistory.length === 0 && popularTerms.length === 0) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
      {/* Recent Searches */}
      {searchHistory.length > 0 && (
        <section className="fenzo-surface rounded-2xl p-5 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-[#101114] dark:text-[#F5F5F7]">
              <Clock className="h-4 w-4 text-[#3E414A] dark:text-[#70E000]" />
              <h2>{copy.recentTitle}</h2>
            </div>

            <MagneticButton
              variant="custom"
              magneticStrength="subtle"
              maxOffset={3}
              type="button"
              onClick={onClearHistory}
              className="fenzo-btn fenzo-btn-ghost min-h-[30px] px-2.5 text-xs font-semibold text-[#3E414A] dark:text-[#70E000]"
            >
              {copy.clearHistory}
            </MagneticButton>
          </div>

          <div className="flex flex-wrap gap-2">
            {searchHistory.map((term) => (
              <div
                key={term}
                className="inline-flex items-center rounded-[5px] bg-[#191A1F] border border-[#9D9FA8]/30 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => onSelectTerm(term)}
                  className="min-h-[36px] ps-3.5 pe-2 text-xs sm:text-sm font-medium text-[#F5F5F7] hover:text-[#70E000] transition-colors cursor-pointer"
                >
                  {term}
                </button>
                <button
                  type="button"
                  onClick={() => onRemoveTerm(term)}
                  aria-label={`${copy.removeEntryAria}: ${term}`}
                  className="flex h-[36px] w-8 items-center justify-center text-[#9D9FA8] hover:bg-[#101114] hover:text-[#F5F5F7] border-s border-[#9D9FA8]/22 transition-colors cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Popular Searches (grounded in catalog) */}
      {popularTerms.length > 0 && (
        <section className="fenzo-surface rounded-2xl p-5 space-y-3.5">
          <div className="flex items-center gap-2 text-sm font-bold text-[#101114] dark:text-[#F5F5F7]">
            <TrendingUp className="h-4 w-4 text-[#3E414A] dark:text-[#70E000]" />
            <h2>{copy.popularTitle}</h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {popularTerms.map((term) => (
              <MagneticButton
                key={term}
                variant="custom"
                magneticStrength="subtle"
                maxOffset={3}
                type="button"
                onClick={() => onSelectTerm(term)}
                className="fenzo-btn fenzo-btn-chip min-h-[38px] px-3.5 text-xs sm:text-sm font-medium"
              >
                {term}
              </MagneticButton>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
