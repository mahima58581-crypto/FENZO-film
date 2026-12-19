import React, { useMemo } from 'react';
import { AppIcon, FenzoIconName } from '../../../components/icons';
import { isRtlLanguage, Language, tText } from '../../../types/streaming';
import { MediaImage } from '../../../components/MediaImage';
import { CategoryDefinition } from '../../categories/models/categoryModel';
import {
  COLLECTION_MOODS,
  DEFAULT_COLLECTION_MOOD,
} from '../../categories/utils/collectionsArtDirection';
import { HOME_REDESIGN_COPY } from '../utils/homeCopy';
import { EditorialCarouselSection } from './EditorialCarouselSection';

import catFenzoSelectionImg from '../../../assets/images/cat_fenzo_selection_teal_1796574577424.jpg';
import catAwardLaurelImg from '../../../assets/images/cat_award_laurel_teal_1796574577168.jpg';
import catHiddenGemsImg from '../../../assets/images/cat_hidden_gems_teal_1796574578867.jpg';
import catFenzoOriginalsImg from '../../../assets/images/cat_fenzo_originals_teal_1796574578607.jpg';
import catPopularSeriesImg from '../../../assets/images/cat_popular_series_teal_1796574579904.jpg';
import catCrimeNoirImg from '../../../assets/images/cat_crime_noir_1795867603146.jpg';

interface HomeCollectionsEntrySectionProps {
  language: Language;
  collections: CategoryDefinition[];
  indexLabel?: string;
  totalSectionsLabel?: string;
  showChapterDivider?: boolean;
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

function resolveCollectionArt(collection: CategoryDefinition): string {
  return (
    ENTRY_ART_OVERRIDES[collection.id] ??
    collection.artwork ??
    collection.items.find((i) => Boolean(i.backdrop))?.backdrop ??
    ''
  );
}

export const HomeCollectionsEntrySection: React.FC<HomeCollectionsEntrySectionProps> = ({
  language,
  collections,
  indexLabel = '14',
  totalSectionsLabel,
  showChapterDivider = false,
  onSelectCollection,
  onOpenAllCollections,
}) => {
  const copy = HOME_REDESIGN_COPY[language];
  const isRtl = isRtlLanguage(language);
  const directionalArrowName: FenzoIconName = isRtl ? 'ui.back' : 'ui.forward';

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
    <EditorialCarouselSection
      id="section-collections"
      indexLabel={indexLabel}
      totalSectionsLabel={totalSectionsLabel}
      showChapterDivider={showChapterDivider}
      showSignature={false}
      tone="collections"
      title={copy.collectionsTitle}
      count={0}
      items={featuredCollections}
      language={language}
      loop={false}
      visibleCards={{ base: 1, sm: 2, md: 2, lg: 3, xl: 3, xxl: 4, xxxl: 5 }}
      speed={1}
      actionLabel={copy.collectionsExploreAll}
      onActionClick={onOpenAllCollections}
      getItemKey={(collection) => `col-${collection.id}`}
      getItemImageUrl={(collection) => resolveCollectionArt(collection) || undefined}
      onItemActivate={(collection) => onSelectCollection(collection.routeSlug)}
      renderItem={(collection) => {
        const mood = COLLECTION_MOODS[collection.id] ?? DEFAULT_COLLECTION_MOOD;
        const artSrc = resolveCollectionArt(collection);
        const title = tText(collection.title, language);

        return (
          <button
            type="button"
            onClick={() => onSelectCollection(collection.routeSlug)}
            style={{ borderColor: mood.accentRim }}
            className="fenzo-home-card fenzo-home-sweep group relative flex min-h-[172px] sm:min-h-[188px] w-full flex-col justify-between overflow-hidden rounded-[18px] border bg-[#F4F6F5] dark:bg-[#111416] p-4 sm:p-5 text-start cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#70E000]"
          >
            <div className="pointer-events-none absolute inset-0 bg-[#F4F6F5] dark:bg-[#111416]">
              <MediaImage
                src={artSrc}
                alt={title}
                contentId={`collection:${collection.id}`}
                titleFallback={title}
                loading="lazy"
                sizes="(max-width: 640px) 92vw, (max-width: 1280px) 45vw, 380px"
                className="h-full w-full"
                imgClassName={`transition-transform duration-700 ease-out group-hover:scale-[1.06] ${mood.imageFilterClass}`}
              />

              <div
                aria-hidden="true"
                className="absolute inset-0 transition-opacity duration-300"
                style={{ background: mood.tintGradient }}
              />
            </div>

            <div className="relative z-10 flex items-center justify-between gap-2 text-xs">
              <span className="font-bold text-[#2D6200] dark:text-[#70E000] truncate">
                {tText(collection.kicker, language)}
              </span>
              <span className="font-mono-tabular font-extrabold text-[#141815]/90 dark:text-[#F5F7F5]/90 shrink-0">
                {collection.count} {copy.titlesUnit}
              </span>
            </div>

            <div className="relative z-10 mt-auto pt-8 space-y-1.5">
              <h3 className="text-xl sm:text-2xl font-black tracking-tight text-[#141815] dark:text-[#F5F7F5] group-hover:text-[#2D6200] dark:group-hover:text-[#70E000] transition-colors text-balance">
                {title}
              </h3>
              <p className="text-xs sm:text-sm text-[#141815]/78 dark:text-[#F5F7F5]/78 line-clamp-2 max-w-xl leading-relaxed">
                {tText(collection.description, language)}
              </p>
              <div className="pt-1 inline-flex items-center gap-1.5 text-xs font-bold text-[#555E58] dark:text-[#92999A] group-hover:text-[#2D6200] dark:group-hover:text-[#70E000] transition-colors">
                <span>{copy.openCollection}</span>
                <AppIcon
                  name={directionalArrowName}
                  size={14}
                  className="transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
                />
              </div>
            </div>
          </button>
        );
      }}
    />
  );
};
