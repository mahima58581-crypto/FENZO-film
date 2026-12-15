import React from 'react';
import { AlertCircle, EyeOff, Heart, RotateCcw } from 'lucide-react';
import { Language, MediaItem, tText } from '../../../types/streaming';
import { ExpandableMovieCard } from '../../../components/MovieCard';
import {
  InfiniteCinematicCarousel,
  ResponsiveVisibleCards,
} from '../../../components/InfiniteCarousel';
import { CarouselRowSkeleton, useDelayedLoading } from '../../../components/Skeleton';
import { RatingSystemId } from '../../content-rating/models/contentRatingModel';
import { RecommendedMovieItem } from '../models/recommendationModel';
import { RECOMMENDATIONS_COPY } from '../utils/recommendationsCopy';

interface RecommendationCarouselSectionProps {
  id?: string;
  title: string;
  subtitle?: string;
  language: Language;
  items: RecommendedMovieItem[];
  watchlist: string[];
  favoriteMovieIds?: string[];
  ratingSystem?: RatingSystemId;
  emptyMessage?: string;
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  actionSlot?: React.ReactNode;
  visibleCards?: ResponsiveVisibleCards;
  speed?: number;
  onOpenDetails: (item: MediaItem) => void;
  onPlay: (item: MediaItem) => void;
  onToggleWatchlist: (id: string) => void;
  onToggleFavoriteMovie?: (id: string) => void;
  onExcludeMovie?: (id: string) => void;
}

export const RecommendationCarouselSection: React.FC<RecommendationCarouselSectionProps> = ({
  id,
  title,
  subtitle,
  language,
  items,
  watchlist,
  favoriteMovieIds = [],
  ratingSystem = 'US',
  emptyMessage,
  isLoading = false,
  error = null,
  onRetry,
  actionSlot,
  visibleCards = { base: 2.08, sm: 3.1, md: 4.1, lg: 5.2, xl: 5.2 },
  speed = 1,
  onOpenDetails,
  onPlay,
  onToggleWatchlist,
  onToggleFavoriteMovie,
  onExcludeMovie,
}) => {
  const copy = RECOMMENDATIONS_COPY[language];
  const showSkeleton = useDelayedLoading(isLoading && items.length === 0, 110);

  if (isLoading && items.length === 0) {
    return (
      <section id={id} className="relative scroll-mt-20">
        {showSkeleton ? (
          <CarouselRowSkeleton count={6} variant="compact" showSubtitle={Boolean(subtitle)} showAction={Boolean(actionSlot)} />
        ) : (
          <div className="min-h-[300px]" aria-hidden="true" />
        )}
      </section>
    );
  }

  if (error && items.length === 0) {
    return (
      <section id={id} className="relative scroll-mt-20 px-4 sm:px-6 lg:px-10">
        <div className="mb-4 flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="h-5 w-1 rounded-full bg-[#3E414A] dark:bg-[#70E000] shrink-0"
          />
          <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#101114] dark:text-[#F5F5F7] truncate">
            {title}
          </h2>
        </div>
        <div className="fenzo-surface flex flex-wrap items-center justify-between gap-4 rounded-2xl px-5 py-5 text-xs sm:text-sm">
          <div className="flex items-center gap-2.5 text-[#191A1F]/80 dark:text-[#A0A4AB]">
            <AlertCircle className="h-4 w-4 text-[#70E000] shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="fenzo-btn fenzo-btn-secondary min-h-[36px] px-3.5 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{language === 'fa' ? 'تلاش مجدد' : language === 'ar' ? 'إعادة المحاولة' : 'Retry'}</span>
            </button>
          )}
        </div>
      </section>
    );
  }

  return (
    <InfiniteCinematicCarousel
      id={id}
      title={title}
      subtitle={subtitle}
      items={items}
      language={language}
      visibleCards={visibleCards}
      speed={speed}
      actionSlot={actionSlot}
      className="fenzo-loaded-reveal"
      getItemKey={(rec) => rec.movie.id}
      getItemImageUrl={(rec) => rec.movie.poster}
      onItemActivate={(rec) => onOpenDetails(rec.movie)}
      emptySlot={
        <div className="px-4 sm:px-6 lg:px-10">
          <div className="fenzo-surface rounded-2xl px-5 py-6 text-xs sm:text-sm text-[#9D9FA8]">
            {emptyMessage || copy.sections.emptySection}
          </div>
        </div>
      }
      renderItem={(rec) => {
        const isFavorited = favoriteMovieIds.includes(rec.movie.id);
        return (
          <div className="flex flex-col w-full">
            <ExpandableMovieCard
              item={rec.movie}
              language={language}
              ratingSystem={ratingSystem}
              variant={rec.movie.type === 'series' ? 'series' : 'compact'}
              fluid
              isInWatchlist={watchlist.includes(rec.movie.id)}
              onOpenDetails={onOpenDetails}
              onPlay={onPlay}
              onToggleWatchlist={onToggleWatchlist}
            />
            <p className="mt-1.5 text-[11px] leading-snug text-[#9D9FA8] line-clamp-2">
              {tText(rec.explanation.primary, language)}
            </p>

            {(onToggleFavoriteMovie || onExcludeMovie) && (
              <div className="mt-2 flex items-center gap-2 text-[11px]">
                {onToggleFavoriteMovie && (
                  <button
                    type="button"
                    aria-pressed={isFavorited}
                    onClick={() => onToggleFavoriteMovie(rec.movie.id)}
                    className={`fenzo-btn fenzo-btn-chip min-h-[28px] px-2.5 text-[11px] ${
                      isFavorited ? 'is-active' : ''
                    }`}
                  >
                    <Heart
                      className={`h-3 w-3 ${isFavorited ? 'fill-current text-[#70E000]' : ''}`}
                      aria-hidden="true"
                    />
                    <span>
                      {isFavorited ? copy.actions.favoritedMovie : copy.actions.favoriteMovie}
                    </span>
                  </button>
                )}

                {onExcludeMovie && (
                  <button
                    type="button"
                    onClick={() => onExcludeMovie(rec.movie.id)}
                    className="fenzo-btn fenzo-btn-ghost min-h-[28px] px-2 text-[11px]"
                  >
                    <EyeOff className="h-3 w-3" aria-hidden="true" />
                    <span>{copy.actions.notForMe}</span>
                  </button>
                )}
              </div>
            )}
          </div>
        );
      }}
    />
  );
};
