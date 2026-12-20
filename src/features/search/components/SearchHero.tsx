import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Language, MediaItem, tText } from '../../../types/streaming';
import { SearchSuggestionItem } from '../models/searchModel';
import { SEARCH_DISCOVERY_COPY } from '../utils/searchCopy';
import { SearchInput } from './SearchInput';
import { SearchSuggestions } from './SearchSuggestions';

interface SearchHeroProps {
  language: Language;
  query: string;
  searchMode: 'catalog' | 'ai';
  isLoading: boolean;
  suggestionsOpen: boolean;
  suggestions: SearchSuggestionItem[];
  highlightedIndex: number;
  onQueryChange: (value: string) => void;
  onToggleMode: () => void;
  onFocus: () => void;
  onBlur: () => void;
  onClear: () => void;
  onSubmit: () => void;
  onSubmitAiPrompt: (prompt: string) => void;
  onHighlightChange: (idx: number) => void;
  onSelectSuggestion: (item: MediaItem) => void;
  onEscapeSuggestions: () => void;
}

export const SearchHero: React.FC<SearchHeroProps> = ({
  language,
  query,
  searchMode,
  isLoading,
  suggestionsOpen,
  suggestions,
  highlightedIndex,
  onQueryChange,
  onToggleMode,
  onFocus,
  onBlur,
  onClear,
  onSubmit,
  onSubmitAiPrompt,
  onHighlightChange,
  onSelectSuggestion,
  onEscapeSuggestions,
}) => {
  const heroCopy = SEARCH_DISCOVERY_COPY[language].hero;
  const aiCopy = SEARCH_DISCOVERY_COPY[language].ai;
  const prefersReducedMotion = useReducedMotion();

  const handleSelectHighlighted = () => {
    const target = suggestions[highlightedIndex];
    if (target) {
      onSelectSuggestion(target.item);
    }
  };

  const showPromptExamples = searchMode === 'ai' || !query.trim();

  return (
    <section className="relative border-b border-[#111412]/10 dark:border-white/[0.08] bg-[#F4F6F5] dark:bg-[#080B09]">
      {/* Subtle controlled ambient green cinema illumination */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_65%_at_50%_0%,rgba(112,224,0,0.065),transparent_72%)]"
      />

      <div className="relative z-10 fenzo-shell pt-7 pb-6 sm:pt-9 sm:pb-8">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto max-w-3xl text-center space-y-3"
        >
          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#141815] dark:text-[#F5F7F4]">
            {heroCopy.title}
          </h1>

          <p className="mx-auto max-w-xl text-sm sm:text-[15px] text-[#555E58] dark:text-[#A0AAA2] leading-relaxed">
            {heroCopy.subtitle}
          </p>

          {/* Unified Search Bar + Live Catalog Suggestions */}
          <div className="relative pt-2 text-start">
            <SearchInput
              language={language}
              value={query}
              searchMode={searchMode}
              isLoading={isLoading}
              isFocused={suggestionsOpen}
              suggestionsCount={suggestions.length}
              highlightedIndex={highlightedIndex}
              onChange={(val) => {
                onQueryChange(val);
                if (searchMode === 'catalog' && !suggestionsOpen) onFocus();
              }}
              onToggleMode={onToggleMode}
              onFocus={onFocus}
              onBlur={onBlur}
              onClear={onClear}
              onSubmit={onSubmit}
              onHighlightChange={onHighlightChange}
              onSelectHighlighted={handleSelectHighlighted}
              onEscape={onEscapeSuggestions}
            />

            {searchMode === 'catalog' && (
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
            )}
          </div>

          {/* Unobtrusive Natural-Language Discovery Prompts Integrated Directly Below Search Bar */}
          {showPromptExamples && (
            <div className="pt-1 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
              <span className="text-[11px] font-medium text-[#555E58] dark:text-[#A0AAA2] whitespace-nowrap">
                {heroCopy.examplesLabel}
              </span>
              {aiCopy.examples.slice(0, 3).map((example) => {
                const isActivePrompt = query.trim() === example && searchMode === 'ai';
                return (
                  <button
                    key={example}
                    type="button"
                    onClick={() => onSubmitAiPrompt(example)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] sm:text-xs border transition-colors cursor-pointer ${
                      isActivePrompt
                        ? 'bg-[#70E000]/14 border-[#70E000]/45 text-[#2D6200] dark:text-[#70E000]'
                        : 'bg-white/75 dark:bg-[#111713] border-[#111412]/10 dark:border-white/[0.08] text-[#555E58] dark:text-[#A0AAA2] hover:text-[#141815] dark:hover:text-[#F5F7F4] hover:border-white/[0.16]'
                    }`}
                  >
                    {example}
                  </button>
                );
              })}
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
};
