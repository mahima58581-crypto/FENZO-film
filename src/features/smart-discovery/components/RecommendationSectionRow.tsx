import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { isRtlLanguage, Language, MediaItem } from '../../../types/streaming';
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
  onOpenDetails,
  onPlay,
  onToggleWatchlist,
  onLike,
  onDislike,
  onMarkWatched,
  onNotInterested,
  onShowSimilar,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const isRtl = isRtlLanguage(language);
  const emptyFallback = DISCOVERY_COPY[language].sections.emptySectionFallback;

  const handleScroll = (direction: 'prev' | 'next') => {
    const container = scrollRef.current;
    if (!container) return;
    const distance = Math.max(320, container.clientWidth * 0.72);
    const delta =
      direction === 'next' ? (isRtl ? -distance : distance) : isRtl ? distance : -distance;
    container.scrollBy({ left: delta, behavior: 'smooth' });
  };

  return (
    <section id={id} className="relative scroll-mt-24">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 mb-5 flex items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <span aria-hidden="true" className="h-5 w-1 rounded-full bg-[#FFD000] shrink-0" />
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#F8FAFC] truncate">
              {title}
            </h2>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-[#A9B6CA] max-w-2xl leading-relaxed">
            {subtitle}
          </p>
        </div>

        {items.length > 0 && (
          <div className="hidden md:flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => handleScroll('prev')}
              aria-label="Scroll previous"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0A1020] text-[#A9B6CA] ring-1 ring-[#12366A] hover:bg-[#FFD000] hover:text-[#081A38] hover:ring-[#FFEB38] transition-colors cursor-pointer"
            >
              {isRtl ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => handleScroll('next')}
              aria-label="Scroll next"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0A1020] text-[#A9B6CA] ring-1 ring-[#12366A] hover:bg-[#FFD000] hover:text-[#081A38] hover:ring-[#FFEB38] transition-colors cursor-pointer"
            >
              {isRtl ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </button>
          </div>
        )}
      </div>

      {items.length === 0 ? (
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="rounded-2xl bg-[#0A1020]/70 px-5 py-6 text-xs sm:text-sm text-[#A9B6CA] ring-1 ring-[#12366A]">
            {emptyFallback}
          </div>
        </div>
      ) : (
        <div
          ref={scrollRef}
          className="mx-auto max-w-[1440px] flex gap-4 sm:gap-5 overflow-x-auto no-scrollbar snap-x snap-mandatory px-4 sm:px-6 lg:px-10 pb-2"
        >
          {items.map((rec) => (
            <DiscoveryMovieCard
              key={rec.movie.id}
              recommendation={rec}
              language={language}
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
          ))}
        </div>
      )}
    </section>
  );
};
