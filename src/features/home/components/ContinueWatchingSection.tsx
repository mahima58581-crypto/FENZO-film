import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Info, Play, X } from 'lucide-react';
import { isRtlLanguage, Language, MediaItem, tText } from '../../../types/streaming';
import { MediaImage } from '../../../components/MediaImage';
import { InfiniteCinematicCarousel } from '../../../components/InfiniteCarousel';
import { ContinueWatchingEntry } from '../utils/homeCuration';
import { HOME_REDESIGN_COPY } from '../utils/homeCopy';

interface ContinueWatchingSectionProps {
  language: Language;
  entries: ContinueWatchingEntry[];
  onPlay: (item: MediaItem) => void;
  onOpenDetails: (item: MediaItem) => void;
  onRemoveFromProgress?: (mediaId: string) => void;
}

export const ContinueWatchingSection: React.FC<ContinueWatchingSectionProps> = ({
  language,
  entries,
  onPlay,
  onOpenDetails,
  onRemoveFromProgress,
}) => {
  const copy = HOME_REDESIGN_COPY[language];
  const isRtl = isRtlLanguage(language);
  const prefersReducedMotion = useReducedMotion();

  if (entries.length === 0) return null;

  return (
    <section
      id="section-continue-watching"
      aria-label={copy.continueTitle}
      className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 pt-8 sm:pt-10 scroll-mt-24"
    >
      <InfiniteCinematicCarousel
        headerVariant="editorial"
        indexLabel="01"
        title={copy.continueTitle}
        subtitle={copy.continueSubtitle}
        items={entries}
        language={language}
        loop={entries.length > 3}
        visibleCards={{ base: 1.15, sm: 2.04, md: 2.55, lg: 3.1, xl: 3.35 }}
        speed={1}
        headerContainerClassName="px-0"
        trackPaddingClassName="px-0"
        getItemKey={(entry) => `cw-${entry.item.id}`}
        onItemActivate={(entry) => onPlay(entry.item)}
        renderItem={(entry) => {
          const title = tText(entry.item.title, language);
          const mediaTypeLabel =
            entry.item.type === 'series' ? copy.seriesLabel : copy.movieLabel;

          return (
            <article className="fenzo-home-card fenzo-home-rim fenzo-home-sweep fenzo-home-surface group rounded-[18px]">
              <div className="relative aspect-video overflow-hidden bg-[#0B0D0E]">
                <button
                  type="button"
                  onClick={() => onPlay(entry.item)}
                  aria-label={`${copy.continueAction} — ${title}`}
                  className="relative block h-full w-full text-start cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#70E000]"
                >
                  <MediaImage
                    src={entry.item.backdrop || entry.item.poster}
                    alt={title}
                    titleFallback={title}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full [&_img]:object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                  />

                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#0B0D0E]/95 via-[#0B0D0E]/30 to-[#0B0D0E]/35"
                  />

                  {/* Subtle Center Play Medallion Revealed Cleanly on Hover/Focus Without Blocking Art at Rest */}
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 scale-90 transition-all duration-200 group-hover:opacity-100 group-hover:scale-100 group-focus-within:opacity-100 group-focus-within:scale-100">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#70E000] text-[#0B0D0E] shadow-[0_14px_30px_-6px_rgba(112,224,0,0.75)]">
                      <Play className="h-5 w-5 fill-current ms-0.5" aria-hidden="true" />
                    </span>
                  </div>

                  {/* Top Unboxed Metadata Line with Generous Clearance from Corner Controls */}
                  <div className="absolute top-3 start-3.5 end-22 flex items-center gap-1.5 text-[11px] font-semibold text-[#F5F7F5]/95 truncate">
                    <span className="text-[#70E000]">{mediaTypeLabel}</span>
                    {entry.episodeLabel && (
                      <>
                        <span aria-hidden="true" className="text-white/35">·</span>
                        <span className="font-mono-tabular">{entry.episodeLabel}</span>
                      </>
                    )}
                    <span aria-hidden="true" className="text-white/35">·</span>
                    <span className="font-mono-tabular text-[#F5F7F5]/80">
                      {entry.progressPercent}% {copy.watchedLabel}
                    </span>
                  </div>

                  {/* Bottom Lower-Third HUD + Progress Bar */}
                  <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4 space-y-2.5">
                    <div className="flex items-end justify-between gap-2.5">
                      <div className="min-w-0">
                        <h3 className="text-sm sm:text-base font-extrabold text-[#F5F7F5] group-hover:text-[#70E000] transition-colors truncate">
                          {title}
                        </h3>
                        <p className="mt-0.5 text-xs font-mono-tabular text-[#B6BCBE] truncate">
                          {entry.remainingMinutes} {copy.remainingSuffix}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-[8px] bg-[#70E000]/16 border border-[#70E000]/40 px-2.5 py-1 text-[11px] font-bold text-[#70E000] shrink-0 group-hover:bg-[#70E000] group-hover:text-[#0B0D0E] transition-colors">
                        <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                        <span>{copy.continueAction}</span>
                      </span>
                    </div>

                    {/* Direction-Aware Animated Progress Indicator */}
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                      <motion.div
                        initial={prefersReducedMotion ? false : { scaleX: 0 }}
                        whileInView={{ scaleX: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                        style={{
                          width: `${entry.progressPercent}%`,
                          transformOrigin: isRtl ? 'right' : 'left',
                        }}
                        className="h-full rounded-full bg-gradient-to-r from-[#4FAD00] to-[#70E000] shadow-[0_0_10px_rgba(112,224,0,0.55)]"
                      />
                    </div>
                  </div>
                </button>

                {/* Top Corner Controls: Details & Optional Remove from History */}
                <div className="absolute top-2.5 end-2.5 z-10 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenDetails(entry.item);
                    }}
                    aria-label={`${copy.detailsAction} — ${title}`}
                    title={copy.detailsAction}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/18 bg-[#0B0D0E]/80 text-[#F5F7F5] backdrop-blur-md hover:border-[#70E000] hover:text-[#70E000] transition-colors cursor-pointer"
                  >
                    <Info className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>

                  {onRemoveFromProgress && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveFromProgress(entry.item.id);
                      }}
                      aria-label={`${copy.removeHistoryLabel} — ${title}`}
                      title={copy.removeHistoryLabel}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/18 bg-[#0B0D0E]/80 text-[#B6BCBE] backdrop-blur-md hover:border-red-400/75 hover:text-red-300 transition-colors cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        }}
      />
    </section>
  );
};
