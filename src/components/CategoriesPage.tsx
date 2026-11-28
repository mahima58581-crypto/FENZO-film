import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  CategorySlug,
  GenreId,
  isRtlLanguage,
  Language,
  MediaItem,
  SpecialCollectionId,
  tText,
} from '../types/streaming';
import { ALL_GENRES, GENRE_ARTWORK, SPECIAL_COLLECTIONS } from '../data/catalog';
import { GENRE_LABELS, UI_COPY } from '../i18n/translations';
import { PosterCard } from './PosterCard';
import { CategoryCard } from './CategoryCard';
import { CategoryDetailPage } from './CategoryDetailPage';

interface CategoriesPageProps {
  catalog: MediaItem[];
  language: Language;
  watchlist: string[];
  mode?: 'categories' | 'movies' | 'series';
  initialGenre?: GenreId | null;
  onClearInitialGenre?: () => void;
  onOpenDetails: (item: MediaItem) => void;
  onPlay: (item: MediaItem) => void;
  onToggleWatchlist: (id: string) => void;
}

type DiscoverySectionTab = 'all' | 'collections' | 'genres';

const isGenreSlug = (slug: CategorySlug): slug is GenreId =>
  (ALL_GENRES as string[]).includes(slug);

export function filterCatalogByCategory(
  catalog: MediaItem[],
  slug: CategorySlug
): MediaItem[] {
  if (isGenreSlug(slug)) {
    return catalog.filter((item) => item.genres.includes(slug));
  }

  switch (slug as SpecialCollectionId) {
    case 'iranian-movies':
      return catalog.filter((item) => item.region === 'iranian');
    case 'arabic-movies':
      return catalog.filter((item) => item.region === 'arabic');
    case 'international-movies':
      return catalog.filter((item) => item.region === 'international' && item.type === 'movie');
    case 'fenzo-originals':
      return catalog.filter((item) => item.isExclusive);
    case 'popular-series':
      return catalog.filter((item) => item.type === 'series');
    case 'award-winning':
      return catalog.filter((item) => item.awardWinning);
    case 'recently-added':
      return catalog.filter((item) => item.recentlyAdded || item.year >= 2023);
    default:
      return catalog;
  }
}

