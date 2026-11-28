import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, SlidersHorizontal } from 'lucide-react';
import { Language, MediaItem } from '../types/streaming';
import { UI_COPY } from '../i18n/translations';
import { MediaImage } from './MediaImage';
import { PosterCard } from './PosterCard';
import { CarouselRow } from './CarouselRow';

export type CategorySortOption = 'trending' | 'newest' | 'rating';
export type CategoryTypeFilter = 'all' | 'movie' | 'series';

interface CategoryDetailPageProps {
  title: string;
  description: string;
  artwork: string;
  items: MediaItem[];
  language: Language;
  isRtl: boolean;
  watchlist: string[];
  onBack: () => void;
  onOpenDetails: (item: MediaItem) => void;
  onPlay: (item: MediaItem) => void;
  onToggleWatchlist: (id: string) => void;
}

const PAGE_SIZE = 10;

export const CategoryDetailPage: React.FC<CategoryDetailPageProps> = ({
  title,
  description,
  artwork,
  items,
  language,
  isRtl,
  watchlist,
  onBack,
  onOpenDetails,
  onPlay,
  onToggleWatchlist,
}) => {
  const copy = UI_COPY[language].categories;
  const prefersReducedMotion = useReducedMotion();

  const [typeFilter, setTypeFilter] = useState<CategoryTypeFilter>('all');
  const [sortBy, setSortBy] = useState<CategorySortOption>('trending');
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);

  const trendingItems = useMemo(
    () => items.filter((m) => m.trending || m.featured || m.isExclusive),
    [items]
  );

  const newestItems = useMemo(
    () => [...items].sort((a, b) => b.year - a.year || Number(b.imdbScore) - Number(a.imdbScore)),
    [items]
  );

  const filteredAndSorted = useMemo(() => {
    const typeFiltered =
      typeFilter === 'all' ? items : items.filter((item) => item.type === typeFilter);

    return [...typeFiltered].sort((a, b) => {
      if (sortBy === 'newest') {
        return b.year - a.year || Number(b.imdbScore) - Number(a.imdbScore);
      }
      if (sortBy === 'rating') {
        return Number(b.imdbScore) - Number(a.imdbScore) || b.year - a.year;
      }
      const scoreA = (a.trending ? 4 : 0) + (a.featured ? 2 : 0) + Number(a.imdbScore) * 0.1;
      const scoreB = (b.trending ? 4 : 0) + (b.featured ? 2 : 0) + Number(b.imdbScore) * 0.1;
      return scoreB - scoreA;
    });
  }, [items, typeFilter, sortBy]);

  const displayedItems = filteredAndSorted.slice(0, visibleCount);
  const hasMore = visibleCount < filteredAndSorted.length;

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className="pb-28 md:pb-16"
    >
      {/* Cinematic Category Banner Header */}
      <section className="relative overflow-hidden border-b border-[#12366A] bg-[#050B16]">
        <MediaImage
          src={artwork}
          alt={title}
          loading="eager"
          className="absolute inset-0 h-full w-full opacity-45"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#081A38] via-[#081A38]/82 to-[#050B16]/70"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 end-16 h-64 w-64 rounded-full bg-[#FFD000]/14 blur-3xl"
        />

        <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 pt-8 pb-10 sm:py-12">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#050B16]/80 hover:bg-[#FFD000] text-sm font-medium text-[#F8FAFC] hover:text-[#081A38] ring-1 ring-[#12366A] hover:ring-[#FFEB38] backdrop-blur-md transition-colors cursor-pointer"
          >
            {isRtl ? <ArrowRight className="h-4 w-4" /> : <ArrowLeft className="h-4 w-4" />}
            <span>{copy.backToCategories}</span>
          </button>

          <div className="mt-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-3xl">
              <div className="flex items-center gap-2 text-xs font-mono-tabular text-[#FFD000]">
                <span>{items.length}</span>
                <span>{copy.titlesCount}</span>
              </div>
              <h1
                className="mt-1.5 text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#F8FAFC]"
                style={{ textWrap: 'balance' }}
              >
                {title}
              </h1>
              <p className="mt-2.5 text-sm sm:text-base text-[#A9B6CA] leading-relaxed">
                {description}
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] pt-8 space-y-10">
        {/* Horizontal Carousels for Trending & Newest */}
        {trendingItems.length > 0 && (
          <CarouselRow title={copy.trendingInCategory} language={language}>
            {trendingItems.map((item) => (
              <PosterCard
                key={`cat-trend-${item.id}`}
                item={item}
                language={language}
                isInWatchlist={watchlist.includes(item.id)}
                onOpenDetails={onOpenDetails}
                onPlay={onPlay}
                onToggleWatchlist={onToggleWatchlist}
              />
            ))}
          </CarouselRow>
        )}

        {newestItems.length > 1 && (
          <CarouselRow title={copy.newestInCategory} language={language}>
            {newestItems.map((item) => (
              <PosterCard
                key={`cat-new-${item.id}`}
                item={item}
                language={language}
                isInWatchlist={watchlist.includes(item.id)}
                onOpenDetails={onOpenDetails}
                onPlay={onPlay}
                onToggleWatchlist={onToggleWatchlist}
              />
            ))}
          </CarouselRow>
        )}

        {/* Filter, Sort & Paginated Catalog Grid */}
        <section className="px-4 sm:px-6 lg:px-10">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#050B16]/85 p-3.5 sm:p-4 ring-1 ring-[#12366A]/85">
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'all', label: copy.filterAll },
                  { id: 'movie', label: copy.filterMovies },
                  { id: 'series', label: copy.filterSeries },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setTypeFilter(tab.id);
                    setVisibleCount(PAGE_SIZE);
                  }}
                  className={`min-h-[40px] px-4 py-1.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    typeFilter === tab.id
                      ? 'bg-[#FFD000] text-[#081A38]'
                      : 'bg-[#081A38] text-[#A9B6CA] hover:text-[#F8FAFC] hover:bg-[#12366A] ring-1 ring-[#12366A]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs text-[#A9B6CA] me-1">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#FFD000]" />
                <span className="font-mono-tabular">
                  {copy.showingOf} {displayedItems.length} / {filteredAndSorted.length}
                </span>
              </span>

              {(
                [
                  { id: 'trending', label: copy.sortTrending },
                  { id: 'newest', label: copy.sortNewest },
                  { id: 'rating', label: copy.sortTopRated },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSortBy(opt.id)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    sortBy === opt.id
                      ? 'bg-[#12366A] text-[#FFD000] ring-1 ring-[#FFD000]/65'
                      : 'bg-transparent text-[#A9B6CA] hover:text-[#F8FAFC] hover:bg-[#12366A]/45'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {displayedItems.length > 0 ? (
            <>
              <div className="mt-7 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5 sm:gap-6">
                {displayedItems.map((item) => (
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

              {hasMore && (
                <div className="mt-10 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                    className="min-h-[46px] px-7 py-2.5 rounded-xl bg-gradient-to-r from-[#FFD000] to-[#FFEB38] hover:brightness-105 text-sm font-bold text-[#081A38] shadow-[0_10px_28px_-6px_rgba(255,208,0,0.4)] transition-all cursor-pointer"
                  >
                    {copy.loadMore}
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="mt-12 rounded-2xl bg-[#050B16]/75 ring-1 ring-[#12366A] p-10 text-center">
              <p className="text-sm text-[#A9B6CA]">{copy.emptyCategory}</p>
            </div>
          )}
        </section>
      </div>
    </motion.div>
  );
};
