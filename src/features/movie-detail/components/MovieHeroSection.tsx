import React, { useEffect, useRef, useState } from 'react';
import { AppIcon } from '../../../components/icons';
import {
  Episode,
  isRtlLanguage,
  Language,
  MediaItem,
  tText,
  UserAccount,
  WatchProgress,
} from '../../../types/streaming';
import { GENRE_LABELS } from '../../../i18n/translations';
import { MediaImage } from '../../../components/MediaImage';
import { MagneticButton } from '../../../components/ui/MagneticButton';
import { AgeRatingBadge } from '../../content-rating/components/AgeRatingBadge';
import { RatingSystemId } from '../../content-rating/models/contentRatingModel';
import { DownloadActionButton } from '../../downloads/components/DownloadActionButton';
import { DownloadRecord } from '../../downloads/models/downloadModels';
import { SeriesFollowState } from '../../notifications/models/notificationModel';
import { COUNTRY_LABELS, LANGUAGE_LABELS } from '../../smart-discovery/data/movieMetadata';
import { MovieDetailRecord } from '../models/movieDetailModel';
import { MOVIE_DETAIL_COPY } from '../utils/movieDetailCopy';

interface MovieHeroSectionProps {
  movie: MovieDetailRecord;
  language: Language;
  account: UserAccount;
  ratingSystem: RatingSystemId;
  isInWatchlist: boolean;
  isFavorite: boolean;
  itemProgress?: WatchProgress;
  seriesFollowState?: SeriesFollowState;
  downloadRecord?: DownloadRecord;
  onBack: () => void;
  onPlayNow: (episode?: Episode, seasonNumber?: number) => void;
  onOpenTrailer: () => void;
  onToggleWatchlist: () => void;
  onToggleFavorite: () => void;
  onShare: () => void;
  onFollowSeries: (media: MediaItem) => void;
  onUnfollowSeries: (mediaId: string) => void;
  onToggleSeriesAlerts: (media: MediaItem) => void;
  onRequestDownloadModal?: () => void;
  onPlayOffline?: (record: DownloadRecord) => void;
  onPauseDownload?: (id: string) => void;
  onResumeDownload?: (id: string) => void;
  onRetryDownload?: (id: string) => void;
  onOpenDownloadsPage?: () => void;
  onWatchTogether?: (episodeId?: string, seasonNumber?: number) => void;
}

