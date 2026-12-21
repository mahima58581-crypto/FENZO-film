import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { isRtlLanguage, Language, MediaItem, tText } from '../../../types/streaming';
import { AppIcon } from '../../../components/icons';
import { MediaImage } from '../../../components/MediaImage';
import { SearchSuggestionItem } from '../models/searchModel';
import { SEARCH_DISCOVERY_COPY } from '../utils/searchCopy';

interface SearchSuggestionsProps {
  language: Language;
  open: boolean;
  suggestions: SearchSuggestionItem[];
  highlightedIndex: number;
  onSelectItem: (item: MediaItem) => void;
}

export const SearchSuggestions: React.FC<SearchSuggestionsProps> = ({
  language,
  open,
  suggestions,
  highlightedIndex,
  onSelectItem,
}) => {
  const copy = SEARCH_DISCOVERY_COPY[language].hero;
  const isRtl = isRtlLanguage(language);
  const prefersReducedMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {open && suggestions.length > 0 && (
        <motion.div
          id="fenzo-search-suggestions-list"
          role="listbox"
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-x-0 top-full mt-2.5 z-40 overflow-hidden rounded-2xl border border-[#111412]/12 dark:border-white/[0.12] bg-white/98 dark:bg-[#0D130F]/96 backdrop-blur-2xl shadow-[0_30px_70px_-18px_rgba(0,0,0,0.9)]"
        >
          <div className="px-4 py-2.5 text-[11px] font-bold tracking-[0.14em] uppercase text-[#2D6200] dark:text-[#70E000] border-b border-[#111412]/8 dark:border-white/[0.08] bg-[#F4F6F5]/60 dark:bg-white/[0.02]">
            {copy.suggestionsHeader}
          </div>

          <ul className="divide-y divide-[#111412]/6 dark:divide-white/[0.06] max-h-[360px] overflow-y-auto">
            {suggestions.map((entry, idx) => {
              const title = tText(entry.item.title, language);
              const isHighlighted = idx === highlightedIndex;

              return (
                <li key={entry.item.id} role="option" aria-selected={isHighlighted}>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      onSelectItem(entry.item);
                    }}
                    className={`group flex w-full items-center justify-between gap-3 px-4 py-3 text-start transition-colors cursor-pointer ${
                      isHighlighted
                        ? 'bg-[#70E000]/10 dark:bg-[#70E000]/10 text-[#101114] dark:text-[#F5F7F4]'
                        : 'hover:bg-[#111412]/4 dark:hover:bg-white/[0.04] text-[#101114] dark:text-[#F5F7F4]'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="h-14 w-10 shrink-0 overflow-hidden rounded-lg bg-[#F4F6F5] dark:bg-[#080B09] border border-[#111412]/10 dark:border-white/[0.1] shadow-sm">
                        <MediaImage
                          src={entry.item.poster}
                          alt={title}
                          titleFallback={title}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>

                      <div className="min-w-0 space-y-0.5">
                        <p className="text-sm font-bold text-[#101114] dark:text-[#F5F7F4] group-hover:text-[#2D6200] dark:group-hover:text-[#70E000] transition-colors truncate">
                          {title}
                        </p>
                        <p className="text-xs text-[#52555E] dark:text-[#9CA69E] truncate">
                          <span>{copy.matchedVia[entry.matchedBy]}: </span>
                          <span className="text-[#101114] dark:text-[#E5ECE6] font-medium">
                            {entry.matchedDetail}
                          </span>
                          {entry.item.originalTitle && entry.item.originalTitle !== title && (
                            <>
                              <span aria-hidden="true"> · </span>
                              <span>{entry.item.originalTitle}</span>
                            </>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0 text-xs text-[#52555E] dark:text-[#9CA69E]">
                      <span className="font-mono-tabular font-medium">{entry.item.year}</span>
                      <AppIcon
                        name={isRtl ? 'ui.upLeft' : 'ui.upRight'}
                        size={14}
                        className="text-[#70E000] opacity-75 group-hover:opacity-100 transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 group-hover:-translate-y-0.5"
                      />
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
