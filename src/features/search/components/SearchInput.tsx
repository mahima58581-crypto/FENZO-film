import React from 'react';
import { Language } from '../../../types/streaming';
import { AppIcon } from '../../../components/icons';
import { FenzoNeonLoader } from '../../../components/loading';
import { SEARCH_DISCOVERY_COPY } from '../utils/searchCopy';

interface SearchInputProps {
  language: Language;
  value: string;
  searchMode: 'catalog' | 'ai';
  isLoading: boolean;
  isFocused: boolean;
  suggestionsCount: number;
  highlightedIndex: number;
  onChange: (value: string) => void;
  onToggleMode: () => void;
  onFocus: () => void;
  onBlur: () => void;
  onClear: () => void;
  onSubmit: () => void;
  onHighlightChange: (nextIndex: number) => void;
  onSelectHighlighted: () => void;
  onEscape: () => void;
}

export const SearchInput: React.FC<SearchInputProps> = ({
  language,
  value,
  searchMode,
  isLoading,
  isFocused,
  suggestionsCount,
  highlightedIndex,
  onChange,
  onToggleMode,
  onFocus,
  onBlur,
  onClear,
  onSubmit,
  onHighlightChange,
  onSelectHighlighted,
  onEscape,
}) => {
  const copy = SEARCH_DISCOVERY_COPY[language].hero;
  const activePlaceholder =
    searchMode === 'ai' ? copy.aiPlaceholder : copy.placeholder;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (searchMode === 'catalog' && e.key === 'ArrowDown' && suggestionsCount > 0) {
      e.preventDefault();
      onHighlightChange((highlightedIndex + 1) % suggestionsCount);
    } else if (searchMode === 'catalog' && e.key === 'ArrowUp' && suggestionsCount > 0) {
      e.preventDefault();
      onHighlightChange(
        highlightedIndex <= 0 ? suggestionsCount - 1 : highlightedIndex - 1
      );
    } else if (e.key === 'Enter') {
      if (
        searchMode === 'catalog' &&
        highlightedIndex >= 0 &&
        highlightedIndex < suggestionsCount
      ) {
        e.preventDefault();
        onSelectHighlighted();
      }
    } else if (e.key === 'Escape') {
      onEscape();
    }
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      role="search"
      className="relative"
    >
      <div
        className={`relative flex items-center gap-1.5 rounded-xl bg-white dark:bg-[#111713] border transition-all duration-200 px-2 sm:px-2.5 ${
          isFocused
            ? 'border-[#70E000]/70 shadow-[0_0_0_3px_rgba(112,224,0,0.12),0_18px_40px_-16px_rgba(0,0,0,0.65)]'
            : 'border-[#111412]/12 dark:border-white/[0.08] hover:border-[#111412]/25 dark:hover:border-white/[0.16] shadow-[0_12px_30px_-16px_rgba(0,0,0,0.5)]'
        }`}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none flex items-center ps-2 text-[#555E58] dark:text-[#A0AAA2] shrink-0"
        >
          {isLoading ? (
            <FenzoNeonLoader size="xs" showLabel={false} showDots={false} />
          ) : (
            <AppIcon
              name={searchMode === 'ai' ? 'ui.ai' : 'nav.search'}
              size="sm"
              className={searchMode === 'ai' ? 'text-[#2D6200] dark:text-[#70E000]' : ''}
            />
          )}
        </span>

        <input
          id="fenzo-search-main-input"
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={onFocus}
          onBlur={onBlur}
          onKeyDown={handleKeyDown}
          placeholder={activePlaceholder}
          aria-label={activePlaceholder}
          aria-autocomplete={searchMode === 'catalog' ? 'list' : 'none'}
          aria-expanded={searchMode === 'catalog' && isFocused && suggestionsCount > 0}
          aria-controls="fenzo-search-suggestions-list"
          className="h-12 sm:h-14 min-w-0 flex-1 bg-transparent px-2 text-sm sm:text-[15px] text-[#141815] dark:text-[#F5F7F4] placeholder:text-[#555E58] dark:placeholder:text-[#A0AAA2] focus:outline-none"
        />

        <div className="flex items-center gap-1.5 shrink-0">
          {value && (
            <button
              type="button"
              onClick={onClear}
              aria-label={copy.clearAria}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#555E58] dark:text-[#A0AAA2] hover:bg-[#111412]/5 dark:hover:bg-white/[0.06] hover:text-[#141815] dark:hover:text-[#F5F7F4] transition-colors cursor-pointer"
            >
              <AppIcon name="ui.close" size="xs" />
            </button>
          )}

          <button
            type="button"
            onClick={onToggleMode}
            aria-pressed={searchMode === 'ai'}
            title={searchMode === 'ai' ? copy.catalogModeToggle : copy.aiModeToggle}
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 sm:px-3 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              searchMode === 'ai'
                ? 'bg-[#70E000]/14 border-[#70E000]/45 text-[#2D6200] dark:text-[#70E000]'
                : 'bg-transparent border-[#111412]/10 dark:border-white/[0.08] text-[#555E58] dark:text-[#A0AAA2] hover:text-[#141815] dark:hover:text-[#F5F7F4] hover:border-white/[0.16]'
            }`}
          >
            <AppIcon name="ui.ai" size={14} />
            <span className="hidden xs:inline sm:inline">{copy.aiModeToggle}</span>
          </button>

          <button
            type="submit"
            className="inline-flex h-9 sm:h-10 items-center justify-center rounded-lg bg-[#70E000] px-4 sm:px-5 text-xs sm:text-sm font-semibold text-[#080B09] hover:bg-[#82EB14] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copy.searchButton}
          </button>
        </div>
      </div>
    </form>
  );
};
