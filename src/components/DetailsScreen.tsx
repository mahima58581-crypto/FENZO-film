import React from 'react';
import {
  Episode,
  Language,
  MediaItem,
  UserAccount,
  WatchProgress,
} from '../types/streaming';
import { RatingSystemId } from '../features/content-rating/models/contentRatingModel';
import { SeriesFollowState } from '../features/notifications/models/notificationModel';
import { MovieDetailPage } from '../features/movie-detail/pages/MovieDetailPage';

interface DetailsScreenProps {
  item: MediaItem;
  catalog: MediaItem[];
  language: Language;
  account: UserAccount;
  watchlist: string[];
  watchHistoryIds: string[];
  progressMap: Record<string, WatchProgress>;
  ratingSystem: RatingSystemId;
  ratingRevision?: number;
  isFavoriteMovie?: boolean;
  onChangeRatingSystem: (systemId: RatingSystemId) => void;
  seriesFollowState?: SeriesFollowState;
  onFollowSeries: (media: MediaItem) => void;
  onUnfollowSeries: (mediaId: string) => void;
  onToggleSeriesAlerts: (media: MediaItem) => void;
  onToggleFavoriteMovie?: (id: string) => void;
  onExcludeMovie?: (id: string) => void;
  onRatingChanged?: (movieId: string, score: number | null) => void;
  onBack: () => void;
  onGoHome?: () => void;
  onOpenSearch?: () => void;
  onPlay: (item: MediaItem, episode?: Episode, seasonNumber?: number, isTrailer?: boolean) => void;
  onOpenDetails: (item: MediaItem) => void;
  onToggleWatchlist: (id: string) => void;
  onShowToast?: (message: string) => void;
}

export const DetailsScreen: React.FC<DetailsScreenProps> = ({
  item,
  onGoHome,
  onBack,
  ...rest
}) => {
  return (
    <MovieDetailPage
      movieIdOrSlug={item.id}
      onBack={onBack}
      onGoHome={onGoHome ?? onBack}
      {...rest}
    />
  );
};
