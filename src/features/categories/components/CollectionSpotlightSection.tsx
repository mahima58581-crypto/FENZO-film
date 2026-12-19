import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AppIcon } from '../../../components/icons';
import { isRtlLanguage, Language, MediaItem, tText } from '../../../types/streaming';
import { FenzoWordmark } from '../../../components/FenzoWordmark';
import { MediaImage } from '../../../components/MediaImage';
import { CategoryDefinition } from '../models/categoryModel';
import { COLLECTIONS_EDITORIAL_COPY } from '../utils/collectionsArtDirection';

import catFenzoSelectionImg from '../../../assets/images/cat_fenzo_selection_teal_1796574577424.jpg';
import catAwardLaurelImg from '../../../assets/images/cat_award_laurel_teal_1796574577168.jpg';
import catHiddenGemsImg from '../../../assets/images/cat_hidden_gems_teal_1796574578867.jpg';
import catCrimeNoirImg from '../../../assets/images/cat_crime_noir_1795867603146.jpg';
import catHistoricalCitadelImg from '../../../assets/images/cat_historical_citadel_1795867602531.jpg';

interface CollectionSpotlightSectionProps {
  language: Language;
  collections: CategoryDefinition[];
  onSelectCollection: (routeSlug: string) => void;
  onOpenDetails: (item: MediaItem) => void;
}

const SPOTLIGHT_PREFERRED_IDS = [
  'modern-masterpieces',
  'award-winning',
  'fenzo-selection',
  'hidden-gems',
  'essential-crime',
];

const SPOTLIGHT_ARTWORK_OVERRIDES: Partial<Record<string, string>> = {
  'fenzo-selection': catFenzoSelectionImg,
  'award-winning': catAwardLaurelImg,
  'hidden-gems': catHiddenGemsImg,
  'essential-crime': catCrimeNoirImg,
  'timeless-cinema': catHistoricalCitadelImg,
};

