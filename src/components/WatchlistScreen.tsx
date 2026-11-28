import React from 'react';
import { Bookmark, Compass, Trash2 } from 'lucide-react';
import { Language, MediaItem } from '../types/streaming';
import { UI_COPY } from '../i18n/translations';
import { PosterCard } from './PosterCard';

interface WatchlistScreenProps {
  catalog: MediaItem[];
  watchlist: string[];
  language: Language;
  onOpenDetails: (item: MediaItem) => void;
  onPlay: (item: MediaItem) => void;
  onToggleWatchlist: (id: string) => void;
  onExploreHome: () => void;
}

export const WatchlistScreen: React.FC<WatchlistScreenProps> = ({
  catalog,
  watchlist,
  language,
  onOpenDetails,
  onPlay,
  onToggleWatchlist,
  onExploreHome,
}) => {
  const copy = UI_COPY[language].watchlist;
  const savedItems = catalog.filter((item) => watchlist.includes(item.id));

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 pt-8 pb-28 md:pb-16">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#12366A] pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#F8FAFC]">{copy.title}</h1>
          <p className="mt-1.5 text-sm text-[#A9B6CA]">{copy.subtitle}</p>
        </div>
        <span className="text-sm text-[#FFD000] font-semibold font-mono-tabular">
          {savedItems.length} {UI_COPY[language].categories.titlesCount}
        </span>
      </div>

      {savedItems.length === 0 ? (
        <div className="mt-16 flex flex-col items-center justify-center rounded-3xl bg-[#0A1020] px-6 py-16 text-center ring-1 ring-[#12366A]">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#12366A] text-[#FFD000] ring-1 ring-[#FFD000]/35">
            <Bookmark className="h-6 w-6" />
          </div>
          <h2 className="mt-5 text-lg font-semibold text-[#F8FAFC]">{copy.emptyTitle}</h2>
          <p className="mt-2 max-w-md text-sm text-[#A9B6CA]">{copy.emptySubtitle}</p>
          <button
            type="button"
            onClick={onExploreHome}
            className="mt-6 inline-flex items-center gap-2 min-h-[44px] px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#FFD000] to-[#FFEB38] hover:brightness-105 text-sm font-bold text-[#081A38] transition-all cursor-pointer"
          >
            <Compass className="h-4 w-4" />
            <span>{copy.exploreCinema}</span>
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5 sm:gap-6">
          {savedItems.map((item) => (
            <div key={item.id} className="flex flex-col">
              <PosterCard
                item={item}
                language={language}
                fluid
                isInWatchlist={true}
                onOpenDetails={onOpenDetails}
                onPlay={onPlay}
                onToggleWatchlist={onToggleWatchlist}
              />
              <button
                type="button"
                onClick={() => onToggleWatchlist(item.id)}
                className="mt-2 inline-flex items-center gap-1.5 self-start text-xs text-[#A9B6CA] hover:text-[#FFD000] transition-colors cursor-pointer py-1"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{copy.remove}</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
