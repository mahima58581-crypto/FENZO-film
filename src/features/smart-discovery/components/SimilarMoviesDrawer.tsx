import React, { useEffect } from 'react';
import { Language, MediaItem, tText } from '../../../types/streaming';
import { AppIcon } from '../../../components/icons';
import { DISCOVERY_COPY } from '../data/copy';
import { ScoredRecommendation, UserTasteProfile } from '../types';
import { DiscoveryMovieCard } from './DiscoveryMovieCard';
import { MagneticButton } from '../../../components/ui/MagneticButton';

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
      className="fenzo-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="fenzo-modal-panel my-auto w-full max-w-5xl rounded-3xl p-5 sm:p-8"
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#9D9FA8]/22 dark:border-[#9D9FA8]/20">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#3E414A] dark:text-[#70E000]">
              {copy.kicker}
            </p>
            <h2
              id="similar-movies-heading"
              className="mt-1.5 text-xl sm:text-2xl font-bold text-[#101114] dark:text-[#F5F5F7]"
            >
              {copy.titlePrefix}{' '}
              <span className="text-[#3E414A] dark:text-[#70E000]">
                {tText(anchorMovie.title, language)}
              </span>
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#555E58] dark:text-[#9D9FA8]">
              {copy.subtitle}
            </p>
          </div>

          <MagneticButton
            type="button"
            variant="custom"
            magneticStrength="subtle"
            onClick={onClose}
            aria-label={copy.close}
            className="fenzo-btn fenzo-btn-icon h-10 w-10 shrink-0"
          >
            <AppIcon name="ui.close" size="xs" />
          </MagneticButton>
        </div>

        {similarItems.length === 0 ? (
          <p className="py-10 text-center text-sm text-[#555E58] dark:text-[#9D9FA8]">
            {copy.empty}
          </p>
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
