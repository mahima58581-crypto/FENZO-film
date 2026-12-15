import React from 'react';
import { Language, MediaItem, WatchProgress } from '../types/streaming';
import { RatingSystemId } from '../features/content-rating/models/contentRatingModel';
import { ExpandableMovieCard, MovieCardVariant } from './MovieCard';

interface PosterCardProps {
  item: MediaItem;
  language: Language;
  isInWatchlist: boolean;
  progress?: WatchProgress;
  variant?: 'poster' | 'continue';
  cardVariant?: MovieCardVariant;
  badge?: 'trending' | 'new';
  fluid?: boolean;
  loading?: 'lazy' | 'eager';
  fetchPriority?: 'high' | 'low' | 'auto';
  ratingSystem?: RatingSystemId;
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
  cardVariant,
  badge,
  fluid = false,
  loading = 'lazy',
  fetchPriority = 'auto',
  ratingSystem = 'US',
  onOpenDetails,
  onPlay,
  onToggleWatchlist,
}) => {
  const resolvedVariant: MovieCardVariant =
    variant === 'continue'
      ? 'continue'
      : cardVariant ?? (item.type === 'series' ? 'series' : 'standard');

  return (
    <ExpandableMovieCard
      item={item}
      language={language}
      isInWatchlist={isInWatchlist}
      progress={progress}
      variant={resolvedVariant}
      badge={badge}
      fluid={fluid}
      loading={loading}
      fetchPriority={fetchPriority}
      ratingSystem={ratingSystem}
      onOpenDetails={onOpenDetails}
      onPlay={onPlay}
      onToggleWatchlist={onToggleWatchlist}
    />
  );
};
