import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Compass,
  Eye,
  Film,
  Flame,
  Heart,
  Info,
  KeyRound,
  Landmark,
  Laugh,
  Orbit,
  Play,
  Scale,
  Skull,
  Sparkles,
  Star,
  Theater,
  Tv,
  Users,
  Wand2,
} from 'lucide-react';
import {
  GenreId,
  isRtlLanguage,
  Language,
  MediaItem,
  tText,
  UserAccount,
  WatchProgress,
} from '../types/streaming';
import { ALL_GENRES, GENRE_COLLECTIONS } from '../data/catalog';
import { GENRE_LABELS, UI_COPY } from '../i18n/translations';
import { MediaImage } from './MediaImage';
import { CarouselRow } from './CarouselRow';
import { PosterCard } from './PosterCard';
import { ScrollReveal } from './ScrollReveal';
import { FenzoWordmark } from './FenzoWordmark';

interface HomeScreenProps {
  catalog: MediaItem[];
  language: Language;
  watchlist: string[];
  progressMap: Record<string, WatchProgress>;
  account: UserAccount;
  onOpenDetails: (item: MediaItem) => void;
  onPlay: (item: MediaItem) => void;
  onPlayTrailer?: (item: MediaItem) => void;
  onToggleWatchlist: (id: string) => void;
  onSelectGenre: (genre: GenreId) => void;
  onOpenLibrary: () => void;
  onOpenSeries: () => void;
  onOpenSmartDiscovery?: () => void;
}

const GENRE_ICONS: Record<GenreId, React.ComponentType<{ className?: string }>> = {
  action: Flame,
  drama: Theater,
  comedy: Laugh,
  thriller: Eye,
  horror: Skull,
  romance: Heart,
  'sci-fi': Orbit,
  adventure: Compass,
  animation: Sparkles,
  documentary: Clapperboard,
  fantasy: Wand2,
  crime: Scale,
  historical: Landmark,
  family: Users,
  mystery: KeyRound,
};

