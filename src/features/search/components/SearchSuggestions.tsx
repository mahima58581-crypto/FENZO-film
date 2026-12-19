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
          className="absolute inset-x-0 top-full mt-2 z-40 overflow-hidden rounded-2xl border border-[#9D9FA8]/28 bg-white/98 dark:bg-[#191A1F]/98 backdrop-blur-2xl shadow-[0_28px_60px_-14px_rgba(16,17,20,0.96)]"
        >
          <div className="px-4 py-2.5 text-xs font-semibold text-[#2D6200] dark:text-[#70E000] border-b border-[#9D9FA8]/20">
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
                        ? 'bg-[#111412]/8 dark:bg-[#3E414A]/30 text-[#141815] dark:text-[#F5F5F7]'
                        : 'hover:bg-[#111412]/5 dark:hover:bg-[#3E414A]/18 text-[#141815] dark:text-[#F5F5F7]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-12 w-9 shrink-0 overflow-hidden rounded-lg bg-[#F4F6F5] dark:bg-[#101114] ring-1 ring-[#9D9FA8]/25">
                        <MediaImage
                          src={entry.item.poster}
                          alt={title}
                          titleFallback={title}
                          className="h-full w-full object-cover"
                        />
                      </div>

                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#141815] dark:text-[#F5F5F7] truncate">
                          {title}
                        </p>
                        <p className="text-xs text-[#555E58] dark:text-[#9D9FA8] truncate">
                          <span>{copy.matchedVia[entry.matchedBy]}: </span>
                          <span className="text-[#141815] dark:text-[#F5F5F7] font-medium">{entry.matchedDetail}</span>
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

                    <div className="flex items-center gap-2 shrink-0 text-xs text-[#555E58] dark:text-[#9D9FA8]">
                      <span className="font-mono-tabular">{entry.item.year}</span>
                      {isRtl ? (
                        <AppIcon name="ui.upLeft" size={14} className="text-[#3D4540] dark:text-[#C4C8D0]" />
                      ) : (
                        <AppIcon name="ui.upRight" size={14} className="text-[#3D4540] dark:text-[#C4C8D0]" />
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
