import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Language, MediaItem, tText } from '../../../types/streaming';
import { AppIcon } from '../../../components/icons';
import { SearchSuggestionItem } from '../models/searchModel';
import { SEARCH_DISCOVERY_COPY } from '../utils/searchCopy';
import { SearchInput } from './SearchInput';
import { SearchSuggestions } from './SearchSuggestions';
import { MagneticButton } from '../../../components/ui/MagneticButton';

interface SearchHeroProps {
  language: Language;
  query: string;
  isLoading: boolean;
  suggestionsOpen: boolean;
  suggestions: SearchSuggestionItem[];
  highlightedIndex: number;
  onQueryChange: (value: string) => void;
  onFocus: () => void;
  onBlur: () => void;
  onClear: () => void;
  onSubmit: () => void;
  onHighlightChange: (idx: number) => void;
  onSelectSuggestion: (item: MediaItem) => void;
  onEscapeSuggestions: () => void;
  onJumpToAi: () => void;
}

export const SearchHero: React.FC<SearchHeroProps> = ({
  language,
  query,
  isLoading,
  suggestionsOpen,
  suggestions,
  highlightedIndex,
  onQueryChange,
  onFocus,
  onBlur,
  onClear,
  onSubmit,
  onHighlightChange,
  onSelectSuggestion,
  onEscapeSuggestions,
  onJumpToAi,
}) => {
  const copy = SEARCH_DISCOVERY_COPY[language].hero;
  const prefersReducedMotion = useReducedMotion();

  const handleSelectHighlighted = () => {
    const target = suggestions[highlightedIndex];
    if (target) {
      onSelectSuggestion(target.item);
    }
  };

  return (
    <section className="relative overflow-hidden border-b border-[#9D9FA8]/22 bg-[#F4F6F5] dark:bg-[#101114]">
      {/* Controlled Cinematic Electric Blue Atmospheric Backdrop */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_center,rgba(157,159,168,0.32),rgba(25,26,31,0.88)_52%,#101114_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 inset-x-0 mx-auto h-80 w-[34rem] rounded-full bg-[#3E414A]/20 blur-3xl"
      />

      <div className="relative z-10 fenzo-shell py-11 sm:py-16 lg:py-20">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto max-w-4xl text-center space-y-5"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#2D6200] dark:text-[#70E000]">
            {copy.kicker}
          </p>

          <h1 className="text-3xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight leading-[1.12] text-[#141815] dark:text-[#F5F5F7] mx-auto">
            {copy.title}
          </h1>

          <p className="mx-auto max-w-2xl text-sm sm:text-base lg:text-lg text-[#555E58] dark:text-[#9D9FA8] leading-relaxed">
            {copy.subtitle}
          </p>

          {/* Primary Search Box + Live Suggestions */}
          <div className="relative mx-auto max-w-3xl pt-3 text-start">
            <SearchInput
              language={language}
              value={query}
              isLoading={isLoading}
              isFocused={suggestionsOpen}
              suggestionsCount={suggestions.length}
              highlightedIndex={highlightedIndex}
              onChange={(val) => {
                onQueryChange(val);
                if (!suggestionsOpen) onFocus();
              }}
              onFocus={onFocus}
              onBlur={onBlur}
              onClear={onClear}
              onSubmit={onSubmit}
              onHighlightChange={onHighlightChange}
              onSelectHighlighted={handleSelectHighlighted}
              onEscape={onEscapeSuggestions}
            />

            <SearchSuggestions
              language={language}
              open={suggestionsOpen}
              suggestions={suggestions}
              highlightedIndex={highlightedIndex}
              onSelectItem={(item) => {
                onQueryChange(tText(item.title, language));
                onSelectSuggestion(item);
              }}
            />
          </div>

          <div className="pt-2">
            <MagneticButton
              type="button"
              variant="custom"
              magneticStrength="medium"
              onClick={onJumpToAi}
              className="fenzo-btn fenzo-btn-secondary fenzo-btn-on-dark min-h-[40px] px-4 py-2 text-xs sm:text-sm font-semibold"
            >
              <AppIcon name="ui.ai" size="xs" className="text-[#2D6200] dark:text-[#70E000]" />
              <span>{copy.aiJumpCta}</span>
            </MagneticButton>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