export const MovieHeroSection: React.FC<MovieHeroSectionProps> = ({
  movie,
  language,
  account,
  ratingSystem,
  isInWatchlist,
  isFavorite,
  itemProgress,
  seriesFollowState,
  downloadRecord,
  onBack,
  onPlayNow,
  onOpenTrailer,
  onToggleWatchlist,
  onToggleFavorite,
  onShare,
  onFollowSeries,
  onUnfollowSeries,
  onToggleSeriesAlerts,
  onRequestDownloadModal,
  onPlayOffline,
  onPauseDownload,
  onResumeDownload,
  onRetryDownload,
  onOpenDownloadsPage,
  onWatchTogether,
}) => {
  const copy = MOVIE_DETAIL_COPY[language].hero;
  const isRtl = isRtlLanguage(language);
  const backdropParallaxRef = useRef<HTMLDivElement>(null);
  const [heroMounted, setHeroMounted] = useState(false);

  const localizedTitle = tText(movie.title, language);
  const localizedTagline = movie.tagline ? tText(movie.tagline, language) : null;
  const localizedSynopsis = movie.synopsis ? tText(movie.synopsis, language) : null;

  useEffect(() => {
    const id = window.requestAnimationFrame(() => setHeroMounted(true));
    return () => window.cancelAnimationFrame(id);
  }, [movie.id]);

  // Subtle GPU-composited scroll parallax respecting prefers-reduced-motion
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    const updateParallax = () => {
      rafId = 0;
      const el = backdropParallaxRef.current;
      if (!el) return;
      const y = Math.min(window.scrollY, 640);
      el.style.transform = `translate3d(0, ${(y * 0.14).toFixed(1)}px, 0) scale(1.04)`;
    };

    const handleScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateParallax);
      }
    };

    updateParallax();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [movie.id]);

  const primaryEpisodeToResume = (() => {
    if (movie.type !== 'series' || movie.seasons.length === 0) return undefined;
    if (itemProgress?.episodeId) {
      for (const s of movie.seasons) {
        const found = s.episodes.find((ep) => ep.id === itemProgress.episodeId);
        if (found) return { episode: found, seasonNumber: s.seasonNumber };
      }
    }
    const firstSeason = movie.seasons[0];
    if (!firstSeason?.episodes?.length) return undefined;
    return { episode: firstSeason.episodes[0], seasonNumber: firstSeason.seasonNumber };
  })();

  const formatRuntime = (minutes: number) => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return h > 0 ? `${h}${copy.hourUnit} ${m}${copy.minUnit}` : `${m}${copy.minUnit}`;
  };

  const localizedCountries = movie.countries
    .map((c) => (COUNTRY_LABELS[c] ? tText(COUNTRY_LABELS[c], language) : c))
    .slice(0, 2)
    .join(', ');

  const localizedLanguages = movie.languages
    .map((l) => (LANGUAGE_LABELS[l] ? tText(LANGUAGE_LABELS[l], language) : l))
    .slice(0, 2)
    .join(', ');

  const userAvg =
    movie.rating && movie.rating.totalRatings > 0 && movie.rating.averageRating !== null
      ? `${movie.rating.averageRating.toFixed(1)}/10`
      : null;

  return (
    <section className="relative -mt-14 md:-mt-[74px] w-full min-h-[100dvh] flex flex-col justify-end overflow-hidden bg-[#F4F6F5] dark:bg-[#101114]">
      {/* Cinematic Backdrop with GPU Fade-In & Subtle Parallax */}
      <div
        ref={backdropParallaxRef}
        className={`absolute inset-0 will-change-transform transition-opacity duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          heroMounted ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {movie.backdrop ? (
          <MediaImage
            src={movie.backdrop}
            alt={localizedTitle}
            contentId={movie.id}
            titleFallback={localizedTitle}
            loading="eager"
            fetchPriority="high"
            sizes="100vw"
            className="h-full w-full [&_img]:brightness-[1.03] [&_img]:contrast-[1.06]"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-white dark:from-[#191A1F] via-[#9D9FA8]/30 to-[#F4F6F5] dark:to-[#101114]" />
        )}
      </div>

      {/* Multi-layered Electric Noir Scrims */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#101114] via-[#191A1F]/78 to-[#101114]/25"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#101114]/95 via-[#101114]/55 to-transparent rtl:bg-gradient-to-l"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#101114] to-transparent"
      />

      {/* Top Back Navigation */}
      <div className="absolute top-[68px] sm:top-[84px] md:top-[92px] inset-x-0 z-20 w-full max-w-none px-4 sm:px-6 lg:px-8">
        <MagneticButton
          variant="custom"
          magneticStrength="subtle"
          onClick={onBack}
          className="fenzo-btn fenzo-btn-secondary fenzo-btn-on-dark min-h-[42px] px-4 py-2 text-xs sm:text-sm"
        >
          <AppIcon name={isRtl ? 'ui.forward' : 'ui.back'} size="xs" />
          <span>{copy.back}</span>
        </MagneticButton>
      </div>

      {/* Foreground Content */}
      <div className="relative z-10 w-full max-w-none flex-1 flex flex-col justify-end px-4 sm:px-6 lg:px-8 pt-36 pb-10 sm:pb-14 lg:pb-16">
        <div
          className={`flex flex-col md:flex-row md:items-end justify-between gap-8 lg:gap-12 w-full transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            heroMounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
          }`}
        >
          {/* Left/Start Editorial Title & Actions Column */}
          <div className="flex-1 min-w-0 w-full">
            {/* Clean Unboxed Typographic Metadata Line */}
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs sm:text-sm text-[#555E58] dark:text-[#9D9FA8]">
              {userAvg ? (
                <span className="inline-flex items-center gap-1 font-semibold text-[#2D6200] dark:text-[#70E000] font-mono-tabular">
                  <AppIcon name="media.rating" size={14} filled className="text-[#2D6200] dark:text-[#70E000]" />
                  <span>{userAvg}</span>
                  <span className="text-[#555E58] dark:text-[#9D9FA8] font-normal">({copy.userScoreLabel})</span>
                </span>
              ) : movie.imdbScore ? (
                <span className="inline-flex items-center gap-1 font-semibold text-[#2D6200] dark:text-[#70E000] font-mono-tabular">
                  <AppIcon name="media.rating" size={14} filled className="text-[#2D6200] dark:text-[#70E000]" />
                  <span>{movie.imdbScore}</span>
                  <span className="text-[#555E58] dark:text-[#9D9FA8] font-normal">{copy.catalogScoreLabel}</span>
                </span>
              ) : null}

              {movie.year && (
                <>
                  {(userAvg || movie.imdbScore) && <span aria-hidden="true">·</span>}
                  <span className="font-mono-tabular text-[#141815] dark:text-[#F5F5F7] font-medium">{movie.year}</span>
                </>
              )}

              {movie.genres.length > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>
                    {movie.genres
                      .slice(0, 3)
                      .map((g) => GENRE_LABELS[g]?.[language] ?? g)
                      .join(' / ')}
                  </span>
                </>
              )}

              {(movie.runtime || (movie.type === 'series' && movie.seasons.length > 0)) && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular text-[#141815] dark:text-[#F5F5F7]">
                    {movie.type === 'series'
                      ? `${movie.seasons.length} ${copy.seasonsLabel}`
                      : formatRuntime(movie.runtime!)}
                  </span>
                </>
              )}

              {localizedCountries && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{localizedCountries}</span>
                </>
              )}

              {localizedLanguages && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{localizedLanguages}</span>
                </>
              )}

              {movie.rawAgeRating && (
                <>
                  <span aria-hidden="true">·</span>
                  <AgeRatingBadge
                    rawRating={movie.rawAgeRating}
                    systemId={ratingSystem}
                    language={language}
                    variant="card"
                  />
                </>
              )}
            </div>

            {/* Movie Logo Treatment OR Editorial Display Headline */}
            {movie.logo ? (
              <div className="mt-4 max-w-md">
                <img
                  src={movie.logo}
                  alt={localizedTitle}
                  referrerPolicy="no-referrer"
                  className="max-h-24 sm:max-h-32 w-auto object-contain drop-shadow-[0_12px_28px_rgba(16,17,20,0.75)]"
                />
              </div>
            ) : (
              <h1 className="mt-3 text-[clamp(2.4rem,4.8vw,4.4rem)] font-extrabold tracking-tight text-[#141815] dark:text-[#F5F5F7] leading-[1.1] drop-shadow-[0_6px_22px_rgba(16,17,20,0.85)]">
                {localizedTitle}
              </h1>
            )}

            {localizedTagline && (
              <p className="mt-2.5 text-sm sm:text-base font-medium text-[#2D6200] dark:text-[#70E000] tracking-[0.01em]">
                {localizedTagline}
              </p>
            )}

            {localizedSynopsis && (
              <p className="mt-3.5 w-full text-sm sm:text-[15px] text-[#141815]/88 dark:text-[#F5F5F7]/88 leading-relaxed line-clamp-3">
                {localizedSynopsis}
              </p>
            )}

            {/* Primary & Secondary Action Bar */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              {/* 1. Primary Watch Now CTA */}
              <MagneticButton
                variant="custom"
                magneticStrength="strong"
                onClick={() =>
                  movie.type === 'series' && primaryEpisodeToResume
                    ? onPlayNow(
                        primaryEpisodeToResume.episode,
                        primaryEpisodeToResume.seasonNumber
                      )
                    : onPlayNow()
                }
                className="fenzo-btn fenzo-btn-primary min-h-[50px] px-5 py-2.5 text-sm rounded-[12px]"
              >
                <AppIcon name="media.play" size="xs" filled stateMotion="play" className="shrink-0" />
                <span>
                  {movie.type === 'series'
                    ? itemProgress?.episodeId && primaryEpisodeToResume
                      ? `${copy.resumeEpisode} ${copy.episodeShort}${primaryEpisodeToResume.episode.number}`
                      : copy.watchEpisode
                    : copy.watchNow}
                </span>
                <AppIcon name="ui.chevronRight" size="xs" className="fenzo-btn-arrow rtl:rotate-180" />
              </MagneticButton>

              {/* 2. Official Trailer Action — only shown when a verified trailerUrl exists */}
              {movie.trailerUrl && (
                <MagneticButton
                  variant="custom"
                  magneticStrength="medium"
                  onClick={onOpenTrailer}
                  className="fenzo-btn fenzo-btn-secondary fenzo-btn-on-dark min-h-[50px] px-4 py-2.5 text-sm rounded-[12px]"
                >
                  <AppIcon name="nav.movies" size="xs" />
                  <span>{copy.watchTrailer}</span>
                </MagneticButton>
              )}

              {/* 3. Watchlist Button */}
              <MagneticButton
                variant="custom"
                magneticStrength="medium"
                onClick={onToggleWatchlist}
                aria-pressed={isInWatchlist}
                aria-label={isInWatchlist ? copy.inWatchlist : copy.addWatchlist}
                title={isInWatchlist ? copy.inWatchlist : copy.addWatchlist}
                className={`fenzo-btn fenzo-btn-secondary fenzo-btn-on-dark min-h-[50px] px-4 py-2.5 text-sm rounded-[12px] ${
                  isInWatchlist ? '!border-[#70E000] !text-[#2D6200] dark:text-[#70E000]' : ''
                }`}
              >
                <AppIcon
                  name={isInWatchlist ? 'media.watchlistAdded' : 'media.watchlist'}
                  size="xs"
                  active={isInWatchlist}
                  stateMotion="favorite"
                />
                <span>{isInWatchlist ? copy.inWatchlist : copy.addWatchlist}</span>
              </MagneticButton>

              {/* 3b. Watch Together (Watch Party Entry) — shown on eligible streamable movies & series */}
              {onWatchTogether && movie.availability?.streamable !== false && (
                <MagneticButton
                  variant="custom"
                  magneticStrength="medium"
                  onClick={() =>
                    onWatchTogether(
                      primaryEpisodeToResume?.episode?.id,
                      primaryEpisodeToResume?.seasonNumber
                    )
                  }
                  className="fenzo-btn fenzo-btn-secondary fenzo-btn-on-dark min-h-[50px] px-4 py-2.5 text-sm rounded-[12px]"
                >
                  <AppIcon name="nav.watchParty" size="xs" className="text-[#2D6200] dark:text-[#70E000]" />
                  <span className="tracking-wide uppercase text-xs sm:text-[13px] font-bold">
                    {copy.watchTogether}
                  </span>
                </MagneticButton>
              )}

              {/* 4. Favorite Icon Button */}
              <MagneticButton
                variant="custom"
                magneticStrength="subtle"
                onClick={onToggleFavorite}
                aria-pressed={isFavorite}
                aria-label={isFavorite ? copy.favorited : copy.favorite}
                title={isFavorite ? copy.favorited : copy.favorite}
                className={`fenzo-btn fenzo-btn-icon fenzo-btn-on-dark h-12 w-12 ${
                  isFavorite ? 'is-active' : ''
                }`}
              >
                <AppIcon
                  name="media.like"
                  size="xs"
                  filled={isFavorite}
                  active={isFavorite}
                  stateMotion="favorite"
                />
              </MagneticButton>

              {/* 5. Share Compact Icon Button */}
              <MagneticButton
                variant="custom"
                magneticStrength="subtle"
                onClick={onShare}
                aria-label={copy.share}
                title={copy.share}
                className="fenzo-btn fenzo-btn-icon fenzo-btn-on-dark h-12 w-12"
              >
                <AppIcon name="media.share" size="xs" />
              </MagneticButton>

              {/* 6. Download Button (Licensed / Progress / Offline / Disabled Reason) */}
              {onRequestDownloadModal &&
                onPlayOffline &&
                onPauseDownload &&
                onResumeDownload &&
                onRetryDownload &&
                onOpenDownloadsPage && (
                  <DownloadActionButton
                    media={movie.sourceMedia}
                    language={language}
                    account={account}
                    existingRecord={downloadRecord}
                    onRequestDownloadModal={onRequestDownloadModal}
                    onPlayOffline={onPlayOffline}
                    onPauseDownload={onPauseDownload}
                    onResumeDownload={onResumeDownload}
                    onRetryDownload={onRetryDownload}
                    onOpenDownloadsPage={onOpenDownloadsPage}
                  />
                )}
            </div>
          </div>

          {/* Right/End Framed Poster Artwork (Desktop / Tablet) */}
          {movie.poster && (
            <div className="hidden md:block w-52 lg:w-64 xl:w-72 aspect-[2/3] shrink-0 overflow-hidden rounded-2xl bg-white dark:bg-[#191A1F] shadow-[0_28px_56px_-14px_rgba(16,17,20,0.92)] border border-[#9D9FA8]/30">
              <MediaImage
                src={movie.poster}
                alt={localizedTitle}
                contentId={movie.id}
                titleFallback={localizedTitle}
                loading="eager"
                fetchPriority="high"
                sizes="(max-width: 1024px) 208px, (max-width: 1280px) 256px, 288px"
                className="h-full w-full"
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
