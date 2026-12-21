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

  const primaryPlayAction = () =>
    movie.type === 'series' && primaryEpisodeToResume
      ? onPlayNow(
          primaryEpisodeToResume.episode,
          primaryEpisodeToResume.seasonNumber
        )
      : onPlayNow();

  const primaryPlayLabel =
    movie.type === 'series'
      ? itemProgress?.episodeId && primaryEpisodeToResume
        ? `${copy.resumeEpisode} ${copy.episodeShort}${primaryEpisodeToResume.episode.number}`
        : copy.watchEpisode
      : copy.watchNow;

  const mobileScoreValue =
    userAvg || (movie.imdbScore ? `${movie.imdbScore}/10` : null);

  return (
    <section className="relative -mt-14 md:-mt-[74px] w-full md:min-h-[100dvh] flex flex-col md:justify-end overflow-hidden bg-[#101114]">
      {/* Dedicated Mobile Cinematic Details Hero (< md) */}
      <div className="md:hidden relative w-full bg-[#0C0E0D] text-[#F5F7F4] pt-[max(4.1rem,calc(env(safe-area-inset-top)+3.6rem))] pb-6 px-4 overflow-hidden">
        {/* Atmospheric Blurred Artwork Backdrop */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {(movie.backdrop || movie.poster) && (
            <div className="absolute inset-0 scale-115 blur-[42px] opacity-52">
              <MediaImage
                src={movie.poster ?? movie.backdrop ?? ''}
                alt=""
                contentId={movie.id}
                titleFallback={localizedTitle}
                loading="eager"
                fetchPriority="high"
                sizes="100vw"
                className="h-full w-full"
              />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-[#0C0E0D]/42 via-[#0C0E0D]/68 to-[#101114]" />
        </div>

        <div className="relative z-10 w-full">
          {/* Compact Top Action Bar: Back + Favorite + Share */}
          <div className="flex items-center justify-between gap-2 mb-4">
            <button
              type="button"
              onClick={onBack}
              aria-label={copy.back}
              className="inline-flex items-center gap-1.5 h-10 px-3 rounded-full bg-white/[0.1] backdrop-blur-xl border border-white/[0.14] text-[#F5F7F4] text-xs font-semibold active:scale-95 transition-transform cursor-pointer"
            >
              <AppIcon name={isRtl ? 'ui.forward' : 'ui.back'} size={16} />
              <span>{copy.back}</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onToggleFavorite}
                aria-pressed={isFavorite}
                aria-label={isFavorite ? copy.favorited : copy.favorite}
                className={`flex h-10 w-10 items-center justify-center rounded-full backdrop-blur-xl border transition-colors active:scale-95 cursor-pointer ${
                  isFavorite
                    ? 'bg-[#70E000] border-[#70E000] text-[#080B09]'
                    : 'bg-white/[0.1] border-white/[0.14] text-[#F5F7F4]'
                }`}
              >
                <AppIcon
                  name="media.like"
                  size={17}
                  filled={isFavorite}
                  className={isFavorite ? '!text-[#080B09]' : ''}
                />
              </button>
              <button
                type="button"
                onClick={onShare}
                aria-label={copy.share}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.1] backdrop-blur-xl border border-white/[0.14] text-[#F5F7F4] active:scale-95 transition-transform cursor-pointer"
              >
                <AppIcon name="media.share" size={17} />
              </button>
            </div>
          </div>

          {/* Crisp Title & Subtitle */}
          <div>
            {movie.logo ? (
              <img
                src={movie.logo}
                alt={localizedTitle}
                referrerPolicy="no-referrer"
                className="max-h-14 w-auto object-contain drop-shadow-[0_6px_18px_rgba(0,0,0,0.65)]"
              />
            ) : (
              <h1 className="text-[clamp(1.65rem,7vw,2.2rem)] font-extrabold tracking-tight text-[#F5F7F4] leading-[1.12]">
                {localizedTitle}
              </h1>
            )}
            {localizedTagline && (
              <p className="mt-1 text-[13.5px] font-medium text-[#D6DDD8]/82 line-clamp-1">
                {localizedTagline}
              </p>
            )}
          </div>

          {/* Clean Compact Metadata Row */}
          <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11.5px] font-medium text-[#E5EAE6]">
            {(movie.runtime || (movie.type === 'series' && movie.seasons.length > 0)) && (
              <span className="rounded-full bg-white/[0.11] backdrop-blur-md px-2.5 py-1 tabular-nums">
                {movie.type === 'series'
                  ? `${movie.seasons.length} ${copy.seasonsLabel}`
                  : formatRuntime(movie.runtime!)}
              </span>
            )}
            {movie.genres.slice(0, 2).map((g) => (
              <span
                key={g}
                className="rounded-full bg-white/[0.11] backdrop-blur-md px-2.5 py-1"
              >
                {GENRE_LABELS[g]?.[language] ?? g}
              </span>
            ))}
            {movie.languages[0] && (
              <span className="rounded-full bg-white/[0.11] backdrop-blur-md px-2.5 py-1 uppercase">
                {movie.languages[0]}
              </span>
            )}
            {movie.rawAgeRating && (
              <AgeRatingBadge
                rawRating={movie.rawAgeRating}
                systemId={ratingSystem}
                language={language}
                variant="card"
              />
            )}
          </div>

          {/* Rating + Watch Trailer Row */}
          <div className="mt-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              {mobileScoreValue && (
                <span className="inline-flex items-center gap-1.5 text-[15px] font-extrabold text-[#F5F7F4] tabular-nums">
                  <AppIcon name="media.rating" size={16} filled className="text-[#70E000]" />
                  <span>{mobileScoreValue}</span>
                </span>
              )}
              <span className="text-[11.5px] text-[#B8C1BB] truncate">
                {movie.year}
                {localizedCountries ? ` · ${localizedCountries}` : ''}
              </span>
            </div>

            {movie.trailerUrl && (
              <button
                type="button"
                onClick={onOpenTrailer}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-white/[0.08] border border-white/[0.14] text-[12px] font-semibold text-[#F5F7F4] shrink-0 active:scale-95 transition-transform cursor-pointer"
              >
                <AppIcon name="media.play" size={12} filled className="text-[#70E000]" />
                <span>{copy.watchTrailer}</span>
              </button>
            )}
          </div>

          {/* Commanding Vertical Rounded-3xl Poster Showcase */}
          {(movie.poster || movie.backdrop) && (
            <div
              role="button"
              tabIndex={0}
              onClick={primaryPlayAction}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  primaryPlayAction();
                }
              }}
              className="relative mt-4 mx-auto w-full max-w-[330px] aspect-[2/3] overflow-hidden rounded-[28px] border border-white/[0.14] bg-[#141816] shadow-[0_28px_60px_-14px_rgba(0,0,0,0.88)] cursor-pointer active:scale-[0.985] transition-transform"
            >
              <MediaImage
                src={movie.poster ?? movie.backdrop ?? ''}
                alt={localizedTitle}
                contentId={movie.id}
                titleFallback={localizedTitle}
                loading="eager"
                fetchPriority="high"
                sizes="(max-width: 768px) 88vw, 330px"
                className="h-full w-full"
              />
            </div>
          )}

          {/* Primary Electric Neon Green CTA */}
          <button
            type="button"
            onClick={primaryPlayAction}
            className="mt-5 w-full h-[52px] inline-flex items-center justify-center gap-2 rounded-full bg-[#70E000] text-[#080B09] text-[14.5px] font-extrabold tracking-wide shadow-[0_12px_32px_-8px_rgba(112,224,0,0.5)] active:scale-[0.98] transition-transform cursor-pointer"
          >
            <AppIcon name="media.play" size={16} filled className="!text-[#080B09]" />
            <span>{primaryPlayLabel}</span>
          </button>

          {/* Secondary Touch-Friendly Action Strip */}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={onToggleWatchlist}
              aria-pressed={isInWatchlist}
              className={`flex-1 min-w-[110px] h-[46px] inline-flex items-center justify-center gap-1.5 rounded-2xl border px-3 text-[12.5px] font-semibold transition-colors active:scale-95 cursor-pointer ${
                isInWatchlist
                  ? 'bg-[#70E000]/16 border-[#70E000]/55 text-[#70E000]'
                  : 'bg-white/[0.06] border-white/[0.12] text-[#F5F7F4]'
              }`}
            >
              <AppIcon
                name={isInWatchlist ? 'media.watchlistAdded' : 'media.watchlist'}
                size={16}
                filled={isInWatchlist}
              />
              <span className="truncate">{isInWatchlist ? copy.inWatchlist : copy.addWatchlist}</span>
            </button>

            {onWatchTogether && movie.availability?.streamable !== false && (
              <button
                type="button"
                onClick={() =>
                  onWatchTogether(
                    primaryEpisodeToResume?.episode?.id,
                    primaryEpisodeToResume?.seasonNumber
                  )
                }
                className="flex-1 min-w-[120px] h-[46px] inline-flex items-center justify-center gap-1.5 rounded-2xl bg-white/[0.06] border border-white/[0.12] px-3 text-[12.5px] font-semibold text-[#F5F7F4] active:scale-95 transition-transform cursor-pointer"
              >
                <AppIcon name="nav.watchParty" size={16} className="text-[#70E000]" />
                <span className="truncate">{copy.watchTogether}</span>
              </button>
            )}

            {onRequestDownloadModal &&
              onPlayOffline &&
              onPauseDownload &&
              onResumeDownload &&
              onRetryDownload &&
              onOpenDownloadsPage && (
                <div className="shrink-0">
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
                </div>
              )}
          </div>

          {localizedSynopsis && (
            <p className="mt-4 text-[13.5px] leading-relaxed text-[#D0D6D2]/88 line-clamp-3">
              {localizedSynopsis}
            </p>
          )}
        </div>
      </div>

      {/* Desktop Cinematic Backdrop — Preserved Pixel-for-Pixel (md+) */}
      <div
        ref={backdropParallaxRef}
        className={`hidden md:block absolute inset-0 will-change-transform transition-opacity duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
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

      {/* Multi-layered Electric Noir Scrims (md+) */}
      <div
        aria-hidden="true"
        className="hidden md:block absolute inset-0 bg-gradient-to-t from-[#101114] via-[#191A1F]/78 to-[#101114]/25"
      />
      <div
        aria-hidden="true"
        className="hidden md:block absolute inset-0 bg-gradient-to-r from-[#101114]/95 via-[#101114]/55 to-transparent rtl:bg-gradient-to-l"
      />
      <div
        aria-hidden="true"
        className="hidden md:block pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#101114] to-transparent"
      />

      {/* Top Back Navigation (md+) */}
      <div className="hidden md:block absolute top-[92px] inset-x-0 z-20 w-full max-w-none px-6 lg:px-8">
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

      {/* Desktop Foreground Content — Preserved Pixel-for-Pixel (md+) */}
      <div className="hidden md:flex relative z-10 w-full max-w-none flex-1 flex-col justify-end px-6 lg:px-8 pt-36 pb-14 lg:pb-16">
        <div
          className={`flex flex-row items-end justify-between gap-8 lg:gap-12 w-full transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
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
                className="fenzo-btn fenzo-btn-play fenzo-btn-lg"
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