export const CategoriesPage: React.FC<CategoriesPageProps> = ({
  catalog,
  language,
  watchlist,
  mode = 'categories',
  initialGenre = null,
  onClearInitialGenre,
  onOpenDetails,
  onPlay,
  onToggleWatchlist,
}) => {
  const copy = UI_COPY[language].categories;
  const homeCopy = UI_COPY[language].home;
  const isRtl = isRtlLanguage(language);
  const prefersReducedMotion = useReducedMotion();

  const [activeCategory, setActiveCategory] = useState<CategorySlug | null>(initialGenre);
  const [activeMoviesGenre, setActiveMoviesGenre] = useState<GenreId | null>(null);
  const [discoveryTab, setDiscoveryTab] = useState<DiscoverySectionTab>('all');

  useEffect(() => {
    setActiveCategory(initialGenre);
    setActiveMoviesGenre(null);
  }, [initialGenre, mode]);

  const getGenreDesc = (info: (typeof GENRE_LABELS)[GenreId]) =>
    language === 'fa'
      ? info.descriptionFa
      : language === 'ar'
      ? info.descriptionAr
      : info.descriptionEn;

  const activeCategoryMeta = useMemo(() => {
    if (!activeCategory) return null;
    if (isGenreSlug(activeCategory)) {
      const info = GENRE_LABELS[activeCategory];
      return {
        title: info[language],
        description: getGenreDesc(info),
        artwork: GENRE_ARTWORK[activeCategory],
        items: filterCatalogByCategory(catalog, activeCategory),
      };
    }
    const collection = SPECIAL_COLLECTIONS.find((c) => c.id === activeCategory);
    if (!collection) return null;
    return {
      title: tText(collection.title, language),
      description: tText(collection.subtitle, language),
      artwork: collection.artwork,
      items: filterCatalogByCategory(catalog, collection.id),
    };
  }, [activeCategory, catalog, language]);

  // Dedicated Movies or Series directory mode
  if (mode === 'movies' || mode === 'series') {
    const typeFilter = mode === 'movies' ? 'movie' : 'series';
    const baseItems = catalog.filter((item) => item.type === typeFilter);
    const filteredItems = activeMoviesGenre
      ? baseItems.filter((item) => item.genres.includes(activeMoviesGenre))
      : baseItems;

    const availableGenres = ALL_GENRES.filter((g) =>
      baseItems.some((item) => item.genres.includes(g))
    );

    return (
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 pt-8 pb-28 md:pb-16">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#12366A] pb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#F8FAFC]">
              {mode === 'movies' ? copy.moviesTitle : copy.seriesTitle}
            </h1>
            <p className="mt-1.5 text-sm text-[#A9B6CA]">
              {mode === 'movies' ? copy.moviesSubtitle : copy.seriesSubtitle}
            </p>
          </div>
          <span className="text-sm text-[#FFD000] font-semibold font-mono-tabular">
            {filteredItems.length} {copy.titlesCount}
          </span>
        </div>

        <div className="mt-5 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => setActiveMoviesGenre(null)}
            className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeMoviesGenre === null
                ? 'bg-[#FFD000] text-[#081A38]'
                : 'bg-[#050B16] text-[#A9B6CA] hover:text-[#F8FAFC] hover:bg-[#12366A] ring-1 ring-[#12366A]'
            }`}
          >
            {homeCopy.allGenres}
          </button>
          {availableGenres.map((genre) => (
            <button
              key={genre}
              type="button"
              onClick={() => setActiveMoviesGenre(genre)}
              className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeMoviesGenre === genre
                  ? 'bg-[#FFD000] text-[#081A38]'
                  : 'bg-[#050B16] text-[#A9B6CA] hover:text-[#F8FAFC] hover:bg-[#12366A] ring-1 ring-[#12366A]'
              }`}
            >
              {GENRE_LABELS[genre][language]}
            </button>
          ))}
        </div>

        <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5 sm:gap-6">
          {filteredItems.map((item) => (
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
    );
  }

  return (
    <AnimatePresence mode="wait">
      {activeCategory && activeCategoryMeta ? (
        <CategoryDetailPage
          key={`detail-${activeCategory}`}
          title={activeCategoryMeta.title}
          description={activeCategoryMeta.description}
          artwork={activeCategoryMeta.artwork}
          items={activeCategoryMeta.items}
          language={language}
          isRtl={isRtl}
          watchlist={watchlist}
          onBack={() => {
            setActiveCategory(null);
            onClearInitialGenre?.();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenDetails={onOpenDetails}
          onPlay={onPlay}
          onToggleWatchlist={onToggleWatchlist}
        />
      ) : (
        <motion.div
          key="categories-discovery-grid"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 pt-8 pb-28 md:pb-16"
        >
          {/* Discovery Header & Segmented View Tabs */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#12366A] pb-6">
            <div>
              <h1
                className="text-3xl sm:text-4xl font-bold tracking-tight text-[#F8FAFC]"
                style={{ textWrap: 'balance' }}
              >
                {copy.title}
              </h1>
              <p className="mt-2 text-sm sm:text-base text-[#A9B6CA] max-w-2xl">
                {copy.subtitle}
              </p>
            </div>

            <div className="inline-flex items-center rounded-xl bg-[#050B16] p-1 ring-1 ring-[#12366A] self-start lg:self-auto">
              {(
                [
                  { id: 'all', label: copy.allTab },
                  { id: 'collections', label: copy.collectionsTab },
                  { id: 'genres', label: copy.genresTab },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setDiscoveryTab(tab.id)}
                  className={`min-h-[40px] px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    discoveryTab === tab.id
                      ? 'bg-[#FFD000] text-[#081A38]'
                      : 'text-[#A9B6CA] hover:text-[#F8FAFC]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Curated Special Collections */}
          {(discoveryTab === 'all' || discoveryTab === 'collections') && (
            <section className="mt-9">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#F8FAFC]">
                    {copy.specialCollectionsTitle}
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-[#A9B6CA]">
                    {copy.specialCollectionsSubtitle}
                  </p>
                </div>
                <span className="text-xs font-mono-tabular text-[#FFD000]">
                  {SPECIAL_COLLECTIONS.length} {copy.collectionsTab}
                </span>
              </div>

              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 sm:gap-5">
                {SPECIAL_COLLECTIONS.map((col, index) => {
                  const count = filterCatalogByCategory(catalog, col.id).length;
                  const spanClass = index < 3 ? 'lg:col-span-4' : 'lg:col-span-3';
                  return (
                    <CategoryCard
                      key={col.id}
                      index={index}
                      title={tText(col.title, language)}
                      subtitle={tText(col.subtitle, language)}
                      artwork={col.artwork}
                      countLabel={`${count} ${copy.titlesCount}`}
                      isRtl={isRtl}
                      className={spanClass}
                      minHeightClass={index < 3 ? 'min-h-[210px] sm:min-h-[240px]' : 'min-h-[185px] sm:min-h-[210px]'}
                      onClick={() => {
                        setActiveCategory(col.id);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                    />
                  );
                })}
              </div>
            </section>
          )}

          {/* 15 Cinematic Genres Grid */}
          {(discoveryTab === 'all' || discoveryTab === 'genres') && (
            <section className="mt-12">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#F8FAFC]">
                    {copy.genresTitle}
                  </h2>
                </div>
                <span className="text-xs font-mono-tabular text-[#FFD000]">
                  {ALL_GENRES.length} {copy.genresTab}
                </span>
              </div>

              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 sm:gap-5">
                {ALL_GENRES.map((genre, index) => {
                  const info = GENRE_LABELS[genre];
                  const count = filterCatalogByCategory(catalog, genre).length;
                  const isWide = index === 0 || index === 6 || index === 10;
                  const colSpanClass = isWide ? 'lg:col-span-6' : 'lg:col-span-3';

                  return (
                    <CategoryCard
                      key={genre}
                      index={index}
                      title={info[language]}
                      subtitle={getGenreDesc(info)}
                      artwork={GENRE_ARTWORK[genre]}
                      countLabel={`${count} ${copy.titlesCount}`}
                      isRtl={isRtl}
                      className={colSpanClass}
                      onClick={() => {
                        setActiveCategory(genre);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                    />
                  );
                })}
              </div>
            </section>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
