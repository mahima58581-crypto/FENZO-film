import React from 'react';
import { AppIcon } from './icons';
import { Language, MediaItem } from '../types/streaming';
import { UI_COPY } from '../i18n/translations';
import { PosterCard } from './PosterCard';
import { useDelayedLoading, WatchlistSkeleton } from './Skeleton';
import { RatingSystemId } from '../features/content-rating/models/contentRatingModel';
import { MagneticButton } from './ui/MagneticButton';

interface WatchlistScreenProps {
  catalog: MediaItem[];
  watchlist: string[];
  language: Language;
  ratingSystem?: RatingSystemId;
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  onOpenDetails: (item: MediaItem) => void;
  onPlay: (item: MediaItem) => void;
  onToggleWatchlist: (id: string) => void;
  onExploreHome: () => void;
}

export const WatchlistScreen: React.FC<WatchlistScreenProps> = ({
  catalog,
  watchlist,
  language,
  ratingSystem = 'US',
  isLoading = false,
  error = null,
  onRetry,
  onOpenDetails,
  onPlay,
  onToggleWatchlist,
  onExploreHome,
}) => {
  const copy = UI_COPY[language].watchlist;
  const savedItems = catalog.filter((item) => watchlist.includes(item.id));
  const showSkeleton = useDelayedLoading(Boolean(isLoading) && savedItems.length === 0, 100);

  if (showSkeleton) {
    return <WatchlistSkeleton />;
  }

  if (isLoading && savedItems.length === 0) {
    return <div className="min-h-[60vh]" aria-busy="true" />;
  }

  if (error && savedItems.length === 0) {
    const errorTitle =
      language === 'fa'
        ? 'خطا در بارگذاری لیست تماشا'
        : language === 'ar'
        ? 'تعذر تحميل قائمة المشاهدة'
        : 'Unable to load watchlist';
    const retryLabel =
      language === 'fa' ? 'تلاش مجدد' : language === 'ar' ? 'إعادة المحاولة' : 'Try Again';

    return (
      <div className="fenzo-shell py-20">
        <div className="fenzo-surface mx-auto max-w-lg rounded-3xl p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#3E414A]/15 dark:bg-[#202329] text-[#2D6200] dark:text-[#70E000] ring-1 ring-[#111412]/10 dark:ring-white/10">
            <AppIcon name="ui.error" size="xl" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-[#101114] dark:text-[#F5F5F7]">{errorTitle}</h2>
          <p className="mt-2 text-sm text-[#191A1F]/75 dark:text-[#9D9FA8]">{error}</p>
          {onRetry && (
            <MagneticButton
              type="button"
              variant="custom"
              magneticStrength="strong"
              onClick={onRetry}
              className="fenzo-btn fenzo-btn-primary mt-6 min-h-[42px] px-5 text-xs sm:text-sm"
            >
              <AppIcon name="ui.reset" size="xs" />
              <span>{retryLabel}</span>
            </MagneticButton>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="fenzo-shell pt-8 pb-28 md:pb-16 fenzo-loaded-reveal">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#9D9FA8]/22 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#101114] dark:text-[#F5F5F7]">{copy.title}</h1>
          <p className="mt-1.5 text-sm text-[#191A1F]/75 dark:text-[#9D9FA8]">{copy.subtitle}</p>
        </div>
        <span className="text-sm text-[#3E414A] dark:text-[#70E000] font-bold font-mono-tabular">
          {savedItems.length} {UI_COPY[language].categories.titlesCount}
        </span>
      </div>

      {savedItems.length === 0 ? (
        <div className="fenzo-surface mt-16 flex flex-col items-center justify-center rounded-3xl px-6 py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#3E414A]/12 dark:bg-[#191A1F] text-[#3E414A] dark:text-[#70E000] ring-1 ring-[#9D9FA8]/30">
            <AppIcon name="media.watchlist" size="xl" />
          </div>
          <h2 className="mt-5 text-lg font-bold text-[#101114] dark:text-[#F5F5F7]">{copy.emptyTitle}</h2>
          <p className="mt-2 max-w-md text-sm text-[#191A1F]/75 dark:text-[#9D9FA8]">{copy.emptySubtitle}</p>
          <MagneticButton
            type="button"
            variant="custom"
            magneticStrength="strong"
            onClick={onExploreHome}
            className="fenzo-btn fenzo-btn-primary mt-6 min-h-[44px] px-6 py-2.5 text-sm"
          >
            <AppIcon name="nav.explore" size="xs" />
            <span>{copy.exploreCinema}</span>
          </MagneticButton>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5 sm:gap-6">
          {savedItems.map((item) => (
            <div key={item.id} className="flex flex-col">
              <PosterCard
                item={item}
                language={language}
                ratingSystem={ratingSystem}
                fluid
                isInWatchlist={true}
                onOpenDetails={onOpenDetails}
                onPlay={onPlay}
                onToggleWatchlist={onToggleWatchlist}
              />
              <MagneticButton
                type="button"
                variant="custom"
                magneticStrength="subtle"
                onClick={() => onToggleWatchlist(item.id)}
                className="fenzo-btn fenzo-btn-ghost mt-2 self-start min-h-[34px] px-2.5 text-xs"
              >
                <AppIcon name="ui.trash" size="xs" />
                <span>{copy.remove}</span>
              </MagneticButton>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
