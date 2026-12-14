import React, { useMemo } from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';
import {
  GenreId,
  Language,
  MediaItem,
  tText,
  UserAccount,
  WatchProgress,
} from '../types/streaming';
import { HeroSection } from './hero/HeroSection';
import { ScrollReveal } from './ScrollReveal';
import { MagneticButton } from './ui/MagneticButton';
import { HomepageSkeleton, useDelayedLoading } from './Skeleton';
import { RatingSystemId } from '../features/content-rating/models/contentRatingModel';
import { RecommendationSectionsBundle } from '../features/recommendations/models/recommendationModel';
import { SeriesFollowState } from '../features/notifications/models/notificationModel';
import { ContinueWatchingSection } from '../features/home/components/ContinueWatchingSection';
import { PersonalizedDiscoverySection } from '../features/home/components/PersonalizedDiscoverySection';
import { TrendingNowSection } from '../features/home/components/TrendingNowSection';
import { OriginalsSpotlightSection } from '../features/home/components/OriginalsSpotlightSection';
import {
  HiddenGemsEditorialSection,
  HomeMediaShelf,
} from '../features/home/components/HomeMediaShelf';
import { GenreDiscoverySection } from '../features/home/components/GenreDiscoverySection';
import { UpcomingReleasesSection } from '../features/home/components/UpcomingReleasesSection';
import { CastDirectorsSpotlightSection } from '../features/home/components/CastDirectorsSpotlightSection';
import { HomeCollectionsEntrySection } from '../features/home/components/HomeCollectionsEntrySection';
import { buildHomepageCuration } from '../features/home/utils/homeCuration';
import { HOME_REDESIGN_COPY } from '../features/home/utils/homeCopy';
import '../features/home/styles/home.css';

