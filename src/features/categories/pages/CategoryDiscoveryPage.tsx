import React, { useMemo, useState } from 'react';
import { AlertCircle, Compass, RotateCcw } from 'lucide-react';
import { Language, MediaItem, tText } from '../../../types/streaming';
import { CategoryPageSkeleton, useDelayedLoading } from '../../../components/Skeleton';
import { RatingSystemId } from '../../content-rating/models/contentRatingModel';
import {
  RecommendationSectionsBundle,
  UserTasteProfileModel,
} from '../../recommendations/models/recommendationModel';
import { CategoryDefinition } from '../models/categoryModel';
import { CategoryHero } from '../components/CategoryHero';
import {
  CollectionsDiscoveryToolbar,
  OverviewContentFilter,
  OverviewSortOption,
} from '../components/CollectionsDiscoveryToolbar';
import { CollectionsHero } from '../components/CollectionsHero';
import { CollectionSpotlightSection } from '../components/CollectionSpotlightSection';
import { CuratedContentRows } from '../components/CuratedContentRows';
import { DiscoveryCardGrid } from '../components/DiscoveryCardGrid';
import { FeaturedCollections } from '../components/FeaturedCollections';
import { FilterPanel } from '../components/FilterPanel';
import { GenreExplorer } from '../components/GenreExplorer';
import { UnknownCategoryState } from '../components/UnknownCategoryState';
import { useCategoryDiscovery } from '../hooks/useCategoryDiscovery';
import { COLLECTIONS_EDITORIAL_COPY } from '../utils/collectionsArtDirection';
import { MagneticButton } from '../../../components/ui/MagneticButton';
import '../styles/collections.css';

export interface CategoryDiscoveryPageProps {
  catalog: MediaItem[];
  language: Language;
  watchlist: string[];
  ratingSystem?: RatingSystemId;
  mode?: 'categories' | 'movies' | 'series';
  initialCategorySlug?: string | null;
  recommendationBundle?: RecommendationSectionsBundle | null;
  tasteProfile?: UserTasteProfileModel | null;
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  onCategoryRouteChange?: (categorySlug: string | null) => void;
  onOpenDetails: (item: MediaItem) => void;
  onPlay: (item: MediaItem) => void;
  onToggleWatchlist: (id: string) => void;
}

