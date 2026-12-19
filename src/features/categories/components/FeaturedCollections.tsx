import React, { useMemo } from 'react';
import { AppIcon } from '../../../components/icons';
import { Language } from '../../../types/streaming';
import { CategoryDefinition } from '../models/categoryModel';
import { CATEGORY_DISCOVERY_COPY } from '../utils/categoryCopy';
import { CollectionArtCard } from './CollectionArtCard';

import catFenzoSelectionImg from '../../../assets/images/cat_fenzo_selection_teal_1796574577424.jpg';
import catAwardLaurelImg from '../../../assets/images/cat_award_laurel_teal_1796574577168.jpg';
import catHiddenGemsImg from '../../../assets/images/cat_hidden_gems_teal_1796574578867.jpg';
import catFenzoOriginalsImg from '../../../assets/images/cat_fenzo_originals_teal_1796574578607.jpg';
import catPopularSeriesImg from '../../../assets/images/cat_popular_series_teal_1796574579904.jpg';
import catCrimeNoirImg from '../../../assets/images/cat_crime_noir_1795867603146.jpg';
import catIranianCinemaImg from '../../../assets/images/cat_iranian_cinema_1795867602721.jpg';
import catHistoricalCitadelImg from '../../../assets/images/cat_historical_citadel_1795867602531.jpg';

interface FeaturedCollectionsProps {
  language: Language;
  collections: CategoryDefinition[];
  activeCategorySlug: string | null;
  onSelectCollection: (routeSlug: string) => void;
  onHoverBackdrop?: (backdrop: string | null) => void;
}

const BESPOKE_COLLECTION_ART: Partial<Record<string, string>> = {
  'fenzo-selection': catFenzoSelectionImg,
  'award-winning': catAwardLaurelImg,
  'hidden-gems': catHiddenGemsImg,
  'fenzo-originals': catFenzoOriginalsImg,
  'popular-series': catPopularSeriesImg,
  'essential-crime': catCrimeNoirImg,
  'iranian-movies': catIranianCinemaImg,
  'timeless-cinema': catHistoricalCitadelImg,
};

const DISPLAY_ORDER = [
  'fenzo-selection',
  'award-winning',
  'hidden-gems',
  'fenzo-originals',
  'popular-series',
  'essential-crime',
  'greatest-mystery',
  'modern-masterpieces',
  'iranian-movies',
  'arabic-movies',
  'international-movies',
  'weekend-night',
  'timeless-cinema',
  'recently-added',
];

export const FeaturedCollections: React.FC<FeaturedCollectionsProps> = ({
  language,
  collections,
  activeCategorySlug,
  onSelectCollection,
  onHoverBackdrop,
}) => {
  const copy = CATEGORY_DISCOVERY_COPY[language];

  const orderedCollections = useMemo(() => {
    const populated = collections.filter((c) => c.count > 0);
    const rank = new Map(DISPLAY_ORDER.map((id, idx) => [id, idx]));
    return [...populated].sort((a, b) => {
      const ra = rank.get(a.id) ?? 999;
      const rb = rank.get(b.id) ?? 999;
      return ra - rb;
    });
  }, [collections]);

  if (orderedCollections.length === 0) return null;

  const flagshipCollections = orderedCollections.slice(0, 3);
  const editorialCollections = orderedCollections.slice(3);

  const collectionsWord =
    language === 'fa' ? 'مجموعه' : language === 'ar' ? 'مجموعة' : 'Collections';

  return (
    <section
      id="fenzo-collections"
      aria-labelledby="fenzo-collections-heading"
      className="scroll-mt-24 space-y-6"
    >
      {/* Editorial Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#111412]/[0.08] dark:border-white/[0.08] pb-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-bold text-[#2D6200] dark:text-[#70E000]">
            <span className="font-mono-tabular text-[#2D6200] dark:text-[#70E000]">01</span>
            <span aria-hidden="true" className="h-px w-5 bg-[#70E000]/50" />
            <AppIcon name="media.seasons" size={14} tone="active" />
            <span>{copy.hero.collectionKicker}</span>
          </div>
          <h2
            id="fenzo-collections-heading"
            className="text-2xl sm:text-3xl font-black tracking-tight text-[#141815] dark:text-[#F5F7F5] text-balance"
          >
            {copy.sections.collectionsTitle}
          </h2>
          <p className="text-xs sm:text-sm text-[#555E58] dark:text-[#92999A] max-w-2xl">
            {copy.sections.collectionsSubtitle}
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-xs sm:text-sm font-mono-tabular font-bold text-[#2D6200] dark:text-[#70E000] shrink-0">
          <span>{String(orderedCollections.length).padStart(2, '0')}</span>
          <span className="font-sans font-semibold text-[#555E58] dark:text-[#92999A]">{collectionsWord}</span>
        </div>
      </div>

      {/* Tier 1: Asymmetric Bento Flagship Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
        {flagshipCollections.map((collection, idx) => {
          const bespokeArt = BESPOKE_COLLECTION_ART[collection.id];
          const fallbackBackdrop =
            collection.artwork ??
            collection.items.find((i) => Boolean(i.backdrop))?.backdrop ??
            null;
          const countLabel =
            collection.count === 1
              ? copy.filters.resultsSingular
              : copy.filters.resultsPlural;

          return (
            <CollectionArtCard
              key={collection.id}
              collection={collection}
              language={language}
              artwork={bespokeArt ?? fallbackBackdrop}
              countLabel={countLabel}
              variant={idx === 0 ? 'flagship' : 'tall'}
              isSelected={activeCategorySlug === collection.routeSlug}
              index={idx}
              onSelect={() => onSelectCollection(collection.routeSlug)}
              onHoverBackdrop={() => onHoverBackdrop?.(fallbackBackdrop)}
            />
          );
        })}
      </div>

      {/* Tier 2: Curated Editorial Archive Grid */}
      {editorialCollections.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {editorialCollections.map((collection, idx) => {
            const bespokeArt = BESPOKE_COLLECTION_ART[collection.id];
            const fallbackBackdrop =
              collection.artwork ??
              collection.items.find((i) => Boolean(i.backdrop))?.backdrop ??
              null;
            const countLabel =
              collection.count === 1
                ? copy.filters.resultsSingular
                : copy.filters.resultsPlural;

            return (
              <CollectionArtCard
                key={collection.id}
                collection={collection}
                language={language}
                artwork={bespokeArt ?? fallbackBackdrop}
                countLabel={countLabel}
                variant="editorial"
                isSelected={activeCategorySlug === collection.routeSlug}
                index={idx + 3}
                onSelect={() => onSelectCollection(collection.routeSlug)}
                onHoverBackdrop={() => onHoverBackdrop?.(fallbackBackdrop)}
              />
            );
          })}
        </div>
      )}
    </section>
  );
};