interface HomeScreenProps {
  catalog: MediaItem[];
  language: Language;
  watchlist: string[];
  progressMap: Record<string, WatchProgress>;
  account: UserAccount;
  ratingSystem?: RatingSystemId;
  recommendationBundle?: RecommendationSectionsBundle | null;
  hasTastePreferences?: boolean;
  favoriteMovieIds?: string[];
  followedSeriesMap?: Record<string, SeriesFollowState>;
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  recommendationsLoading?: boolean;
  recommendationsError?: string | null;
  onRetryRecommendations?: () => void;
  onOpenDetails: (item: MediaItem) => void;
  onPlay: (item: MediaItem) => void;
  onPlayTrailer?: (item: MediaItem) => void;
  onToggleWatchlist: (id: string) => void;
  onToggleFavoriteMovie?: (id: string) => void;
  onExcludeMovie?: (id: string) => void;
  onRemoveFromProgress?: (mediaId: string) => void;
  onFollowSeries?: (media: MediaItem) => void;
  onUnfollowSeries?: (id: string) => void;
  onSelectGenre: (genre: GenreId) => void;
  onSelectCollection?: (routeSlug: string) => void;
  onOpenLibrary: () => void;
  onOpenMovies?: () => void;
  onOpenSeries: () => void;
  onOpenSmartDiscovery?: () => void;
  onOpenExplore?: () => void;
  onOpenCastExplorer?: () => void;
  onOpenPersonProfile?: (personId: string) => void;
  onOpenReleaseCalendar?: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  catalog,
  language,
  watchlist,
  progressMap,
  ratingSystem = 'US',
  recommendationBundle = null,
  hasTastePreferences = false,
  followedSeriesMap = {},
  isLoading = false,
  error = null,
  onRetry,
  recommendationsLoading = false,
  recommendationsError = null,
  onRetryRecommendations,
  onOpenDetails,
  onPlay,
  onToggleWatchlist,
  onRemoveFromProgress,
  onFollowSeries,
  onUnfollowSeries,
  onSelectGenre,
  onSelectCollection,
  onOpenLibrary,
  onOpenMovies,
  onOpenSeries,
  onOpenSmartDiscovery,
  onOpenCastExplorer,
  onOpenPersonProfile,
  onOpenReleaseCalendar,
}) => {
  const copy = HOME_REDESIGN_COPY[language];
  const showHomepageSkeleton = useDelayedLoading(Boolean(isLoading) && catalog.length === 0, 100);

  const curated = useMemo(
    () =>
      buildHomepageCuration({
        catalog,
        progressMap,
        recommendationBundle,
        ratingSystem,
        language,
      }),
    [catalog, progressMap, recommendationBundle, ratingSystem, language]
  );

  if (showHomepageSkeleton) {
    return <HomepageSkeleton />;
  }

  if (isLoading && catalog.length === 0) {
    return <div className="min-h-screen bg-[#F5F5F7] dark:bg-transparent" aria-busy="true" />;
  }

  if (error && catalog.length === 0) {
    const errorTitle =
      language === 'fa'
        ? 'خطا در بارگذاری صفحه اصلی'
        : language === 'ar'
        ? 'تعذر تحميل الصفحة الرئيسية'
        : 'Unable to load FENZO catalog';
    const retryText =
      language === 'fa' ? 'تلاش مجدد' : language === 'ar' ? 'إعادة المحاولة' : 'Try Again';

    return (
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-20">
        <div className="fenzo-surface mx-auto max-w-lg rounded-3xl p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#3E414A]/15 dark:bg-[#202329] text-[#70E000] ring-1 ring-white/10">
            <AlertCircle className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-[#101114] dark:text-[#F5F5F7]">{errorTitle}</h2>
          <p className="mt-2 text-sm text-[#191A1F]/75 dark:text-[#9D9FA8]">{error}</p>
          {onRetry && (
            <MagneticButton
              variant="custom"
              magneticStrength="strong"
              onClick={onRetry}
              className="fenzo-btn fenzo-btn-primary mt-6 min-h-[42px] px-5 text-xs sm:text-sm"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>{retryText}</span>
            </MagneticButton>
          )}
        </div>
      </div>
    );
  }

  const becauseWatchedSubtitle = curated.becauseWatched
    ? `${copy.becauseWatchedPrefix} ${tText(curated.becauseWatched.anchor.title, language)}${
        curated.becauseWatched.reasonLabel ? ` · ${curated.becauseWatched.reasonLabel}` : ''
      }`
    : undefined;

  return (
    <div className="pb-24 md:pb-16 bg-[#F5F5F7] dark:bg-transparent fenzo-loaded-reveal">
      {/* EXISTING HERO SECTION — PRESERVED PIXEL-FOR-PIXEL */}
      <HeroSection
        catalog={catalog}
        language={language}
        ratingSystem={ratingSystem}
        onPlay={onPlay}
        onOpenDetails={onOpenDetails}
      />

      {/* REDESIGNED HOMEPAGE CONTENT BELOW HERO */}
      <div className="fenzo-home-body space-y-14 sm:space-y-16">
        {/* SECTION 01 — CONTINUE WATCHING */}
        {curated.continueItems.length > 0 && (
          <ScrollReveal distance="sm">
            <ContinueWatchingSection
              language={language}
              entries={curated.continueItems}
              onPlay={onPlay}
              onOpenDetails={onOpenDetails}
              onRemoveFromProgress={onRemoveFromProgress}
            />
          </ScrollReveal>
        )}

        {/* SECTION 02 — PERSONALIZED FOR YOU (or Clearly Labeled Curated Discovery) */}
        <ScrollReveal distance="sm">
          <div className={curated.continueItems.length === 0 ? 'pt-8 sm:pt-10' : ''}>
            <PersonalizedDiscoverySection
              language={language}
              ratingSystem={ratingSystem}
              hasTastePreferences={hasTastePreferences}
              recommendedEntries={curated.personalizedItems}
              fallbackItems={curated.fallbackDiscoveryItems}
              watchlist={watchlist}
              isLoading={recommendationsLoading}
              error={recommendationsError}
              onRetry={onRetryRecommendations}
              onOpenDetails={onOpenDetails}
              onPlay={onPlay}
              onToggleWatchlist={onToggleWatchlist}
              onOpenSmartDiscovery={onOpenSmartDiscovery}
            />
          </div>
        </ScrollReveal>

        {/* SECTION 03 — TRENDING NOW */}
        {curated.trendingItems.length > 0 && (
          <ScrollReveal>
            <TrendingNowSection
              language={language}
              items={curated.trendingItems}
              watchlist={watchlist}
              ratingSystem={ratingSystem}
              onOpenDetails={onOpenDetails}
              onPlay={onPlay}
              onToggleWatchlist={onToggleWatchlist}
            />
          </ScrollReveal>
        )}

        {/* SECTION 04 — NEW RELEASES */}
        {curated.newReleasesItems.length > 0 && (
          <ScrollReveal>
            <HomeMediaShelf
              id="section-latest-releases"
              indexLabel="04"
              title={copy.newReleasesTitle}
              subtitle={copy.newReleasesSubtitle}
              items={curated.newReleasesItems}
              language={language}
              watchlist={watchlist}
              ratingSystem={ratingSystem}
              badge="new"
              onOpenDetails={onOpenDetails}
              onPlay={onPlay}
              onToggleWatchlist={onToggleWatchlist}
            />
          </ScrollReveal>
        )}

        {/* SECTION 05 — FENZO ORIGINALS & EXCLUSIVES */}
        {curated.exclusiveItems.length > 0 && (
          <ScrollReveal>
            <OriginalsSpotlightSection
              language={language}
              items={curated.exclusiveItems}
              watchlist={watchlist}
              onPlay={onPlay}
              onOpenDetails={onOpenDetails}
              onToggleWatchlist={onToggleWatchlist}
            />
          </ScrollReveal>
        )}

        {/* SECTION 06 — POPULAR MOVIES */}
        {curated.popularMovies.length > 0 && (
          <ScrollReveal>
            <HomeMediaShelf
              id="section-popular-movies"
              indexLabel="06"
              title={copy.popularMoviesTitle}
              subtitle={copy.popularMoviesSubtitle}
              items={curated.popularMovies}
              language={language}
              watchlist={watchlist}
              ratingSystem={ratingSystem}
              actionLabel={copy.viewAllMovies}
              onActionClick={onOpenMovies ?? onOpenLibrary}
              onOpenDetails={onOpenDetails}
              onPlay={onPlay}
              onToggleWatchlist={onToggleWatchlist}
            />
          </ScrollReveal>
        )}

        {/* SECTION 07 — POPULAR SERIES */}
        {curated.popularSeries.length > 0 && (
          <ScrollReveal>
            <HomeMediaShelf
              id="section-popular-series"
              indexLabel="07"
              title={copy.popularSeriesTitle}
              subtitle={copy.popularSeriesSubtitle}
              items={curated.popularSeries}
              language={language}
              watchlist={watchlist}
              ratingSystem={ratingSystem}
              cardVariant="series"
              visibleCards={{ base: 1.92, sm: 2.85, md: 3.6, lg: 4.5, xl: 4.75 }}
              actionLabel={copy.viewAllSeries}
              onActionClick={onOpenSeries}
              onOpenDetails={onOpenDetails}
              onPlay={onPlay}
              onToggleWatchlist={onToggleWatchlist}
            />
          </ScrollReveal>
        )}

        {/* SECTION 08 — BECAUSE YOU WATCHED */}
        {curated.becauseWatched && curated.becauseWatched.items.length > 0 && (
          <ScrollReveal>
            <HomeMediaShelf
              id="section-because-watched"
              indexLabel="08"
              title={copy.becauseWatchedTitle}
              subtitle={becauseWatchedSubtitle}
              items={curated.becauseWatched.items}
              language={language}
              watchlist={watchlist}
              ratingSystem={ratingSystem}
              onOpenDetails={onOpenDetails}
              onPlay={onPlay}
              onToggleWatchlist={onToggleWatchlist}
            />
          </ScrollReveal>
        )}

        {/* SECTION 09 — EXPLORE BY GENRE */}
        {curated.genreCategories.length > 0 && (
          <ScrollReveal>
            <GenreDiscoverySection
              language={language}
              genres={curated.genreCategories}
              onSelectGenre={onSelectGenre}
              onOpenAllGenres={onOpenLibrary}
            />
          </ScrollReveal>
        )}

        {/* SECTION 10 — TOP RATED */}
        {curated.topRatedItems.length > 0 && (
          <ScrollReveal>
            <HomeMediaShelf
              id="section-top-rated"
              indexLabel="10"
              title={copy.topRatedTitle}
              subtitle={copy.topRatedSubtitle}
              items={curated.topRatedItems}
              language={language}
              watchlist={watchlist}
              ratingSystem={ratingSystem}
              onOpenDetails={onOpenDetails}
              onPlay={onPlay}
              onToggleWatchlist={onToggleWatchlist}
            />
          </ScrollReveal>
        )}

        {/* SECTION 11 — HIDDEN GEMS */}
        {curated.hiddenGemsItems.length > 0 && (
          <ScrollReveal>
            <HiddenGemsEditorialSection
              language={language}
              items={curated.hiddenGemsItems}
              watchlist={watchlist}
              ratingSystem={ratingSystem}
              onOpenDetails={onOpenDetails}
              onPlay={onPlay}
              onToggleWatchlist={onToggleWatchlist}
            />
          </ScrollReveal>
        )}

        {/* SECTION 12 — UPCOMING RELEASES (Renders strictly when verified dates exist) */}
        <UpcomingReleasesSection
          language={language}
          catalog={catalog}
          followedSeriesMap={followedSeriesMap}
          onFollowSeries={onFollowSeries}
          onUnfollowSeries={onUnfollowSeries}
          onOpenDetails={onOpenDetails}
          onOpenReleaseCalendar={onOpenReleaseCalendar}
        />

        {/* SECTION 13 — CAST & DIRECTORS SPOTLIGHT */}
        <ScrollReveal>
          <CastDirectorsSpotlightSection
            language={language}
            catalog={catalog}
            watchlist={watchlist}
            onOpenPersonProfile={onOpenPersonProfile}
            onOpenCastExplorer={onOpenCastExplorer}
            onOpenDetails={onOpenDetails}
          />
        </ScrollReveal>

        {/* SECTION 14 — FENZO COLLECTIONS */}
        {curated.curatedCollections.length > 0 && (
          <ScrollReveal>
            <HomeCollectionsEntrySection
              language={language}
              collections={curated.curatedCollections}
              onSelectCollection={(slug) =>
                onSelectCollection ? onSelectCollection(slug) : onOpenLibrary()
              }
              onOpenAllCollections={onOpenLibrary}
            />
          </ScrollReveal>
        )}
      </div>
    </div>
  );
};
