import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Film } from 'lucide-react';
import { isRtlLanguage, Language, tText } from '../../../types/streaming';
import { CategoryDefinition } from '../../categories/models/categoryModel';
import {
  COLLECTION_MOODS,
  DEFAULT_COLLECTION_MOOD,
} from '../../categories/utils/collectionsArtDirection';
import { HOME_REDESIGN_COPY } from '../utils/homeCopy';
import { HomeSectionHeader } from './HomeSectionHeader';

import catFenzoSelectionImg from '../../../assets/images/cat_fenzo_selection_teal_1796574577424.jpg';
import catAwardLaurelImg from '../../../assets/images/cat_award_laurel_teal_1796574577168.jpg';
import catHiddenGemsImg from '../../../assets/images/cat_hidden_gems_teal_1796574578867.jpg';
import catFenzoOriginalsImg from '../../../assets/images/cat_fenzo_originals_teal_1796574578607.jpg';
import catPopularSeriesImg from '../../../assets/images/cat_popular_series_teal_1796574579904.jpg';
import catCrimeNoirImg from '../../../assets/images/cat_crime_noir_1795867603146.jpg';

interface HomeCollectionsEntrySectionProps {
  language: Language;
  collections: CategoryDefinition[];
  onSelectCollection: (routeSlug: string) => void;
  onOpenAllCollections: () => void;
}

const ENTRY_ART_OVERRIDES: Partial<Record<string, string>> = {
  'fenzo-selection': catFenzoSelectionImg,
  'award-winning': catAwardLaurelImg,
  'hidden-gems': catHiddenGemsImg,
  'fenzo-originals': catFenzoOriginalsImg,
  'popular-series': catPopularSeriesImg,
  'essential-crime': catCrimeNoirImg,
};

const ENTRY_COLLECTION_IDS = [
  'fenzo-selection',
  'award-winning',
  'modern-masterpieces',
  'essential-crime',
  'iranian-movies',
  'arabic-movies',
];

export const HomeCollectionsEntrySection: React.FC<HomeCollectionsEntrySectionProps> = ({
  language,
  collections,
  onSelectCollection,
  onOpenAllCollections,
}) => {
  const copy = HOME_REDESIGN_COPY[language];
  const isRtl = isRtlLanguage(language);
  const DirectionalArrow = isRtl ? ArrowLeft : ArrowRight;
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const featuredCollections = useMemo(() => {
    const populated = collections.filter((c) => c.count > 0);
    const ordered: CategoryDefinition[] = [];
    for (const id of ENTRY_COLLECTION_IDS) {
      const match = populated.find((c) => c.id === id);
      if (match) ordered.push(match);
    }
    if (ordered.length < 6) {
      for (const c of populated) {
        if (!ordered.some((item) => item.id === c.id)) {
          ordered.push(c);
        }
        if (ordered.length >= 6) break;
      }
    }
    return ordered.slice(0, 6);
  }, [collections]);

  if (featuredCollections.length === 0) return null;

  return (
    <section
      id="section-collections"
      aria-labelledby="home-collections-heading"
      className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 scroll-mt-24"
    >
      <HomeSectionHeader
        id="home-collections-heading"
        indexLabel="14"
        title={copy.collectionsTitle}
        subtitle={copy.collectionsSubtitle}
        actionSlot={
          <button
            type="button"
            onClick={onOpenAllCollections}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[10px] border border-black/10 dark:border-white/14 bg-white/80 dark:bg-[#181C1E] px-3.5 text-xs font-bold text-[#101114] dark:text-[#F5F7F5] hover:border-[#70E000]/60 hover:text-[#4FAD00] dark:hover:text-[#70E000] transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>{copy.collectionsExploreAll}</span>
            <DirectionalArrow className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {featuredCollections.map((collection, idx) => {
          const mood = COLLECTION_MOODS[collection.id] ?? DEFAULT_COLLECTION_MOOD;
          const artSrc =
            ENTRY_ART_OVERRIDES[collection.id] ??
            collection.artwork ??
            collection.items.find((i) => Boolean(i.backdrop))?.backdrop ??
            null;
          const title = tText(collection.title, language);
          const hasImage = Boolean(artSrc) && !failedImages[collection.id];

          return (
            <button
              key={collection.id}
              type="button"
              onClick={() => onSelectCollection(collection.routeSlug)}
              style={{ borderColor: mood.accentRim }}
              className={`fenzo-home-card fenzo-home-sweep group relative flex min-h-[210px] sm:min-h-[232px] flex-col justify-between overflow-hidden rounded-[20px] border bg-[#111416] p-5 sm:p-6 text-start cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#70E000] ${
                idx === 0 ? 'lg:col-span-2' : ''
              }`}
            >
              <div className="pointer-events-none absolute inset-0 bg-[#111416]">
                {hasImage ? (
                  <img
                    src={artSrc!}
                    alt={title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [collection.id]: true }))
                    }
                    className={`h-full w-full object-cover opacity-76 transition-transform duration-700 ease-out group-hover:scale-[1.06] ${mood.imageFilterClass}`}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[#181C1E] text-[#92999A]">
                    <Film className="h-8 w-8 opacity-45" aria-hidden="true" />
                  </div>
                )}

                <div
                  aria-hidden="true"
                  className="absolute inset-0 transition-opacity duration-300"
                  style={{ background: mood.tintGradient }}
                />
              </div>

              <div className="relative z-10 flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[#70E000] truncate">
                  {tText(collection.kicker, language)}
                </span>
                <span className="font-mono-tabular font-extrabold text-[#F5F7F5]/90 shrink-0">
                  {collection.count} {copy.titlesUnit}
                </span>
              </div>

              <div className="relative z-10 mt-auto pt-8 space-y-1.5">
                <h3 className="text-xl sm:text-2xl font-black tracking-tight text-[#F5F7F5] group-hover:text-[#70E000] transition-colors text-balance">
                  {title}
                </h3>
                <p className="text-xs sm:text-sm text-[#F5F7F5]/78 line-clamp-2 max-w-xl leading-relaxed">
                  {tText(collection.description, language)}
                </p>
                <div className="pt-1 inline-flex items-center gap-1.5 text-xs font-bold text-[#92999A] group-hover:text-[#70E000] transition-colors">
                  <span>{copy.openCollection}</span>
                  <DirectionalArrow
                    className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
