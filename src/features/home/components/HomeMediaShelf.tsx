import React from 'react';
import { ArrowLeft, ArrowRight, Star } from 'lucide-react';
import { GENRE_LABELS } from '../../../i18n/translations';
import { isRtlLanguage, Language, MediaItem, tText } from '../../../types/streaming';
import { MediaImage } from '../../../components/MediaImage';
import { ExpandableMovieCard, MovieCardVariant } from '../../../components/MovieCard';
import { InfiniteCinematicCarousel, ResponsiveVisibleCards } from '../../../components/InfiniteCarousel';
import { RatingSystemId } from '../../content-rating/models/contentRatingModel';
import { HOME_REDESIGN_COPY } from '../utils/homeCopy';
import { HomeSectionHeader } from './HomeSectionHeader';

interface HomeMediaShelfProps {
  id: string;
  indexLabel: string;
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
  title,
  subtitle,
  items,
  language,
  watchlist,
  ratingSystem,
  cardVariant = 'standard',
  badge,
  visibleCards = { base: 2.08, sm: 3.1, md: 4, lg: 5, xl: 5 },
  actionLabel,
  onActionClick,
  onOpenDetails,
  onPlay,
  onToggleWatchlist,
}) => {
  const isRtl = isRtlLanguage(language);
  const DirectionalArrow = isRtl ? ArrowLeft : ArrowRight;

  if (items.length === 0) return null;

  return (
    <section id={id} aria-label={title} className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 scroll-mt-24">
      <div className="mb-1">
        <span className="text-xs font-bold font-mono-tabular text-[#4FAD00] dark:text-[#70E000]">
          {indexLabel}
        </span>
      </div>

      <InfiniteCinematicCarousel
        title={title}
        subtitle={subtitle}
        items={items}
        language={language}
        loop={items.length > 4}
        visibleCards={visibleCards}
        speed={1}
        headerContainerClassName="px-0"
        trackPaddingClassName="px-0"
        actionSlot={
          actionLabel && onActionClick ? (
            <button
              type="button"
              onClick={onActionClick}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[10px] border border-black/10 dark:border-white/14 bg-white/80 dark:bg-[#181C1E] px-3 text-xs font-bold text-[#101114] dark:text-[#F5F7F5] hover:border-[#70E000]/60 hover:text-[#4FAD00] dark:hover:text-[#70E000] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{actionLabel}</span>
              <DirectionalArrow className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : undefined
        }
        getItemKey={(item) => `${id}-${item.id}`}
        onItemActivate={onOpenDetails}
        renderItem={(item) => (
          <ExpandableMovieCard
            item={item}
            language={language}
            ratingSystem={ratingSystem}
            variant={cardVariant}
            badge={badge}
            fluid
            isInWatchlist={watchlist.includes(item.id)}
            onOpenDetails={onOpenDetails}
            onPlay={onPlay}
            onToggleWatchlist={onToggleWatchlist}
          />
        )}
      />
    </section>
  );
};

interface HiddenGemsEditorialSectionProps {
  language: Language;
  items: MediaItem[];
  watchlist: string[];
  ratingSystem: RatingSystemId;
  onOpenDetails: (item: MediaItem) => void;
  onPlay: (item: MediaItem) => void;
  onToggleWatchlist: (id: string) => void;
}

export const HiddenGemsEditorialSection: React.FC<HiddenGemsEditorialSectionProps> = ({
  language,
  items,
  watchlist,
  ratingSystem,
  onOpenDetails,
  onPlay,
  onToggleWatchlist,
}) => {
  const copy = HOME_REDESIGN_COPY[language];
  const leadGem = items[0];
  const remainingGems = items.slice(1);

  if (!leadGem) return null;

  const leadTitle = tText(leadGem.title, language);
  const leadGenres = leadGem.genres
    .slice(0, 3)
    .map((g) => GENRE_LABELS[g][language])
    .join(' / ');

  return (
    <section
      id="section-hidden-gems"
      aria-labelledby="home-hidden-gems-heading"
      className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 space-y-6 scroll-mt-24"
    >
      <HomeSectionHeader
        id="home-hidden-gems-heading"
        indexLabel="11"
        title={copy.hiddenGemsTitle}
        subtitle={copy.hiddenGemsSubtitle}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Editorial Anchor Gem Card (5 cols) */}
        <article className="fenzo-home-card fenzo-home-surface lg:col-span-5 rounded-[20px] overflow-hidden flex flex-col justify-between">
          <button
            type="button"
            onClick={() => onOpenDetails(leadGem)}
            className="group relative aspect-[16/10] w-full overflow-hidden bg-[#0B0D0E] text-start cursor-pointer"
          >
            <MediaImage
              src={leadGem.backdrop || leadGem.poster}
              alt={leadTitle}
              loading="lazy"
              className="h-full w-full [&_img]:object-cover transition-transform duration-700 group-hover:scale-[1.05]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#111416] via-[#111416]/30 to-transparent"
            />
          </button>

          <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4 text-start">
            <div className="space-y-2">
              <p className="text-[11px] font-bold tracking-wide text-[#4FAD00] dark:text-[#70E000]">
                {copy.hiddenGemsNote}
              </p>
              <h3 className="text-xl font-black text-[#101114] dark:text-[#F5F7F5]">
                {leadTitle}
              </h3>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#52555E] dark:text-[#92999A]">
                <span className="inline-flex items-center gap-1 font-mono-tabular font-bold text-[#101114] dark:text-[#F5F7F5]">
                  <Star className="h-3.5 w-3.5 fill-[#70E000] text-[#70E000]" aria-hidden="true" />
                  {leadGem.imdbScore}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">{leadGem.year}</span>
                <span aria-hidden="true">·</span>
                <span>{leadGenres}</span>
              </div>
              <p className="text-xs sm:text-sm text-[#52555E] dark:text-[#92999A] line-clamp-3 leading-relaxed">
                {tText(leadGem.synopsis, language)}
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => onPlay(leadGem)}
                className="fenzo-home-cta min-h-[40px] flex-1 rounded-[11px] px-4 text-xs font-black cursor-pointer"
              >
                {copy.watchAction}
              </button>
              <button
                type="button"
                onClick={() => onOpenDetails(leadGem)}
                className="min-h-[40px] rounded-[11px] border border-black/10 dark:border-white/14 px-4 text-xs font-bold text-[#101114] dark:text-[#F5F7F5] hover:border-[#70E000]/60 transition-colors cursor-pointer"
              >
                {copy.detailsAction}
              </button>
            </div>
          </div>
        </article>

        {/* Supporting Hidden Gems Carousel (7 cols) */}
        {remainingGems.length > 0 && (
          <div className="lg:col-span-7 flex flex-col justify-center min-w-0">
            <InfiniteCinematicCarousel
              title={copy.hiddenGemsTitle}
              items={remainingGems}
              language={language}
              loop={remainingGems.length > 3}
              visibleCards={{ base: 2.04, sm: 2.6, md: 3, lg: 3.1, xl: 3.2 }}
              speed={1}
              headerContainerClassName="hidden"
              trackPaddingClassName="px-0"
              getItemKey={(item) => `gem-${item.id}`}
              onItemActivate={onOpenDetails}
              renderItem={(item) => (
                <ExpandableMovieCard
                  item={item}
                  language={language}
                  ratingSystem={ratingSystem}
                  variant="standard"
                  fluid
                  isInWatchlist={watchlist.includes(item.id)}
                  onOpenDetails={onOpenDetails}
                  onPlay={onPlay}
                  onToggleWatchlist={onToggleWatchlist}
                />
              )}
            />
          </div>
        )}
      </div>
    </section>
  );
};
