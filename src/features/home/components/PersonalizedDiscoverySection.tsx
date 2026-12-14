import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  Compass,
  Play,
  RotateCcw,
  Star,
} from 'lucide-react';
import { GENRE_LABELS } from '../../../i18n/translations';
import { isRtlLanguage, Language, MediaItem, tText } from '../../../types/streaming';
import { MediaImage } from '../../../components/MediaImage';
import { ExpandableMovieCard } from '../../../components/MovieCard';
import { InfiniteCinematicCarousel } from '../../../components/InfiniteCarousel';
import { CarouselRowSkeleton, useDelayedLoading } from '../../../components/Skeleton';
import { RatingSystemId } from '../../content-rating/models/contentRatingModel';
import { RecommendedMovieItem } from '../../recommendations/models/recommendationModel';
import { HOME_REDESIGN_COPY } from '../utils/homeCopy';
import { HomeSectionHeader } from './HomeSectionHeader';

interface PersonalizedDiscoverySectionProps {
  language: Language;
  ratingSystem: RatingSystemId;
  hasTastePreferences: boolean;
  recommendedEntries: RecommendedMovieItem[];
  fallbackItems: MediaItem[];
  watchlist: string[];
  isLoading: boolean;
  error: string | null;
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
  onRetry,
  onOpenDetails,
  onPlay,
  onToggleWatchlist,
  onOpenSmartDiscovery,
}) => {
  const copy = HOME_REDESIGN_COPY[language];
  const isRtl = isRtlLanguage(language);
  const DirectionalArrow = isRtl ? ArrowLeft : ArrowRight;
  const showSkeleton = useDelayedLoading(isLoading && recommendedEntries.length === 0, 120);

  const isPersonalized = hasTastePreferences && recommendedEntries.length > 0;
  const sectionTitle = isPersonalized ? copy.personalizedTitle : copy.generalDiscoveryTitle;
  const sectionSubtitle = isPersonalized
    ? copy.personalizedSubtitle
    : copy.generalDiscoverySubtitle;

  // Build unified normalized list without fabricating personalization claims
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

  const leadPick = normalizedPicks[0];
  const secondaryPicks = normalizedPicks.slice(1, 3);
  const carouselPicks = normalizedPicks.slice(3);

  if (showSkeleton) {
    return (
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <CarouselRowSkeleton count={5} variant="standard" showSubtitle />
      </section>
    );
  }

  if (error && normalizedPicks.length === 0) {
    return (
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <HomeSectionHeader indexLabel="02" title={sectionTitle} subtitle={sectionSubtitle} />
        <div className="fenzo-home-surface flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5 text-sm">
          <span className="text-[#52555E] dark:text-[#92999A]">{error}</span>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-xl border border-black/10 dark:border-white/15 px-4 text-xs font-bold text-[#101114] dark:text-[#F5F7F5] hover:border-[#70E000] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Retry</span>
            </button>
          )}
        </div>
      </section>
    );
  }

  if (!leadPick) return null;

  const leadTitle = tText(leadPick.item.title, language);
  const leadGenres = leadPick.item.genres
    .slice(0, 3)
    .map((g) => GENRE_LABELS[g][language])
    .join(' / ');
  const isLeadSaved = watchlist.includes(leadPick.item.id);

  return (
    <section
      id="section-picked-for-you"
      aria-labelledby="home-personalized-heading"
      className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 space-y-8 scroll-mt-24"
    >
      <HomeSectionHeader
        id="home-personalized-heading"
        indexLabel="02"
        title={sectionTitle}
        subtitle={sectionSubtitle}
        actionSlot={
          onOpenSmartDiscovery && (
            <button
              type="button"
              onClick={onOpenSmartDiscovery}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-[11px] border border-black/10 dark:border-white/14 bg-white/80 dark:bg-[#181C1E] px-4 text-xs font-bold text-[#101114] dark:text-[#F5F7F5] hover:border-[#70E000]/65 hover:text-[#4FAD00] dark:hover:text-[#70E000] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Compass className="h-3.5 w-3.5 text-[#4FAD00] dark:text-[#70E000]" aria-hidden="true" />
              <span>{copy.openDiscoveryCta}</span>
              <DirectionalArrow className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )
        }
      />

      {/* Editorial Asymmetric Composition: Lead Spotlight + Paired Picks */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Primary Lead Card (7 cols) */}
        <article className="fenzo-home-card fenzo-home-surface lg:col-span-7 rounded-[22px] overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-12 h-full items-stretch">
            <button
              type="button"
              onClick={() => onOpenDetails(leadPick.item)}
              className="group relative md:col-span-6 min-h-[220px] md:min-h-[290px] overflow-hidden bg-[#0B0D0E] text-start cursor-pointer"
            >
              <MediaImage
                src={leadPick.item.backdrop || leadPick.item.poster}
                alt={leadTitle}
                loading="lazy"
                className="h-full w-full [&_img]:object-cover transition-transform duration-700 group-hover:scale-[1.05]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0B0D0E]/75 via-transparent to-transparent"
              />
            </button>

            <div className="md:col-span-6 p-5 sm:p-6 flex flex-col justify-between gap-5 text-start">
              <div className="space-y-2.5">
                {leadPick.explanation && (
                  <p className="text-xs font-semibold text-[#4FAD00] dark:text-[#70E000] line-clamp-2">
                    {leadPick.explanation}
                  </p>
                )}

                <h3 className="text-xl sm:text-2xl font-black tracking-tight text-[#101114] dark:text-[#F5F7F5] text-balance">
                  {leadTitle}
                </h3>

                <div className="flex flex-wrap items-center gap-2 text-xs text-[#52555E] dark:text-[#92999A]">
                  <span className="inline-flex items-center gap-1 font-mono-tabular font-bold text-[#101114] dark:text-[#F5F7F5]">
                    <Star className="h-3.5 w-3.5 fill-[#70E000] text-[#70E000]" aria-hidden="true" />
                    {leadPick.item.imdbScore}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">{leadPick.item.year}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {leadPick.item.type === 'series' ? copy.seriesLabel : copy.movieLabel}
                  </span>
                  {leadGenres && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{leadGenres}</span>
                    </>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-[#52555E] dark:text-[#92999A] line-clamp-3 leading-relaxed">
                  {tText(leadPick.item.synopsis, language)}
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onPlay(leadPick.item)}
                  className="fenzo-home-cta inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-[12px] px-4 text-xs sm:text-sm font-black cursor-pointer whitespace-nowrap"
                >
                  <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                  <span>{copy.watchAction}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenDetails(leadPick.item)}
                  className="inline-flex min-h-[42px] items-center justify-center rounded-[12px] border border-black/10 dark:border-white/14 px-3.5 text-xs font-bold text-[#101114] dark:text-[#F5F7F5] hover:border-[#70E000]/60 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {copy.detailsAction}
                </button>
                <button
                  type="button"
                  onClick={() => onToggleWatchlist(leadPick.item.id)}
                  aria-pressed={isLeadSaved}
                  aria-label={isLeadSaved ? copy.inWatchlist : copy.addWatchlist}
                  className={`flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[12px] border transition-colors cursor-pointer ${
                    isLeadSaved
                      ? 'border-[#70E000] bg-[#70E000]/15 text-[#4FAD00] dark:text-[#70E000]'
                      : 'border-black/10 dark:border-white/14 text-[#52555E] dark:text-[#92999A] hover:border-[#70E000]/60'
                  }`}
                >
                  {isLeadSaved ? (
                    <Check className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Bookmark className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </article>

        {/* Secondary Editorial Stack (5 cols) */}
        {secondaryPicks.length > 0 && (
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
            {secondaryPicks.map(({ item, explanation }) => {
              const title = tText(item.title, language);
              const saved = watchlist.includes(item.id);
              const genres = item.genres
                .slice(0, 2)
                .map((g) => GENRE_LABELS[g][language])
                .join(' / ');

              return (
                <article
                  key={`sec-pick-${item.id}`}
                  className="fenzo-home-card fenzo-home-surface group flex items-center gap-4 rounded-[18px] p-3.5 text-start"
                >
                  <button
                    type="button"
                    onClick={() => onOpenDetails(item)}
                    className="relative h-28 w-20 sm:w-24 shrink-0 overflow-hidden rounded-[12px] bg-[#0B0D0E] cursor-pointer"
                  >
                    <MediaImage
                      src={item.poster}
                      alt={title}
                      loading="lazy"
                      className="h-full w-full [&_img]:object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </button>

                  <div className="min-w-0 flex-1 space-y-1.5">
                    {explanation && (
                      <p className="text-[11px] font-semibold text-[#4FAD00] dark:text-[#70E000] truncate">
                        {explanation}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={() => onOpenDetails(item)}
                      className="block w-full text-start text-sm sm:text-base font-extrabold text-[#101114] dark:text-[#F5F7F5] hover:text-[#4FAD00] dark:hover:text-[#70E000] transition-colors truncate cursor-pointer"
                    >
                      {title}
                    </button>
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#52555E] dark:text-[#92999A]">
                      <span className="inline-flex items-center gap-1 font-mono-tabular font-semibold text-[#101114] dark:text-[#F5F7F5]">
                        <Star className="h-3 w-3 fill-[#70E000] text-[#70E000]" aria-hidden="true" />
                        {item.imdbScore}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">{item.year}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{genres}</span>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onPlay(item)}
                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-[9px] bg-[#70E000] px-3 text-[11px] font-black text-[#0B0D0E] hover:bg-[#7ef20c] transition-colors cursor-pointer"
                      >
                        <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                        <span>{copy.watchAction}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleWatchlist(item.id)}
                        aria-pressed={saved}
                        aria-label={saved ? copy.inWatchlist : copy.addWatchlist}
                        className={`flex h-[34px] w-[34px] items-center justify-center rounded-[9px] border transition-colors cursor-pointer ${
                          saved
                            ? 'border-[#70E000] bg-[#70E000]/15 text-[#4FAD00] dark:text-[#70E000]'
                            : 'border-black/10 dark:border-white/14 text-[#52555E] dark:text-[#92999A]'
                        }`}
                      >
                        {saved ? <Check className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Supporting Curated Carousel Strip */}
      {carouselPicks.length >= 2 && (
        <InfiniteCinematicCarousel
          title={isPersonalized ? copy.personalizedTitle : copy.generalDiscoveryTitle}
          items={carouselPicks.map((p) => p.item)}
          language={language}
          visibleCards={{ base: 2.08, sm: 3.1, md: 4, lg: 5, xl: 5 }}
          speed={1}
          headerContainerClassName="px-0"
          trackPaddingClassName="px-0"
          getItemKey={(item) => `pers-${item.id}`}
          onItemActivate={onOpenDetails}
          renderItem={(item) => (
            <ExpandableMovieCard
              item={item}
              language={language}
              ratingSystem={ratingSystem}
              variant={item.type === 'series' ? 'series' : 'standard'}
              fluid
              isInWatchlist={watchlist.includes(item.id)}
              onOpenDetails={onOpenDetails}
              onPlay={onPlay}
              onToggleWatchlist={onToggleWatchlist}
            />
          )}
        />
      )}
    </section>
  );
};
