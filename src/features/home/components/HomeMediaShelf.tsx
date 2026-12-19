import React from 'react';
import { AppIcon } from '../../../components/icons';
import { GENRE_LABELS } from '../../../i18n/translations';
import { Language, MediaItem, tText } from '../../../types/streaming';
import { MediaImage } from '../../../components/MediaImage';
import { ExpandableMovieCard, MovieCardVariant } from '../../../components/MovieCard';
import { ResponsiveVisibleCards } from '../../../components/InfiniteCarousel';
import { RatingSystemId } from '../../content-rating/models/contentRatingModel';
import { HOME_REDESIGN_COPY } from '../utils/homeCopy';
import { EditorialCarouselSection, EditorialSectionTone } from './EditorialCarouselSection';

interface HomeMediaShelfProps {
  id: string;
  indexLabel: string;
  totalSectionsLabel?: string;
  showChapterDivider?: boolean;
  showSignature?: boolean;
  showCount?: boolean;
  tone?: EditorialSectionTone;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  items: MediaItem[];
  language: Language;
  watchlist: string[];
  ratingSystem: RatingSystemId;
  cardVariant?: MovieCardVariant;
  badge?: 'trending' | 'new';
  visibleCards?: ResponsiveVisibleCards;
  actionLabel?: string;
  onActionClick?: () => void;
  onOpenDetails: (item: MediaItem) => void;
  onPlay: (item: MediaItem) => void;
  onToggleWatchlist: (id: string) => void;
}

export const HomeMediaShelf: React.FC<HomeMediaShelfProps> = ({
  id,
  indexLabel,
  totalSectionsLabel,
  showChapterDivider = true,
  showSignature = true,
  showCount = true,
  tone = 'editorial',
  eyebrow,
  title,
  subtitle,
  items,
  language,
  watchlist,
  ratingSystem,
  cardVariant = 'standard',
  badge,
  visibleCards = { base: 2, sm: 3, md: 3, lg: 4, xl: 5, xxl: 6, xxxl: 7 },
  actionLabel,
  onActionClick,
  onOpenDetails,
  onPlay,
  onToggleWatchlist,
}) => {
  if (items.length === 0) return null;

  return (
    <EditorialCarouselSection
      id={id}
      indexLabel={indexLabel}
      totalSectionsLabel={totalSectionsLabel}
      showChapterDivider={showChapterDivider}
      showSignature={showSignature}
      showCount={showCount}
      tone={tone}
      eyebrow={eyebrow}
      title={title}
      subtitle={subtitle}
      items={items}
      language={language}
      loop={false}
      visibleCards={visibleCards}
      speed={1}
      actionLabel={actionLabel}
      onActionClick={onActionClick}
      getItemKey={(item) => `${id}-${item.id}`}
      getItemImageUrl={(item) => item.poster}
      onItemActivate={onOpenDetails}
      renderItem={(item, logicalIndex) => {
        const card = (
          <ExpandableMovieCard
            item={item}
            language={language}
            ratingSystem={ratingSystem}
            variant={cardVariant === 'standard' ? 'compact' : cardVariant}
            badge={badge}
            fluid
            isInWatchlist={watchlist.includes(item.id)}
            onOpenDetails={onOpenDetails}
            onPlay={onPlay}
            onToggleWatchlist={onToggleWatchlist}
          />
        );

        if (tone !== 'topRated') return card;

        return (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-[11px] font-mono-tabular px-0.5">
              <span className="inline-flex items-center gap-1 font-bold text-[#101114] dark:text-[#F5F7F5]">
                <AppIcon name="media.rating" size={12} filled tone="active" />
                <span>{item.imdbScore}</span>
              </span>
              <span
                className="h-px flex-1 bg-black/[0.08] dark:bg-white/[0.08]"
                aria-hidden="true"
              />
              <span className="font-semibold text-[#4FAD00] dark:text-[#70E000]">
                #{String(logicalIndex + 1).padStart(2, '0')}
              </span>
            </div>
            {card}
          </div>
        );
      }}
    />
  );
};

interface HiddenGemsEditorialSectionProps {
  language: Language;
  items: MediaItem[];
  watchlist: string[];
  ratingSystem: RatingSystemId;
  indexLabel?: string;
  totalSectionsLabel?: string;
  showChapterDivider?: boolean;
  onOpenDetails: (item: MediaItem) => void;
  onPlay: (item: MediaItem) => void;
  onToggleWatchlist: (id: string) => void;
}

