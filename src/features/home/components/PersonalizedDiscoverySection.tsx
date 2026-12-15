import React from 'react';
import { Compass, RotateCcw } from 'lucide-react';
import { Language, MediaItem, tText } from '../../../types/streaming';
import { ExpandableMovieCard } from '../../../components/MovieCard';
import { CarouselRowSkeleton, useDelayedLoading } from '../../../components/Skeleton';
import { RatingSystemId } from '../../content-rating/models/contentRatingModel';
import { RecommendedMovieItem } from '../../recommendations/models/recommendationModel';
import { HOME_REDESIGN_COPY } from '../utils/homeCopy';
import { EditorialCarouselSection } from './EditorialCarouselSection';

interface PersonalizedDiscoverySectionProps {
  language: Language;
  ratingSystem: RatingSystemId;
  hasTastePreferences: boolean;
  recommendedEntries: RecommendedMovieItem[];
  fallbackItems: MediaItem[];
  watchlist: string[];
  isLoading: boolean;
  error: string | null;
  indexLabel?: string;
  totalSectionsLabel?: string;
  showChapterDivider?: boolean;
  onRetry?: () => void;
  onOpenDetails: (item: MediaItem) => void;
  onPlay: (item: MediaItem) => void;
  onToggleWatchlist: (id: string) => void;
  onOpenSmartDiscovery?: () => void;
}

export const PersonalizedDiscoverySection: React.FC<PersonalizedDiscoverySectionProps> = ({
  language,
  ratingSystem,
  hasTastePreferences,
  recommendedEntries,
  fallbackItems,
  watchlist,
  isLoading,
  error,
  indexLabel = '02',
  totalSectionsLabel,
  showChapterDivider = true,
  onRetry,
  onOpenDetails,
  onPlay,
  onToggleWatchlist,
  onOpenSmartDiscovery,
}) => {
  const copy = HOME_REDESIGN_COPY[language];
  const showSkeleton = useDelayedLoading(isLoading && recommendedEntries.length === 0, 120);

  const isPersonalized = hasTastePreferences && recommendedEntries.length > 0;
  const sectionTitle = isPersonalized ? copy.personalizedTitle : copy.generalDiscoveryTitle;
  const sectionSubtitle = isPersonalized
    ? copy.personalizedSubtitle
    : copy.generalDiscoverySubtitle;

  const normalizedPicks: Array<{
    item: MediaItem;
    explanation: string | null;
  }> =
    recommendedEntries.length > 0
      ? recommendedEntries.map((entry) => ({
          item: entry.movie,
          explanation:
            isPersonalized && !entry.isFallbackDiscovery
              ? tText(entry.explanation.primary, language)
              : null,
        }))
      : fallbackItems.map((item) => ({ item, explanation: null }));

  if (showSkeleton) {
    return (
      <section className="fenzo-shell">
        <CarouselRowSkeleton count={4} variant="standard" showSubtitle />
      </section>
    );
  }

  if (error && normalizedPicks.length === 0) {
    return (
      <section
        id="section-picked-for-you"
        aria-label={sectionTitle}
        className="fenzo-shell scroll-mt-24"
      >
        <div className="grid grid-cols-1 md:grid-cols-[215px_minmax(0,1fr)] lg:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[290px_minmax(0,1fr)] gap-4 md:gap-6 lg:gap-8 items-center">
          <div className="space-y-2.5 md:pe-6 lg:pe-7 md:border-e md:border-black/[0.08] dark:md:border-white/[0.08] text-start">
            <div className="flex items-center gap-2 text-[11px] font-bold">
              <span
                aria-hidden="true"
                className="h-[2px] w-6 rounded-full bg-[#70E000] shadow-[0_0_10px_rgba(112,224,0,0.45)]"
              />
              <span className="font-mono-tabular font-black text-[#4FAD00] dark:text-[#70E000]">
                02
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl lg:text-[27px] font-black tracking-tight text-[#101114] dark:text-[#F5F7F5] text-balance">
              {sectionTitle}
            </h2>
            <p className="text-xs sm:text-[13px] text-[#52555E] dark:text-[#92999A] leading-relaxed">
              {sectionSubtitle}
            </p>
          </div>

          <div className="fenzo-home-surface flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5 text-sm">
            <span className="text-[#52555E] dark:text-[#92999A]">{error}</span>
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex min-h-[38px] items-center gap-2 rounded-xl border border-black/10 dark:border-white/15 px-4 text-xs font-bold text-[#101114] dark:text-[#F5F7F5] hover:border-[#70E000] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {language === 'fa' ? 'تلاش مجدد' : language === 'ar' ? 'إعادة المحاولة' : 'Retry'}
                </span>
              </button>
            )}
          </div>
        </div>
      </section>
    );
  }

  if (normalizedPicks.length === 0) return null;

  return (
    <EditorialCarouselSection
      id="section-picked-for-you"
      indexLabel={indexLabel}
      totalSectionsLabel={totalSectionsLabel}
      showChapterDivider={showChapterDivider}
      tone="personalized"
      title={sectionTitle}
      subtitle={sectionSubtitle}
      items={normalizedPicks}
      language={language}
      loop={false}
      visibleCards={{ base: 2, sm: 3, md: 3, lg: 4, xl: 5, xxl: 6, xxxl: 7 }}
      speed={1}
      actionLabel={onOpenSmartDiscovery ? copy.openDiscoveryCta : undefined}
      actionIcon={
        onOpenSmartDiscovery ? (
          <Compass
            className="h-3.5 w-3.5 text-[#4FAD00] dark:text-[#70E000]"
            aria-hidden="true"
          />
        ) : undefined
      }
      onActionClick={onOpenSmartDiscovery}
      getItemKey={(pick) => `pers-${pick.item.id}`}
      getItemImageUrl={(pick) => pick.item.poster}
      onItemActivate={(pick) => onOpenDetails(pick.item)}
      renderItem={(pick, logicalIndex) => (
        <div className="space-y-2">
          {pick.explanation && (
            <p className="text-[11px] font-semibold text-[#4FAD00] dark:text-[#70E000] truncate px-0.5">
              {pick.explanation}
            </p>
          )}
          <ExpandableMovieCard
            item={pick.item}
            language={language}
            ratingSystem={ratingSystem}
            variant={pick.item.type === 'series' ? 'series' : 'compact'}
            fluid
            loading={logicalIndex < 5 ? 'eager' : 'lazy'}
            isInWatchlist={watchlist.includes(pick.item.id)}
            onOpenDetails={onOpenDetails}
            onPlay={onPlay}
            onToggleWatchlist={onToggleWatchlist}
          />
        </div>
      )}
    />
  );
};
