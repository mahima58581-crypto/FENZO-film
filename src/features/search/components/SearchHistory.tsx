import React from 'react';
import { POPULAR_SEARCHES } from '../../../data/catalog';
import { GenreId, Language, tText } from '../../../types/streaming';
import { AppIcon } from '../../../components/icons';
import { CategoryDefinition } from '../../categories/models/categoryModel';
import { SEARCH_DISCOVERY_COPY } from '../utils/searchCopy';

interface SearchHistoryProps {
  language: Language;
  searchHistory: string[];
  hasCatalogItems: boolean;
  genreCategories: CategoryDefinition[];
  onSelectTerm: (term: string) => void;
  onRemoveTerm: (term: string) => void;
  onClearHistory: () => void;
  onSelectGenre: (genreId: GenreId) => void;
}

export const SearchHistory: React.FC<SearchHistoryProps> = ({
  language,
  searchHistory,
  hasCatalogItems,
  genreCategories,
  onSelectTerm,
  onRemoveTerm,
  onClearHistory,
  onSelectGenre,
}) => {
  const copy = SEARCH_DISCOVERY_COPY[language].history;
  const popularTerms = hasCatalogItems ? POPULAR_SEARCHES[language] : [];
  const topCategories = hasCatalogItems ? genreCategories.slice(0, 8) : [];

  if (
    searchHistory.length === 0 &&
    popularTerms.length === 0 &&
    topCategories.length === 0
  ) {
    return null;
  }

  return (
    <section
      aria-label={copy.popularTitle}
      className="rounded-xl border border-[#111412]/10 dark:border-white/[0.08] bg-white/90 dark:bg-[#111713] p-4 sm:p-5 space-y-5"
    >
      {/* 1. Recent Searches (if available) */}
      {searchHistory.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#141815] dark:text-[#F5F7F4]">
              <AppIcon
                name="media.duration"
                size={14}
                className="text-[#2D6200] dark:text-[#70E000]"
              />
              <h2>{copy.recentTitle}</h2>
            </div>

            <button
              type="button"
              onClick={onClearHistory}
              className="text-xs font-medium text-[#555E58] dark:text-[#A0AAA2] hover:text-[#2D6200] dark:hover:text-[#70E000] transition-colors cursor-pointer"
            >
              {copy.clearHistory}
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {searchHistory.map((term) => (
              <div
                key={term}
                className="inline-flex items-center rounded-lg border border-[#111412]/10 dark:border-white/[0.08] bg-[#F4F6F5] dark:bg-[#080B09] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => onSelectTerm(term)}
                  className="min-h-[34px] ps-3 pe-2 text-xs font-medium text-[#141815] dark:text-[#F5F7F4] hover:text-[#2D6200] dark:hover:text-[#70E000] transition-colors cursor-pointer"
                >
                  {term}
                </button>
                <button
                  type="button"
                  onClick={() => onRemoveTerm(term)}
                  aria-label={`${copy.removeEntryAria}: ${term}`}
                  className="flex h-[34px] w-7 items-center justify-center text-[#555E58] dark:text-[#A0AAA2] hover:text-[#141815] dark:hover:text-[#F5F7F4] border-s border-[#111412]/10 dark:border-white/[0.08] transition-colors cursor-pointer"
                >
                  <AppIcon name="ui.close" size={12} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. Popular Searches + Trending Categories */}
      <div
        className={`grid grid-cols-1 lg:grid-cols-2 gap-5 ${
          searchHistory.length > 0
            ? 'pt-4 border-t border-[#111412]/10 dark:border-white/[0.08]'
            : ''
        }`}
      >
        {popularTerms.length > 0 && (
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#141815] dark:text-[#F5F7F4]">
              <AppIcon
                name="academy.progress"
                size={14}
                className="text-[#2D6200] dark:text-[#70E000]"
              />
              <h2>{copy.popularTitle}</h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {popularTerms.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => onSelectTerm(term)}
                  className="min-h-[34px] rounded-lg border border-[#111412]/10 dark:border-white/[0.08] bg-[#F4F6F5] dark:bg-[#080B09] px-3 text-xs font-medium text-[#141815] dark:text-[#F5F7F4] hover:border-[#70E000]/45 hover:text-[#2D6200] dark:hover:text-[#70E000] transition-colors cursor-pointer"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        )}

        {topCategories.length > 0 && (
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#141815] dark:text-[#F5F7F4]">
              <AppIcon
                name="nav.categories"
                size={14}
                className="text-[#2D6200] dark:text-[#70E000]"
              />
              <h2>{copy.categoriesTitle}</h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {topCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectGenre((cat.genreId ?? cat.id) as GenreId)}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#111412]/10 dark:border-white/[0.08] bg-[#F4F6F5] dark:bg-[#080B09] px-3 text-xs font-medium text-[#141815] dark:text-[#F5F7F4] hover:border-[#70E000]/45 hover:text-[#2D6200] dark:hover:text-[#70E000] transition-colors cursor-pointer"
                >
                  <span>{tText(cat.title, language)}</span>
                  <span className="font-mono-tabular text-[11px] text-[#555E58] dark:text-[#A0AAA2]">
                    {cat.count}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
