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
        className={`relative flex items-center gap-2 rounded-2xl bg-white/95 dark:bg-[#0E1410]/92 backdrop-blur-2xl border transition-all duration-200 px-2.5 sm:px-3 before:pointer-events-none before:absolute before:inset-x-10 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-[#70E000]/55 before:to-transparent ${
          isFocused
            ? 'border-[#70E000]/75 shadow-[0_0_0_4px_rgba(112,224,0,0.14),0_26px_60px_-18px_rgba(0,0,0,0.72)]'
            : 'border-[#111412]/12 dark:border-white/[0.12] hover:border-[#70E000]/45 shadow-[0_18px_46px_-20px_rgba(0,0,0,0.28)] dark:shadow-[0_22px_54px_-20px_rgba(0,0,0,0.82)]'
        }`}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none flex items-center ps-2 text-[#52555E] dark:text-[#9CA69E] shrink-0"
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
          className="h-14 sm:h-16 min-w-0 flex-1 bg-transparent px-2 text-sm sm:text-base font-medium text-[#101114] dark:text-[#F5F7F4] placeholder:font-normal placeholder:text-[#666C70] dark:placeholder:text-[#8E9890] focus:outline-none"
        />

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {value && (
            <button
              type="button"
              onClick={onClear}
              aria-label={copy.clearAria}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#52555E] dark:text-[#9CA69E] hover:bg-[#111412]/6 dark:hover:bg-white/[0.08] hover:text-[#101114] dark:hover:text-[#F5F7F4] transition-colors cursor-pointer"
            >
              <AppIcon name="ui.close" size="xs" />
            </button>
          )}

          <button
            type="button"
            onClick={onToggleMode}
            aria-pressed={searchMode === 'ai'}
            title={searchMode === 'ai' ? copy.catalogModeToggle : copy.aiModeToggle}
            className={`inline-flex h-10 items-center gap-1.5 rounded-xl px-3 sm:px-3.5 text-xs font-semibold border transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              searchMode === 'ai'
                ? 'bg-[#70E000]/16 border-[#70E000]/55 text-[#2D6200] dark:text-[#70E000] shadow-[0_0_16px_-6px_rgba(112,224,0,0.45)]'
                : 'bg-[#F4F6F5]/80 dark:bg-white/[0.04] border-[#111412]/10 dark:border-white/[0.1] text-[#3E4348] dark:text-[#C5CFC7] hover:border-[#70E000]/45 hover:text-[#101114] dark:hover:text-[#F5F7F4]'
            }`}
          >
            <AppIcon name="ui.ai" size={14} />
            <span className="hidden xs:inline sm:inline">{copy.aiModeToggle}</span>
          </button>

          <button
            type="submit"
            className="inline-flex h-10 sm:h-11 items-center justify-center gap-1.5 rounded-xl bg-[#70E000] px-5 sm:px-6 text-xs sm:text-sm font-bold text-[#080B09] shadow-[0_12px_28px_-10px_rgba(112,224,0,0.55)] hover:bg-[#82EB14] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{copy.searchButton}</span>
          </button>
        </div>
      </div>
    </form>
  );
};
