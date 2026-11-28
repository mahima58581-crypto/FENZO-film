import React, { useEffect, useMemo, useState } from 'react';
import { Clock, Search, TrendingUp, X } from 'lucide-react';
import { GenreId, Language, MediaItem, MediaType, tText } from '../types/streaming';
import { ALL_GENRES, POPULAR_SEARCHES } from '../data/catalog';
import { GENRE_LABELS, UI_COPY } from '../i18n/translations';
import { PosterCard } from './PosterCard';

interface SearchScreenProps {
  catalog: MediaItem[];
  language: Language;
  watchlist: string[];
  searchHistory: string[];
  initialQuery?: string;
  onAddSearchHistory: (term: string) => void;
  onClearSearchHistory: () => void;
  onOpenDetails: (item: MediaItem) => void;
  onPlay: (item: MediaItem) => void;
  onToggleWatchlist: (id: string) => void;
}

export const SearchScreen: React.FC<SearchScreenProps> = ({
  catalog,
  language,
  watchlist,
  searchHistory,
  initialQuery = '',
  onAddSearchHistory,
  onClearSearchHistory,
  onOpenDetails,
  onPlay,
  onToggleWatchlist,
}) => {
  const copy = UI_COPY[language].search;
  const homeCopy = UI_COPY[language].home;
  const [query, setQuery] = useState(initialQuery);
  const [selectedGenre, setSelectedGenre] = useState<'all' | GenreId>('all');
  const [selectedType, setSelectedType] = useState<'all' | MediaType>('all');
  const [selectedYear, setSelectedYear] = useState<'all' | '2024+' | '2018-2023' | 'older'>('all');
  const [inputFocused, setInputFocused] = useState(false);

  useEffect(() => {
    if (initialQuery) {
      setQuery(initialQuery);
    }
  }, [initialQuery]);

  const normalizedQuery = query.trim().toLowerCase();

  const suggestions = useMemo(() => {
    if (!normalizedQuery) return [];
    return catalog
      .filter(
        (item) =>
          item.title.en.toLowerCase().includes(normalizedQuery) ||
          item.title.ar.toLowerCase().includes(normalizedQuery) ||
          (item.title.fa?.toLowerCase().includes(normalizedQuery) ?? false) ||
          item.originalTitle.toLowerCase().includes(normalizedQuery) ||
          item.director.en.toLowerCase().includes(normalizedQuery) ||
          item.director.ar.toLowerCase().includes(normalizedQuery) ||
          (item.director.fa?.toLowerCase().includes(normalizedQuery) ?? false)
      )
      .slice(0, 5);
  }, [catalog, normalizedQuery]);

  const filteredResults = useMemo(() => {
    return catalog.filter((item) => {
      const matchesGenre = selectedGenre === 'all' || item.genres.includes(selectedGenre);
      const matchesType = selectedType === 'all' || item.type === selectedType;
      const matchesYear =
        selectedYear === 'all'
          ? true
          : selectedYear === '2024+'
          ? item.year >= 2024
          : selectedYear === '2018-2023'
          ? item.year >= 2018 && item.year <= 2023
          : item.year < 2018;

      if (!normalizedQuery) return matchesGenre && matchesType && matchesYear;

      const matchesText =
        item.title.en.toLowerCase().includes(normalizedQuery) ||
        item.title.ar.toLowerCase().includes(normalizedQuery) ||
        (item.title.fa?.toLowerCase().includes(normalizedQuery) ?? false) ||
        item.originalTitle.toLowerCase().includes(normalizedQuery) ||
        item.synopsis.en.toLowerCase().includes(normalizedQuery) ||
        item.synopsis.ar.toLowerCase().includes(normalizedQuery) ||
        (item.synopsis.fa?.toLowerCase().includes(normalizedQuery) ?? false) ||
        item.director.en.toLowerCase().includes(normalizedQuery) ||
        item.director.ar.toLowerCase().includes(normalizedQuery) ||
        (item.director.fa?.toLowerCase().includes(normalizedQuery) ?? false) ||
        item.cast.some(
          (c) =>
            c.name.en.toLowerCase().includes(normalizedQuery) ||
            c.name.ar.toLowerCase().includes(normalizedQuery) ||
            (c.name.fa?.toLowerCase().includes(normalizedQuery) ?? false)
        ) ||
        item.genres.some(
          (g) =>
            GENRE_LABELS[g].en.toLowerCase().includes(normalizedQuery) ||
            GENRE_LABELS[g].ar.toLowerCase().includes(normalizedQuery) ||
            GENRE_LABELS[g].fa.toLowerCase().includes(normalizedQuery)
        );
      return matchesGenre && matchesType && matchesYear && matchesText;
    });
  }, [catalog, normalizedQuery, selectedGenre, selectedType, selectedYear]);

  const trendingTitles = catalog.filter((item) => item.trending);
  const popularTerms = POPULAR_SEARCHES[language];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onAddSearchHistory(query.trim());
    }
    setInputFocused(false);
  };

  const applySearchTerm = (term: string) => {
    setQuery(term);
    onAddSearchHistory(term);
    setInputFocused(false);
  };

  const resetAllFilters = () => {
    setQuery('');
    setSelectedGenre('all');
    setSelectedType('all');
    setSelectedYear('all');
  };

  const showDiscovery =
    !normalizedQuery &&
    selectedGenre === 'all' &&
    selectedType === 'all' &&
    selectedYear === 'all';

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 pt-8 pb-28 md:pb-16">
      <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#F8FAFC]">{copy.title}</h1>

      <form onSubmit={handleSubmit} className="relative mt-5 max-w-3xl">
        <div className="relative flex items-center">
          <Search className="pointer-events-none absolute start-4 h-5 w-5 text-[#FFD000]" />
          <input
            type="search"
            value={query}
            onFocus={() => setInputFocused(true)}
            onBlur={() => window.setTimeout(() => setInputFocused(false), 180)}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={copy.placeholder}
            aria-label={copy.title}
            className="h-14 w-full rounded-2xl bg-[#0A1020] ps-12 pe-12 text-sm sm:text-base text-[#F8FAFC] placeholder-[#A9B6CA]/70 ring-1 ring-[#12366A] focus:outline-none focus:ring-2 focus:ring-[#FFD000] transition-all"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute end-3 flex h-9 w-9 items-center justify-center rounded-xl text-[#A9B6CA] hover:text-[#FFD000] hover:bg-[#12366A] transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {inputFocused && suggestions.length > 0 && (
          <div className="absolute inset-x-0 top-16 z-30 overflow-hidden rounded-2xl bg-[#0A1020] shadow-2xl ring-1 ring-[#FFD000]/60">
            <div className="px-4 py-2 text-xs font-medium text-[#FFD000] border-b border-[#12366A]">
              {copy.suggestions}
            </div>
            <ul>
              {suggestions.map((item) => {
                const titleStr = tText(item.title, language);
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onMouseDown={() => {
                        onAddSearchHistory(titleStr);
                        onOpenDetails(item);
                      }}
                      className="flex w-full items-center justify-between gap-3 px-4 py-3 text-start hover:bg-[#12366A]/65 transition-colors cursor-pointer"
                    >
                      <span className="text-sm font-medium text-[#F8FAFC] truncate">
                        {titleStr}
                      </span>
                      <span className="text-xs text-[#A9B6CA] shrink-0 font-mono-tabular">
                        {item.year} · {GENRE_LABELS[item.genres[0]][language]}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </form>

      {/* Type & Release Year Filter Bar */}
      <div className="mt-5 flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-1.5 rounded-xl bg-[#0A1020] p-1 ring-1 ring-[#12366A]">
          {(
            [
              { id: 'all', label: copy.allTypes },
              { id: 'movie', label: copy.moviesOnly },
              { id: 'series', label: copy.seriesOnly },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setSelectedType(opt.id)}
              className={`min-h-[36px] px-3.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                selectedType === opt.id
                  ? 'bg-[#FFD000] text-[#081A38]'
                  : 'text-[#A9B6CA] hover:text-[#F8FAFC]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 rounded-xl bg-[#0A1020] p-1 ring-1 ring-[#12366A]">
          {(
            [
              { id: 'all', label: copy.allYears },
              { id: '2024+', label: '2024+' },
              { id: '2018-2023', label: '2018–2023' },
              { id: 'older', label: copy.olderYears },
            ] as const
          ).map((yr) => (
            <button
              key={yr.id}
              type="button"
              onClick={() => setSelectedYear(yr.id)}
              className={`min-h-[36px] px-3.5 rounded-lg text-xs font-semibold font-mono-tabular transition-colors cursor-pointer ${
                selectedYear === yr.id
                  ? 'bg-[#FFD000] text-[#081A38]'
                  : 'text-[#A9B6CA] hover:text-[#F8FAFC]'
              }`}
            >
              {yr.label}
            </button>
          ))}
        </div>
      </div>

      {/* Genre Filter Row */}
      <div className="mt-3.5 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          type="button"
          onClick={() => setSelectedGenre('all')}
          className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            selectedGenre === 'all'
              ? 'bg-[#FFD000] text-[#081A38]'
              : 'bg-[#0A1020] text-[#A9B6CA] hover:text-[#F8FAFC] hover:bg-[#12366A] ring-1 ring-[#12366A]'
          }`}
        >
          {homeCopy.allGenres}
        </button>
        {ALL_GENRES.map((genre) => (
          <button
            key={genre}
            type="button"
            onClick={() => setSelectedGenre(genre)}
            className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              selectedGenre === genre
                ? 'bg-[#FFD000] text-[#081A38]'
                : 'bg-[#0A1020] text-[#A9B6CA] hover:text-[#F8FAFC] hover:bg-[#12366A] ring-1 ring-[#12366A]'
            }`}
          >
            {GENRE_LABELS[genre][language]}
          </button>
        ))}
      </div>

      {showDiscovery && (
        <div className="mt-9 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <section>
              <div className="flex items-center gap-2 text-sm font-semibold text-[#F8FAFC]">
                <TrendingUp className="h-4 w-4 text-[#FFD000]" />
                <h2>{copy.popularSearches}</h2>
              </div>
              <div className="mt-3.5 flex flex-wrap gap-2.5">
                {popularTerms.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => applySearchTerm(term)}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-[#0A1020] hover:bg-[#FFD000] text-xs sm:text-sm font-medium text-[#A9B6CA] hover:text-[#081A38] ring-1 ring-[#12366A] hover:ring-[#FFEB38] transition-colors cursor-pointer"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </section>

            {searchHistory.length > 0 && (
              <section>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#F8FAFC]">
                    <Clock className="h-4 w-4 text-[#FFD000]" />
                    <h2>{copy.searchHistory}</h2>
                  </div>
                  <button
                    type="button"
                    onClick={onClearSearchHistory}
                    className="text-xs font-medium text-[#FFD000] hover:text-[#FFEB38] transition-colors cursor-pointer"
                  >
                    {copy.clearHistory}
                  </button>
                </div>
                <div className="mt-3.5 flex flex-wrap gap-2.5">
                  {searchHistory.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => setQuery(term)}
                      className="min-h-[40px] px-4 py-2 rounded-xl bg-[#0A1020] hover:bg-[#12366A] text-xs sm:text-sm text-[#A9B6CA] hover:text-[#F8FAFC] ring-1 ring-[#12366A] transition-colors cursor-pointer"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </section>
            )}
          </div>

          <section>
            <h2 className="text-lg font-semibold text-[#F8FAFC] mb-4">{copy.trendingTitles}</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
              {trendingTitles.map((item) => (
                <PosterCard
                  key={item.id}
                  item={item}
                  language={language}
                  fluid
                  isInWatchlist={watchlist.includes(item.id)}
                  onOpenDetails={onOpenDetails}
                  onPlay={onPlay}
                  onToggleWatchlist={onToggleWatchlist}
                />
              ))}
            </div>
          </section>
        </div>
      )}

      {!showDiscovery && (
        <section className="mt-8">
          <div className="mb-5 flex items-center justify-between gap-4">
            <p className="text-sm text-[#A9B6CA] font-mono-tabular">
              {filteredResults.length} {copy.resultsCount}
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="text-xs font-medium text-[#FFD000] hover:text-[#FFEB38] underline underline-offset-4 cursor-pointer"
            >
              {copy.resetFilters}
            </button>
          </div>

          {filteredResults.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl bg-[#0A1020] px-6 py-16 text-center ring-1 ring-[#12366A]">
              <h2 className="text-lg font-semibold text-[#F8FAFC]">{copy.noResultsTitle}</h2>
              <p className="mt-2 max-w-md text-sm text-[#A9B6CA]">{copy.noResultsSubtitle}</p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="mt-6 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#FFD000] hover:bg-[#FFEB38] text-sm font-bold text-[#081A38] transition-colors cursor-pointer"
              >
                {copy.resetFilters}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
              {filteredResults.map((item) => (
                <PosterCard
                  key={item.id}
                  item={item}
                  language={language}
                  fluid
                  isInWatchlist={watchlist.includes(item.id)}
                  onOpenDetails={onOpenDetails}
                  onPlay={onPlay}
                  onToggleWatchlist={onToggleWatchlist}
                />
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
