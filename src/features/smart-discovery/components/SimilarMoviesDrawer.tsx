import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { Language, MediaItem, tText } from '../../../types/streaming';
import { DISCOVERY_COPY } from '../data/copy';
import { ScoredRecommendation, UserTasteProfile } from '../types';
import { DiscoveryMovieCard } from './DiscoveryMovieCard';

interface SimilarMoviesDrawerProps {
  anchorMovie: MediaItem | null;
  similarItems: ScoredRecommendation[];
  language: Language;
  watchlist: string[];
  profile: UserTasteProfile;
  onClose: () => void;
  onOpenDetails: (item: MediaItem) => void;
  onPlay: (item: MediaItem) => void;
  onToggleWatchlist: (id: string) => void;
  onLike: (id: string) => void;
  onDislike: (id: string) => void;
  onMarkWatched: (id: string) => void;
  onNotInterested: (id: string) => void;
  onShowSimilar: (item: MediaItem) => void;
}

export const SimilarMoviesDrawer: React.FC<SimilarMoviesDrawerProps> = ({
  anchorMovie,
  similarItems,
  language,
  watchlist,
  profile,
  onClose,
  onOpenDetails,
  onPlay,
  onToggleWatchlist,
  onLike,
  onDislike,
  onMarkWatched,
  onNotInterested,
  onShowSimilar,
}) => {
  const copy = DISCOVERY_COPY[language].similarModal;

  useEffect(() => {
    if (!anchorMovie) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [anchorMovie, onClose]);

  if (!anchorMovie) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="similar-movies-heading"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#050B16]/88 backdrop-blur-md p-3 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="my-auto w-full max-w-5xl rounded-3xl bg-gradient-to-b from-[#081A38] to-[#050B16] p-5 sm:p-8 ring-1 ring-[#FFD000]/35 shadow-[0_32px_90px_-18px_rgba(5,11,22,0.98)]"
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#12366A]">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#FFD000]">
              {copy.kicker}
            </p>
            <h2
              id="similar-movies-heading"
              className="mt-1.5 text-xl sm:text-2xl font-bold text-[#F8FAFC]"
            >
              {copy.titlePrefix}{' '}
              <span className="text-[#FFD000]">{tText(anchorMovie.title, language)}</span>
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#A9B6CA]">{copy.subtitle}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={copy.close}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#050B16] text-[#A9B6CA] hover:bg-[#FFD000] hover:text-[#081A38] ring-1 ring-[#12366A] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {similarItems.length === 0 ? (
          <p className="py-10 text-center text-sm text-[#A9B6CA]">{copy.empty}</p>
        ) : (
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-5">
            {similarItems.slice(0, 4).map((rec) => (
              <DiscoveryMovieCard
                key={rec.movie.id}
                recommendation={rec}
                language={language}
                fluid
                isInWatchlist={watchlist.includes(rec.movie.id)}
                isLiked={profile.likedMovieIds.includes(rec.movie.id)}
                isDisliked={profile.dislikedMovieIds.includes(rec.movie.id)}
                isCompleted={profile.completedMovieIds.includes(rec.movie.id)}
                onOpenDetails={(item) => {
                  onClose();
                  onOpenDetails(item);
                }}
                onPlay={onPlay}
                onToggleWatchlist={onToggleWatchlist}
                onLike={onLike}
                onDislike={onDislike}
                onMarkWatched={onMarkWatched}
                onNotInterested={onNotInterested}
                onShowSimilar={onShowSimilar}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