function filterAndSortCategoryList(
  categories: CategoryDefinition[],
  query: string,
  contentType: OverviewContentFilter,
  sortBy: OverviewSortOption,
  language: Language
): CategoryDefinition[] {
  const normalizedQuery = query.trim().toLowerCase();

  const transformed = categories
    .map((category) => {
      const scopedItems =
        contentType === 'all'
          ? category.items
          : category.items.filter((item) => item.type === contentType);
      return {
        ...category,
        items: scopedItems,
        count: scopedItems.length,
      };
    })
    .filter((category) => {
      if (category.count === 0) return false;
      if (!normalizedQuery) return true;
      const haystack = [
        category.title.fa,
        category.title.ar,
        category.title.en,
        category.kicker.fa,
        category.kicker.ar,
        category.kicker.en,
        category.description.fa,
        category.description.ar,
        category.description.en,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });

  if (sortBy === 'count') {
    return [...transformed].sort((a, b) => b.count - a.count);
  }
  if (sortBy === 'alpha') {
    const locale = language === 'fa' ? 'fa' : language === 'ar' ? 'ar' : 'en';
    return [...transformed].sort((a, b) =>
      tText(a.title, language).localeCompare(tText(b.title, language), locale)
    );
  }
  return transformed;
}

export const CategoryDiscoveryPage: React.FC<CategoryDiscoveryPageProps> = ({
  catalog,
  language,
  watchlist,
  ratingSystem = 'US',
  mode = 'categories',
  initialCategorySlug = null,
  recommendationBundle = null,
  tasteProfile = null,
  isLoading = false,
  error = null,
  onRetry,
  onCategoryRouteChange,
  onOpenDetails,
  onPlay,
  onToggleWatchlist,
}) => {
  const [desktopFiltersExpanded, setDesktopFiltersExpanded] = useState(false);
  const [hoveredBackdrop, setHoveredBackdrop] = useState<string | null>(null);
  const [overviewQuery, setOverviewQuery] = useState('');
  const [overviewContentType, setOverviewContentType] = useState<OverviewContentFilter>('all');
  const [overviewSortBy, setOverviewSortBy] = useState<OverviewSortOption>('curated');

  const showSkeleton = useDelayedLoading(Boolean(isLoading) && catalog.length === 0, 100);
  const editorialCopy = COLLECTIONS_EDITORIAL_COPY[language];

  const {
    activeCategorySlug,
    activeCategoryMeta,
    isUnknownCategory,
    enrichedCatalog,
    genreCategories,
    curatedCollections,
    filteredItems,
    availableFilterMeta,
    filters,
    sortBy,
    layoutMode,
    mobileFiltersOpen,
    hasActiveFilters,
    selectCategory,
    updateFilter,
    toggleGenreFilter,
    clearAllFilters,
    setSortBy,
    setLayoutMode,
    setMobileFiltersOpen,
  } = useCategoryDiscovery({
    catalog,
    language,
    ratingSystem,
    mode,
    initialCategorySlug,
    recommendationBundle,
    tasteProfile,
    onCategoryRouteChange,
  });

  const isOverviewRoot = mode === 'categories' && !activeCategoryMeta;

  const filteredOverviewCollections = useMemo(
    () =>
      filterAndSortCategoryList(
        curatedCollections,
        overviewQuery,
        overviewContentType,
        overviewSortBy,
        language
      ),
    [curatedCollections, overviewQuery, overviewContentType, overviewSortBy, language]
  );

  const filteredOverviewGenres = useMemo(
    () =>
      filterAndSortCategoryList(
        genreCategories,
        overviewQuery,
        overviewContentType,
        overviewSortBy,
        language
      ),
    [genreCategories, overviewQuery, overviewContentType, overviewSortBy, language]
  );

  const overviewScopedCatalog = useMemo(() => {
    if (overviewContentType === 'all') return enrichedCatalog;
    return enrichedCatalog.filter((item) => item.type === overviewContentType);
  }, [enrichedCatalog, overviewContentType]);

  const resetOverviewFilters = () => {
    setOverviewQuery('');
    setOverviewContentType('all');
    setOverviewSortBy('curated');
  };

  const scrollToElement = (elementId: string) => {
    if (typeof document === 'undefined') return;
    document.getElementById(elementId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (isUnknownCategory && activeCategorySlug) {
    return (
      <UnknownCategoryState
        language={language}
        requestedSlug={activeCategorySlug}
        suggestedGenres={genreCategories}
        onReturnToCategories={() => selectCategory(null)}
        onSelectCategory={(slug) => selectCategory(slug)}
      />
    );
  }

  if (showSkeleton) {
    return <CategoryPageSkeleton mode={isOverviewRoot ? 'overview' : 'detail'} />;
  }

  if (isLoading && catalog.length === 0) {
    return <div className="fenzo-collections-canvas min-h-screen" aria-busy="true" />;
  }

  if (error && catalog.length === 0) {
    const errorTitle =
      language === 'fa'
        ? 'خطا در بارگذاری دسته‌بندی‌ها'
        : language === 'ar'
        ? 'تعذر تحميل التصنيفات'
        : 'Unable to load categories';
    const retryLabel =
      language === 'fa' ? 'تلاش مجدد' : language === 'ar' ? 'إعادة المحاولة' : 'Try Again';

    return (
      <div className="fenzo-collections-canvas min-h-screen mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-20">
        <div className="fenzo-collections-surface mx-auto max-w-lg rounded-3xl p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#202426] text-[#70E000] border border-white/10">
            <AlertCircle className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-[#F5F7F5]">{errorTitle}</h2>
          <p className="mt-2 text-sm text-[#92999A]">{error}</p>
          {onRetry && (
            <MagneticButton
              type="button"
              variant="custom"
              magneticStrength="strong"
              onClick={onRetry}
              className="fenzo-collections-cta mt-6 inline-flex min-h-[42px] items-center gap-2 rounded-[12px] px-5 text-xs sm:text-sm font-black"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>{retryLabel}</span>
            </MagneticButton>
          )}
        </div>
      </div>
    );
  }

  const noOverviewResults =
    isOverviewRoot &&
    filteredOverviewCollections.length === 0 &&
    filteredOverviewGenres.length === 0;

  return (
    <div className="fenzo-collections-canvas min-h-screen pb-28 md:pb-20 text-[#F5F7F5] fenzo-loaded-reveal">
      {/* Subtle Film Grain Ambient Texture Overlay */}
      <div
        aria-hidden="true"
        className="fenzo-collections-texture pointer-events-none fixed inset-0 z-0 opacity-90"
      />

      <div className="relative z-10">
        {/* 1A. Cinematic Collections Hero (Overview Root) */}
        {isOverviewRoot ? (
          <CollectionsHero
            language={language}
            hoveredBackdrop={hoveredBackdrop}
            collections={curatedCollections}
            genresCount={genreCategories.length}
            totalTitlesCount={enrichedCatalog.length}
            onJumpToCollections={() => scrollToElement('fenzo-collections')}
            onJumpToGenres={() => scrollToElement('fenzo-genre-explorer')}
            onSelectCollection={(slug) => selectCategory(slug)}
          />
        ) : (
          /* 1B. Collection / Genre / Movies / Series Detail Cinematic Hero */
          <CategoryHero
            language={language}
            mode={mode}
            activeCategory={activeCategoryMeta}
            allCatalogItems={enrichedCatalog}
            onBackToAll={() => selectCategory(null)}
            onExploreGrid={() => scrollToElement('fenzo-discovery-catalog')}
            onPlay={onPlay}
            onOpenDetails={onOpenDetails}
          />
        )}

        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 space-y-14 pt-8 sm:pt-10">
          {/* 2. Overview Search, Format Filter & Sort Discovery Bar */}
          {isOverviewRoot && (
            <CollectionsDiscoveryToolbar
              language={language}
              query={overviewQuery}
              contentType={overviewContentType}
              sortBy={overviewSortBy}
              filteredCollectionsCount={filteredOverviewCollections.length}
              filteredGenresCount={filteredOverviewGenres.length}
              onQueryChange={setOverviewQuery}
              onContentTypeChange={setOverviewContentType}
              onSortChange={setOverviewSortBy}
              onReset={resetOverviewFilters}
            />
          )}

          {/* Overview Empty Filter State */}
          {noOverviewResults && (
            <div className="fenzo-collections-surface rounded-[22px] px-6 py-14 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#111416] text-[#70E000] border border-white/10">
                <Compass className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-lg font-black text-[#F5F7F5]">
                {editorialCopy.toolbarEmptyTitle}
              </h3>
              <p className="mt-1.5 text-sm text-[#92999A] max-w-md mx-auto">
                {editorialCopy.toolbarEmptySubtitle}
              </p>
              <button
                type="button"
                onClick={resetOverviewFilters}
                className="fenzo-collections-cta mt-6 inline-flex min-h-[42px] items-center gap-2 rounded-[12px] px-5 text-xs sm:text-sm font-black cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>{editorialCopy.toolbarReset}</span>
              </button>
            </div>
          )}

          {/* 3. Exclusive Editorial Collections */}
          {isOverviewRoot && filteredOverviewCollections.length > 0 && (
            <FeaturedCollections
              language={language}
              collections={filteredOverviewCollections}
              activeCategorySlug={activeCategorySlug}
              onSelectCollection={(slug) => selectCategory(slug)}
              onHoverBackdrop={(src) => setHoveredBackdrop(src)}
            />
          )}

          {/* 4. Asymmetric Editorial Collection Spotlight */}
          {isOverviewRoot && (
            <CollectionSpotlightSection
              language={language}
              collections={curatedCollections}
              onSelectCollection={(slug) => selectCategory(slug)}
              onOpenDetails={onOpenDetails}
            />
          )}

          {/* 5. Explore Genres Asymmetric Grid */}
          {isOverviewRoot && filteredOverviewGenres.length > 0 && (
            <GenreExplorer
              language={language}
              genres={filteredOverviewGenres}
              activeCategorySlug={activeCategorySlug}
              hideSortControls
              onSelectGenre={(slug) => selectCategory(slug)}
              onHoverBackdrop={(src) => setHoveredBackdrop(src)}
            />
          )}

          {/* 6. Curated Content Rows (Horizontal Carousels from Real Catalog) */}
          {isOverviewRoot && (
            <CuratedContentRows
              language={language}
              items={overviewScopedCatalog}
              watchlist={watchlist}
              ratingSystem={ratingSystem}
              recommendationBundle={recommendationBundle}
              onOpenDetails={onOpenDetails}
              onPlay={onPlay}
              onToggleWatchlist={onToggleWatchlist}
            />
          )}

          {/* 7. Dynamic Catalog Discovery + Multi-Attribute Filtering (Detail / Movies / Series view) */}
          {(mode !== 'categories' || Boolean(activeCategoryMeta)) && (
            <DiscoveryCardGrid
              language={language}
              mode={mode}
              ratingSystem={ratingSystem}
              activeCategory={activeCategoryMeta}
              items={filteredItems}
              watchlist={watchlist}
              filters={filters}
              sortBy={sortBy}
              layoutMode={layoutMode}
              hasActiveFilters={hasActiveFilters}
              isDesktopPanelExpanded={desktopFiltersExpanded}
              onToggleDesktopPanel={() => setDesktopFiltersExpanded((prev) => !prev)}
              onOpenMobileFilters={() => setMobileFiltersOpen(true)}
              onChangeSort={setSortBy}
              onChangeLayout={setLayoutMode}
              onUpdateFilter={updateFilter}
              onToggleGenre={toggleGenreFilter}
              onClearAllFilters={clearAllFilters}
              onOpenDetails={onOpenDetails}
              onPlay={onPlay}
              onToggleWatchlist={onToggleWatchlist}
              filterSlot={
                <FilterPanel
                  language={language}
                  mode={mode}
                  ratingSystem={ratingSystem}
                  filters={filters}
                  metadata={availableFilterMeta}
                  hasActiveFilters={hasActiveFilters}
                  mobileOpen={mobileFiltersOpen}
                  isDesktopPanelExpanded={desktopFiltersExpanded}
                  onCloseMobile={() => setMobileFiltersOpen(false)}
                  onUpdateFilter={updateFilter}
                  onToggleGenre={toggleGenreFilter}
                  onClearAll={clearAllFilters}
                />
              }
            />
          )}
        </div>

        {/* 8. Quick Cross-Genre Switcher inside a specific category page */}
        {mode === 'categories' && activeCategoryMeta && (
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 mt-14 pt-10 border-t border-white/[0.08]">
            <GenreExplorer
              language={language}
              genres={genreCategories}
              activeCategorySlug={activeCategorySlug}
              onSelectGenre={(slug) => selectCategory(slug)}
            />
          </div>
        )}
      </div>
    </div>
  );
};
