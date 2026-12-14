import React from 'react';
import {
  CheckCircle2,
  EyeOff,
  Layers,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import { Language, MediaItem, tText } from '../../../types/streaming';
import { ExpandableMovieCard } from '../../../components/MovieCard';
import { DISCOVERY_COPY } from '../data/copy';
import { ScoredRecommendation } from '../types';
import { MagneticButton } from '../../../components/ui/MagneticButton';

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
  const localizedExplanation = tText(explanation, language);

  return (
    <div
      className={`flex flex-col ${
        fluid ? 'w-full' : 'w-[200px] sm:w-[224px] lg:w-[240px] shrink-0 snap-start'
      }`}
    >
      <ExpandableMovieCard
        item={movie}
        language={language}
        isInWatchlist={isInWatchlist}
        variant={movie.type === 'series' ? 'series' : 'compact'}
        fluid
        onOpenDetails={onOpenDetails}
        onPlay={onPlay}
        onToggleWatchlist={onToggleWatchlist}
      />

      {/* Metadata-Grounded Explanation */}
      <p className="mt-1.5 text-[11px] sm:text-xs text-[#3E414A] dark:text-[#70E000] leading-snug line-clamp-2 min-h-[2rem]">
        {localizedExplanation}
      </p>

      {/* Compact Recommendation Feedback Actions */}
      <div className="mt-2.5 flex items-center justify-between gap-1 pt-2 border-t border-[#9D9FA8]/22 dark:border-[#9D9FA8]/20">
        <div className="flex items-center gap-1">
          <MagneticButton
            type="button"
            variant="custom"
            magneticStrength="subtle"
            maxOffset={3}
            onClick={() => onLike(movie.id)}
            aria-pressed={isLiked}
            aria-label={isLiked ? copy.liked : copy.like}
            title={isLiked ? copy.liked : copy.like}
            className={`fenzo-btn fenzo-btn-icon ${
              isLiked ? 'fenzo-btn-icon-gold is-active' : ''
            } h-8 w-8`}
          >
            <ThumbsUp className="h-3.5 w-3.5" />
          </MagneticButton>

          <MagneticButton
            type="button"
            variant="custom"
            magneticStrength="subtle"
            maxOffset={3}
            onClick={() => onDislike(movie.id)}
            aria-pressed={isDisliked}
            aria-label={isDisliked ? copy.disliked : copy.dislike}
            title={isDisliked ? copy.disliked : copy.dislike}
            className={`fenzo-btn fenzo-btn-icon ${
              isDisliked ? 'fenzo-btn-icon-gold is-active' : ''
            } h-8 w-8`}
          >
            <ThumbsDown className="h-3.5 w-3.5" />
          </MagneticButton>

          <MagneticButton
            type="button"
            variant="custom"
            magneticStrength="subtle"
            maxOffset={3}
            onClick={() => onMarkWatched(movie.id)}
            aria-pressed={isCompleted}
            aria-label={isCompleted ? copy.watchedDone : copy.markWatched}
            title={isCompleted ? copy.watchedDone : copy.markWatched}
            className={`fenzo-btn fenzo-btn-icon ${
              isCompleted ? 'fenzo-btn-icon-gold is-active' : ''
            } h-8 w-8`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
          </MagneticButton>

          <MagneticButton
            type="button"
            variant="custom"
            magneticStrength="subtle"
            maxOffset={3}
            onClick={() => onNotInterested(movie.id)}
            aria-label={copy.notInterested}
            title={copy.notInterested}
            className="fenzo-btn fenzo-btn-icon h-8 w-8"
          >
            <EyeOff className="h-3.5 w-3.5" />
          </MagneticButton>
        </div>

        <MagneticButton
          type="button"
          variant="custom"
          magneticStrength="subtle"
          maxOffset={3}
          onClick={() => onShowSimilar(movie)}
          className="fenzo-btn fenzo-btn-chip h-8 px-2.5 text-[11px] font-medium whitespace-nowrap shrink-0"
        >
          <Layers className="h-3 w-3" aria-hidden="true" />
          <span>{copy.showSimilar}</span>
        </MagneticButton>
      </div>
    </div>
  );
};
