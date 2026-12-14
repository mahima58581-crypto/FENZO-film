import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Bookmark, Check, Info, Play, Star } from 'lucide-react';
import { GENRE_LABELS } from '../../../i18n/translations';
import { Language, MediaItem, tText } from '../../../types/streaming';
import { FenzoWordmark } from '../../../components/FenzoWordmark';
import { MediaImage } from '../../../components/MediaImage';
import { HOME_REDESIGN_COPY } from '../utils/homeCopy';
import { HomeSectionHeader } from './HomeSectionHeader';

interface OriginalsSpotlightSectionProps {
  language: Language;
  items: MediaItem[];
  watchlist: string[];
  onPlay: (item: MediaItem) => void;
  onOpenDetails: (item: MediaItem) => void;
  onToggleWatchlist: (id: string) => void;
}

export const OriginalsSpotlightSection: React.FC<OriginalsSpotlightSectionProps> = ({
  language,
  items,
  watchlist,
  onPlay,
  onOpenDetails,
  onToggleWatchlist,
}) => {
  const copy = HOME_REDESIGN_COPY[language];
  const prefersReducedMotion = useReducedMotion();
  const [selectedIndex, setSelectedIndex] = useState(0);

  // Auto-advance single spotlight card every 10 seconds
  useEffect(() => {
    if (items.length <= 1 || prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      setSelectedIndex((prev) => (prev + 1) % items.length);
    }, 10000);
    return () => window.clearInterval(timer);
  }, [items.length, prefersReducedMotion]);

  if (items.length === 0) return null;

  const activeItem = items[selectedIndex % items.length] ?? items[0];
  const isSaved = watchlist.includes(activeItem.id);
  const title = tText(activeItem.title, language);
  const genresLine = activeItem.genres
    .slice(0, 3)
    .map((g) => GENRE_LABELS[g][language])
    .join(' / ');

  return (
    <section
      id="section-originals"
      aria-labelledby="home-originals-heading"
      className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 scroll-mt-24"
    >
      <HomeSectionHeader
        id="home-originals-heading"
        indexLabel="05"
        title={copy.originalsTitle}
        subtitle={copy.originalsSubtitle}
        actionSlot={
          items.length > 1 && (
            <div className="inline-flex items-center gap-1 rounded-[11px] border border-black/10 dark:border-white/12 bg-white/80 dark:bg-[#111416] p-1">
              {items.map((item, idx) => {
                const active = idx === selectedIndex % items.length;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedIndex(idx)}
                    aria-pressed={active}
                    className={`min-h-[32px] rounded-[8px] px-2.5 text-xs font-mono-tabular font-bold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#70E000] text-[#0B0D0E]'
                        : 'text-[#52555E] dark:text-[#92999A] hover:text-[#101114] dark:hover:text-[#F5F7F5]'
                    }`}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </button>
                );
              })}
            </div>
          )
        }
      />

      <div className="fenzo-home-surface relative overflow-hidden rounded-[24px]">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Editorial Copy & Actions (5 cols) */}
          <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6 text-start">
            <div className="space-y-3.5">
              <div className="flex items-center gap-2 text-xs font-bold tracking-wide text-[#4FAD00] dark:text-[#70E000]">
                <FenzoWordmark variant="icon" size="sm" />
                <span>{copy.originalsKicker}</span>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeItem.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: prefersReducedMotion ? 0.01 : 0.35 }}
                  className="space-y-3"
                >
                  <h3 className="text-2xl sm:text-3xl font-black tracking-tight text-[#101114] dark:text-[#F5F7F5] text-balance">
                    {title}
                  </h3>

                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#52555E] dark:text-[#92999A]">
                    <span className="inline-flex items-center gap-1 font-mono-tabular font-bold text-[#101114] dark:text-[#F5F7F5]">
                      <Star className="h-3.5 w-3.5 fill-[#70E000] text-[#70E000]" aria-hidden="true" />
                      {activeItem.imdbScore}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">{activeItem.year}</span>
                    <span aria-hidden="true">·</span>
                    <span>{genresLine}</span>
                    {activeItem.quality && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular font-semibold text-[#4FAD00] dark:text-[#70E000]">
                          {activeItem.quality}
                        </span>
                      </>
                    )}
                  </div>

                  <p className="text-sm text-[#52555E] dark:text-[#92999A] line-clamp-3 leading-relaxed">
                    {tText(activeItem.synopsis, language)}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onPlay(activeItem)}
                className="fenzo-home-cta inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[12px] px-5 text-xs sm:text-sm font-black cursor-pointer whitespace-nowrap"
              >
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                <span>{copy.watchAction}</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenDetails(activeItem)}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[12px] border border-black/10 dark:border-white/14 px-4 text-xs sm:text-sm font-bold text-[#101114] dark:text-[#F5F7F5] hover:border-[#70E000]/60 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Info className="h-4 w-4" aria-hidden="true" />
                <span>{copy.detailsAction}</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleWatchlist(activeItem.id)}
                aria-pressed={isSaved}
                aria-label={isSaved ? copy.inWatchlist : copy.addWatchlist}
                className={`flex h-[44px] w-[44px] items-center justify-center rounded-[12px] border transition-colors cursor-pointer ${
                  isSaved
                    ? 'border-[#70E000] bg-[#70E000]/15 text-[#4FAD00] dark:text-[#70E000]'
                    : 'border-black/10 dark:border-white/14 text-[#52555E] dark:text-[#92999A] hover:border-[#70E000]/60'
                }`}
              >
                {isSaved ? <Check className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Wide Cinematic Artwork Stage (7 cols) */}
          <button
            type="button"
            onClick={() => onOpenDetails(activeItem)}
            className="group relative lg:col-span-7 min-h-[250px] sm:min-h-[340px] overflow-hidden bg-[#0B0D0E] text-start cursor-pointer"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={`art-${activeItem.id}`}
                initial={prefersReducedMotion ? false : { opacity: 0, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: prefersReducedMotion ? 0.01 : 0.45 }}
                className="h-full w-full"
              >
                <MediaImage
                  src={activeItem.backdrop || activeItem.poster}
                  alt={title}
                  loading="lazy"
                  className="h-full w-full [&_img]:object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                />
              </motion.div>
            </AnimatePresence>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-[#111416] via-[#111416]/25 to-transparent rtl:lg:bg-gradient-to-l opacity-90"
            />
          </button>
        </div>
      </div>
    </section>
  );
};
