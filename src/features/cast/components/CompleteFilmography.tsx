import React, { useMemo, useState } from 'react';
import { Language, MediaItem, tText } from '../../../types/streaming';
import { AppIcon } from '../../../components/icons';
import { CATALOG } from '../../../data/catalog';
import { GENRE_LABELS } from '../../../i18n/translations';
import { MediaImage } from '../../../components/MediaImage';
import { FilmographyCredit, FilmographyFilter, FilmographySort } from '../models/castModel';
import { CAST_EXPLORER_COPY } from '../utils/castCopy';

interface CompleteFilmographyProps {
  credits: FilmographyCredit[];
  language: Language;
  onOpenDetails: (item: MediaItem) => void;
}

const FILTER_OPTIONS: FilmographyFilter[] = [
  'all',
  'movies',
  'series',
  'acting',
  'directing',
  'writing',
  'producing',
  'composing',
];

const SORT_OPTIONS: FilmographySort[] = ['latest', 'oldest', 'highest-rated', 'most-popular'];

const PAGE_SIZE = 8;

export const CompleteFilmography: React.FC<CompleteFilmographyProps> = ({
  credits,
  language,
  onOpenDetails,
}) => {
  const copy = CAST_EXPLORER_COPY[language];
  const [activeFilter, setActiveFilter] = useState<FilmographyFilter>('all');
  const [sortBy, setSortBy] = useState<FilmographySort>('latest');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Only show role filter chips that actually have matching entries (plus All, Movies, Series if present)
  const availableFilters = useMemo(() => {
    return FILTER_OPTIONS.filter((f) => {
      if (f === 'all') return true;
      if (f === 'movies') return credits.some((c) => c.mediaType === 'movie');
      if (f === 'series') return credits.some((c) => c.mediaType === 'series');
      if (f === 'acting') return credits.some((c) => c.department === 'Acting');
      if (f === 'directing') return credits.some((c) => c.department === 'Directing');
      if (f === 'writing') return credits.some((c) => c.department === 'Writing');
      if (f === 'producing') return credits.some((c) => c.department === 'Producing');
      if (f === 'composing') return credits.some((c) => c.department === 'Composing');
      return false;
    });
  }, [credits]);

  const filteredAndSorted = useMemo(() => {
    const filtered = credits.filter((c) => {
      if (activeFilter === 'all') return true;
      if (activeFilter === 'movies') return c.mediaType === 'movie';
      if (activeFilter === 'series') return c.mediaType === 'series';
      if (activeFilter === 'acting') return c.department === 'Acting';
      if (activeFilter === 'directing') return c.department === 'Directing';
      if (activeFilter === 'writing') return c.department === 'Writing';
      if (activeFilter === 'producing') return c.department === 'Producing';
      if (activeFilter === 'composing') return c.department === 'Composing';
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'latest') return b.year - a.year || b.popularityScore - a.popularityScore;
      if (sortBy === 'oldest') return a.year - b.year;
      if (sortBy === 'highest-rated') {
        return Number.parseFloat(b.imdbScore) - Number.parseFloat(a.imdbScore);
      }
      return b.popularityScore - a.popularityScore;
    });
  }, [credits, activeFilter, sortBy]);

  const visibleCredits = filteredAndSorted.slice(0, visibleCount);
  const hasMore = visibleCount < filteredAndSorted.length;

  if (credits.length === 0) return null;

  return (
    <section className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-1 h-6 w-1 shrink-0 rounded-full bg-gradient-to-b from-[#70E000] to-[#3E414A]"
          />
          <div>
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#101114] dark:text-[#F5F7F5]">
              {copy.profile.filmographyTitle}{' '}
              <span className="font-mono-tabular text-sm font-medium text-[#555E58] dark:text-[#92999A]">
                ({filteredAndSorted.length})
              </span>
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#52555E] dark:text-[#92999A]">
              {copy.profile.filmographySubtitle}
            </p>
          </div>
        </div>

        {/* Sort Selector */}
        <div className="flex items-center gap-2 self-start md:self-auto">
          <AppIcon name="ui.sortDesc" size="xs" className="text-[#555E58] dark:text-[#92999A]" />
          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value as FilmographySort);
              setVisibleCount(PAGE_SIZE);
            }}
            aria-label="Sort filmography"
            className="rounded-xl bg-white dark:bg-[#191D1F] px-3 py-2 text-xs sm:text-sm font-semibold text-[#101114] dark:text-[#F5F7F5] border border-[#191A1F]/15 dark:border-white/10 focus:outline-none focus:border-[#70E000] cursor-pointer"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {copy.filmographySorts[opt]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Filter Bar */}
      {availableFilters.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {availableFilters.map((filterKey) => {
            const active = activeFilter === filterKey;
            return (
              <button
                key={filterKey}
                type="button"
                onClick={() => {
                  setActiveFilter(filterKey);
                  setVisibleCount(PAGE_SIZE);
                }}
                className={`min-h-[36px] px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  active
                    ? 'bg-[#70E000] text-[#101213]'
                    : 'bg-white dark:bg-[#191D1F] text-[#52555E] dark:text-[#92999A] border border-[#191A1F]/12 dark:border-white/[0.08] hover:border-[#70E000]/45 hover:text-[#101114] dark:hover:text-[#F5F7F5]'
                }`}
              >
                {copy.filmographyFilters[filterKey]}
              </button>
            );
          })}
        </div>
      )}

      {/* Filmography Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
        {visibleCredits.map((credit, idx) => {
          const media = CATALOG.find((m) => m.id === credit.movieId);
          if (!media) return null;
          const title = tText(credit.title, language);
          const roleLine = credit.character
            ? `${copy.profile.roleAsPrefix} ${tText(credit.character, language)}`
            : credit.job
            ? tText(credit.job, language)
            : '';
          const genreNames = credit.genres
            .slice(0, 2)
            .map((g) => GENRE_LABELS[g][language])
            .join(' · ');

          return (
            <button
              key={`${credit.movieId}-${credit.department}-${idx}`}
              type="button"
              onClick={() => onOpenDetails(media)}
              className="group flex flex-col overflow-hidden rounded-2xl bg-white dark:bg-[#202426] border border-[#191A1F]/12 dark:border-white/[0.07] text-start shadow-[0_14px_34px_-18px_rgba(0,0,0,0.55)] transition-all duration-300 hover:-translate-y-1 hover:border-[#70E000]/55 cursor-pointer"
            >
              <div className="relative aspect-[2/3] w-full overflow-hidden bg-[#F4F6F5] dark:bg-[#101213]">
                <MediaImage
                  src={credit.poster}
                  alt={title}
                  className="h-full w-full transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101213] via-transparent to-transparent opacity-80"
                />
                <div className="absolute top-2.5 start-2.5 flex items-center gap-1 rounded-lg bg-[#F4F6F5]/82 dark:bg-[#101213]/82 backdrop-blur-md px-2 py-1 text-[11px] font-semibold text-[#141815] dark:text-[#F5F7F5] border border-[#111412]/10 dark:border-white/10">
                  {credit.mediaType === 'series' ? (
                    <AppIcon name="nav.series" size={12} className="text-[#2D6200] dark:text-[#70E000]" />
                  ) : (
                    <AppIcon name="nav.movies" size={12} className="text-[#2D6200] dark:text-[#70E000]" />
                  )}
                  <span>
                    {credit.mediaType === 'series'
                      ? copy.filmographyFilters.series
                      : copy.filmographyFilters.movies}
                  </span>
                </div>
                <div className="absolute top-2.5 end-2.5 inline-flex items-center gap-1 rounded-lg bg-[#F4F6F5]/82 dark:bg-[#101213]/82 backdrop-blur-md px-2 py-1 text-[11px] font-bold font-mono-tabular text-[#2D6200] dark:text-[#70E000] border border-[#111412]/10 dark:border-white/10">
                  <AppIcon name="media.rating" size={12} filled />
                  <span>{credit.imdbScore}</span>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-3.5 gap-2">
                <div>
                  <div className="text-[11px] font-mono-tabular text-[#52555E] dark:text-[#92999A]">
                    {credit.year}
                    {genreNames ? ` · ${genreNames}` : ''}
                  </div>
                  <h3 className="mt-1 text-sm sm:text-base font-bold text-[#101114] dark:text-[#F5F7F5] group-hover:text-[#2D6200] dark:group-hover:text-[#70E000] transition-colors line-clamp-1">
                    {title}
                  </h3>
                </div>

                {roleLine && (
                  <p className="text-xs font-medium text-[#52555E] dark:text-[#92999A] line-clamp-1 pt-1 border-t border-[#191A1F]/10 dark:border-white/[0.06]">
                    {roleLine}
                  </p>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Pagination / Load More */}
      {hasMore && (
        <div className="flex flex-col items-center gap-2 pt-2">
          <p className="text-xs text-[#555E58] dark:text-[#92999A] font-mono-tabular">
            {copy.profile.showingCount} {visibleCredits.length} / {filteredAndSorted.length}
          </p>
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
            className="rounded-xl bg-white dark:bg-[#191D1F] px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#141815] dark:text-[#F5F7F5] border border-[#111412]/10 dark:border-white/10 hover:border-[#70E000] hover:text-[#2D6200] dark:hover:text-[#70E000] transition-colors cursor-pointer"
          >
            {copy.profile.loadMore}
          </button>
        </div>
      )}
    </section>
  );
};
