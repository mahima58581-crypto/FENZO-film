import React from 'react';
import { Language, MediaItem } from '../../../types/streaming';
import {
  InfiniteCinematicCarousel,
  ResponsiveVisibleCards,
} from '../../../components/InfiniteCarousel';
import { DISCOVERY_COPY } from '../data/copy';
import { ScoredRecommendation, UserTasteProfile } from '../types';
import { DiscoveryMovieCard } from './DiscoveryMovieCard';

interface RecommendationSectionRowProps {
  id?: string;
  title: string;
  subtitle: string;
  language: Language;
  items: ScoredRecommendation[];
  watchlist: string[];
  profile: UserTasteProfile;
  visibleCards?: ResponsiveVisibleCards;
  speed?: number;
  onOpenDetails: (item: MediaItem) => void;
  onPlay: (item: MediaItem) => void;
  onToggleWatchlist: (id: string) => void;
  onLike: (id: string) => void;
  onDislike: (id: string) => void;
  onMarkWatched: (id: string) => void;
  onNotInterested: (id: string) => void;
  onShowSimilar: (item: MediaItem) => void;
}

export const RecommendationSectionRow: React.FC<RecommendationSectionRowProps> = ({
  id,
  title,
  subtitle,
  language,
  items,
  watchlist,
  profile,
  visibleCards = { base: 1.85, sm: 2.8, md: 3.8, lg: 4.6, xl: 5 },
  speed = 1,
  onOpenDetails,
  onPlay,
  onToggleWatchlist,
  onLike,
  onDislike,
  onMarkWatched,
  onNotInterested,
  onShowSimilar,
}) => {
  const emptyFallback = DISCOVERY_COPY[language].sections.emptySectionFallback;

  return (
    <div className="w-full">
      <InfiniteCinematicCarousel
        id={id}
        title={title}
        subtitle={subtitle}
        items={items}
        language={language}
        visibleCards={visibleCards}
        speed={speed}
        getItemKey={(rec) => rec.movie.id}
        onItemActivate={(rec) => onOpenDetails(rec.movie)}
        emptySlot={
          <div className="px-4 sm:px-6 lg:px-10">
            <div className="rounded-2xl bg-[#F5F5F7] dark:bg-[#191A1F]/80 px-5 py-6 text-xs sm:text-sm text-[#555E58] dark:text-[#9D9FA8] ring-1 ring-[#9D9FA8]/25">
              {emptyFallback}
            </div>
          </div>
        }
        renderItem={(rec) => (
          <DiscoveryMovieCard
            recommendation={rec}
            language={language}
            fluid
            isInWatchlist={watchlist.includes(rec.movie.id)}
            isLiked={profile.likedMovieIds.includes(rec.movie.id)}
            isDisliked={profile.dislikedMovieIds.includes(rec.movie.id)}
            isCompleted={profile.completedMovieIds.includes(rec.movie.id)}
            onOpenDetails={onOpenDetails}
            onPlay={onPlay}
            onToggleWatchlist={onToggleWatchlist}
            onLike={onLike}
            onDislike={onDislike}
            onMarkWatched={onMarkWatched}
            onNotInterested={onNotInterested}
            onShowSimilar={onShowSimilar}
          />
        )}
      />
    </div>
  );
};
