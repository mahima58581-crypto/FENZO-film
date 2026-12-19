import React from 'react';
import { AppIcon } from '../../../components/icons';
import { GENRE_LABELS } from '../../../i18n/translations';
import { Language, MediaItem, tText } from '../../../types/streaming';
import { FenzoWordmark } from '../../../components/FenzoWordmark';
import { MediaImage } from '../../../components/MediaImage';
import { HOME_REDESIGN_COPY } from '../utils/homeCopy';
import { EditorialCarouselSection } from './EditorialCarouselSection';

interface OriginalsSpotlightSectionProps {
  language: Language;
  items: MediaItem[];
  watchlist: string[];
  indexLabel?: string;
  totalSectionsLabel?: string;
  showChapterDivider?: boolean;
  onPlay: (item: MediaItem) => void;
  onOpenDetails: (item: MediaItem) => void;
  onToggleWatchlist: (id: string) => void;
}

export const OriginalsSpotlightSection: React.FC<OriginalsSpotlightSectionProps> = ({
  language,
  items,
  watchlist,
  indexLabel = '05',
  totalSectionsLabel,
  showChapterDivider = false,
  onPlay,
  onOpenDetails,
  onToggleWatchlist,
}) => {
  const copy = HOME_REDESIGN_COPY[language];

  if (items.length === 0) return null;

  return (
    <EditorialCarouselSection
      id="section-originals"
      indexLabel={indexLabel}
      totalSectionsLabel={totalSectionsLabel}
      showChapterDivider={showChapterDivider}
      showSignature={false}
      showCount={false}
      tone="originals"
      eyebrow={copy.originalsKicker}
      title={copy.originalsTitle}
      items={items}
      language={language}
      loop={false}
      autoPlay={false}
      visibleCards={{ base: 1, sm: 2, md: 2, lg: 2, xl: 3, xxl: 3, xxxl: 4 }}
      speed={0.92}
      getItemKey={(item) => `orig-${item.id}`}
      getItemImageUrl={(item) => item.backdrop || item.poster}
      onItemActivate={onOpenDetails}
      renderItem={(item) => {
        const isSaved = watchlist.includes(item.id);
        const title = tText(item.title, language);
        const genresLine = item.genres
          .slice(0, 3)
          .map((g) => GENRE_LABELS[g][language])
          .join(' / ');

        return (
          <article className="fenzo-home-card fenzo-home-rim fenzo-home-surface group relative min-h-[205px] sm:min-h-[230px] overflow-hidden rounded-[20px] bg-[#F4F6F5] dark:bg-[#0B0D0E]">
            {/* Full-Bleed Artwork Background */}
            <button
              type="button"
              onClick={() => onOpenDetails(item)}
              aria-label={`${copy.detailsAction} — ${title}`}
              className="absolute inset-0 h-full w-full cursor-pointer text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#70E000]"
            >
              <MediaImage
                src={item.backdrop || item.poster}
                alt={title}
                contentId={item.id}
                titleFallback={title}
                loading="lazy"
                sizes="(max-width: 640px) 92vw, (max-width: 1280px) 46vw, 480px"
                className="h-full w-full"
                imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0B0D0E]/88 via-[#0B0D0E]/34 via-55% to-transparent"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-[#0B0D0E]/58 via-[#0B0D0E]/12 via-50% to-transparent rtl:bg-gradient-to-l"
              />
            </button>

            {/* Editorial Foreground Content */}
            <div className="pointer-events-none relative z-10 flex h-full min-h-[205px] sm:min-h-[230px] flex-col justify-between p-4 sm:p-5 text-start">
              <div className="flex items-center justify-between gap-3">
                <div className="inline-flex items-center gap-2 text-xs font-bold tracking-wide text-[#2D6200] dark:text-[#70E000]">
                  <FenzoWordmark variant="icon" size="sm" />
                  <span>{copy.originalsKicker}</span>
                </div>

                {item.quality && (
                  <span className="font-mono-tabular text-[11px] font-bold tracking-wider text-[#141815]/85 dark:text-[#F5F7F5]/85">
                    {item.quality}
                  </span>
                )}
              </div>

              <div className="max-w-xl space-y-2 pt-6">
                <h3 className="text-lg sm:text-xl font-black tracking-tight text-[#141815] dark:text-[#F5F7F5] group-hover:text-[#2D6200] dark:group-hover:text-[#70E000] transition-colors text-balance">
                  {title}
                </h3>

                <div className="flex flex-wrap items-center gap-2 text-xs text-[#B6BCBE]">
                  <span className="inline-flex items-center gap-1 font-mono-tabular font-bold text-[#141815] dark:text-[#F5F7F5]">
                    <AppIcon name="media.rating" size={14} filled tone="active" />
                    {item.imdbScore}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">{item.year}</span>
                  {genresLine && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{genresLine}</span>
                    </>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-[#D0D5D7] line-clamp-2 leading-relaxed">
                  {tText(item.synopsis, language)}
                </p>

                <div className="pointer-events-auto flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onPlay(item)}
                    className="fenzo-home-cta inline-flex min-h-[40px] items-center justify-center gap-2 rounded-[11px] px-4 text-xs sm:text-sm font-black cursor-pointer whitespace-nowrap"
                  >
                    <AppIcon name="media.play" size={14} filled stateMotion="play" />
                    <span>{copy.watchAction}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenDetails(item)}
                    className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-[11px] border border-[#111412]/20 dark:border-white/20 bg-[#F4F6F5]/70 dark:bg-[#0B0D0E]/70 backdrop-blur-md px-3.5 text-xs font-bold text-[#141815] dark:text-[#F5F7F5] hover:border-[#70E000]/70 hover:text-[#2D6200] dark:hover:text-[#70E000] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <AppIcon name="media.info" size={14} />
                    <span>{copy.detailsAction}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleWatchlist(item.id)}
                    aria-pressed={isSaved}
                    aria-label={isSaved ? copy.inWatchlist : copy.addWatchlist}
                    className={`flex h-[40px] w-[40px] items-center justify-center rounded-[11px] border backdrop-blur-md transition-colors cursor-pointer ${
                      isSaved
                        ? 'border-[#70E000] bg-[#70E000]/20 text-[#2D6200] dark:text-[#70E000]'
                        : 'border-[#111412]/20 dark:border-white/20 bg-[#F4F6F5]/70 dark:bg-[#0B0D0E]/70 text-[#141815] dark:text-[#F5F7F5] hover:border-[#70E000]/70'
                    }`}
                  >
                    {isSaved ? (
                      <AppIcon name="ui.check" size="xs" />
                    ) : (
                      <AppIcon name="media.watchlist" size="xs" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </article>
        );
      }}
    />
  );
};
