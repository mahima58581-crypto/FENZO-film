import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AppIcon } from '../../../components/icons';
import { isRtlLanguage, Language, MediaItem, tText } from '../../../types/streaming';
import { FenzoWordmark } from '../../../components/FenzoWordmark';
import { MediaImage } from '../../../components/MediaImage';
import { GENRE_LABELS } from '../../../i18n/translations';
import { CategoryDefinition, EnrichedDiscoveryItem } from '../models/categoryModel';
import { CATEGORY_DISCOVERY_COPY } from '../utils/categoryCopy';
import { COLLECTIONS_EDITORIAL_COPY } from '../utils/collectionsArtDirection';

interface CategoryHeroProps {
  language: Language;
  mode: 'categories' | 'movies' | 'series';
  activeCategory: CategoryDefinition | null;
  allCatalogItems: EnrichedDiscoveryItem[];
  onBackToAll: () => void;
  onExploreGrid: () => void;
  onPlay: (item: MediaItem) => void;
  onOpenDetails: (item: MediaItem) => void;
}

export const CategoryHero: React.FC<CategoryHeroProps> = ({
  language,
  mode,
  activeCategory,
  allCatalogItems,
  onBackToAll,
  onExploreGrid,
  onPlay,
  onOpenDetails,
}) => {
  const copy = CATEGORY_DISCOVERY_COPY[language].hero;
  const cardCopy = CATEGORY_DISCOVERY_COPY[language].card;
  const editorialCopy = COLLECTIONS_EDITORIAL_COPY[language];
  const isRtl = isRtlLanguage(language);
  const prefersReducedMotion = useReducedMotion();

  const scopedItems = useMemo(() => {
    if (activeCategory) return activeCategory.items;
    if (mode === 'movies') return allCatalogItems.filter((i) => i.type === 'movie');
    if (mode === 'series') return allCatalogItems.filter((i) => i.type === 'series');
    return allCatalogItems;
  }, [activeCategory, allCatalogItems, mode]);

  const spotlightPool = useMemo(() => {
    const sorted = [...scopedItems].sort((a, b) => {
      const aFeatured = (a.featured ? 2 : 0) + (a.isExclusive ? 1 : 0);
      const bFeatured = (b.featured ? 2 : 0) + (b.isExclusive ? 1 : 0);
      if (aFeatured !== bFeatured) return bFeatured - aFeatured;
      return b.numericRating - a.numericRating;
    });

    if (activeCategory?.featuredItem) {
      const rest = sorted.filter((i) => i.id !== activeCategory.featuredItem?.id);
      return [activeCategory.featuredItem, ...rest].slice(0, 4);
    }

    return sorted.slice(0, 4);
  }, [activeCategory, scopedItems]);

  const [spotlightIndex, setSpotlightIndex] = useState(0);

  useEffect(() => {
    setSpotlightIndex(0);
  }, [activeCategory?.id, mode]);

  const spotlight = spotlightPool[spotlightIndex] ?? spotlightPool[0] ?? null;

  const heroTitle = activeCategory
    ? tText(activeCategory.title, language)
    : mode === 'movies'
    ? CATEGORY_DISCOVERY_COPY[language].filters.moviesOnly
    : mode === 'series'
    ? CATEGORY_DISCOVERY_COPY[language].filters.seriesOnly
    : copy.allTitle;

  const heroDescription = activeCategory
    ? tText(activeCategory.description, language)
    : copy.allDescription;

  const heroKicker = activeCategory
    ? tText(activeCategory.kicker, language)
    : copy.allKicker;

  const totalCount = scopedItems.length;
  const moviesCount = scopedItems.filter((i) => i.type === 'movie').length;
  const seriesCount = scopedItems.filter((i) => i.type === 'series').length;

  const topImdb = useMemo(() => {
    if (scopedItems.length === 0) return '—';
    const maxScore = Math.max(...scopedItems.map((i) => i.numericRating || 0));
    return maxScore > 0 ? maxScore.toFixed(1) : '—';
  }, [scopedItems]);

  const heroArtwork =
    activeCategory?.artwork ??
    spotlight?.backdrop ??
    spotlight?.poster ??
    null;

  const labels =
    language === 'fa'
      ? {
          statTotal: 'کل عناوین',
          statTopRated: 'بالاترین IMDb',
          spotlightLabel: 'پیش‌نمایش شاخص',
          prevSpotlight: 'اثر قبلی',
          nextSpotlight: 'اثر بعدی',
        }
      : language === 'ar'
      ? {
          statTotal: 'إجمالي الأعمال',
          statTopRated: 'أعلى تقييم IMDb',
          spotlightLabel: 'العرض المختار',
          prevSpotlight: 'العمل السابق',
          nextSpotlight: 'العمل التالي',
        }
      : {
          statTotal: 'Total Titles',
          statTopRated: 'Peak IMDb',
          spotlightLabel: 'Featured Title',
          prevSpotlight: 'Previous spotlight',
          nextSpotlight: 'Next spotlight',
        };

  return (
    <section
      aria-label={heroTitle}
      className="relative overflow-hidden border-b border-[#111412]/[0.08] dark:border-white/[0.08] bg-[#F4F6F5] dark:bg-[#0B0D0E] text-[#141815] dark:text-[#F5F7F5]"
    >
      {/* Dynamic Crossfading Cinema Backdrop */}
      <AnimatePresence mode="sync" initial={false}>
        {heroArtwork ? (
          <motion.div
            key={`hero-art-${activeCategory?.id ?? mode}-${spotlight?.id ?? 'default'}`}
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 1.04 }}
            animate={{ opacity: 0.42, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute inset-0"
          >
            <MediaImage
              src={heroArtwork}
              alt={heroTitle}
              titleFallback={heroTitle}
              loading="eager"
              className="h-full w-full [&_img]:object-cover"
            />
          </motion.div>
        ) : (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(112,224,0,0.14),rgba(17,20,22,0.94)_55%,#0B0D0E_100%)]"
          />
        )}
      </AnimatePresence>

      {/* Atmospheric Dark Vignettes & Emerald Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B0D0E] via-[#0B0D0E]/88 to-[#F4F6F5]/72 dark:to-[#111416]/72 rtl:bg-gradient-to-l"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0D0E] via-[#0B0D0E]/30 to-[#0B0D0E]/70"
      />
      <div
        aria-hidden="true"
        className="fenzo-collections-aura pointer-events-none absolute -top-28 end-[8%] h-80 w-80 rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(112, 224, 0, 0.14) 0%, rgba(112, 224, 0, 0.02) 55%, transparent 74%)',
        }}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#70E000]/45 to-transparent"
      />

      <div className="relative z-10 fenzo-shell pt-7 pb-10 sm:pt-10 sm:pb-12">
        {activeCategory && (
          <button
            type="button"
            onClick={onBackToAll}
            className="mb-6 inline-flex min-h-[40px] items-center gap-2 rounded-[12px] border border-[#111412]/14 dark:border-white/14 bg-white/90 dark:bg-[#181C1E]/90 px-4 py-2 text-xs sm:text-sm font-bold text-[#141815] dark:text-[#F5F7F5] hover:border-[#70E000]/55 hover:text-[#2D6200] dark:hover:text-[#70E000] transition-colors cursor-pointer"
          >
            <AppIcon name={isRtl ? 'ui.forward' : 'ui.back'} size="xs" />
            <span>{copy.backToAll}</span>
          </button>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Primary Editorial Column */}
          <motion.div
            key={`hero-copy-${activeCategory?.id ?? mode}`}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 flex flex-col justify-center space-y-5 text-start"
          >
            <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm font-bold text-[#2D6200] dark:text-[#70E000]">
              <FenzoWordmark variant="icon" size="sm" />
              <AppIcon name="nav.explore" size={14} tone="active" className="shrink-0" />
              <span className="tracking-wide uppercase">{heroKicker}</span>
              <span aria-hidden="true" className="text-white/25">·</span>
              <span className="font-mono-tabular text-[#141815]/90 dark:text-[#F5F7F5]/90">
                {totalCount} {copy.titlesAvailable}
              </span>
            </div>

            <h1 className="text-[clamp(1.95rem,4.1vw,3.4rem)] font-black tracking-tight leading-[1.12] text-[#141815] dark:text-[#F5F7F5] text-balance">
              {heroTitle}
            </h1>

            <p className="max-w-2xl text-sm sm:text-base lg:text-lg text-[#555E58] dark:text-[#92999A] leading-relaxed">
              {heroDescription}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onExploreGrid}
                className="fenzo-collections-cta inline-flex min-h-[46px] items-center justify-center gap-2 rounded-[13px] px-6 text-xs sm:text-sm font-black cursor-pointer whitespace-nowrap"
              >
                <AppIcon name="ui.ai" size="xs" />
                <span>{copy.exploreCta}</span>
              </button>

              {spotlight && (
                <button
                  type="button"
                  onClick={() => onOpenDetails(spotlight)}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-[13px] border border-[#111412]/14 dark:border-white/14 bg-white/90 dark:bg-[#181C1E]/90 px-5 text-xs sm:text-sm font-bold text-[#141815] dark:text-[#F5F7F5] hover:border-[#70E000]/55 hover:text-[#2D6200] dark:hover:text-[#70E000] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <AppIcon name="media.info" size="xs" tone="active" />
                  <span>{copy.viewDetails}</span>
                </button>
              )}
            </div>

            {/* Real Breakdown Strip: Total, Movies, Series, Peak IMDb */}
            <div className="pt-4 mt-2 border-t border-[#111412]/[0.08] dark:border-white/[0.08] flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-[#555E58] dark:text-[#92999A]">
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-black font-mono-tabular text-[#2D6200] dark:text-[#70E000]">
                  {totalCount}
                </span>
                <span>{labels.statTotal}</span>
              </div>

              {moviesCount > 0 && (
                <>
                  <span aria-hidden="true" className="text-white/20">·</span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-lg font-black font-mono-tabular text-[#141815] dark:text-[#F5F7F5]">
                      {moviesCount}
                    </span>
                    <span>{editorialCopy.moviesUnit}</span>
                  </div>
                </>
              )}

              {seriesCount > 0 && (
                <>
                  <span aria-hidden="true" className="text-white/20">·</span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-lg font-black font-mono-tabular text-[#141815] dark:text-[#F5F7F5]">
                      {seriesCount}
                    </span>
                    <span>{editorialCopy.seriesUnit}</span>
                  </div>
                </>
              )}

              <span aria-hidden="true" className="text-white/20">·</span>
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-black font-mono-tabular text-[#2D6200] dark:text-[#70E000]">
                  {topImdb}
                </span>
                <span>{labels.statTopRated}</span>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Interactive Spotlight Frame */}
          {spotlight && (
            <div className="lg:col-span-5">
              <div className="fenzo-collections-surface overflow-hidden rounded-[22px]">
                <div className="relative aspect-[16/9] overflow-hidden bg-[#F4F6F5] dark:bg-[#0B0D0E]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={spotlight.id}
                      initial={prefersReducedMotion ? false : { opacity: 0, scale: 1.03 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: prefersReducedMotion ? 0.01 : 0.35 }}
                      className="h-full w-full"
                    >
                      <MediaImage
                        src={spotlight.backdrop || spotlight.poster}
                        alt={tText(spotlight.title, language)}
                        loading="eager"
                        className="h-full w-full [&_img]:object-cover"
                      />
                    </motion.div>
                  </AnimatePresence>

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111416] via-[#111416]/25 to-transparent"
                  />

                  <div className="absolute top-3.5 inset-x-4 flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold tracking-wide text-[#2D6200] dark:text-[#70E000] drop-shadow">
                      {activeCategory ? copy.featuredPrefix : labels.spotlightLabel}
                    </span>

                    <span className="inline-flex items-center gap-1 font-mono-tabular font-bold text-[#141815] dark:text-[#F5F7F5] drop-shadow">
                      <AppIcon name="media.rating" size={14} filled tone="active" />
                      <span>{spotlight.imdbScore}</span>
                    </span>
                  </div>
                </div>

                <div className="p-5 sm:p-6 space-y-4 text-start">
                  <div>
                    <h2 className="text-lg sm:text-xl font-black tracking-tight text-[#141815] dark:text-[#F5F7F5] truncate">
                      {tText(spotlight.title, language)}
                    </h2>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-[#555E58] dark:text-[#92999A]">
                      <span className="font-mono-tabular">{spotlight.year}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {spotlight.genres
                          .slice(0, 2)
                          .map((g) => GENRE_LABELS[g][language])
                          .join(' / ')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">
                        {spotlight.durationMinutes} {cardCopy.minutesUnit}
                      </span>
                    </div>
                    <p className="mt-2.5 text-xs sm:text-sm text-[#555E58] dark:text-[#92999A] line-clamp-2 leading-relaxed">
                      {tText(spotlight.tagline, language)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onPlay(spotlight)}
                      className="fenzo-collections-cta flex-1 inline-flex min-h-[42px] items-center justify-center gap-2 rounded-[12px] px-4 text-xs sm:text-sm font-black cursor-pointer whitespace-nowrap"
                    >
                      <AppIcon name="media.play" size="xs" filled stateMotion="play" />
                      <span>{copy.watchFeatured}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenDetails(spotlight)}
                      className="inline-flex min-h-[42px] items-center justify-center rounded-[12px] border border-[#111412]/14 dark:border-white/14 bg-[#F4F6F5] dark:bg-[#0B0D0E] px-4 text-xs font-bold text-[#141815] dark:text-[#F5F7F5] hover:border-[#70E000]/55 hover:text-[#2D6200] dark:hover:text-[#70E000] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {copy.viewDetails}
                    </button>
                  </div>

                  {spotlightPool.length > 1 && (
                    <div className="pt-3 border-t border-[#111412]/[0.08] dark:border-white/[0.08] flex items-center justify-between gap-3">
                      <div className="flex items-center gap-1.5 flex-1 min-w-0">
                        {spotlightPool.map((item, idx) => {
                          const active = idx === spotlightIndex;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => setSpotlightIndex(idx)}
                              aria-label={tText(item.title, language)}
                              aria-pressed={active}
                              className={`relative h-9 flex-1 overflow-hidden rounded-[8px] border transition-all cursor-pointer ${
                                active
                                  ? 'border-[#70E000] shadow-[0_0_12px_-2px_rgba(112,224,0,0.45)]'
                                  : 'border-[#111412]/12 dark:border-white/12 opacity-60 hover:opacity-100 hover:border-[#111412]/30 dark:hover:border-white/30'
                              }`}
                            >
                              <MediaImage
                                src={item.backdrop || item.poster}
                                alt={tText(item.title, language)}
                                className="h-full w-full [&_img]:object-cover"
                              />
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setSpotlightIndex(
                              (prev) => (prev - 1 + spotlightPool.length) % spotlightPool.length
                            )
                          }
                          aria-label={labels.prevSpotlight}
                          className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-[#111412]/12 dark:border-white/12 bg-[#F4F6F5] dark:bg-[#0B0D0E] text-[#141815] dark:text-[#F5F7F5] hover:border-[#70E000]/55 hover:text-[#2D6200] dark:hover:text-[#70E000] transition-colors cursor-pointer"
                        >
                          <AppIcon name={isRtl ? 'ui.chevronRight' : 'ui.chevronLeft'} size="xs" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setSpotlightIndex((prev) => (prev + 1) % spotlightPool.length)
                          }
                          aria-label={labels.nextSpotlight}
                          className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-[#111412]/12 dark:border-white/12 bg-[#F4F6F5] dark:bg-[#0B0D0E] text-[#141815] dark:text-[#F5F7F5] hover:border-[#70E000]/55 hover:text-[#2D6200] dark:hover:text-[#70E000] transition-colors cursor-pointer"
                        >
                          <AppIcon name={isRtl ? 'ui.chevronLeft' : 'ui.chevronRight'} size="xs" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
