import React from 'react';
import {
  Bookmark,
  Heart,
  Info,
  Play,
  Share2,
  Tv,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Language, MediaItem } from '../types/streaming';
import { UI_COPY } from '../i18n/translations';

interface VideoControlsProps {
  language: Language;
  media: MediaItem;
  isLiked: boolean;
  likesCount: number;
  isInWatchlist: boolean;
  isMuted: boolean;
  onToggleLike: () => void;
  onToggleWatchlist: () => void;
  onShare: () => void;
  onOpenDetails: () => void;
  onWatchFull: () => void;
  onToggleMute: () => void;
}

const formatCompactCount = (num: number): string => {
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return String(num);
};

export const VideoControls: React.FC<VideoControlsProps> = ({
  language,
  media,
  isLiked,
  likesCount,
  isInWatchlist,
  isMuted,
  onToggleLike,
  onToggleWatchlist,
  onShare,
  onOpenDetails,
  onWatchFull,
  onToggleMute,
}) => {
  const copy = UI_COPY[language].clips;

  return (
    <>
      {/* Top-End Sound Toggle */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggleMute();
        }}
        aria-label={isMuted ? copy.unmute : copy.mute}
        className={`absolute top-4 end-3 sm:end-4 z-20 flex h-10 w-10 items-center justify-center rounded-full backdrop-blur-md transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD000] ${
          isMuted
            ? 'bg-[#050B16]/72 text-[#F8FAFC] ring-1 ring-[#12366A] hover:ring-[#FFD000]/70'
            : 'bg-[#FFD000] text-[#081A38] ring-1 ring-[#FFEB38] shadow-[0_0_18px_rgba(255,208,0,0.45)]'
        }`}
      >
        {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
      </button>

      {/* Vertical Right/End Action Rail */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex flex-col items-center gap-3.5"
      >
        {/* Like */}
        <button
          type="button"
          onClick={onToggleLike}
          aria-pressed={isLiked}
          aria-label={copy.like}
          className="group flex flex-col items-center gap-1 cursor-pointer focus-visible:outline-none"
        >
          <span
            className={`flex h-11 w-11 items-center justify-center rounded-full backdrop-blur-md transition-all duration-200 group-active:scale-90 ${
              isLiked
                ? 'bg-[#FFD000] text-[#081A38] shadow-[0_0_20px_rgba(255,208,0,0.5)]'
                : 'bg-[#050B16]/72 text-[#F8FAFC] ring-1 ring-[#12366A] group-hover:ring-[#FFD000]/70 group-hover:text-[#FFD000]'
            }`}
          >
            <Heart className={`h-5 w-5 ${isLiked ? 'fill-current' : ''}`} />
          </span>
          <span className="text-[11px] font-mono-tabular font-semibold text-[#F8FAFC] drop-shadow">
            {formatCompactCount(likesCount + (isLiked ? 1 : 0))}
          </span>
        </button>

        {/* Add to Favorites / Watchlist */}
        <button
          type="button"
          onClick={onToggleWatchlist}
          aria-pressed={isInWatchlist}
          aria-label={isInWatchlist ? copy.saved : copy.favorite}
          className="group flex flex-col items-center gap-1 cursor-pointer focus-visible:outline-none"
        >
          <span
            className={`flex h-11 w-11 items-center justify-center rounded-full backdrop-blur-md transition-all duration-200 group-active:scale-90 ${
              isInWatchlist
                ? 'bg-[#FFD000] text-[#081A38] shadow-[0_0_18px_rgba(255,208,0,0.45)]'
                : 'bg-[#050B16]/72 text-[#F8FAFC] ring-1 ring-[#12366A] group-hover:ring-[#FFD000]/70 group-hover:text-[#FFD000]'
            }`}
          >
            <Bookmark className={`h-5 w-5 ${isInWatchlist ? 'fill-current' : ''}`} />
          </span>
          <span className="text-[11px] font-medium text-[#F8FAFC] drop-shadow">
            {isInWatchlist ? copy.saved : copy.favorite}
          </span>
        </button>

        {/* Share */}
        <button
          type="button"
          onClick={onShare}
          aria-label={copy.share}
          className="group flex flex-col items-center gap-1 cursor-pointer focus-visible:outline-none"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#050B16]/72 text-[#F8FAFC] ring-1 ring-[#12366A] backdrop-blur-md transition-all duration-200 group-hover:ring-[#FFD000]/70 group-hover:text-[#FFD000] group-active:scale-90">
            <Share2 className="h-5 w-5" />
          </span>
          <span className="text-[11px] font-medium text-[#F8FAFC] drop-shadow">
            {copy.share}
          </span>
        </button>

        {/* View Movie Details */}
        <button
          type="button"
          onClick={onOpenDetails}
          aria-label={copy.details}
          className="group flex flex-col items-center gap-1 cursor-pointer focus-visible:outline-none"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#050B16]/72 text-[#F8FAFC] ring-1 ring-[#12366A] backdrop-blur-md transition-all duration-200 group-hover:ring-[#FFD000]/70 group-hover:text-[#FFD000] group-active:scale-90">
            <Info className="h-5 w-5" />
          </span>
          <span className="text-[11px] font-medium text-[#F8FAFC] drop-shadow">
            {copy.details}
          </span>
        </button>

        {/* Open Related Series (if series) */}
        {media.type === 'series' && (
          <button
            type="button"
            onClick={onOpenDetails}
            aria-label={copy.openSeries}
            className="group flex flex-col items-center gap-1 cursor-pointer focus-visible:outline-none"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#12366A]/85 text-[#FFD000] ring-1 ring-[#FFD000]/55 backdrop-blur-md transition-all duration-200 group-hover:bg-[#FFD000] group-hover:text-[#081A38] group-active:scale-90">
              <Tv className="h-5 w-5" />
            </span>
            <span className="text-[11px] font-medium text-[#FFEB38] drop-shadow">
              {copy.openSeries}
            </span>
          </button>
        )}

        {/* Watch Full Movie / Series */}
        <button
          type="button"
          onClick={onWatchFull}
          aria-label={copy.watchFull}
          className="group flex flex-col items-center gap-1 cursor-pointer focus-visible:outline-none"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#FFD000] to-[#FFEB38] text-[#081A38] shadow-[0_8px_24px_-4px_rgba(255,208,0,0.65)] transition-transform duration-200 group-hover:scale-105 group-active:scale-95">
            <Play className="h-5 w-5 fill-current ms-0.5" />
          </span>
          <span className="text-[11px] font-semibold text-[#FFD000] drop-shadow">
            {copy.watchFull}
          </span>
        </button>
      </div>
    </>
  );
};
