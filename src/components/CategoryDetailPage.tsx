import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { AlertCircle, ArrowLeft, ArrowRight, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { Language, MediaItem } from '../types/streaming';
import { UI_COPY } from '../i18n/translations';
import { MediaImage } from './MediaImage';
import { PosterCard } from './PosterCard';
import { CarouselRow } from './CarouselRow';
import { CategoryPageSkeleton, useDelayedLoading } from './Skeleton';
import { RatingSystemId } from '../features/content-rating/models/contentRatingModel';
import { MagneticButton } from './ui/MagneticButton';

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
  ratingSystem?: RatingSystemId;
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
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
  ratingSystem = 'US',
  isLoading = false,
  error = null,
  onRetry,
  onBack,
  onOpenDetails,
  onPlay,
  onToggleWatchlist,
}) => {
  const copy = UI_COPY[language].categories;
  const prefersReducedMotion = useReducedMotion();
  const showSkeleton = useDelayedLoading(Boolean(isLoading) && items.length === 0, 100);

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

  if (showSkeleton) {
    return <CategoryPageSkeleton mode="detail" />;
  }

  if (isLoading && items.length === 0) {
    return <div className="min-h-screen bg-[#F5F5F7] dark:bg-transparent" aria-busy="true" />;
  }

  if (error && items.length === 0) {
    const errorTitle =
      language === 'fa'
        ? 'خطا در بارگذاری این دسته‌بندی'
        : language === 'ar'
        ? 'تعذر تحميل هذا التصنيف'
        : 'Unable to load category';
    const retryLabel =
      language === 'fa' ? 'تلاش مجدد' : language === 'ar' ? 'إعادة المحاولة' : 'Try Again';

    return (
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-20">
        <div className="fenzo-surface mx-auto max-w-lg rounded-3xl p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#3E414A]/15 dark:bg-[#202329] text-[#70E000] ring-1 ring-white/10">
            <AlertCircle className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-[#101114] dark:text-[#F5F5F7]">{errorTitle}</h2>
          <p className="mt-2 text-sm text-[#191A1F]/75 dark:text-[#9D9FA8]">{error}</p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <MagneticButton
              type="button"
              variant="custom"
              magneticStrength="medium"
              onClick={onBack}
              className="fenzo-btn fenzo-btn-secondary min-h-[42px] px-4 text-xs sm:text-sm"
            >
              {copy.backToCategories}
            </MagneticButton>
            {onRetry && (
              <MagneticButton
                type="button"
                variant="custom"
                magneticStrength="strong"
                onClick={onRetry}
                className="fenzo-btn fenzo-btn-primary min-h-[42px] px-5 text-xs sm:text-sm"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>{retryLabel}</span>
              </MagneticButton>
            )}
          </div>
        </div>
      </div>
    );
  }

  const displayedItems = filteredAndSorted.slice(0, visibleCount);
  const hasMore = visibleCount < filteredAndSorted.length;

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className="pb-28 md:pb-16 fenzo-loaded-reveal"
    >
      {/* Cinematic Category Banner Header */}
      <section className="relative overflow-hidden border-b border-[#9D9FA8]/22 bg-[#101114]">
        <MediaImage
          src={artwork}
          alt={title}
          loading="eager"
          className="absolute inset-0 h-full w-full opacity-45"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#191A1F] via-[#191A1F]/82 to-[#101114]/72"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 end-16 h-64 w-64 rounded-full bg-[#3E414A]/22 blur-3xl"
        />

        <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 pt-8 pb-10 sm:py-12">
          <MagneticButton
            type="button"
            variant="custom"
            magneticStrength="subtle"
            onClick={onBack}
            className="fenzo-btn fenzo-btn-secondary fenzo-btn-on-dark min-h-[44px] px-4 py-2 text-sm font-medium"
          >
            {isRtl ? (
              <ArrowRight className="h-4 w-4" />
            ) : (
              <ArrowLeft className="h-4 w-4" />
            )}
            <span>{copy.backToCategories}</span>
          </MagneticButton>

          <div className="mt-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-3xl">
              <div className="flex items-center gap-2 text-xs font-mono-tabular text-[#70E000]">
                <span>{items.length}</span>
                <span>{copy.titlesCount}</span>
              </div>
              <h1 className="mt-1.5 text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#F5F5F7]">
                {title}
              </h1>
              <p className="mt-2.5 text-sm sm:text-base text-[#9D9FA8] leading-relaxed">
                {description}
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] pt-8 space-y-10">
        {/* Horizontal Carousels for Trending & Newest */}
        {trendingItems.length > 0 && (
          <CarouselRow
            title={copy.trendingInCategory}
            language={language}
            visibleCards={{ base: 2.08, sm: 3.1, md: 4, lg: 5, xl: 5 }}
            speed={1.05}
          >
            {trendingItems.map((item) => (
              <PosterCard
                key={`cat-trend-${item.id}`}
                item={item}
                language={language}
                ratingSystem={ratingSystem}
                fluid
                isInWatchlist={watchlist.includes(item.id)}
                onOpenDetails={onOpenDetails}
                onPlay={onPlay}
                onToggleWatchlist={onToggleWatchlist}
              />
            ))}
          </CarouselRow>
        )}

        {newestItems.length > 1 && (
          <CarouselRow
            title={copy.newestInCategory}
            language={language}
            visibleCards={{ base: 2.08, sm: 3.1, md: 4, lg: 5, xl: 5 }}
            speed={1}
          >
            {newestItems.map((item) => (
              <PosterCard
                key={`cat-new-${item.id}`}
                item={item}
                language={language}
                ratingSystem={ratingSystem}
                fluid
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
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#F5F5F7] dark:bg-[#191A1F]/85 p-3.5 sm:p-4 ring-1 ring-[#9D9FA8]/25">
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'all', label: copy.filterAll },
                  { id: 'movie', label: copy.filterMovies },
                  { id: 'series', label: copy.filterSeries },
                ] as const
              ).map((tab) => (
                <MagneticButton
                  key={tab.id}
                  type="button"
                  variant="custom"
                  magneticStrength="subtle"
                  maxOffset={3}
                  aria-pressed={typeFilter === tab.id}
                  onClick={() => {
                    setTypeFilter(tab.id);
                    setVisibleCount(PAGE_SIZE);
                  }}
                  className={`fenzo-btn fenzo-btn-chip min-h-[40px] px-4 py-1.5 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 ${
                    typeFilter === tab.id ? 'is-active' : ''
                  }`}
                >
                  {tab.label}
                </MagneticButton>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs text-[#191A1F]/75 dark:text-[#9D9FA8] me-1">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#3E414A] dark:text-[#70E000]" />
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
                <MagneticButton
                  key={opt.id}
                  type="button"
                  variant="custom"
                  magneticStrength="subtle"
                  maxOffset={3}
                  aria-pressed={sortBy === opt.id}
                  onClick={() => setSortBy(opt.id)}
                  className={`fenzo-btn fenzo-btn-chip min-h-[38px] px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                    sortBy === opt.id ? 'is-active' : ''
                  }`}
                >
                  {opt.label}
                </MagneticButton>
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
                    ratingSystem={ratingSystem}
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
                  <MagneticButton
                    type="button"
                    variant="custom"
                    magneticStrength="strong"
                    onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                    className="fenzo-btn fenzo-btn-primary min-h-[46px] px-7 py-2.5 text-sm"
                  >
                    {copy.loadMore}
                  </MagneticButton>
                </div>
              )}
            </>
          ) : (
            <div className="mt-12 rounded-2xl bg-[#F5F5F7] dark:bg-[#191A1F]/80 ring-1 ring-[#9D9FA8]/25 p-10 text-center">
              <p className="text-sm text-[#191A1F]/75 dark:text-[#9D9FA8]">{copy.emptyCategory}</p>
            </div>
          )}
        </section>
      </div>
    </motion.div>
  );
};
