import React, { useEffect, useMemo, useState } from 'react';
import { AppIcon } from './icons';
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
import { ReleaseRecord } from '../features/release-calendar/models/releaseModel';
import { releaseDataService } from '../features/release-calendar/services/releaseDataService';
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
  const [upcomingRecords, setUpcomingRecords] = useState<ReleaseRecord[]>([]);

  useEffect(() => {
    let active = true;
    void releaseDataService
      .getAllReleases()
      .then((records) => {
        if (!active) return;
        const verifiedUpcoming = records.filter(
          (r) =>
            (r.status === 'upcoming' || r.status === 'today') &&
            Boolean(r.releaseDate)
        );
        setUpcomingRecords(verifiedUpcoming.slice(0, 8));
      })
      .catch(() => {
        if (active) setUpcomingRecords([]);
      });
    return () => {
      active = false;
    };
  }, [catalog]);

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
      <div className="fenzo-shell py-20">
        <div className="fenzo-surface mx-auto max-w-lg rounded-3xl p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#3E414A]/15 dark:bg-[#202329] text-[#2D6200] dark:text-[#70E000] ring-1 ring-[#111412]/10 dark:ring-white/10">
            <AppIcon name="ui.error" size="xl" />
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
              <AppIcon name="ui.reset" size="xs" />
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

  const hasContinue = curated.continueItems.length > 0;
  const hasBecauseWatched = Boolean(curated.becauseWatched && curated.becauseWatched.items.length > 0);
  const hasUpcoming = upcomingRecords.length > 0;

  const totalChaptersCount =
    (hasContinue ? 1 : 0) +
    1 + // Personalized / Discovery
    (curated.trendingItems.length > 0 ? 1 : 0) +
    (curated.trendingMovies.length > 0 ? 1 : 0) +
    (curated.trendingSeries.length > 0 ? 1 : 0) +
    (curated.newReleasesItems.length > 0 ? 1 : 0) +
    (curated.exclusiveItems.length > 0 ? 1 : 0) +
    (curated.popularMovies.length > 0 ? 1 : 0) +
    (curated.popularSeries.length > 0 ? 1 : 0) +
    (curated.classicMovies.length > 0 ? 1 : 0) +
    (hasBecauseWatched ? 1 : 0) +
    (curated.genreCategories.length > 0 ? 1 : 0) +
    (curated.topRatedItems.length > 0 ? 1 : 0) +
    (curated.hiddenGemsItems.length > 0 ? 1 : 0) +
    (hasUpcoming ? 1 : 0) +
    1 + // Cast & Directors Spotlight
    (curated.curatedCollections.length > 0 ? 1 : 0);

  const totalSectionsLabel = String(totalChaptersCount).padStart(2, '0');
  let chapterCounter = 0;
  const nextChapter = () => String(++chapterCounter).padStart(2, '0');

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
      <div className="fenzo-home-body space-y-6 sm:space-y-7 lg:space-y-8">
        {/* CONTINUE WATCHING */}
        {hasContinue && (
          <ScrollReveal distance="sm">
            <ContinueWatchingSection
              language={language}
              entries={curated.continueItems}
              indexLabel={nextChapter()}
              totalSectionsLabel={totalSectionsLabel}
              showChapterDivider={false}
              onPlay={onPlay}
              onOpenDetails={onOpenDetails}
              onRemoveFromProgress={onRemoveFromProgress}
            />
          </ScrollReveal>
        )}

        {/* PERSONALIZED FOR YOU (or Curated Discovery) */}
        <ScrollReveal distance="sm">
          <div className={!hasContinue ? 'pt-5 sm:pt-6' : ''}>
            <PersonalizedDiscoverySection
              language={language}
              ratingSystem={ratingSystem}
              hasTastePreferences={hasTastePreferences}
              recommendedEntries={curated.personalizedItems}
              fallbackItems={curated.fallbackDiscoveryItems}
              watchlist={watchlist}
              isLoading={recommendationsLoading}
              error={recommendationsError}
              indexLabel={nextChapter()}
              totalSectionsLabel={totalSectionsLabel}
              showChapterDivider={false}
              onRetry={onRetryRecommendations}
              onOpenDetails={onOpenDetails}
              onPlay={onPlay}
              onToggleWatchlist={onToggleWatchlist}
              onOpenSmartDiscovery={onOpenSmartDiscovery}
            />
          </div>
        </ScrollReveal>

        {/* TRENDING NOW */}
        {curated.trendingItems.length > 0 && (
          <ScrollReveal>
            <TrendingNowSection
              language={language}
              items={curated.trendingItems}
              watchlist={watchlist}
              ratingSystem={ratingSystem}
              indexLabel={nextChapter()}
              totalSectionsLabel={totalSectionsLabel}
              onOpenDetails={onOpenDetails}
              onPlay={onPlay}
              onToggleWatchlist={onToggleWatchlist}
            />
          </ScrollReveal>
        )}

        {/* TRENDING MOVIES */}
        {curated.trendingMovies.length > 0 && (
          <ScrollReveal>
            <HomeMediaShelf
              id="section-trending-movies"
              indexLabel={nextChapter()}
              totalSectionsLabel={totalSectionsLabel}
              showChapterDivider={false}
              showSignature={false}
              showCount={false}
              tone="editorial"
              title={copy.trendingMoviesTitle}
              subtitle={copy.trendingMoviesSubtitle}
              items={curated.trendingMovies}
              language={language}
              watchlist={watchlist}
              ratingSystem={ratingSystem}
              badge="trending"
              actionLabel={copy.viewAllMovies}
              onActionClick={onOpenMovies ?? onOpenLibrary}
              onOpenDetails={onOpenDetails}
              onPlay={onPlay}
              onToggleWatchlist={onToggleWatchlist}
            />
          </ScrollReveal>
        )}

        {/* TRENDING SERIES */}
        {curated.trendingSeries.length > 0 && (
          <ScrollReveal>
            <HomeMediaShelf
              id="section-trending-series"
              indexLabel={nextChapter()}
              totalSectionsLabel={totalSectionsLabel}
              showChapterDivider={false}
              showSignature={false}
              showCount={false}
              tone="series"
              title={copy.trendingSeriesTitle}
              subtitle={copy.trendingSeriesSubtitle}
              items={curated.trendingSeries}
              language={language}
              watchlist={watchlist}
              ratingSystem={ratingSystem}
              cardVariant="series"
              badge="trending"
              actionLabel={copy.viewAllSeries}
              onActionClick={onOpenSeries}
              onOpenDetails={onOpenDetails}
              onPlay={onPlay}
              onToggleWatchlist={onToggleWatchlist}
            />
          </ScrollReveal>
        )}

        {/* NEW RELEASES */}
        {curated.newReleasesItems.length > 0 && (
          <ScrollReveal>
            <HomeMediaShelf
              id="section-latest-releases"
              indexLabel={nextChapter()}
              totalSectionsLabel={totalSectionsLabel}
              showChapterDivider={false}
              showSignature={false}
              showCount={false}
              tone="releases"
              title={copy.newReleasesTitle}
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

        {/* FENZO ORIGINALS & EXCLUSIVES */}
        {curated.exclusiveItems.length > 0 && (
          <ScrollReveal>
            <OriginalsSpotlightSection
              language={language}
              items={curated.exclusiveItems}
              watchlist={watchlist}
              indexLabel={nextChapter()}
              totalSectionsLabel={totalSectionsLabel}
              onPlay={onPlay}
              onOpenDetails={onOpenDetails}
              onToggleWatchlist={onToggleWatchlist}
            />
          </ScrollReveal>
        )}

        {/* POPULAR MOVIES */}
        {curated.popularMovies.length > 0 && (
          <ScrollReveal>
            <HomeMediaShelf
              id="section-popular-movies"
              indexLabel={nextChapter()}
              totalSectionsLabel={totalSectionsLabel}
              showChapterDivider={false}
              showSignature={false}
              showCount={false}
              tone="editorial"
              title={copy.popularMoviesTitle}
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

        {/* POPULAR SERIES */}
        {curated.popularSeries.length > 0 && (
          <ScrollReveal>
            <HomeMediaShelf
              id="section-popular-series"
              indexLabel={nextChapter()}
              totalSectionsLabel={totalSectionsLabel}
              showChapterDivider={false}
              showSignature={false}
              showCount={false}
              tone="series"
              title={copy.popularSeriesTitle}
              subtitle={copy.popularSeriesSubtitle}
              items={curated.popularSeries}
              language={language}
              watchlist={watchlist}
              ratingSystem={ratingSystem}
              cardVariant="series"
              visibleCards={{ base: 2, sm: 3, md: 3, lg: 4, xl: 5, xxl: 6, xxxl: 7 }}
              actionLabel={copy.viewAllSeries}
              onActionClick={onOpenSeries}
              onOpenDetails={onOpenDetails}
              onPlay={onPlay}
              onToggleWatchlist={onToggleWatchlist}
            />
          </ScrollReveal>
        )}

        {/* CLASSIC MOVIES */}
        {curated.classicMovies.length > 0 && (
          <ScrollReveal>
            <HomeMediaShelf
              id="section-classic-movies"
              indexLabel={nextChapter()}
              totalSectionsLabel={totalSectionsLabel}
              showChapterDivider={false}
              showSignature={false}
              showCount={false}
              tone="editorial"
              title={copy.classicMoviesTitle}
              subtitle={copy.classicMoviesSubtitle}
              items={curated.classicMovies}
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

        {/* BECAUSE YOU WATCHED */}
        {hasBecauseWatched && curated.becauseWatched && (
          <ScrollReveal>
            <HomeMediaShelf
              id="section-because-watched"
              indexLabel={nextChapter()}
              totalSectionsLabel={totalSectionsLabel}
              showChapterDivider={false}
              showSignature={false}
              showCount={false}
              tone="editorial"
              title={copy.becauseWatchedTitle}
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

        {/* EXPLORE BY GENRE */}
        {curated.genreCategories.length > 0 && (
          <ScrollReveal>
            <GenreDiscoverySection
              language={language}
              genres={curated.genreCategories}
              indexLabel={nextChapter()}
              totalSectionsLabel={totalSectionsLabel}
              onSelectGenre={onSelectGenre}
              onOpenAllGenres={onOpenLibrary}
            />
          </ScrollReveal>
        )}

        {/* TOP RATED */}
        {curated.topRatedItems.length > 0 && (
          <ScrollReveal>
            <HomeMediaShelf
              id="section-top-rated"
              indexLabel={nextChapter()}
              totalSectionsLabel={totalSectionsLabel}
              showChapterDivider={false}
              showSignature={false}
              showCount={false}
              tone="topRated"
              title={copy.topRatedTitle}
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

        {/* HIDDEN GEMS */}
        {curated.hiddenGemsItems.length > 0 && (
          <ScrollReveal>
            <HiddenGemsEditorialSection
              language={language}
              items={curated.hiddenGemsItems}
              watchlist={watchlist}
              ratingSystem={ratingSystem}
              indexLabel={nextChapter()}
              totalSectionsLabel={totalSectionsLabel}
              onOpenDetails={onOpenDetails}
              onPlay={onPlay}
              onToggleWatchlist={onToggleWatchlist}
            />
          </ScrollReveal>
        )}

        {/* UPCOMING RELEASES (Renders strictly when verified dates exist) */}
        {hasUpcoming && (
          <UpcomingReleasesSection
            language={language}
            catalog={catalog}
            followedSeriesMap={followedSeriesMap}
            prefetchedRecords={upcomingRecords}
            indexLabel={nextChapter()}
            totalSectionsLabel={totalSectionsLabel}
            onFollowSeries={onFollowSeries}
            onUnfollowSeries={onUnfollowSeries}
            onOpenDetails={onOpenDetails}
            onOpenReleaseCalendar={onOpenReleaseCalendar}
          />
        )}

        {/* CAST & DIRECTORS SPOTLIGHT */}
        <ScrollReveal>
          <CastDirectorsSpotlightSection
            language={language}
            catalog={catalog}
            watchlist={watchlist}
            indexLabel={nextChapter()}
            totalSectionsLabel={totalSectionsLabel}
            onOpenPersonProfile={onOpenPersonProfile}
            onOpenCastExplorer={onOpenCastExplorer}
            onOpenDetails={onOpenDetails}
          />
        </ScrollReveal>

        {/* FENZO COLLECTIONS */}
        {curated.curatedCollections.length > 0 && (
          <ScrollReveal>
            <HomeCollectionsEntrySection
              language={language}
              collections={curated.curatedCollections}
              indexLabel={nextChapter()}
              totalSectionsLabel={totalSectionsLabel}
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
