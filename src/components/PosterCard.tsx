import React from 'react';
import { Bookmark, Check, Info, Play, Star } from 'lucide-react';
import { Language, MediaItem, tText, WatchProgress } from '../types/streaming';
import { GENRE_LABELS, UI_COPY } from '../i18n/translations';
import { MediaImage } from './MediaImage';

interface PosterCardProps {
  item: MediaItem;
  language: Language;
  isInWatchlist: boolean;
  progress?: WatchProgress;
  variant?: 'poster' | 'continue';
  badge?: 'trending' | 'new';
  fluid?: boolean;
  onOpenDetails: (item: MediaItem) => void;
  onPlay: (item: MediaItem) => void;
  onToggleWatchlist: (id: string) => void;
}

export const PosterCard: React.FC<PosterCardProps> = ({
  item,
  language,
  isInWatchlist,
  progress,
  variant = 'poster',
  badge,
  fluid = false,
  onOpenDetails,
  onPlay,
  onToggleWatchlist,
}) => {
  const copy = UI_COPY[language].home;
  const primaryGenre = GENRE_LABELS[item.genres[0]][language];
  const mediaTypeLabel = item.type === 'movie' ? copy.film : copy.series;
  const localizedTitle = tText(item.title, language);
  const localizedTagline = tText(item.tagline, language);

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
      <article className="group relative w-[280px] sm:w-[320px] shrink-0 snap-start">
        <div className="relative overflow-hidden rounded-2xl bg-[#0A1020] ring-1 ring-[#12366A]/85 transition-all duration-300 group-hover:ring-[#FFD000]/75 group-hover:shadow-[0_18px_40px_-12px_rgba(255,208,0,0.22)]">
          <button
            type="button"
            onClick={() => onPlay(item)}
            className="relative block w-full aspect-video text-start cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD000]"
          >
            <MediaImage
              src={item.backdrop}
              alt={localizedTitle}
              titleFallback={localizedTitle}
              className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.04]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A1020] via-[#081A38]/40 to-transparent" />

            <div className="absolute inset-0 flex items-center justify-center">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#0A1020]/85 text-[#FFD000] ring-1 ring-[#FFD000]/40 backdrop-blur-sm transition-all duration-200 group-hover:scale-110 group-hover:bg-[#FFD000] group-hover:text-[#081A38] group-hover:ring-[#FFEB38] group-hover:shadow-[0_0_24px_rgba(255,208,0,0.45)]">
                <Play className="h-4 w-4 fill-current ms-0.5" />
              </span>
            </div>

            <div className="absolute inset-x-0 bottom-0 p-3.5">
              <div className="flex items-end justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-[#F8FAFC] truncate">
                    {localizedTitle}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#A9B6CA] font-mono-tabular truncate">
                    {episodeLabel ? `${episodeLabel} · ` : ''}
                    {remainingMin}m {copy.resumeAt}
                  </p>
                </div>
              </div>
              <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#12366A]/80">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#FFD000] to-[#FFEB38]"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          </button>
        </div>
      </article>
    );
  }

  return (
    <article
      className={`group relative ${
        fluid ? 'w-full' : 'w-[162px] sm:w-[190px] lg:w-[210px] shrink-0 snap-start'
      }`}
    >
      <div className="relative overflow-hidden rounded-2xl bg-[#0A1020] ring-1 ring-[#12366A]/85 transition-all duration-300 group-hover:-translate-y-1 group-hover:ring-[#FFD000]/75 group-hover:shadow-[0_18px_42px_-12px_rgba(255,208,0,0.28)]">
        <button
          type="button"
          onClick={() => onOpenDetails(item)}
          className="relative block w-full aspect-[3/4] text-start cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD000]"
        >
          <MediaImage
            src={item.poster}
            alt={localizedTitle}
            titleFallback={localizedTitle}
            className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.05]"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A1020] via-[#081A38]/25 to-transparent opacity-85 transition-opacity duration-200 group-hover:opacity-95" />
        </button>

        {/* Optional single editorial marker (Trending or New) */}
        {badge && (
          <span className="pointer-events-none absolute top-2.5 start-2.5 rounded-lg bg-[#0A1020]/90 px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase text-[#FFD000] ring-1 ring-[#FFD000]/45 backdrop-blur-sm">
            {badge === 'trending' ? copy.trendingTag : copy.newTag}
          </span>
        )}

        {/* Quick Watchlist Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWatchlist(item.id);
          }}
          aria-label={isInWatchlist ? copy.inWatchlist : copy.addWatchlist}
          className={`absolute top-2.5 end-2.5 z-10 flex h-9 w-9 items-center justify-center rounded-xl backdrop-blur-md transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD000] ${
            isInWatchlist
              ? 'bg-[#FFD000] text-[#081A38] opacity-100 shadow-[0_6px_16px_rgba(255,208,0,0.35)]'
              : 'bg-[#0A1020]/85 text-[#A9B6CA] hover:text-[#081A38] hover:bg-[#FFD000] ring-1 ring-[#12366A] opacity-0 group-hover:opacity-100 focus:opacity-100'
          }`}
        >
          {isInWatchlist ? <Check className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
        </button>

        {/* Hover Info + Quick Actions Overlay */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 p-3 opacity-0 translate-y-2 transition-all duration-200 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0 hidden sm:block">
          <p className="text-[11px] text-[#A9B6CA] line-clamp-2 leading-snug mb-2.5">
            {localizedTagline}
          </p>
          <div className="pointer-events-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onPlay(item);
              }}
              aria-label={`${copy.watchNow} ${localizedTitle}`}
              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[34px] px-2.5 rounded-lg bg-[#FFD000] hover:bg-[#FFEB38] text-xs font-semibold text-[#081A38] shadow-[0_6px_18px_rgba(255,208,0,0.3)] transition-colors cursor-pointer"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span className="truncate">{copy.watchNow}</span>
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenDetails(item);
              }}
              aria-label={`${copy.moreInfo} ${localizedTitle}`}
              className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-lg bg-[#12366A]/90 hover:bg-[#12366A] text-[#F8FAFC] ring-1 ring-[#FFD000]/30 transition-colors cursor-pointer"
            >
              <Info className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onOpenDetails(item)}
        className="mt-2.5 block w-full text-start cursor-pointer focus-visible:outline-none"
      >
        <h3 className="text-sm sm:text-[15px] font-medium text-[#F8FAFC] group-hover:text-[#FFD000] transition-colors truncate">
          {localizedTitle}
        </h3>
        <div className="mt-0.5 flex items-center gap-1.5 text-xs text-[#A9B6CA] truncate">
          <span className="inline-flex items-center gap-0.5 text-[#F8FAFC] font-mono-tabular">
            <Star className="h-3 w-3 fill-[#FFD000] text-[#FFD000]" />
            {item.imdbScore}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-tabular">{item.year}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{primaryGenre}</span>
          <span aria-hidden="true">·</span>
          <span className="shrink-0">{mediaTypeLabel}</span>
        </div>
      </button>
    </article>
  );
};
