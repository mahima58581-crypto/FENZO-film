import React from 'react';
import { Loader2, Search, X } from 'lucide-react';
import { Language } from '../../../types/streaming';
import { SEARCH_DISCOVERY_COPY } from '../utils/searchCopy';
import { MagneticButton } from '../../../components/ui/MagneticButton';

interface SearchInputProps {
  language: Language;
  value: string;
  isLoading: boolean;
  isFocused: boolean;
  suggestionsCount: number;
  highlightedIndex: number;
  onChange: (value: string) => void;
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
  isLoading,
  isFocused,
  suggestionsCount,
  highlightedIndex,
  onChange,
  onFocus,
  onBlur,
  onClear,
  onSubmit,
  onHighlightChange,
  onSelectHighlighted,
  onEscape,
}) => {
  const copy = SEARCH_DISCOVERY_COPY[language].hero;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' && suggestionsCount > 0) {
      e.preventDefault();
      onHighlightChange((highlightedIndex + 1) % suggestionsCount);
    } else if (e.key === 'ArrowUp' && suggestionsCount > 0) {
      e.preventDefault();
      onHighlightChange(
        highlightedIndex <= 0 ? suggestionsCount - 1 : highlightedIndex - 1
      );
    } else if (e.key === 'Enter') {
      if (highlightedIndex >= 0 && highlightedIndex < suggestionsCount) {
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
        className={`relative flex items-center rounded-2xl bg-[#191A1F]/95 backdrop-blur-xl transition-all duration-200 ${
          isFocused
            ? 'ring-2 ring-[#9D9FA8] shadow-[0_20px_48px_-14px_rgba(157,159,168,0.42)] scale-[1.005]'
            : 'ring-1 ring-[#9D9FA8]/30 hover:ring-[#9D9FA8]/70 shadow-[0_14px_34px_-12px_rgba(16,17,20,0.85)]'
        }`}
      >
        <span className="pointer-events-none flex items-center ps-4 sm:ps-5 text-[#F5F5F7]">
          {isLoading ? (
            <Loader2 className="h-5 w-5 animate-spin text-[#70E000]" aria-hidden="true" />
          ) : (
            <Search className="h-5 w-5" aria-hidden="true" />
          )}
        </span>

        <input
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={onFocus}
          onBlur={onBlur}
          onKeyDown={handleKeyDown}
          placeholder={copy.placeholder}
          aria-label={copy.placeholder}
          aria-autocomplete="list"
          aria-expanded={isFocused && suggestionsCount > 0}
          aria-controls="fenzo-search-suggestions-list"
          className="h-14 sm:h-16 min-w-0 flex-1 bg-transparent px-3.5 sm:px-4 text-sm sm:text-base text-[#F5F5F7] placeholder:text-[#9D9FA8] focus:outline-none"
        />

        <div className="flex items-center gap-1.5 pe-2.5 sm:pe-3">
          {value && (
            <MagneticButton
              variant="custom"
              magneticStrength="subtle"
              maxOffset={3}
              type="button"
              onClick={onClear}
              aria-label={copy.clearAria}
              className="fenzo-btn fenzo-btn-icon h-10 w-10"
            >
              <X className="h-4 w-4" />
            </MagneticButton>
          )}

          <MagneticButton
            variant="custom"
            magneticStrength="strong"
            type="submit"
            className="fenzo-btn fenzo-btn-primary min-h-[42px] px-4 sm:px-6 text-xs sm:text-sm"
          >
            {copy.searchButton}
          </MagneticButton>
        </div>
      </div>
    </form>
  );
};
