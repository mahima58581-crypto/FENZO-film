import React, { useMemo } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { isRtlLanguage, Language, MediaItem, tText } from '../../../types/streaming';
import { AppIcon } from '../../../components/icons';
import { MediaImage } from '../../../components/MediaImage';
import { SearchSuggestionItem } from '../models/searchModel';
import { SEARCH_DISCOVERY_COPY } from '../utils/searchCopy';
import { SearchInput } from './SearchInput';
import { SearchSuggestions } from './SearchSuggestions';

interface SearchHeroProps {
  language: Language;
  catalog?: MediaItem[];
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
  catalog = [],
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
  const isRtl = isRtlLanguage(language);
  const prefersReducedMotion = useReducedMotion();

  const ambientArtworks = useMemo(() => {
    const seen = new Set<string>();
    const picked: MediaItem[] = [];
    for (const item of catalog) {
      const src = item.backdrop || item.poster;
      if (src && !seen.has(src)) {
        seen.add(src);
        picked.push(item);
      }
      if (picked.length >= 6) break;
    }
    return picked;
  }, [catalog]);

  const handleSelectHighlighted = () => {
    const target = suggestions[highlightedIndex];
    if (target) {
      onSelectSuggestion(target.item);
    }
  };

  const showPromptExamples = searchMode === 'ai' || !query.trim();

  return (
    <section className="relative overflow-hidden border-b border-[#111412]/10 dark:border-white/[0.08] bg-[#F4F6F5] dark:bg-[#080B09]">
      {/* Atmospheric Cinema Mosaic Backdrop + Layered Radial Vignette */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {ambientArtworks.length > 0 && (
          <div className="absolute -inset-x-8 -inset-y-6 grid grid-cols-3 md:grid-cols-6 gap-2 opacity-[0.18] dark:opacity-[0.26] saturate-[0.75] scale-[1.03]">
            {ambientArtworks.map((item) => (
              <div key={item.id} className="relative h-full w-full overflow-hidden">
                <MediaImage
                  src={item.poster || item.backdrop}
                  alt=""
                  loading="eager"
                  className="h-full w-full object-cover"
                />
              </div>
            ))}
          </div>
        )}

        {/* Dual-Theme Legibility Scrims */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#F4F6F5]/82 via-[#F4F6F5]/90 to-[#F4F6F5] dark:from-[#080B09]/76 dark:via-[#080B09]/88 dark:to-[#080B09]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_62%_78%_at_50%_18%,rgba(112,224,0,0.10),transparent_68%)] dark:bg-[radial-gradient(ellipse_62%_78%_at_50%_18%,rgba(112,224,0,0.14),transparent_68%)]" />
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#70E000]/45 to-transparent" />
      </div>

      <div className="relative z-10 fenzo-shell pt-10 pb-9 sm:pt-14 sm:pb-12 lg:pt-16 lg:pb-14">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto max-w-4xl text-center space-y-4 sm:space-y-5"
        >
          {/* Quiet Typographic Kicker */}
          <p className="inline-flex items-center justify-center gap-2 text-[11px] sm:text-xs font-bold tracking-[0.2em] uppercase text-[#2D6200] dark:text-[#70E000]">
            <span>{heroCopy.kicker}</span>
          </p>

          <h1 className="text-3xl sm:text-4xl lg:text-[3.1rem] font-black tracking-tight leading-[1.12] text-[#101114] dark:text-[#F5F7F4] text-balance">
            {heroCopy.title}
          </h1>

          <p className="mx-auto max-w-2xl text-sm sm:text-base text-[#52555E] dark:text-[#A8B2AA] leading-relaxed text-balance">
            {heroCopy.subtitle}
          </p>

          {/* Elevated Command Search Bar + Live Catalog Suggestions */}
          <div className="relative mx-auto max-w-3xl pt-2 text-start">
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

          {/* Sleek Quick-Search Story Prompts */}
          {showPromptExamples && (
            <div className="pt-1.5 flex flex-wrap items-center justify-center gap-2">
              <span className="text-[11px] sm:text-xs font-medium text-[#52555E] dark:text-[#9CA69E] whitespace-nowrap">
                {heroCopy.examplesLabel}
              </span>
              {aiCopy.examples.slice(0, 3).map((example) => {
                const isActivePrompt = query.trim() === example && searchMode === 'ai';
                return (
                  <button
                    key={example}
                    type="button"
                    onClick={() => onSubmitAiPrompt(example)}
                    className={`group inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] sm:text-xs font-medium border backdrop-blur-md transition-all duration-200 cursor-pointer ${
                      isActivePrompt
                        ? 'bg-[#70E000]/16 border-[#70E000]/55 text-[#2D6200] dark:text-[#70E000] shadow-[0_0_20px_-8px_rgba(112,224,0,0.45)]'
                        : 'bg-white/80 dark:bg-[#101612]/80 border-[#111412]/10 dark:border-white/[0.1] text-[#3E4348] dark:text-[#C5CFC7] hover:border-[#70E000]/50 hover:text-[#101114] dark:hover:text-[#F5F7F4] hover:-translate-y-0.5'
                    }`}
                  >
                    <span>{example}</span>
                    <AppIcon
                      name={isRtl ? 'ui.upLeft' : 'ui.upRight'}
                      size={12}
                      className={`transition-transform duration-200 ${
                        isActivePrompt
                          ? 'text-[#2D6200] dark:text-[#70E000]'
                          : 'text-[#70E000]/70 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 group-hover:-translate-y-0.5'
                      }`}
                    />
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
