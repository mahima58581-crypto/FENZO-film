import React from 'react';
import {
  Bookmark,
  Check,
  CheckCircle2,
  EyeOff,
  Info,
  Layers,
  Play,
  Star,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import { Language, MediaItem, tText } from '../../../types/streaming';
import { GENRE_LABELS } from '../../../i18n/translations';
import { MediaImage } from '../../../components/MediaImage';
import { DISCOVERY_COPY } from '../data/copy';
import { ScoredRecommendation } from '../types';

interface DiscoveryMovieCardProps {
  recommendation: ScoredRecommendation;
  language: Language;
  isInWatchlist: boolean;
  isLiked: boolean;
  isDisliked: boolean;
  isCompleted: boolean;
  fluid?: boolean;
  onOpenDetails: (item: MediaItem) => void;
  onPlay: (item: MediaItem) => void;
  onToggleWatchlist: (id: string) => void;
  onLike: (id: string) => void;
  onDislike: (id: string) => void;
  onMarkWatched: (id: string) => void;
  onNotInterested: (id: string) => void;
  onShowSimilar: (item: MediaItem) => void;
}

export const DiscoveryMovieCard: React.FC<DiscoveryMovieCardProps> = ({
  recommendation,
  language,
  isInWatchlist,
  isLiked,
  isDisliked,
  isCompleted,
  fluid = false,
  onOpenDetails,
  onPlay,
  onToggleWatchlist,
  onLike,
  onDislike,
  onMarkWatched,
  onNotInterested,
  onShowSimilar,
}) => {
  const { movie, explanation } = recommendation;
  const copy = DISCOVERY_COPY[language].card;
  const localizedTitle = tText(movie.title, language);
  const localizedExplanation = tText(explanation, language);
  const primaryGenres = movie.genres
    .slice(0, 2)
    .map((g) => GENRE_LABELS[g][language])
    .join(' / ');
  const contentTypeLabel = movie.type === 'movie' ? copy.film : copy.series;

  return (
    <article
      className={`group relative flex flex-col ${
        fluid ? 'w-full' : 'w-[205px] sm:w-[228px] lg:w-[244px] shrink-0 snap-start'
      }`}
    >
      <div className="relative overflow-hidden rounded-2xl bg-[#0A1020] ring-1 ring-[#12366A]/90 transition-all duration-300 group-hover:-translate-y-1 group-hover:ring-[#FFD000]/80 group-hover:shadow-[0_20px_46px_-14px_rgba(255,208,0,0.28)]">
        <button
          type="button"
          onClick={() => onOpenDetails(movie)}
          className="relative block w-full aspect-[3/4] text-start cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD000]"
        >
          <MediaImage
            src={movie.poster}
            alt={localizedTitle}
            titleFallback={localizedTitle}
            loading="lazy"
            className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.05]"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050B16] via-[#081A38]/25 to-transparent opacity-90" />
        </button>

        {/* Top Watchlist Toggle */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWatchlist(movie.id);
          }}
          aria-label={isInWatchlist ? copy.watchlistSaved : copy.watchlistAdd}
          className={`absolute top-2.5 end-2.5 z-10 flex h-9 w-9 items-center justify-center rounded-xl backdrop-blur-md transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD000] ${
            isInWatchlist
              ? 'bg-[#FFD000] text-[#081A38] opacity-100 shadow-[0_6px_16px_rgba(255,208,0,0.35)]'
              : 'bg-[#050B16]/85 text-[#A9B6CA] hover:text-[#081A38] hover:bg-[#FFD000] ring-1 ring-[#12366A] opacity-90 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100'
          }`}
        >
          {isInWatchlist ? <Check className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
        </button>

        {/* Hover Reveal Play + Details Overlay */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 p-3 opacity-0 translate-y-1.5 transition-all duration-200 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0 hidden sm:block">
          <div className="pointer-events-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onPlay(movie);
              }}
              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[36px] px-3 rounded-lg bg-[#FFD000] hover:bg-[#FFEB38] text-xs font-bold text-[#081A38] shadow-[0_6px_18px_rgba(255,208,0,0.32)] transition-colors cursor-pointer"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span className="truncate">{copy.watch}</span>
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenDetails(movie);
              }}
              aria-label={`${copy.details} ${localizedTitle}`}
              className="flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-lg bg-[#12366A]/95 hover:bg-[#12366A] text-[#F8FAFC] ring-1 ring-[#FFD000]/35 transition-colors cursor-pointer"
            >
              <Info className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Title & Clean Unboxed Metadata */}
      <button
        type="button"
        onClick={() => onOpenDetails(movie)}
        className="mt-2.5 block w-full text-start cursor-pointer focus-visible:outline-none"
      >
        <h3 className="text-sm sm:text-[15px] font-semibold text-[#F8FAFC] group-hover:text-[#FFD000] transition-colors truncate">
          {localizedTitle}
        </h3>
        <div className="mt-0.5 flex items-center gap-1.5 text-xs text-[#A9B6CA] truncate">
          <span className="inline-flex items-center gap-0.5 text-[#F8FAFC] font-mono-tabular shrink-0">
            <Star className="h-3 w-3 fill-[#FFD000] text-[#FFD000]" aria-hidden="true" />
            {movie.imdbScore}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-tabular shrink-0">{movie.year}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{primaryGenres}</span>
          <span aria-hidden="true">·</span>
          <span className="shrink-0">{contentTypeLabel}</span>
        </div>
      </button>

      {/* Metadata-Grounded Explanation */}
      <p className="mt-1.5 text-[11px] sm:text-xs text-[#FFEB38]/90 leading-snug line-clamp-2 min-h-[2rem]">
        {localizedExplanation}
      </p>

      {/* Compact Recommendation Feedback Actions */}
      <div className="mt-2.5 flex items-center justify-between gap-1 pt-2 border-t border-[#12366A]/65">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onLike(movie.id)}
            aria-label={isLiked ? copy.liked : copy.like}
            title={isLiked ? copy.liked : copy.like}
            className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors cursor-pointer ${
              isLiked
                ? 'bg-[#FFD000] text-[#081A38]'
                : 'bg-[#0A1020] text-[#A9B6CA] hover:text-[#FFD000] hover:bg-[#12366A]/60'
            }`}
          >
            <ThumbsUp className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => onDislike(movie.id)}
            aria-label={isDisliked ? copy.disliked : copy.dislike}
            title={isDisliked ? copy.disliked : copy.dislike}
            className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors cursor-pointer ${
              isDisliked
                ? 'bg-[#12366A] text-[#FFEB38] ring-1 ring-[#FFD000]'
                : 'bg-[#0A1020] text-[#A9B6CA] hover:text-[#F8FAFC] hover:bg-[#12366A]/60'
            }`}
          >
            <ThumbsDown className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => onMarkWatched(movie.id)}
            aria-label={isCompleted ? copy.watchedDone : copy.markWatched}
            title={isCompleted ? copy.watchedDone : copy.markWatched}
            className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors cursor-pointer ${
              isCompleted
                ? 'bg-[#FFD000]/20 text-[#FFD000] ring-1 ring-[#FFD000]/50'
                : 'bg-[#0A1020] text-[#A9B6CA] hover:text-[#FFD000] hover:bg-[#12366A]/60'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => onNotInterested(movie.id)}
            aria-label={copy.notInterested}
            title={copy.notInterested}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0A1020] text-[#A9B6CA] hover:text-[#F8FAFC] hover:bg-[#12366A]/60 transition-colors cursor-pointer"
          >
            <EyeOff className="h-3.5 w-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onShowSimilar(movie)}
          className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg bg-[#0A1020] hover:bg-[#12366A] text-[11px] font-medium text-[#A9B6CA] hover:text-[#FFD000] ring-1 ring-[#12366A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Layers className="h-3 w-3" aria-hidden="true" />
          <span>{copy.showSimilar}</span>
        </button>
      </div>
    </article>
  );
};
