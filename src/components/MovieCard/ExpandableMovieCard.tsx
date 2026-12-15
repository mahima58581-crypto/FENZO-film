import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Bookmark, Check, Layers, Play, Star, X } from 'lucide-react';
import { Language, MediaItem, tText, WatchProgress } from '../../types/streaming';
import { UI_COPY } from '../../i18n/translations';
import { MediaImage } from '../MediaImage';
import { MagneticButton } from '../ui/MagneticButton';
import { RatingSystemId } from '../../features/content-rating/models/contentRatingModel';
import { MovieCardActions } from './MovieCardActions';
import {
  CARD_COPY,
  getSeriesCounts,
  MovieCardMetadata,
  MovieCardVariant,
} from './MovieCardMetadata';

export type { MovieCardVariant };

export interface ExpandableMovieCardProps {
  item: MediaItem;
  language: Language;
  isInWatchlist: boolean;
  variant?: MovieCardVariant;
  layout?: 'portrait' | 'landscape';
  progress?: WatchProgress;
  badge?: 'trending' | 'new';
  fluid?: boolean;
  loading?: 'lazy' | 'eager';
  fetchPriority?: 'high' | 'low' | 'auto';
  ratingSystem?: RatingSystemId;
  onOpenDetails: (item: MediaItem) => void;
  onPlay: (item: MediaItem) => void;
  onToggleWatchlist: (id: string) => void;
}

const VARIANT_WIDTH_CLASSES: Record<MovieCardVariant, string> = {
  standard: 'w-[172px] sm:w-[196px] lg:w-[216px] shrink-0 snap-start',
  series: 'w-[184px] sm:w-[214px] lg:w-[238px] shrink-0 snap-start',
  featured: 'w-[210px] sm:w-[244px] lg:w-[272px] shrink-0 snap-start',
  compact: 'w-[158px] sm:w-[180px] lg:w-[198px] shrink-0 snap-start',
  continue: 'w-[280px] sm:w-[324px] shrink-0 snap-start',
};

