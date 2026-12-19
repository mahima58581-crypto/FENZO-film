import React, { useCallback, useEffect, useState } from 'react';
import { AppIcon } from '../../../components/icons';
import {
  Episode,
  Language,
  MediaItem,
  tText,
  UserAccount,
  WatchProgress,
} from '../../../types/streaming';
import { MediaImage } from '../../../components/MediaImage';
import { ScrollReveal } from '../../../components/ScrollReveal';
import { MovieDetailsSkeleton, useDelayedLoading } from '../../../components/Skeleton';
import { CastCarousel } from '../../cast/components/CastCarousel';
import { CrewList } from '../../cast/components/CrewList';
import { PersonDetailsModal } from '../../cast/components/PersonDetailsModal';
import { RatingSystemId } from '../../content-rating/models/contentRatingModel';
import { DownloadQualityModal } from '../../downloads/components/DownloadQualityModal';
import { SeriesSeasonDownloadsBar } from '../../downloads/components/SeriesSeasonDownloadsPanel';
import {
  ActiveTransferMetrics,
  DownloadRecord,
  LicensedMediaVersion,
} from '../../downloads/models/downloadModels';
import { SeriesFollowState } from '../../notifications/models/notificationModel';
import { RatingsReviewsSection } from '../../ratings-reviews/components/RatingsReviewsSection';
import { RecommendationCarouselSection } from '../../recommendations/components/RecommendationCarouselSection';
import { useRecommendations } from '../../recommendations/hooks/useRecommendations';
import { RECOMMENDATIONS_COPY } from '../../recommendations/utils/recommendationsCopy';
import { MovieHeroSection } from '../components/MovieHeroSection';
import { MovieInformationSection } from '../components/MovieInformationSection';
import { MovieStorySection } from '../components/MovieStorySection';
import { TechnicalSpecsSection } from '../components/TechnicalSpecsSection';
import { TrailerModal } from '../components/TrailerModal';
import { useMovieDetail } from '../hooks/useMovieDetail';
import { MOVIE_DETAIL_COPY } from '../utils/movieDetailCopy';
import { MovieSoundtracksSection } from '../../soundtracks/components/MovieSoundtracksSection';
import { SoundTrackAlbum, SoundTrackTrack } from '../../soundtracks/models/soundtrackModel';

export interface MovieDetailPageProps {
  movieIdOrSlug: string;
  catalog: MediaItem[];
  language: Language;
  account: UserAccount;
  watchlist: string[];
  watchHistoryIds: string[];
  progressMap: Record<string, WatchProgress>;
  ratingSystem: RatingSystemId;
  ratingRevision?: number;
  isFavoriteMovie?: boolean;
  seriesFollowState?: SeriesFollowState;
  onChangeRatingSystem: (systemId: RatingSystemId) => void;
  onFollowSeries: (media: MediaItem) => void;
  onUnfollowSeries: (mediaId: string) => void;
  onToggleSeriesAlerts: (media: MediaItem) => void;
  onToggleFavoriteMovie?: (id: string) => void;
  onExcludeMovie?: (id: string) => void;
  onRatingChanged?: (movieId: string, score: number | null) => void;
  onBack: () => void;
  onGoHome: () => void;
  onOpenSearch?: () => void;
  onPlay: (item: MediaItem, episode?: Episode, seasonNumber?: number, isTrailer?: boolean) => void;
  onOpenDetails: (item: MediaItem) => void;
  onToggleWatchlist: (id: string) => void;
  onShowToast?: (message: string) => void;
  downloadRecords?: DownloadRecord[];
  downloadMetricsMap?: Record<string, ActiveTransferMetrics>;
  onStartDownload?: (params: {
    media: MediaItem;
    episode?: Episode;
    seasonNumber?: number;
    version: LicensedMediaVersion;
  }) => Promise<unknown> | void;
  onStartSeasonDownload?: (params: {
    media: MediaItem;
    seasonNumber: number;
    episodes: Episode[];
  }) => Promise<unknown> | void;
  onPauseDownload?: (id: string) => void;
  onResumeDownload?: (id: string) => void;
  onCancelDownload?: (id: string) => void;
  onCancelMultipleDownloads?: (ids: string[]) => Promise<void> | void;
  onRetryDownload?: (id: string) => void;
  onDeleteDownload?: (id: string) => void;
  onPlayOffline?: (record: DownloadRecord) => void;
  onOpenDownloadsPage?: () => void;
  onOpenMembershipPage?: () => void;
  onWatchTogether?: (media: MediaItem, episodeId?: string, seasonNumber?: number) => void;
  onOpenSoundtrackAlbum?: (album: SoundTrackAlbum) => void;
  onPlaySoundtrackTrack?: (album: SoundTrackAlbum, track: SoundTrackTrack) => void;
  onSelectPerson?: (personId: string) => void;
  onOpenCastExplorer?: () => void;
}