export const CollectionSpotlightSection: React.FC<CollectionSpotlightSectionProps> = ({
  language,
  collections,
  onSelectCollection,
  onOpenDetails,
}) => {
  const copy = COLLECTIONS_EDITORIAL_COPY[language];
  const prefersReducedMotion = useReducedMotion();
  const isRtl = isRtlLanguage(language);

  const spotlightCandidates = useMemo(() => {
    const populated = collections.filter((c) => c.count > 0);
    const chosen: CategoryDefinition[] = [];
    for (const id of SPOTLIGHT_PREFERRED_IDS) {
      const found = populated.find((c) => c.id === id);
      if (found) chosen.push(found);
      if (chosen.length >= 3) break;
    }
    if (chosen.length === 0 && populated.length > 0) {
      return populated.slice(0, 3);
    }
    return chosen;
  }, [collections]);

  const [selectedIdx, setSelectedIdx] = useState(0);
  const activeCollection = spotlightCandidates[selectedIdx] ?? spotlightCandidates[0];

  if (!activeCollection) return null;

  const movieCount = activeCollection.items.filter((i) => i.type === 'movie').length;
  const seriesCount = activeCollection.items.filter((i) => i.type === 'series').length;
  const heroArt =
    SPOTLIGHT_ARTWORK_OVERRIDES[activeCollection.id] ??
    activeCollection.artwork ??
    activeCollection.featuredItem?.backdrop ??
    activeCollection.items[0]?.backdrop ??
    null;

  const previewItems = activeCollection.items.slice(0, 4);

  return (
    <section aria-label={copy.spotlightKicker} className="relative">
      <div className="fenzo-collections-surface relative overflow-hidden rounded-[26px] p-5 sm:p-8 lg:p-10">
        {/* Subtle Animated Emerald Light Accent */}
        <div
          aria-hidden="true"
          className="fenzo-collections-aura pointer-events-none absolute -top-24 end-[12%] h-72 w-72 rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(112, 224, 0, 0.16) 0%, rgba(112, 224, 0, 0.02) 60%, transparent 78%)',
          }}
        />

        {/* Editorial Top Switcher for Curated Spotlight Worlds */}
        {spotlightCandidates.length > 1 && (
          <div className="relative z-10 mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#111412]/[0.08] dark:border-white/[0.08] pb-4">
            <div className="flex items-center gap-2 text-xs font-bold text-[#2D6200] dark:text-[#70E000]">
              <AppIcon name="ui.ai" size={14} />
              <span>{copy.spotlightKicker}</span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {spotlightCandidates.map((col, idx) => {
                const active = col.id === activeCollection.id;
                return (
                  <button
                    key={col.id}
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    aria-pressed={active}
                    className={`min-h-[34px] rounded-[10px] px-3 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#70E000] text-[#0B0D0E]'
                        : 'border border-[#111412]/10 dark:border-white/10 bg-[#F4F6F5]/75 dark:bg-[#0B0D0E]/75 text-[#555E58] dark:text-[#92999A] hover:text-[#141815] dark:hover:text-[#F5F7F5] hover:border-[#111412]/25 dark:hover:border-white/25'
                    }`}
                  >
                    {tText(col.title, language)}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
          {/* Large 16:9 Editorial Artwork */}
          <div className="lg:col-span-7">
            <div className="group relative aspect-[16/9] w-full overflow-hidden rounded-[20px] border border-[#111412]/12 dark:border-white/12 bg-[#F4F6F5] dark:bg-[#0B0D0E]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeCollection.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: prefersReducedMotion ? 0.01 : 0.42, ease: [0.16, 1, 0.3, 1] }}
                  className="h-full w-full"
                >
                  {heroArt ? (
                    <MediaImage
                      src={heroArt}
                      alt={tText(activeCollection.title, language)}
                      loading="eager"
                      className="h-full w-full [&_img]:object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-white dark:bg-[#181C1E] text-[#555E58] dark:text-[#92999A]">
                      <AppIcon name="nav.movies" size={48} className="opacity-40" />
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0D0E]/90 via-transparent to-[#0B0D0E]/35"
              />

              {/* Subtle Top Brand Overlay + Bottom Featured Title Link */}
              <div className="absolute top-4 start-4 flex items-center gap-2">
                <FenzoWordmark variant="icon" size="sm" />
                <span className="text-xs font-bold tracking-wide text-[#2D6200] dark:text-[#70E000]">
                  {tText(activeCollection.kicker, language)}
                </span>
              </div>

              {activeCollection.featuredItem && (
                <button
                  type="button"
                  onClick={() => onOpenDetails(activeCollection.featuredItem!)}
                  className="absolute bottom-4 inset-x-4 flex items-center justify-between gap-3 rounded-[14px] border border-[#111412]/12 dark:border-white/12 bg-[#F4F6F5]/82 dark:bg-[#0B0D0E]/82 backdrop-blur-md px-4 py-2.5 text-start transition-colors hover:border-[#70E000]/60 cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-[#2D6200] dark:text-[#70E000]">
                      IMDb {activeCollection.featuredItem.imdbScore} · {activeCollection.featuredItem.year}
                    </p>
                    <p className="text-sm font-extrabold text-[#141815] dark:text-[#F5F7F5] truncate">
                      {tText(activeCollection.featuredItem.title, language)}
                    </p>
                  </div>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#70E000] text-[#0B0D0E]">
                    <AppIcon name="media.play" size={14} filled stateMotion="play" />
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* Right Editorial Narrative, Stats & CTA */}
          <div className="lg:col-span-5 space-y-5 text-start">
            <div className="space-y-2.5">
              <p className="text-xs font-bold tracking-wide text-[#2D6200] dark:text-[#70E000]">
                {tText(activeCollection.kicker, language)}
              </p>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-[#141815] dark:text-[#F5F7F5] text-balance leading-[1.15]">
                {tText(activeCollection.title, language)}
              </h2>
              <p className="text-sm sm:text-base text-[#555E58] dark:text-[#92999A] leading-relaxed">
                {tText(activeCollection.description, language)}
              </p>
            </div>

            {/* Real Tabular Breakdown: Total / Movies / Series */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-[#111412]/[0.08] dark:border-white/[0.08] py-3.5 text-xs text-[#555E58] dark:text-[#92999A]">
              <div className="flex items-baseline gap-1.5">
                <span className="text-lg font-black font-mono-tabular text-[#2D6200] dark:text-[#70E000]">
                  {activeCollection.count}
                </span>
                <span>{copy.titlesCountLabel}</span>
              </div>
              {movieCount > 0 && (
                <>
                  <span aria-hidden="true" className="text-white/20">·</span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-base font-extrabold font-mono-tabular text-[#141815] dark:text-[#F5F7F5]">
                      {movieCount}
                    </span>
                    <span>{copy.moviesUnit}</span>
                  </div>
                </>
              )}
              {seriesCount > 0 && (
                <>
                  <span aria-hidden="true" className="text-white/20">·</span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-base font-extrabold font-mono-tabular text-[#141815] dark:text-[#F5F7F5]">
                      {seriesCount}
                    </span>
                    <span>{copy.seriesUnit}</span>
                  </div>
                </>
              )}
            </div>

            {/* Real Mini Poster Strip from the Collection */}
            {previewItems.length > 0 && (
              <div className="flex items-center gap-2.5">
                {previewItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onOpenDetails(item)}
                    aria-label={tText(item.title, language)}
                    className="group relative h-20 w-14 shrink-0 overflow-hidden rounded-[10px] border border-[#111412]/14 dark:border-white/14 bg-[#F4F6F5] dark:bg-[#0B0D0E] hover:border-[#70E000] transition-colors cursor-pointer"
                  >
                    <MediaImage
                      src={item.poster}
                      alt={tText(item.title, language)}
                      className="h-full w-full [&_img]:object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </button>
                ))}
              </div>
            )}

            <div className="pt-1">
              <button
                type="button"
                onClick={() => onSelectCollection(activeCollection.routeSlug)}
                className="fenzo-collections-cta inline-flex min-h-[46px] items-center justify-center gap-2.5 rounded-[13px] px-6 text-xs sm:text-sm font-black cursor-pointer whitespace-nowrap"
              >
                <span>{copy.spotlightExploreCta}</span>
                <AppIcon name={isRtl ? 'ui.back' : 'ui.forward'} size="xs" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