export const HiddenGemsEditorialSection: React.FC<HiddenGemsEditorialSectionProps> = ({
  language,
  items,
  indexLabel = '11',
  totalSectionsLabel,
  showChapterDivider = false,
  onOpenDetails,
  onPlay,
}) => {
  const copy = HOME_REDESIGN_COPY[language];

  if (items.length === 0) return null;

  return (
    <EditorialCarouselSection
      id="section-hidden-gems"
      indexLabel={indexLabel}
      totalSectionsLabel={totalSectionsLabel}
      showChapterDivider={showChapterDivider}
      showSignature={false}
      showCount={false}
      tone="hiddenGems"
      eyebrow={copy.hiddenGemsNote}
      title={copy.hiddenGemsTitle}
      items={items}
      language={language}
      loop={false}
      visibleCards={{ base: 1, sm: 2, md: 2, lg: 3, xl: 4, xxl: 4, xxxl: 5 }}
      speed={1}
      getItemKey={(item) => `gem-${item.id}`}
      getItemImageUrl={(item) => item.backdrop || item.poster}
      onItemActivate={onOpenDetails}
      renderItem={(gem) => {
        const title = tText(gem.title, language);
        const genres = gem.genres
          .slice(0, 2)
          .map((g) => GENRE_LABELS[g][language])
          .join(' / ');

        return (
          <article className="fenzo-home-card fenzo-home-rim fenzo-home-sweep fenzo-home-surface group flex h-full flex-col justify-between overflow-hidden rounded-[18px]">
            <button
              type="button"
              onClick={() => onOpenDetails(gem)}
              className="relative aspect-[16/10] w-full overflow-hidden bg-[#F4F6F5] dark:bg-[#0B0D0E] text-start cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#70E000]"
            >
              <MediaImage
                src={gem.backdrop || gem.poster}
                alt={title}
                contentId={gem.id}
                titleFallback={title}
                loading="lazy"
                sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 340px"
                className="h-full w-full"
                imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.05]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0B0D0E]/76 via-[#0B0D0E]/10 via-42% to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_60%_at_50%_0%,rgba(112,224,0,0.12),transparent_70%)] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              />
              <div className="absolute bottom-2.5 start-3 flex items-center gap-1.5 text-[11px] font-mono-tabular font-bold text-[#141815] dark:text-[#F5F7F5]">
                <AppIcon name="media.rating" size={14} filled tone="active" />
                <span>{gem.imdbScore}</span>
                <span aria-hidden="true" className="text-white/35">·</span>
                <span className="text-[#B6BCBE]">{gem.year}</span>
              </div>
            </button>

            <div className="p-4 flex-1 flex flex-col justify-between gap-3 text-start">
              <div className="space-y-1.5">
                {genres && (
                  <p className="text-[11px] font-semibold text-[#4FAD00] dark:text-[#70E000] truncate">
                    {genres}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => onOpenDetails(gem)}
                  className="block w-full text-start text-sm sm:text-base font-black text-[#101114] dark:text-[#F5F7F5] group-hover:text-[#4FAD00] dark:group-hover:text-[#70E000] transition-colors truncate cursor-pointer"
                >
                  {title}
                </button>
                <p className="text-xs text-[#52555E] dark:text-[#92999A] line-clamp-2 leading-relaxed">
                  {tText(gem.synopsis, language)}
                </p>
              </div>

              <div className="flex items-center gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => onPlay(gem)}
                  className="fenzo-home-cta inline-flex min-h-[34px] flex-1 items-center justify-center gap-1.5 rounded-[10px] px-3 text-xs font-black cursor-pointer"
                >
                  <AppIcon name="media.play" size={14} filled stateMotion="play" />
                  <span>{copy.watchAction}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenDetails(gem)}
                  className="min-h-[34px] rounded-[10px] border border-black/10 dark:border-white/14 px-3 text-xs font-bold text-[#101114] dark:text-[#F5F7F5] hover:border-[#70E000]/60 transition-colors cursor-pointer"
                >
                  {copy.detailsAction}
                </button>
              </div>
            </div>
          </article>
        );
      }}
    />
  );
};