export const MovieDetailPage: React.FC<MovieDetailPageProps> = ({
  movieIdOrSlug,
  catalog,
  language,
  account,
  watchlist,
  watchHistoryIds,
  progressMap,
  ratingSystem,
  ratingRevision = 0,
  isFavoriteMovie = false,
  seriesFollowState,
  onChangeRatingSystem,
  onFollowSeries,
  onUnfollowSeries,
  onToggleSeriesAlerts,
  onToggleFavoriteMovie,
  onExcludeMovie,
  onRatingChanged,
  onBack,
  onGoHome,
  onOpenSearch,
  onPlay,
  onOpenDetails,
  onToggleWatchlist,
  onShowToast,
  downloadRecords = [],
  downloadMetricsMap = {},
  onStartDownload,
  onStartSeasonDownload,
  onPauseDownload,
  onResumeDownload,
  onCancelDownload,
  onCancelMultipleDownloads,
  onRetryDownload,
  onDeleteDownload,
  onPlayOffline,
  onOpenDownloadsPage,
  onOpenMembershipPage,
  onWatchTogether,
  onOpenSoundtrackAlbum,
  onPlaySoundtrackTrack,
  onSelectPerson,
  onOpenCastExplorer,
}) => {
  const copy = MOVIE_DETAIL_COPY[language];
  const recsCopy = RECOMMENDATIONS_COPY[language];
  const [selectedSeasonIdx, setSelectedSeasonIdx] = useState(0);
  const [selectedPersonId, setSelectedPersonId] = useState<string | null>(null);
  const [trailerModalOpen, setTrailerModalOpen] = useState(false);
  const [downloadTarget, setDownloadTarget] = useState<{
    episode?: Episode;
    seasonNumber?: number;
  } | null>(null);

  const { movie, loading, notFound, error, reload } = useMovieDetail({
    movieIdOrSlug,
    language,
    ratingSystem,
    ratingRevision,
  });

  useEffect(() => {
    setSelectedSeasonIdx(0);
    setSelectedPersonId(null);
    setTrailerModalOpen(false);
    setDownloadTarget(null);
  }, [movieIdOrSlug]);

  const userId = account.isSignedIn ? account.email || 'active-member' : 'guest-viewer';

  const {
    sections: recSections,
    explicitPrefs,
    loading: recsLoading,
    error: recsError,
    refresh: refreshRecs,
    toggleFavoriteMovie: localToggleFavorite,
    excludeMovie: localExcludeMovie,
  } = useRecommendations({
    userId,
    catalog,
    watchlistIds: watchlist,
    watchHistoryIds,
    progressMap,
    anchorMovieId: movie?.id,
    ratingRevision,
  });

  const showDetailSkeleton = useDelayedLoading(loading && !movie, 100);

  const handleShareMovie = useCallback(async () => {
    if (!movie) return;
    const localizedTitle = tText(movie.title, language);
    const shareUrl = `${window.location.origin}/movie/${movie.slug}`;

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `${localizedTitle} — FENZO`,
          text: movie.tagline ? tText(movie.tagline, language) : undefined,
          url: shareUrl,
        });
        return;
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return;
      }
    }

    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        onShowToast?.(copy.hero.linkCopiedToast);
        return;
      }
    } catch {
      // Clipboard fallback below
    }

    onShowToast?.(copy.hero.shareFailedToast);
  }, [movie, language, copy.hero.linkCopiedToast, copy.hero.shareFailedToast, onShowToast]);

  // 1. Loading State (avoid skeleton flash on ultra-fast local reads)
  if (loading && !movie) {
    if (!showDetailSkeleton) {
      return <div aria-busy="true" className="min-h-[85vh] bg-[#F5F5F7] dark:bg-[#17191D]" />;
    }
    return <MovieDetailsSkeleton />;
  }

  // 2. Error State
  if (error) {
    return (
      <div className="min-h-[75vh] bg-[#F5F5F7] dark:bg-[#101114] flex items-center justify-center px-4 py-16">
        <div className="fenzo-surface max-w-md w-full rounded-2xl p-7 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#3E414A]/12 dark:bg-[#101114] text-[#3E414A] dark:text-[#70E000] border border-[#9D9FA8]/30 dark:border-[#9D9FA8]/25">
            <AppIcon name="ui.error" size="xl" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-[#101114] dark:text-[#F5F5F7]">
            {copy.states.errorTitle}
          </h1>
          <p className="mt-2 text-sm text-[#191A1F]/75 dark:text-[#9D9FA8] leading-relaxed">
            {error || copy.states.errorDesc}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => void reload()}
              className="fenzo-btn fenzo-btn-primary min-h-[44px] px-5 py-2 text-sm"
            >
              <AppIcon name="ui.reset" size="xs" />
              <span>{copy.states.retry}</span>
            </button>
            <button
              type="button"
              onClick={onGoHome}
              className="fenzo-btn fenzo-btn-secondary min-h-[44px] px-5 py-2 text-sm"
            >
              <AppIcon name="nav.home" size="xs" />
              <span>{copy.states.backToHome}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 3. Unknown Movie State (/movie/non-existent-slug)
  if (notFound || !movie) {
    return (
      <div className="min-h-[75vh] bg-[#F5F5F7] dark:bg-[#101114] flex items-center justify-center px-4 py-16">
        <div className="fenzo-surface max-w-lg w-full rounded-2xl p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#3E414A]/12 dark:bg-[#101114] text-[#3E414A] dark:text-[#70E000] border border-[#9D9FA8]/30 dark:border-[#9D9FA8]/25">
            <AppIcon name="nav.movies" size="xl" />
          </div>
          <h1 className="mt-5 text-2xl font-bold text-[#101114] dark:text-[#F5F5F7]">
            {copy.states.notFoundTitle}
          </h1>
          <p className="mt-2.5 text-sm text-[#191A1F]/75 dark:text-[#9D9FA8] leading-relaxed">
            {copy.states.notFoundDesc}
          </p>
          <p className="mt-3 text-xs font-mono-tabular text-[#191A1F]/70 dark:text-[#9D9FA8]">
            /movie/{movieIdOrSlug}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onGoHome}
              className="fenzo-btn fenzo-btn-primary min-h-[44px] px-5 py-2.5 text-sm"
            >
              <AppIcon name="nav.home" size="xs" />
              <span>{copy.states.backToHome}</span>
            </button>
            {onOpenSearch && (
              <button
                type="button"
                onClick={onOpenSearch}
                className="fenzo-btn fenzo-btn-secondary min-h-[44px] px-5 py-2.5 text-sm"
              >
                <AppIcon name="nav.search" size="xs" stateMotion="search" />
                <span>{copy.states.searchCatalog}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const effectiveFavorites = explicitPrefs?.favoriteMovieIds ?? [];
  const effectiveIsFavorite = isFavoriteMovie || effectiveFavorites.includes(movie.id);
  const isInWatchlist = watchlist.includes(movie.id);
  const itemProgress = progressMap[movie.id];
  const seasons = movie.seasons;
  const activeSeason = seasons[selectedSeasonIdx];
  const similarItems = recSections?.similarMovies ?? [];
  const localizedTitle = tText(movie.title, language);

  const heroDownloadRecord =
    movie.type === 'series' && seasons[0]?.episodes?.[0]
      ? downloadRecords.find(
          (r) => r.mediaId === movie.id && r.episodeId === seasons[0].episodes[0].id
        )
      : downloadRecords.find((r) => r.mediaId === movie.id && !r.episodeId);

  return (
    <article className="w-full pb-24 md:pb-16 bg-[#F5F5F7] dark:bg-[#101114] transition-colors">
      {/* 1. Immersive Full-Width Cinematic Hero */}
      <MovieHeroSection
        movie={movie}
        language={language}
        account={account}
        ratingSystem={ratingSystem}
        isInWatchlist={isInWatchlist}
        isFavorite={effectiveIsFavorite}
        itemProgress={itemProgress}
        seriesFollowState={seriesFollowState}
        downloadRecord={heroDownloadRecord}
        onBack={onBack}
        onPlayNow={(episode, seasonNumber) =>
          onPlay(movie.sourceMedia, episode, seasonNumber, false)
        }
        onOpenTrailer={() => setTrailerModalOpen(true)}
        onToggleWatchlist={() => onToggleWatchlist(movie.id)}
        onToggleFavorite={() =>
          onToggleFavoriteMovie
            ? onToggleFavoriteMovie(movie.id)
            : void localToggleFavorite(movie.id)
        }
        onShare={() => void handleShareMovie()}
        onFollowSeries={onFollowSeries}
        onUnfollowSeries={onUnfollowSeries}
        onToggleSeriesAlerts={onToggleSeriesAlerts}
        onRequestDownloadModal={
          onStartDownload
            ? () =>
                setDownloadTarget(
                  movie.type === 'series' && seasons[0]?.episodes?.[0]
                    ? {
                        episode: seasons[0].episodes[0],
                        seasonNumber: seasons[0].seasonNumber,
                      }
                    : {}
                )
            : undefined
        }
        onPlayOffline={onPlayOffline}
        onPauseDownload={onPauseDownload}
        onResumeDownload={onResumeDownload}
        onRetryDownload={onRetryDownload}
        onOpenDownloadsPage={onOpenDownloadsPage}
        onWatchTogether={
          onWatchTogether
            ? (epId, seasonNum) => onWatchTogether(movie.sourceMedia, epId, seasonNum)
            : undefined
        }
      />

      {/* Main Content Flow */}
      <div className="w-full max-w-none min-h-screen space-y-14 pt-10 sm:pt-12">
        {/* 2. Editorial Film Information & Content Advisories */}
        <ScrollReveal distance="sm">
          <MovieInformationSection
            movie={movie}
            language={language}
            ratingSystem={ratingSystem}
            onChangeRatingSystem={onChangeRatingSystem}
          />
        </ScrollReveal>

        {/* 3. Story, Tagline, Synopsis & Verified Themes */}
        <ScrollReveal distance="sm">
          <MovieStorySection
            movie={movie}
            language={language}
            onOpenTrailer={movie.trailerUrl ? () => setTrailerModalOpen(true) : undefined}
          />
        </ScrollReveal>

        {/* 4. Series Seasons & Episodes (preserved when viewing TV series) */}
        {movie.type === 'series' && seasons.length > 0 && activeSeason && (
          <ScrollReveal distance="sm">
            <section className="w-full px-3 sm:px-5 lg:px-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#9D9FA8]/22 pb-4">
                <h2 className="text-lg sm:text-xl font-bold text-[#101114] dark:text-[#F5F5F7]">
                  {copy.episodes.sectionTitle}
                </h2>

                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                  {seasons.map((season, index) => (
                    <button
                      key={season.seasonNumber}
                      type="button"
                      onClick={() => setSelectedSeasonIdx(index)}
                      className={`fenzo-btn fenzo-btn-chip min-h-[40px] px-4 py-2 text-xs sm:text-sm whitespace-nowrap shrink-0 ${
                        index === selectedSeasonIdx ? 'is-active' : ''
                      }`}
                    >
                      {copy.episodes.season} {season.seasonNumber}
                    </button>
                  ))}
                </div>
              </div>

              {onStartSeasonDownload && onCancelMultipleDownloads && (
                <SeriesSeasonDownloadsBar
                  media={movie.sourceMedia}
                  seasonNumber={activeSeason.seasonNumber}
                  episodes={activeSeason.episodes}
                  language={language}
                  records={downloadRecords}
                  onDownloadSeason={async () => {
                    await onStartSeasonDownload({
                      media: movie.sourceMedia,
                      seasonNumber: activeSeason.seasonNumber,
                      episodes: activeSeason.episodes,
                    });
                  }}
                  onCancelSelected={onCancelMultipleDownloads}
                />
              )}

              <div className="mt-5 grid grid-cols-1 lg:grid-cols-2 gap-4">
                {activeSeason.episodes.map((ep) => {
                  const isCurrentProgress = itemProgress?.episodeId === ep.id;
                  const pct = isCurrentProgress ? itemProgress.progressPercent : 0;
                  const epTitle = tText(ep.title, language);
                  const epDownloadRecord = downloadRecords.find(
                    (r) => r.mediaId === movie.id && r.episodeId === ep.id
                  );

                  return (
                    <div
                      key={ep.id}
                      role="button"
                      tabIndex={0}
                      onClick={() =>
                        onPlay(movie.sourceMedia, ep, activeSeason.seasonNumber, false)
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onPlay(movie.sourceMedia, ep, activeSeason.seasonNumber, false);
                        }
                      }}
                      className="fenzo-surface fenzo-surface-interactive group flex flex-col sm:flex-row gap-4 rounded-2xl p-3.5 text-start cursor-pointer"
                    >
                      <div className="relative w-full sm:w-44 aspect-video shrink-0 overflow-hidden rounded-xl bg-[#F4F6F5] dark:bg-[#101114]">
                        <MediaImage
                          src={ep.thumbnail}
                          alt={epTitle}
                          contentId={`${movie.id}:${ep.id}`}
                          titleFallback={epTitle}
                          loading="lazy"
                          sizes="(max-width: 640px) 100vw, 176px"
                          className="h-full w-full"
                          imgClassName="transition-transform duration-300 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-[#F4F6F5]/35 dark:bg-[#101114]/35 group-hover:bg-[#F4F6F5]/55 dark:group-hover:bg-[#101114]/55 transition-colors">
                          <span className="fenzo-player-play-chamber flex h-10 w-10 items-center justify-center">
                            <AppIcon name="media.play" size="xs" filled stateMotion="play" className="ms-0.5" />
                          </span>
                        </div>
                        {pct > 0 && (
                          <div className="absolute inset-x-0 bottom-0 h-1 bg-white dark:bg-[#191A1F]">
                            <div className="h-full bg-gradient-to-r from-[#9D9FA8] to-[#70E000]" style={{ width: `${pct}%` }} />
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0 flex flex-col justify-center">
                        <div className="flex items-center justify-between gap-2 text-xs text-[#191A1F]/75 dark:text-[#9D9FA8]">
                          <span className="font-mono-tabular text-[#3E414A] dark:text-[#70E000] font-semibold">
                            {copy.episodes.episodePrefix}
                            {ep.number}
                          </span>
                          <span className="font-mono-tabular">
                            {ep.durationMinutes}
                            {copy.hero.minUnit}
                          </span>
                        </div>
                        <h3 className="mt-1 text-base font-semibold text-[#101114] dark:text-[#F5F5F7] group-hover:text-[#3E414A] dark:group-hover:text-[#70E000] transition-colors truncate">
                          {epTitle}
                        </h3>
                        <p className="mt-1.5 text-xs sm:text-sm text-[#191A1F]/80 dark:text-[#9D9FA8] line-clamp-2 leading-relaxed">
                          {tText(ep.description, language)}
                        </p>

                        {epDownloadRecord &&
                          (epDownloadRecord.status === 'downloading' ||
                            epDownloadRecord.status === 'paused') && (
                            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#3E414A]/15 dark:bg-[#191A1F]">
                              <div
                                className="h-full bg-gradient-to-r from-[#9D9FA8] to-[#70E000]"
                                style={{
                                  width: `${Math.max(4, epDownloadRecord.progressPercent)}%`,
                                }}
                              />
                            </div>
                          )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </ScrollReveal>
        )}

        {/* 5. Cast & Crew Section (Structured Lead/Supporting Cast + Director/Writer/Producer/Composer) */}
        {(movie.cast.length > 0 || movie.crew.length > 0) && (
          <ScrollReveal distance="sm">
            <section className="w-full px-3 sm:px-5 lg:px-6">
              <CastCarousel
                movieId={movie.id}
                language={language}
                onSelectPerson={(pId) =>
                  onSelectPerson ? onSelectPerson(pId) : setSelectedPersonId(pId)
                }
                onOpenCastExplorer={onOpenCastExplorer}
              />
              <CrewList
                movieId={movie.id}
                language={language}
                onSelectPerson={(pId) =>
                  onSelectPerson ? onSelectPerson(pId) : setSelectedPersonId(pId)
                }
              />
            </section>
          </ScrollReveal>
        )}

        {/* 5.5 Official Soundtracks Section */}
        <ScrollReveal distance="sm">
          <MovieSoundtracksSection
            media={movie.sourceMedia}
            language={language}
            onOpenAlbum={(album) => {
              if (onOpenSoundtrackAlbum) onOpenSoundtrackAlbum(album);
            }}
            onPlayTrack={(album, track) => {
              if (onPlaySoundtrackTrack) onPlaySoundtrackTrack(album, track);
            }}
          />
        </ScrollReveal>

        {/* 6. Ratings & Reviews Section */}
        <ScrollReveal distance="sm">
          <RatingsReviewsSection
            movieId={movie.id}
            language={language}
            account={account}
            onRatingChanged={onRatingChanged}
          />
        </ScrollReveal>

        {/* 7. Expandable Technical Specifications (strictly playback-confirmed) */}
        <ScrollReveal distance="sm">
          <TechnicalSpecsSection
            technicalDetails={movie.technicalDetails}
            language={language}
          />
        </ScrollReveal>

        {/* 8. Explainable Similar Movies Carousel */}
        <ScrollReveal distance="sm">
          <RecommendationCarouselSection
            title={recsCopy.sections.similarMoviesTitle}
            subtitle={recsCopy.sections.similarMoviesSubtitle}
            language={language}
            items={similarItems}
            watchlist={watchlist}
            favoriteMovieIds={effectiveFavorites}
            ratingSystem={ratingSystem}
            visibleCards={{ base: 2.08, sm: 3.1, md: 4, lg: 5, xl: 5 }}
            speed={1}
            emptyMessage={recsCopy.sections.emptySimilar}
            isLoading={recsLoading && !recSections}
            error={recsError}
            onRetry={() => void refreshRecs()}
            onOpenDetails={onOpenDetails}
            onPlay={(m) => onOpenDetails(m)}
            onToggleWatchlist={onToggleWatchlist}
            onToggleFavoriteMovie={(id) =>
              onToggleFavoriteMovie ? onToggleFavoriteMovie(id) : void localToggleFavorite(id)
            }
            onExcludeMovie={(id) =>
              onExcludeMovie ? onExcludeMovie(id) : void localExcludeMovie(id)
            }
          />
        </ScrollReveal>
      </div>

      {/* Person Biography & Filmography Modal */}
      <PersonDetailsModal
        personId={selectedPersonId}
        language={language}
        onClose={() => setSelectedPersonId(null)}
        onOpenDetails={onOpenDetails}
      />

      {/* Cinematic Trailer Modal */}
      <TrailerModal
        isOpen={trailerModalOpen}
        movieTitle={localizedTitle}
        trailerUrl={movie.trailerUrl}
        posterUrl={movie.backdrop}
        language={language}
        onClose={() => setTrailerModalOpen(false)}
      />

      {/* Licensed Offline Download Quality Selection Modal */}
      {onStartDownload && (
        <DownloadQualityModal
          isOpen={downloadTarget !== null}
          media={movie.sourceMedia}
          episode={downloadTarget?.episode}
          seasonNumber={downloadTarget?.seasonNumber}
          language={language}
          account={account}
          onClose={() => setDownloadTarget(null)}
          onConfirmDownload={async (version) => {
            await onStartDownload({
              media: movie.sourceMedia,
              episode: downloadTarget?.episode,
              seasonNumber: downloadTarget?.seasonNumber,
              version,
            });
          }}
          onOpenMembership={onOpenMembershipPage}
          onOpenDownloadsPage={onOpenDownloadsPage}
        />
      )}
    </article>
  );
};
