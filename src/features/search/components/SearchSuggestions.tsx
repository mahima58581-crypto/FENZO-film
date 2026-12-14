import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpLeft, ArrowUpRight } from 'lucide-react';
import { isRtlLanguage, Language, MediaItem, tText } from '../../../types/streaming';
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
          className="absolute inset-x-0 top-full mt-2 z-40 overflow-hidden rounded-2xl border border-[#9D9FA8]/28 bg-[#191A1F]/98 backdrop-blur-2xl shadow-[0_28px_60px_-14px_rgba(16,17,20,0.96)]"
        >
          <div className="px-4 py-2.5 text-xs font-semibold text-[#70E000] border-b border-[#9D9FA8]/20">
            {copy.suggestionsHeader}
          </div>

          <ul className="divide-y divide-[#9D9FA8]/15 max-h-[360px] overflow-y-auto">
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
                    className={`flex w-full items-center justify-between gap-3 px-4 py-2.5 text-start transition-colors cursor-pointer ${
                      isHighlighted
                        ? 'bg-[#3E414A]/30 text-[#F5F5F7]'
                        : 'hover:bg-[#3E414A]/18 text-[#F5F5F7]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-12 w-9 shrink-0 overflow-hidden rounded-lg bg-[#101114] ring-1 ring-[#9D9FA8]/25">
                        <MediaImage
                          src={entry.item.poster}
                          alt={title}
                          titleFallback={title}
                          className="h-full w-full object-cover"
                        />
                      </div>

                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#F5F5F7] truncate">
                          {title}
                        </p>
                        <p className="text-xs text-[#9D9FA8] truncate">
                          <span>{copy.matchedVia[entry.matchedBy]}: </span>
                          <span className="text-[#F5F5F7] font-medium">{entry.matchedDetail}</span>
                          {entry.item.originalTitle &&
                            entry.item.originalTitle !== title && (
                              <>
                                <span aria-hidden="true"> · </span>
                                <span>{entry.item.originalTitle}</span>
                              </>
                            )}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 text-xs text-[#9D9FA8]">
                      <span className="font-mono-tabular">{entry.item.year}</span>
                      {isRtl ? (
                        <ArrowUpLeft className="h-3.5 w-3.5 text-[#C4C8D0]" />
                      ) : (
                        <ArrowUpRight className="h-3.5 w-3.5 text-[#C4C8D0]" />
                      )}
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
