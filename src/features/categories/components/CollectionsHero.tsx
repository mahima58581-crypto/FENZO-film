import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AppIcon } from '../../../components/icons';
import { isRtlLanguage, Language, tText } from '../../../types/streaming';
import { FenzoWordmark } from '../../../components/FenzoWordmark';
import { MediaImage } from '../../../components/MediaImage';
import { CategoryDefinition } from '../models/categoryModel';
import { CATEGORY_DISCOVERY_COPY } from '../utils/categoryCopy';
import { COLLECTIONS_EDITORIAL_COPY } from '../utils/collectionsArtDirection';

interface CollectionsHeroProps {
  language: Language;
  hoveredBackdrop: string | null;
  collections: CategoryDefinition[];
  genresCount: number;
  totalTitlesCount: number;
  onJumpToCollections: () => void;
  onJumpToGenres: () => void;
  onSelectCollection: (routeSlug: string) => void;
}

export const CollectionsHero: React.FC<CollectionsHeroProps> = ({
  language,
  hoveredBackdrop,
  collections,
  genresCount,
  totalTitlesCount,
  onJumpToCollections,
  onJumpToGenres,
  onSelectCollection,
}) => {
  const copy = COLLECTIONS_EDITORIAL_COPY[language];
  const filterCopy = CATEGORY_DISCOVERY_COPY[language].filters;
  const prefersReducedMotion = useReducedMotion();
  const isRtl = isRtlLanguage(language);

  const populatedCollections = collections.filter((c) => c.count > 0);
  const previewWorlds = populatedCollections.slice(0, 3);
  const fallbackBackdrop =
    previewWorlds[0]?.artwork || '/images/movies/dune-part-two-backdrop.jpg';

  return (
    <header className="relative overflow-hidden border-b border-[#111412]/[0.08] dark:border-white/[0.08] bg-[#F4F6F5] dark:bg-[#0B0D0E] text-[#141815] dark:text-[#F5F7F5]">
      {/* Reactive Crossfading Cinema Backdrop */}
      <AnimatePresence mode="sync" initial={false}>
        <motion.div
          key={hoveredBackdrop || fallbackBackdrop}
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 1.03 }}
          animate={{ opacity: 0.34, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.01 : 0.55, ease: [0.16, 1, 0.3, 1] }}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
        >
          <MediaImage
            src={hoveredBackdrop || fallbackBackdrop}
            alt=""
            loading="eager"
            className="h-full w-full [&_img]:object-cover"
          />
        </motion.div>
      </AnimatePresence>

      {/* Atmospheric Vignettes & Subtle Animated Emerald Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B0D0E] via-[#0B0D0E]/88 to-[#F4F6F5]/72 dark:to-[#111416]/72 rtl:bg-gradient-to-l"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0D0E] via-transparent to-[#0B0D0E]/70"
      />
      <div
        aria-hidden="true"
        className="fenzo-collections-aura pointer-events-none absolute -top-28 start-[8%] h-80 w-80 rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(112, 224, 0, 0.14) 0%, rgba(112, 224, 0, 0.02) 55%, transparent 74%)',
        }}
      />

      {/* Abstract Architectural Lens Lines */}
      <svg
        aria-hidden="true"
        viewBox="0 0 800 400"
        fill="none"
        className="pointer-events-none absolute end-0 top-0 h-full w-[520px] opacity-20"
      >
        <circle cx="560" cy="180" r="190" stroke="url(#fenzo-col-ring)" strokeWidth="1" />
        <circle cx="560" cy="180" r="132" stroke="rgba(245,247,245,0.14)" strokeDasharray="4 6" strokeWidth="1" />
        <line x1="320" y1="180" x2="780" y2="180" stroke="rgba(112,224,0,0.22)" strokeWidth="1" />
        <defs>
          <linearGradient id="fenzo-col-ring" x1="370" y1="0" x2="750" y2="360" gradientUnits="userSpaceOnUse">
            <stop stopColor="#70E000" stopOpacity="0.6" />
            <stop offset="1" stopColor="#92999A" stopOpacity="0.05" />
          </linearGradient>
        </defs>
      </svg>

      {/* Bottom Hairline Accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#70E000]/45 to-transparent"
      />

      {/* Hero Content Grid */}
      <div className="relative z-10 fenzo-shell py-10 sm:py-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Primary Editorial Typography Column */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.44, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 space-y-5 text-start"
          >
            {/* Brand Lockup */}
            <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-[#2D6200] dark:text-[#70E000]">
              <FenzoWordmark variant="icon" size="sm" />
              <span aria-hidden="true" className="h-px w-6 bg-[#70E000]/55" />
              <span className="tracking-wide">{copy.brandLockup}</span>
            </div>

            <h1 className="text-[clamp(1.95rem,4.1vw,3.45rem)] font-black tracking-tight leading-[1.15] text-[#141815] dark:text-[#F5F7F5] text-balance max-w-2xl">
              {copy.heroTitle}
            </h1>

            <p className="max-w-xl text-sm sm:text-base text-[#555E58] dark:text-[#92999A] leading-relaxed">
              {copy.heroDescription}
            </p>

            {/* Primary & Secondary Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onJumpToCollections}
                className="fenzo-collections-cta inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[13px] px-6 text-xs sm:text-sm font-black cursor-pointer whitespace-nowrap"
              >
                <AppIcon name="media.seasons" size="xs" />
                <span>{copy.exploreCollectionsCta}</span>
              </button>

              <button
                type="button"
                onClick={onJumpToGenres}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[13px] border border-[#111412]/14 dark:border-white/14 bg-white/90 dark:bg-[#181C1E]/90 px-5 text-xs sm:text-sm font-bold text-[#141815] dark:text-[#F5F7F5] hover:border-[#70E000]/55 hover:text-[#2D6200] dark:hover:text-[#70E000] transition-colors cursor-pointer whitespace-nowrap"
              >
                <AppIcon name="nav.explore" size="xs" tone="active" />
                <span>{copy.browseGenresCta}</span>
              </button>
            </div>

            {/* Unboxed Tabular Archive Counts */}
            <div className="pt-4 mt-2 border-t border-[#111412]/[0.08] dark:border-white/[0.08] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#555E58] dark:text-[#92999A]">
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-black font-mono-tabular text-[#2D6200] dark:text-[#70E000]">
                  {populatedCollections.length}
                </span>
                <span>{copy.collectionsCountLabel}</span>
              </div>
              <span aria-hidden="true" className="text-white/20">·</span>
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-black font-mono-tabular text-[#141815] dark:text-[#F5F7F5]">
                  {genresCount}
                </span>
                <span>{copy.genresCountLabel}</span>
              </div>
              <span aria-hidden="true" className="text-white/20">·</span>
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-black font-mono-tabular text-[#141815] dark:text-[#F5F7F5]">
                  {totalTitlesCount}
                </span>
                <span>{copy.titlesCountLabel}</span>
              </div>
            </div>
          </motion.div>

          {/* Right Editorial Showcase Mosaic (Live Top Curated Worlds) */}
          {previewWorlds.length > 0 && (
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5"
            >
              <div className="fenzo-collections-surface rounded-[22px] p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#141815] dark:text-[#F5F7F5]">{copy.featuredWorldsTitle}</span>
                  <span className="font-mono-tabular text-[#2D6200] dark:text-[#70E000] font-semibold">
                    01 – {String(previewWorlds.length).padStart(2, '0')}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {previewWorlds.map((col, idx) => {
                    const countLabel =
                      col.count === 1 ? filterCopy.resultsSingular : filterCopy.resultsPlural;
                    return (
                      <button
                        key={col.id}
                        type="button"
                        onClick={() => onSelectCollection(col.routeSlug)}
                        className="group relative flex w-full items-center gap-3.5 overflow-hidden rounded-[15px] border border-[#111412]/[0.08] dark:border-white/[0.08] bg-[#F4F6F5]/95 dark:bg-[#111416]/95 p-2.5 text-start transition-all duration-200 hover:border-[#70E000]/55 hover:bg-[#ECEFED]/80 dark:hover:bg-[#202426]/80 cursor-pointer"
                      >
                        <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-[10px] bg-[#F4F6F5] dark:bg-[#0B0D0E]">
                          {col.artwork && (
                            <MediaImage
                              src={col.artwork}
                              alt={tText(col.title, language)}
                              className="h-full w-full [&_img]:object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          )}
                          <span className="absolute top-1.5 start-1.5 text-[10px] font-mono-tabular font-black text-[#2D6200] dark:text-[#70E000] bg-[#F4F6F5]/85 dark:bg-[#0B0D0E]/85 px-1.5 py-0.5 rounded">
                            0{idx + 1}
                          </span>
                        </div>

                        <div className="min-w-0 flex-1 space-y-0.5">
                          <p className="text-[11px] font-medium text-[#555E58] dark:text-[#92999A] truncate">
                            {tText(col.kicker, language)}
                          </p>
                          <h3 className="text-sm font-extrabold text-[#141815] dark:text-[#F5F7F5] group-hover:text-[#2D6200] dark:group-hover:text-[#70E000] transition-colors truncate">
                            {tText(col.title, language)}
                          </h3>
                          <p className="text-[11px] font-mono-tabular font-semibold text-[#2D6200] dark:text-[#70E000]">
                            {col.count} {countLabel}
                          </p>
                        </div>

                        <AppIcon
                          name={isRtl ? 'ui.back' : 'ui.forward'}
                          size="xs"
                          className="shrink-0 text-[#555E58] dark:text-[#92999A] group-hover:text-[#2D6200] dark:group-hover:text-[#70E000] transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </header>
  );
};
