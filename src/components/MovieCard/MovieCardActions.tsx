import React from 'react';
import { Bookmark, Check, Info, Play } from 'lucide-react';
import { Language, MediaItem, tText } from '../../types/streaming';
import { MagneticButton } from '../ui/MagneticButton';
import { CARD_COPY, MovieCardVariant } from './MovieCardMetadata';

interface MovieCardActionsProps {
  item: MediaItem;
  language: Language;
  isInWatchlist: boolean;
  variant: MovieCardVariant;
  layout?: 'portrait' | 'landscape';
  onPlay: (item: MediaItem) => void;
  onOpenDetails: (item: MediaItem) => void;
  onToggleWatchlist: (id: string) => void;
}

export const MovieCardActions: React.FC<MovieCardActionsProps> = React.memo(
  ({
    item,
    language,
    isInWatchlist,
    variant,
    layout = 'portrait',
    onPlay,
    onOpenDetails,
    onToggleWatchlist,
  }) => {
    const copy = CARD_COPY[language];
    const localizedTitle = tText(item.title, language);
    const isCompact = variant === 'compact' || layout === 'landscape';

    return (
      <div className="fenzo-card-reveal fenzo-card-reveal-5 flex items-center gap-1.5 pt-2">
        <MagneticButton
          variant="custom"
          magneticStrength="subtle"
          maxOffset={3}
          onClick={(e) => {
            e.stopPropagation();
            onPlay(item);
          }}
          aria-label={`${copy.watchOnline} — ${localizedTitle}`}
          className={`fenzo-card-watch-btn flex flex-1 items-center justify-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5F5F5] ${
            isCompact ? 'min-h-[34px] px-2.5 text-[11px]' : 'min-h-[36px] px-3 text-xs'
          }`}
        >
          <Play className="h-3.5 w-3.5 fill-current shrink-0" aria-hidden="true" />
          <span className="truncate">{copy.watchOnline}</span>
        </MagneticButton>

        <MagneticButton
          variant="custom"
          magneticStrength="subtle"
          maxOffset={2}
          magneticRadius={8}
          onClick={(e) => {
            e.stopPropagation();
            onOpenDetails(item);
          }}
          aria-label={`${copy.details} — ${localizedTitle}`}
          title={copy.details}
          className={`fenzo-card-watchlist-btn flex shrink-0 items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#70E000] ${
            isCompact ? 'h-[34px] w-[34px]' : 'h-[36px] w-[36px]'
          }`}
        >
          <Info className="h-3.5 w-3.5" aria-hidden="true" />
        </MagneticButton>

        <MagneticButton
          variant="custom"
          magneticStrength="subtle"
          maxOffset={2}
          magneticRadius={8}
          onClick={(e) => {
            e.stopPropagation();
            onToggleWatchlist(item.id);
          }}
          aria-pressed={isInWatchlist}
          aria-label={`${isInWatchlist ? copy.inWatchlist : copy.addWatchlist} — ${localizedTitle}`}
          title={isInWatchlist ? copy.inWatchlist : copy.addWatchlist}
          className={`fenzo-card-watchlist-btn flex shrink-0 items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#70E000] ${
            isInWatchlist ? 'is-saved' : ''
          } ${isCompact ? 'h-[34px] w-[34px]' : 'h-[36px] w-[36px]'}`}
        >
          {isInWatchlist ? (
            <Check className="h-3.5 w-3.5 stroke-[2.4]" aria-hidden="true" />
          ) : (
            <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </MagneticButton>
      </div>
    );
  }
);

MovieCardActions.displayName = 'MovieCardActions';
