import React, { useMemo, useState } from 'react';
import { AppIcon } from '../../../components/icons';
import { Language } from '../../../types/streaming';
import { CategoryDefinition } from '../models/categoryModel';
import { CATEGORY_DISCOVERY_COPY } from '../utils/categoryCopy';
import { COLLECTIONS_EDITORIAL_COPY } from '../utils/collectionsArtDirection';
import { GenreWorldCard } from './GenreWorldCard';

interface GenreExplorerProps {
  language: Language;
  genres: CategoryDefinition[];
  activeCategorySlug: string | null;
  hideSortControls?: boolean;
  onSelectGenre: (routeSlug: string) => void;
  onHoverBackdrop?: (backdrop: string | null) => void;
}

export const GenreExplorer: React.FC<GenreExplorerProps> = ({
  language,
  genres,
  activeCategorySlug,
  hideSortControls = false,
  onSelectGenre,
  onHoverBackdrop,
}) => {
  const copy = CATEGORY_DISCOVERY_COPY[language];
  const editorialCopy = COLLECTIONS_EDITORIAL_COPY[language];
  const [sortMode, setSortMode] = useState<'curated' | 'count'>('curated');

  const sortedGenres = useMemo(() => {
    if (!hideSortControls && sortMode === 'count') {
      return [...genres].sort((a, b) => b.count - a.count);
    }
    return genres;
  }, [genres, sortMode, hideSortControls]);

  if (genres.length === 0) return null;

  return (
    <section
      id="fenzo-genre-explorer"
      aria-labelledby="fenzo-genre-explorer-heading"
      className="scroll-mt-24 space-y-6"
    >
      {/* Editorial Section Header with Interactive Sort Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#111412]/[0.08] dark:border-white/[0.08] pb-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-bold text-[#2D6200] dark:text-[#70E000]">
            <span className="font-mono-tabular text-[#2D6200] dark:text-[#70E000]">02</span>
            <span aria-hidden="true" className="h-px w-5 bg-[#70E000]/50" />
            <AppIcon name="nav.explore" size={14} tone="active" />
            <span>{copy.hero.genreKicker}</span>
          </div>
          <h2
            id="fenzo-genre-explorer-heading"
            className="text-2xl sm:text-3xl font-black tracking-tight text-[#141815] dark:text-[#F5F7F5] text-balance"
          >
            {editorialCopy.genreSectionTitle}
          </h2>
          <p className="text-xs sm:text-sm text-[#555E58] dark:text-[#92999A] max-w-2xl">
            {editorialCopy.genreSectionSubtitle}
          </p>
        </div>

        {!hideSortControls && (
          <div className="inline-flex items-center gap-1 self-start sm:self-auto rounded-[12px] border border-[#111412]/10 dark:border-white/10 bg-[#F4F6F5] dark:bg-[#111416] p-1 shrink-0">
            <button
              type="button"
              onClick={() => setSortMode('curated')}
              className={`min-h-[34px] rounded-[9px] px-3 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                sortMode === 'curated'
                  ? 'bg-[#70E000] text-[#0B0D0E]'
                  : 'text-[#555E58] dark:text-[#92999A] hover:text-[#141815] dark:hover:text-[#F5F7F5]'
              }`}
            >
              {editorialCopy.genreDefaultSort}
            </button>
            <button
              type="button"
              onClick={() => setSortMode('count')}
              className={`min-h-[34px] rounded-[9px] px-3 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                sortMode === 'count'
                  ? 'bg-[#70E000] text-[#0B0D0E]'
                  : 'text-[#555E58] dark:text-[#92999A] hover:text-[#141815] dark:hover:text-[#F5F7F5]'
              }`}
            >
              {editorialCopy.genreMostTitlesSort}
            </button>
          </div>
        )}
      </div>

      {/* Asymmetric Editorial Genre Worlds Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {sortedGenres.map((genre, index) => {
          const isSelected =
            activeCategorySlug === genre.routeSlug || activeCategorySlug === genre.id;
          const backdrop =
            genre.artwork ??
            genre.items.find((i) => Boolean(i.backdrop))?.backdrop ??
            null;
          const countLabel =
            genre.count === 1
              ? copy.filters.resultsSingular
              : copy.filters.resultsPlural;

          // Feature the opening genre card across 2 columns on desktop for editorial rhythm
          const featuredSpan = index === 0 && sortedGenres.length >= 4;

          return (
            <GenreWorldCard
              key={genre.id}
              genre={genre}
              language={language}
              artwork={backdrop}
              countLabel={countLabel}
              isSelected={isSelected}
              index={index}
              featuredSpan={featuredSpan}
              onSelect={() => onSelectGenre(genre.routeSlug)}
              onHoverBackdrop={() => onHoverBackdrop?.(backdrop)}
            />
          );
        })}
      </div>
    </section>
  );
};