export const HomeScreen: React.FC<HomeScreenProps> = ({
  catalog,
  language,
  watchlist,
  progressMap,
  account,
  onOpenDetails,
  onPlay,
  onPlayTrailer,
  onToggleWatchlist,
  onSelectGenre,
  onOpenLibrary,
  onOpenSeries,
  onOpenSmartDiscovery,
}) => {
  const copy = UI_COPY[language].home;
  const detailsCopy = UI_COPY[language].details;
  const isRtl = isRtlLanguage(language);

  const featuredItems = catalog.filter((item) => item.featured);
  const exclusiveItems = catalog.filter((item) => item.isExclusive);
  const [heroIndex, setHeroIndex] = useState(0);
  const [exclusiveIndex, setExclusiveIndex] = useState(0);
  const heroSectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: heroSectionRef,
    offset: ['start start', 'end start'],
  });

  const backgroundY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const backgroundScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.07]);

  useEffect(() => {
    if (featuredItems.length <= 1) return;
    const timer = window.setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % featuredItems.length);
    }, 7500);
    return () => window.clearInterval(timer);
  }, [featuredItems.length]);

  const activeHero = featuredItems[heroIndex] || catalog[0];
  const isHeroSaved = watchlist.includes(activeHero.id);

  const activeExclusive = exclusiveItems[exclusiveIndex] || catalog[0];
  const isExclusiveSaved = watchlist.includes(activeExclusive.id);

  const trendingItems = catalog.filter((item) => item.trending);
  const mostPopularItems = [...catalog].sort(
    (a, b) => Number.parseFloat(b.imdbScore) - Number.parseFloat(a.imdbScore)
  );
  const newReleases = catalog.filter((item) => item.recentlyAdded);
  const popularSeries = catalog.filter((item) => item.type === 'series');
  const continueItems = catalog.filter((item) => Boolean(progressMap[item.id]));
  const internationalMovies = catalog.filter(
    (item) => item.region === 'international' && item.type === 'movie'
  );
  const arabicLocalItems = catalog.filter(
    (item) => item.region === 'arabic' || item.region === 'iranian'
  );
  const recommendedItems = catalog.filter((item) => item.recommended);

  const formatDuration = (item: MediaItem) => {
    if (item.type === 'series') {
      const count = item.seasons?.length || 1;
      return `${count} ${detailsCopy.seasons}`;
    }
    const hrs = Math.floor(item.durationMinutes / 60);
    const mins = item.durationMinutes % 60;
    return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
  };

  const getSeriesTotals = (series: MediaItem) => {
    const seasonsCount = series.seasons?.length || 1;
    const episodesCount = (series.seasons || []).reduce(
      (sum, season) => sum + season.episodes.length,
      0
    );
    return { seasonsCount, episodesCount };
  };

  const DirectionalArrow = isRtl ? ArrowLeft : ArrowRight;

  return (
    <div className="pb-24 md:pb-16 bg-[#081A38]">
      {/* SECTION 02 — FULL-BLEED CINEMATIC HERO SLIDER */}
      <section ref={heroSectionRef} className="relative -mt-14 md:-mt-[74px] w-full">
        <div className="group relative overflow-hidden bg-[#081A38] min-h-[560px] sm:min-h-[620px] lg:min-h-[700px] flex items-end">
          {/* Scroll-Driven Parallax Background Container */}
          <motion.div
            style={
              prefersReducedMotion
                ? undefined
                : { y: backgroundY, scale: backgroundScale }
            }
            className="absolute inset-0 will-change-transform origin-center"
          >
            <AnimatePresence mode="sync" initial={false}>
              <motion.div
                key={activeHero.id}
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
                transition={{ duration: prefersReducedMotion ? 0.01 : 0.75, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-0"
              >
                <MediaImage
                  src={activeHero.backdrop}
                  alt={tText(activeHero.title, language)}
                  loading="eager"
                  className="h-full w-full [&_img]:brightness-[1.08] [&_img]:contrast-[1.06] [&_img]:saturate-[1.06]"
                />
              </motion.div>
            </AnimatePresence>
          </motion.div>

          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#081A38]/92 via-[#081A38]/22 via-40% to-transparent"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#0A1020]/80 via-[#081A38]/22 via-42% to-transparent rtl:bg-gradient-to-l"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 start-10 h-56 w-80 rounded-full bg-[#FFD000]/10 blur-3xl"
          />

          <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10 pt-28 sm:pt-32 pb-8 sm:pb-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              {/* Start Side: Staggered Slide Content */}
              <div className="max-w-xl">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeHero.id}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    variants={{
                      hidden: { opacity: 1 },
                      visible: {
                        opacity: 1,
                        transition: {
                          staggerChildren: prefersReducedMotion ? 0 : 0.08,
                          delayChildren: prefersReducedMotion ? 0 : 0.04,
                        },
                      },
                      exit: {
                        opacity: 0,
                        y: prefersReducedMotion ? 0 : -6,
                        transition: {
                          duration: prefersReducedMotion ? 0.01 : 0.2,
                          ease: [0.16, 1, 0.3, 1],
                        },
                      },
                    }}
                    className="space-y-3.5"
                  >
                    <motion.div
                      variants={{
                        hidden: prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 },
                        visible: {
                          opacity: 1,
                          y: 0,
                          transition: {
                            duration: prefersReducedMotion ? 0.01 : 0.42,
                            ease: [0.16, 1, 0.3, 1],
                          },
                        },
                      }}
                      className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-medium text-[#CBD5E1]"
                    >
                      <span className="inline-flex items-center gap-1 font-mono-tabular text-[#FFD000] font-semibold">
                        <Star className="h-3.5 w-3.5 fill-[#FFD000] text-[#FFD000]" />
                        {activeHero.imdbScore}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular text-[#F8FAFC]">{activeHero.year}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {activeHero.genres
                          .slice(0, 2)
                          .map((g) => GENRE_LABELS[g][language])
                          .join(' / ')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">{formatDuration(activeHero)}</span>
                    </motion.div>

                    <motion.h1
                      variants={{
                        hidden: prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 },
                        visible: {
                          opacity: 1,
                          y: 0,
                          transition: {
                            duration: prefersReducedMotion ? 0.01 : 0.48,
                            ease: [0.16, 1, 0.3, 1],
                          },
                        },
                      }}
                      className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#F8FAFC] leading-[1.08] drop-shadow-[0_4px_18px_rgba(5,11,22,0.75)]"
                      style={{ textWrap: 'balance' }}
                    >
                      {tText(activeHero.title, language)}
                    </motion.h1>

                    <motion.p
                      variants={{
                        hidden: prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 },
                        visible: {
                          opacity: 1,
                          y: 0,
                          transition: {
                            duration: prefersReducedMotion ? 0.01 : 0.46,
                            ease: [0.16, 1, 0.3, 1],
                          },
                        },
                      }}
                      className="text-sm sm:text-base text-[#CBD5E1]/90 leading-relaxed line-clamp-2 max-w-lg"
                    >
                      {tText(activeHero.synopsis, language)}
                    </motion.p>

                    <motion.div
                      variants={{
                        hidden: prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 },
                        visible: {
                          opacity: 1,
                          y: 0,
                          transition: {
                            duration: prefersReducedMotion ? 0.01 : 0.42,
                            ease: [0.16, 1, 0.3, 1],
                          },
                        },
                      }}
                      className="pt-1.5 flex flex-wrap items-center gap-2.5"
                    >
                      <button
                        type="button"
                        onClick={() => onPlay(activeHero)}
                        className="inline-flex items-center justify-center gap-2.5 min-h-[46px] px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#FFD000] to-[#FFEB38] hover:brightness-105 active:scale-[0.98] text-sm font-bold text-[#081A38] shadow-[0_12px_32px_-6px_rgba(255,208,0,0.5)] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8FAFC]"
                      >
                        <Play className="h-4 w-4 fill-current" />
                        <span>{copy.watchNow}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenDetails(activeHero)}
                        className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-[#0A1020]/70 hover:bg-[#12366A]/85 text-sm font-medium text-[#F8FAFC] ring-1 ring-[#12366A] hover:ring-[#FFD000]/45 backdrop-blur-md transition-all whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Info className="h-4 w-4 text-[#FFD000]" />
                        <span>{copy.moreInfo}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleWatchlist(activeHero.id)}
                        aria-label={isHeroSaved ? copy.inWatchlist : copy.addWatchlist}
                        className={`flex h-[46px] w-[46px] items-center justify-center rounded-xl backdrop-blur-md transition-all shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD000] ${
                          isHeroSaved
                            ? 'bg-[#FFD000] text-[#081A38] shadow-[0_6px_20px_rgba(255,208,0,0.4)]'
                            : 'bg-[#0A1020]/70 text-[#CBD5E1] hover:text-[#FFD000] hover:bg-[#12366A]/85 ring-1 ring-[#12366A]'
                        }`}
                      >
                        {isHeroSaved ? (
                          <Check className="h-4 w-4" />
                        ) : (
                          <Bookmark className="h-4 w-4" />
                        )}
                      </button>
                    </motion.div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* End Side: Combined Dot Indicator Bar + Circular Prev/Next Controls */}
              {featuredItems.length > 1 && (
                <div className="flex items-center gap-3 self-start md:self-end shrink-0">
                  <div className="flex items-center gap-2 rounded-full bg-[#0A1020]/80 backdrop-blur-md px-3.5 py-2.5 ring-1 ring-[#12366A]">
                    {featuredItems.map((item, idx) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setHeroIndex(idx)}
                        aria-label={tText(item.title, language)}
                        className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                          idx === heroIndex
                            ? 'w-7 bg-[#FFD000] shadow-[0_0_10px_rgba(255,208,0,0.65)]'
                            : 'w-2 bg-[#A9B6CA]/35 hover:bg-[#A9B6CA]/70'
                        }`}
                      />
                    ))}
                  </div>

                  <div className="hidden sm:flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setHeroIndex((prev) => (prev - 1 + featuredItems.length) % featuredItems.length)
                      }
                      aria-label="Previous featured title"
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0A1020]/85 text-[#A9B6CA] hover:bg-[#FFD000] hover:text-[#081A38] ring-1 ring-[#12366A] hover:ring-[#FFEB38] backdrop-blur-md transition-colors cursor-pointer"
                    >
                      {isRtl ? (
                        <ChevronRight className="h-4 w-4" />
                      ) : (
                        <ChevronLeft className="h-4 w-4" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setHeroIndex((prev) => (prev + 1) % featuredItems.length)}
                      aria-label="Next featured title"
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0A1020]/85 text-[#A9B6CA] hover:bg-[#FFD000] hover:text-[#081A38] ring-1 ring-[#12366A] hover:ring-[#FFEB38] backdrop-blur-md transition-colors cursor-pointer"
                    >
                      {isRtl ? (
                        <ChevronLeft className="h-4 w-4" />
                      ) : (
                        <ChevronRight className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <div>
        {/* SECTION 03 — QUICK DISCOVERY CATEGORIES (Glossy Midnight Navy) */}
        <div className="bg-[#081A38] py-8 sm:py-10">
          <div className="mx-auto max-w-[1440px]">
            <ScrollReveal distance="sm">
              <section className="px-4 sm:px-6 lg:px-10">
                <div className="mb-3.5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2.5">
                    <span aria-hidden="true" className="h-5 w-1 rounded-full bg-[#FFD000]" />
                    <h2 className="text-base sm:text-lg font-semibold tracking-tight text-[#F8FAFC]">
                      {copy.quickCategoriesTitle}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenLibrary}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#FFD000] hover:text-[#FFEB38] transition-colors cursor-pointer"
                  >
                    <span>{copy.viewAll}</span>
                    <DirectionalArrow className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
                  {ALL_GENRES.map((genre) => {
                    const Icon = GENRE_ICONS[genre];
                    return (
                      <button
                        key={genre}
                        type="button"
                        onClick={() => onSelectGenre(genre)}
                        className="group inline-flex items-center gap-2.5 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#0A1020] hover:bg-[#FFD000] text-xs sm:text-sm font-medium text-[#A9B6CA] hover:text-[#081A38] ring-1 ring-[#12366A] hover:ring-[#FFEB38] transition-all whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Icon className="h-4 w-4 text-[#FFD000] group-hover:text-[#081A38] transition-colors" />
                        <span>{GENRE_LABELS[genre][language]}</span>
                      </button>
                    );
                  })}
                </div>
              </section>
            </ScrollReveal>
          </div>
        </div>

        {/* SECTION 04 — FENZO ORIGINALS SPOTLIGHT (Deep Surface Band) */}
        {activeExclusive && (
          <div className="bg-[#0A1020]/90 border-y border-[#12366A]/70 py-10 sm:py-12">
            <div className="mx-auto max-w-[1440px]">
              <ScrollReveal>
                <section className="px-4 sm:px-6 lg:px-10">
                  <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#12366A]/75 via-[#081A38] to-[#0A1020] ring-1 ring-[#FFD000]/25 shadow-[0_24px_60px_-20px_rgba(8,26,56,0.95)]">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-20 -end-20 h-64 w-64 rounded-full bg-[#FFD000]/14 blur-3xl"
                    />
                    <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                      <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between gap-3">
                            <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.16em] uppercase text-[#FFD000]">
                              <FenzoWordmark variant="icon" size="sm" />
                              <span>{copy.exclusiveLabel}</span>
                            </span>
                            {exclusiveItems.length > 1 && (
                              <div className="flex items-center gap-1.5">
                                {exclusiveItems.map((ex, idx) => (
                                  <button
                                    key={ex.id}
                                    type="button"
                                    onClick={() => setExclusiveIndex(idx)}
                                    className={`min-h-[32px] px-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                                      idx === exclusiveIndex
                                        ? 'bg-[#FFD000] text-[#081A38]'
                                        : 'bg-[#0A1020] text-[#A9B6CA] hover:text-[#F8FAFC] ring-1 ring-[#12366A]'
                                    }`}
                                  >
                                    0{idx + 1}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>

                          <h2
                            className="mt-4 text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#F8FAFC]"
                            style={{ textWrap: 'balance' }}
                          >
                            {tText(activeExclusive.title, language)}
                          </h2>

                          <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-[#A9B6CA]">
                            <span className="inline-flex items-center gap-1 text-[#FFD000] font-semibold font-mono-tabular">
                              <Star className="h-3.5 w-3.5 fill-[#FFD000] text-[#FFD000]" />
                              {activeExclusive.imdbScore}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-tabular text-[#F8FAFC]">{activeExclusive.year}</span>
                            <span aria-hidden="true">·</span>
                            <span>
                              {activeExclusive.genres.map((g) => GENRE_LABELS[g][language]).join(' / ')}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-tabular text-[#F8FAFC]">{activeExclusive.quality}</span>
                          </div>

                          <p className="mt-4 text-sm text-[#A9B6CA] leading-relaxed line-clamp-3">
                            {tText(activeExclusive.synopsis, language)}
                          </p>
                          <p className="mt-2 text-xs text-[#A9B6CA]/80">{copy.exclusiveSubtitle}</p>
                        </div>

                        <div className="mt-6 flex flex-wrap items-center gap-3">
                          <button
                            type="button"
                            onClick={() => onPlay(activeExclusive)}
                            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FFD000] to-[#FFEB38] hover:brightness-105 text-sm font-bold text-[#081A38] shadow-[0_8px_22px_-6px_rgba(255,208,0,0.45)] transition-all whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <Play className="h-4 w-4 fill-current" />
                            <span>{copy.watchNow}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenDetails(activeExclusive)}
                            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#0A1020] hover:bg-[#12366A] text-sm font-medium text-[#F8FAFC] ring-1 ring-[#12366A] hover:ring-[#FFD000]/40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <Info className="h-4 w-4 text-[#FFD000]" />
                            <span>{copy.moreInfo}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleWatchlist(activeExclusive.id)}
                            aria-label={isExclusiveSaved ? copy.inWatchlist : copy.addWatchlist}
                            className={`flex h-11 w-11 items-center justify-center rounded-xl transition-colors cursor-pointer ${
                              isExclusiveSaved
                                ? 'bg-[#FFD000] text-[#081A38]'
                                : 'bg-[#0A1020] text-[#A9B6CA] hover:text-[#FFD000] ring-1 ring-[#12366A]'
                            }`}
                          >
                            {isExclusiveSaved ? (
                              <Check className="h-4 w-4" />
                            ) : (
                              <Bookmark className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onOpenDetails(activeExclusive)}
                        className="group relative lg:col-span-7 min-h-[240px] sm:min-h-[320px] overflow-hidden text-start cursor-pointer"
                      >
                        <MediaImage
                          src={activeExclusive.backdrop}
                          alt={tText(activeExclusive.title, language)}
                          className="h-full w-full transition-transform duration-700 group-hover:scale-[1.03]"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-[#081A38] via-[#081A38]/40 to-transparent rtl:lg:bg-gradient-to-l"
                        />
                      </button>
                    </div>
                  </div>
                </section>
              </ScrollReveal>
            </div>
          </div>
        )}

        {/* SECTION 05 — TRENDING NOW (Glossy Midnight Navy) */}
        <div className="bg-[#081A38] py-10 sm:py-12">
          <div className="mx-auto max-w-[1440px]">
            <ScrollReveal>
              <CarouselRow title={copy.trendingNow} language={language}>
                {trendingItems.map((item) => (
                  <PosterCard
                    key={item.id}
                    item={item}
                    language={language}
                    badge="trending"
                    isInWatchlist={watchlist.includes(item.id)}
                    onOpenDetails={onOpenDetails}
                    onPlay={onPlay}
                    onToggleWatchlist={onToggleWatchlist}
                  />
                ))}
              </CarouselRow>
            </ScrollReveal>
          </div>
        </div>

        {/* SECTION 06 — MOST POPULAR (Royal Navy Tinted Surface) */}
        <div className="bg-[#12366A]/22 border-y border-[#12366A]/60 py-10 sm:py-12">
          <div className="mx-auto max-w-[1440px]">
            <ScrollReveal>
              <CarouselRow title={copy.mostPopular} language={language}>
                {mostPopularItems.map((item) => (
                  <PosterCard
                    key={item.id}
                    item={item}
                    language={language}
                    isInWatchlist={watchlist.includes(item.id)}
                    onOpenDetails={onOpenDetails}
                    onPlay={onPlay}
                    onToggleWatchlist={onToggleWatchlist}
                  />
                ))}
              </CarouselRow>
            </ScrollReveal>
          </div>
        </div>

        {/* SECTION 07 — NEW RELEASES (Glossy Midnight Navy) */}
        <div className="bg-[#081A38] py-10 sm:py-12">
          <div className="mx-auto max-w-[1440px]">
            <ScrollReveal>
              <CarouselRow id="section-new-releases" title={copy.newReleases} language={language}>
                {newReleases.map((item) => (
                  <PosterCard
                    key={item.id}
                    item={item}
                    language={language}
                    badge="new"
                    isInWatchlist={watchlist.includes(item.id)}
                    onOpenDetails={onOpenDetails}
                    onPlay={onPlay}
                    onToggleWatchlist={onToggleWatchlist}
                  />
                ))}
              </CarouselRow>
            </ScrollReveal>
          </div>
        </div>

        {/* SECTION 08 — POPULAR TV SERIES (Dark Navy Surface) */}
        <div className="bg-[#0A1020]/90 border-y border-[#12366A]/60 py-10 sm:py-12">
          <div className="mx-auto max-w-[1440px]">
            <ScrollReveal>
              <section className="px-4 sm:px-6 lg:px-10">
                <div className="mb-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2.5">
                    <span aria-hidden="true" className="h-5 w-1 rounded-full bg-[#FFD000]" />
                    <Tv className="h-5 w-5 text-[#FFD000]" />
                    <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-[#F8FAFC]">
                      {copy.popularSeries}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenSeries}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#FFD000] hover:text-[#FFEB38] transition-colors cursor-pointer"
                  >
                    <span>{copy.viewAll}</span>
                    <DirectionalArrow className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
                  {popularSeries.map((series) => {
                    const { seasonsCount, episodesCount } = getSeriesTotals(series);
                    const primaryGenre = GENRE_LABELS[series.genres[0]][language];

                    return (
                      <article
                        key={series.id}
                        className="group relative overflow-hidden rounded-2xl bg-[#081A38] ring-1 ring-[#12366A] hover:ring-[#FFD000]/70 hover:shadow-[0_18px_40px_-12px_rgba(255,208,0,0.22)] transition-all duration-200 flex flex-col"
                      >
                        <button
                          type="button"
                          onClick={() => onOpenDetails(series)}
                          className="relative block w-full aspect-video overflow-hidden text-start cursor-pointer"
                        >
                          <MediaImage
                            src={series.backdrop}
                            alt={tText(series.title, language)}
                            className="h-full w-full transition-transform duration-500 group-hover:scale-[1.04]"
                          />
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 bg-gradient-to-t from-[#081A38] via-[#0A1020]/30 to-transparent"
                          />
                          <span className="absolute top-3 start-3 rounded-lg bg-[#0A1020]/90 px-2.5 py-1 text-[11px] font-medium text-[#FFD000] ring-1 ring-[#FFD000]/35 font-mono-tabular">
                            {seasonsCount} {copy.seasonsCount} · {episodesCount} {copy.episodesCount}
                          </span>
                        </button>

                        <div className="flex-1 p-4 flex flex-col justify-between gap-3">
                          <div>
                            <button
                              type="button"
                              onClick={() => onOpenDetails(series)}
                              className="text-start w-full cursor-pointer"
                            >
                              <h3 className="text-base font-semibold text-[#F8FAFC] group-hover:text-[#FFD000] transition-colors truncate">
                                {tText(series.title, language)}
                              </h3>
                            </button>
                            <div className="mt-1 flex items-center gap-1.5 text-xs text-[#A9B6CA]">
                              <span className="font-mono-tabular text-[#F8FAFC]">{series.year}</span>
                              <span aria-hidden="true">·</span>
                              <span>{primaryGenre}</span>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-1 font-mono-tabular text-[#F8FAFC]">
                                <Star className="h-3 w-3 fill-[#FFD000] text-[#FFD000]" />
                                {series.imdbScore}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => onPlay(series)}
                              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 rounded-xl bg-[#FFD000] hover:bg-[#FFEB38] text-xs font-bold text-[#081A38] transition-colors cursor-pointer"
                            >
                              <Play className="h-3.5 w-3.5 fill-current" />
                              <span>{copy.watchNow}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onOpenDetails(series)}
                              aria-label={copy.moreInfo}
                              className="flex h-[38px] w-[38px] items-center justify-center rounded-xl bg-[#12366A] hover:bg-[#12366A]/80 text-[#F8FAFC] ring-1 ring-[#FFD000]/25 transition-colors cursor-pointer"
                            >
                              <Info className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            </ScrollReveal>
          </div>
        </div>

        {/* SECTION 09 — CONTINUE WATCHING (Glossy Midnight Navy) */}
        {continueItems.length > 0 && (
          <div className="bg-[#081A38] py-10 sm:py-12">
            <div className="mx-auto max-w-[1440px]">
              <ScrollReveal>
                <CarouselRow id="section-continue-watching" title={copy.continueWatching} language={language}>
                  {continueItems.map((item) => (
                    <PosterCard
                      key={item.id}
                      item={item}
                      language={language}
                      variant="continue"
                      progress={progressMap[item.id]}
                      isInWatchlist={watchlist.includes(item.id)}
                      onOpenDetails={onOpenDetails}
                      onPlay={onPlay}
                      onToggleWatchlist={onToggleWatchlist}
                    />
                  ))}
                </CarouselRow>
              </ScrollReveal>
            </div>
          </div>
        )}

        {/* SECTION 10 — INTERNATIONAL MOVIES (Royal Navy Tinted Surface) */}
        <div className="bg-[#12366A]/22 border-y border-[#12366A]/60 py-10 sm:py-12">
          <div className="mx-auto max-w-[1440px]">
            <ScrollReveal>
              <CarouselRow title={copy.internationalMovies} language={language}>
                {internationalMovies.map((item) => (
                  <PosterCard
                    key={item.id}
                    item={item}
                    language={language}
                    isInWatchlist={watchlist.includes(item.id)}
                    onOpenDetails={onOpenDetails}
                    onPlay={onPlay}
                    onToggleWatchlist={onToggleWatchlist}
                  />
                ))}
              </CarouselRow>
            </ScrollReveal>
          </div>
        </div>

        {/* SECTION 11 — ARABIC MOVIES & ORIGINALS (Glossy Midnight Navy) */}
        <div className="bg-[#081A38] py-10 sm:py-12">
          <div className="mx-auto max-w-[1440px]">
            <ScrollReveal>
              <CarouselRow title={copy.arabicLocalContent} language={language}>
                {arabicLocalItems.map((item) => (
                  <PosterCard
                    key={item.id}
                    item={item}
                    language={language}
                    isInWatchlist={watchlist.includes(item.id)}
                    onOpenDetails={onOpenDetails}
                    onPlay={onPlay}
                    onToggleWatchlist={onToggleWatchlist}
                  />
                ))}
              </CarouselRow>
            </ScrollReveal>
          </div>
        </div>

        {/* SECTION 12 — RECOMMENDED FOR YOU (Dark Navy Surface) */}
        <div className="bg-[#0A1020]/90 border-y border-[#12366A]/60 py-10 sm:py-12">
          <div className="mx-auto max-w-[1440px]">
            <ScrollReveal>
              <CarouselRow
                title={copy.recommendedForYou}
                language={language}
                actionSlot={
                  onOpenSmartDiscovery ? (
                    <button
                      type="button"
                      onClick={onOpenSmartDiscovery}
                      className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-xl bg-[#12366A]/85 hover:bg-[#FFD000] text-xs font-semibold text-[#FFD000] hover:text-[#081A38] ring-1 ring-[#FFD000]/35 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{UI_COPY[language].nav.discovery}</span>
                    </button>
                  ) : undefined
                }
              >
                {recommendedItems.map((item) => (
                  <PosterCard
                    key={item.id}
                    item={item}
                    language={language}
                    isInWatchlist={watchlist.includes(item.id)}
                    onOpenDetails={onOpenDetails}
                    onPlay={onPlay}
                    onToggleWatchlist={onToggleWatchlist}
                  />
                ))}
              </CarouselRow>
            </ScrollReveal>
          </div>
        </div>

        {/* SECTION 13 — GENRE COLLECTIONS (Glossy Midnight Navy) */}
        <div className="bg-[#081A38] py-10 sm:py-12">
          <div className="mx-auto max-w-[1440px]">
            <ScrollReveal>
              <section id="section-collections" className="px-4 sm:px-6 lg:px-10 scroll-mt-20">
                <div className="mb-5 flex items-center gap-2.5">
                  <span aria-hidden="true" className="h-5 w-1 rounded-full bg-[#FFD000]" />
                  <div>
                    <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-[#F8FAFC]">
                      {copy.genreCollectionsTitle}
                    </h2>
                    <p className="mt-1 text-xs sm:text-sm text-[#A9B6CA]">
                      {copy.genreCollectionsSubtitle}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                  {GENRE_COLLECTIONS.map((col, idx) => (
                    <button
                      key={col.id}
                      type="button"
                      onClick={() => onSelectGenre(col.genreId)}
                      className="group relative overflow-hidden rounded-2xl bg-[#0A1020] text-start ring-1 ring-[#12366A] hover:ring-[#FFD000]/75 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-12px_rgba(255,208,0,0.22)] transition-all duration-200 min-h-[168px] flex flex-col justify-end p-5 cursor-pointer"
                    >
                      <MediaImage
                        src={col.artwork}
                        alt={tText(col.title, language)}
                        className="absolute inset-0 h-full w-full opacity-55 transition-transform duration-500 group-hover:scale-105"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#0A1020] via-[#081A38]/75 to-[#12366A]/25"
                      />
                      <div className="relative z-10 flex items-end justify-between gap-3">
                        <div>
                          <span className="text-[11px] font-mono-tabular text-[#FFD000]">
                            {String(idx + 1).padStart(2, '0')} · {GENRE_LABELS[col.genreId][language]}
                          </span>
                          <h3 className="mt-1 text-lg font-bold text-[#F8FAFC]">
                            {tText(col.title, language)}
                          </h3>
                          <p className="mt-1 text-xs text-[#A9B6CA] line-clamp-2">
                            {tText(col.subtitle, language)}
                          </p>
                        </div>
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#12366A]/90 text-[#FFD000] group-hover:bg-[#FFD000] group-hover:text-[#081A38] transition-colors">
                          <DirectionalArrow className="h-4 w-4" />
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            </ScrollReveal>
          </div>
        </div>

        {/* SECTION 15 — FINAL CONTENT DISCOVERY (Glossy Midnight Navy) */}
        <div className="bg-[#081A38] pt-4 sm:pt-6">
          <div className="mx-auto max-w-[1440px]">
            <ScrollReveal>
              <section className="px-4 sm:px-6 lg:px-10">
                <div className="rounded-3xl bg-[#0A1020]/90 p-6 sm:p-8 ring-1 ring-[#12366A]">
                  <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#F8FAFC]">
                        {copy.finalDiscoveryTitle}
                      </h2>
                      <p className="mt-1.5 text-xs sm:text-sm text-[#A9B6CA] max-w-2xl">
                        {copy.finalDiscoverySubtitle}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onOpenLibrary}
                      className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-2.5 rounded-xl bg-[#FFD000] hover:bg-[#FFEB38] text-sm font-bold text-[#081A38] transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
                    >
                      <span>{copy.exploreFullLibrary}</span>
                      <DirectionalArrow className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-5">
                    {recommendedItems.slice(0, 5).map((item) => (
                      <PosterCard
                        key={item.id}
                        item={item}
                        language={language}
                        fluid
                        isInWatchlist={watchlist.includes(item.id)}
                        onOpenDetails={onOpenDetails}
                        onPlay={onPlay}
                        onToggleWatchlist={onToggleWatchlist}
                      />
                    ))}
                  </div>
                </div>
              </section>
            </ScrollReveal>
          </div>
        </div>
      </div>
    </div>
  );
};