export const ExpandableMovieCard: React.FC<ExpandableMovieCardProps> = React.memo(
  ({
    item,
    language,
    isInWatchlist,
    variant = 'standard',
    layout = 'portrait',
    progress,
    badge,
    fluid = false,
    loading = 'lazy',
    fetchPriority = 'auto',
    ratingSystem = 'US',
    onOpenDetails,
    onPlay,
    onToggleWatchlist,
  }) => {
    const cardRef = useRef<HTMLElement>(null);
    const [touchExpanded, setTouchExpanded] = useState(false);

    const cardCopy = CARD_COPY[language];
    const homeCopy = UI_COPY[language].home;
    const localizedTitle = tText(item.title, language);
    const seriesCounts = getSeriesCounts(item);
    const hasImdb = Boolean(item.imdbScore && item.imdbScore.trim().length > 0);
    const typeLabel = item.type === 'series' ? cardCopy.series : cardCopy.film;

    // Close touch-expanded card cleanly when user taps elsewhere
    useEffect(() => {
      if (!touchExpanded) return;
      const handleOutsidePointer = (e: PointerEvent) => {
        if (cardRef.current && !cardRef.current.contains(e.target as Node)) {
          setTouchExpanded(false);
        }
      };
      document.addEventListener('pointerdown', handleOutsidePointer, { passive: true });
      return () => document.removeEventListener('pointerdown', handleOutsidePointer);
    }, [touchExpanded]);

    const handleCardActivation = useCallback(
      (e: React.MouseEvent) => {
        const isCoarsePointer =
          typeof window !== 'undefined' &&
          window.matchMedia?.('(hover: none), (pointer: coarse)').matches;

        if (isCoarsePointer && !touchExpanded) {
          e.preventDefault();
          setTouchExpanded(true);
          return;
        }
        onOpenDetails(item);
      },
      [item, onOpenDetails, touchExpanded]
    );

    // Continue Watching Landscape Card
    if (variant === 'continue') {
      const pct = progress ? Math.max(4, Math.min(98, progress.progressPercent)) : 35;
      const remainingMin = progress
        ? Math.max(1, Math.round((progress.durationSeconds - progress.positionSeconds) / 60))
        : 28;

      let episodeLabel = '';
      if (item.type === 'series' && progress?.episodeId && item.seasons) {
        for (const s of item.seasons) {
          const ep = s.episodes.find((e) => e.id === progress.episodeId);
          if (ep) {
            episodeLabel = `S${s.seasonNumber} E${ep.number}`;
            break;
          }
        }
      }

      return (
        <article
          ref={cardRef}
          className={`fenzo-movie-card ${touchExpanded ? 'is-expanded' : ''} ${
            fluid ? 'w-full' : VARIANT_WIDTH_CLASSES.continue
          }`}
        >
          <div className="fenzo-card-frame">
            <span aria-hidden="true" className="fenzo-card-edge-rim" />

            <div className="fenzo-card-poster-wrap aspect-video">
              <button
                type="button"
                onClick={() => onPlay(item)}
                aria-label={`${cardCopy.watchOnline} — ${localizedTitle}`}
                className="relative block h-full w-full text-start cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#70E000]"
              >
                <MediaImage
                  src={item.backdrop || item.poster}
                  alt={localizedTitle}
                  contentId={item.id}
                  titleFallback={localizedTitle}
                  loading={loading}
                  fetchPriority={fetchPriority}
                  sizes="(max-width: 640px) 92vw, 340px"
                  className="fenzo-card-poster-media absolute inset-0 h-full w-full"
                />
                <span aria-hidden="true" className="fenzo-card-scrim-base" />
                <span aria-hidden="true" className="fenzo-card-light-sweep" />

                <div className="absolute inset-0 z-[5] flex items-center justify-center opacity-0 transition-opacity duration-200 hover:opacity-100 focus-within:opacity-100">
                  <span className="fenzo-card-watch-btn flex h-11 w-11 items-center justify-center rounded-full">
                    <Play className="h-4 w-4 fill-current ms-0.5" aria-hidden="true" />
                  </span>
                </div>

                <div className="absolute inset-x-0 bottom-0 z-[6] p-3.5 sm:p-4">
                  <div className="flex items-end justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-[#F5F7F5] transition-colors truncate">
                        {localizedTitle}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#A0A4AB] font-mono-tabular truncate">
                        {episodeLabel ? `${episodeLabel} · ` : ''}
                        {remainingMin}m {homeCopy.resumeAt}
                      </p>
                    </div>
                  </div>
                  <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-[3px] bg-[#17191D]/90 border border-white/10">
                    <div
                      className="h-full rounded-[2px] bg-gradient-to-r from-[#4FAD00] to-[#70E000]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </button>

              <MagneticButton
                variant="custom"
                magneticStrength="subtle"
                maxOffset={3}
                magneticRadius={10}
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleWatchlist(item.id);
                }}
                aria-pressed={isInWatchlist}
                aria-label={isInWatchlist ? cardCopy.inWatchlist : cardCopy.addWatchlist}
                className={`fenzo-card-watchlist-btn !absolute top-2.5 end-2.5 z-[8] flex h-8 w-8 items-center justify-center cursor-pointer ${
                  isInWatchlist ? 'is-saved opacity-100' : 'opacity-85 hover:opacity-100'
                }`}
              >
                {isInWatchlist ? (
                  <Check className="h-3.5 w-3.5 stroke-[2.4]" aria-hidden="true" />
                ) : (
                  <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </MagneticButton>
            </div>
          </div>
        </article>
      );
    }

    const useLandscape = layout === 'landscape';
    const aspectClass = useLandscape ? 'aspect-video' : 'aspect-[2/3]';
    const imageSrc = useLandscape ? item.backdrop || item.poster : item.poster;
    const widthClass = fluid ? 'w-full' : VARIANT_WIDTH_CLASSES[variant];

    return (
      <article
        ref={cardRef}
        className={`fenzo-movie-card ${touchExpanded ? 'is-expanded' : ''} ${widthClass}`}
      >
        {/* Subtle Season-Layer Effect for Series Cards */}
        {variant === 'series' && !useLandscape && (
          <div
            aria-hidden="true"
            className="mx-3 h-1.5 rounded-t-[8px] border border-b-0 border-black/10 dark:border-white/12 bg-black/5 dark:bg-white/[0.04]"
          />
        )}

        <div className="fenzo-card-frame">
          <span aria-hidden="true" className="fenzo-card-edge-rim" />

          <div className={`fenzo-card-poster-wrap ${aspectClass}`}>
            {/* Base Clickable Artwork */}
            <button
              type="button"
              onClick={handleCardActivation}
              aria-label={localizedTitle}
              aria-expanded={touchExpanded || undefined}
              className="relative block h-full w-full text-start cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#70E000]"
            >
              <MediaImage
                src={imageSrc}
                alt={localizedTitle}
                contentId={item.id}
                titleFallback={localizedTitle}
                loading={loading}
                fetchPriority={fetchPriority}
                sizes={
                  useLandscape
                    ? '(max-width: 640px) 90vw, 360px'
                    : '(max-width: 640px) 46vw, (max-width: 1024px) 25vw, 220px'
                }
                className="fenzo-card-poster-media absolute inset-0 h-full w-full"
              />
              <span aria-hidden="true" className="fenzo-card-scrim-base" />
              <span aria-hidden="true" className="fenzo-card-light-sweep" />
              <span aria-hidden="true" className="fenzo-card-scrim-expanded" />
            </button>

            {/* Clean Resting Top Indicator (Never Collides or Stacks Pills) */}
            <div className="fenzo-card-resting-footer pointer-events-none absolute inset-x-0 top-0 z-[5] flex items-center justify-between gap-2 p-2.5 transition-opacity duration-200">
              {badge ? (
                <span className="inline-flex items-center gap-1 rounded-md bg-[#0B0D0E]/82 border border-[#70E000]/45 px-2 py-0.5 text-[10px] font-bold tracking-wide text-[#70E000] backdrop-blur-md">
                  {badge === 'trending' ? homeCopy.trendingTag : homeCopy.newTag}
                </span>
              ) : variant === 'series' && seriesCounts ? (
                <span className="inline-flex items-center gap-1 rounded-md bg-[#0B0D0E]/82 border border-white/14 px-2 py-0.5 text-[10px] font-semibold font-mono-tabular text-[#F5F7F5] backdrop-blur-md">
                  <Layers className="h-2.5 w-2.5 text-[#70E000]" aria-hidden="true" />
                  {seriesCounts.seasons}{' '}
                  {seriesCounts.seasons === 1
                    ? cardCopy.seasonSingular
                    : cardCopy.seasonsPlural}
                </span>
              ) : (
                <span />
              )}

              {hasImdb && (
                <span className="inline-flex items-center gap-1 rounded-md bg-[#0B0D0E]/82 border border-white/12 px-1.5 py-0.5 text-[10px] font-mono-tabular font-bold text-[#F5F7F5] backdrop-blur-md">
                  <Star className="h-2.5 w-2.5 fill-[#70E000] text-[#70E000]" aria-hidden="true" />
                  {item.imdbScore}
                </span>
              )}
            </div>

            {touchExpanded && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setTouchExpanded(false);
                }}
                aria-label={cardCopy.closePreview}
                className="absolute top-2.5 end-2.5 z-[10] flex h-7 w-7 items-center justify-center rounded-md bg-[#0B0D0E]/90 border border-white/20 text-[#F5F7F5] hover:border-[#70E000] cursor-pointer shadow-md"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}

            {/* Bounded Hover / Focus / Touch Details Overlay */}
            <div
              onClick={handleCardActivation}
              className={`fenzo-card-overlay cursor-pointer ${
                variant === 'compact' || useLandscape ? 'p-3' : 'p-3.5'
              }`}
            >
              <div className="w-full">
                <MovieCardMetadata
                  item={item}
                  language={language}
                  ratingSystem={ratingSystem}
                  variant={variant}
                  layout={layout}
                  onOpenDetails={onOpenDetails}
                />

                <MovieCardActions
                  item={item}
                  language={language}
                  isInWatchlist={isInWatchlist}
                  variant={variant}
                  layout={layout}
                  onPlay={onPlay}
                  onOpenDetails={onOpenDetails}
                  onToggleWatchlist={onToggleWatchlist}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Clean Crisp Footer Title & Unboxed Sub-line */}
        <button
          type="button"
          onClick={() => onOpenDetails(item)}
          className="mt-2.5 block w-full text-start cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#70E000] rounded-[6px] group/title"
        >
          <h3
            className={`font-bold text-[#101114] dark:text-[#F5F7F5] group-hover/title:text-[#4FAD00] dark:group-hover/title:text-[#70E000] transition-colors truncate ${
              variant === 'featured'
                ? 'text-sm sm:text-base'
                : variant === 'compact'
                ? 'text-xs sm:text-sm'
                : 'text-sm'
            }`}
          >
            {localizedTitle}
          </h3>
          <div className="mt-0.5 flex items-center gap-1.5 text-[11.5px] text-[#52555E] dark:text-[#92999A] truncate">
            {item.year > 0 && <span className="font-mono-tabular">{item.year}</span>}
            {item.year > 0 && <span aria-hidden="true">·</span>}
            <span className={item.type === 'series' ? 'text-[#4FAD00] dark:text-[#70E000] font-semibold' : ''}>
              {typeLabel}
            </span>
            {seriesCounts && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">
                  {seriesCounts.episodes} {cardCopy.episodeShort}
                </span>
              </>
            )}
          </div>
        </button>
      </article>
    );
  }
);

ExpandableMovieCard.displayName = 'ExpandableMovieCard';
