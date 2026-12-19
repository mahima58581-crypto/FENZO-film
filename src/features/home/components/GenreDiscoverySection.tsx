import React from 'react';
import { AppIcon, FenzoIconName } from '../../../components/icons';
import { GenreId, isRtlLanguage, Language, tText } from '../../../types/streaming';
import { MediaImage } from '../../../components/MediaImage';
import { CategoryDefinition } from '../../categories/models/categoryModel';
import {
  DEFAULT_COLLECTION_MOOD,
  GENRE_MOODS,
} from '../../categories/utils/collectionsArtDirection';
import { HOME_REDESIGN_COPY } from '../utils/homeCopy';
import { EditorialCarouselSection } from './EditorialCarouselSection';

interface GenreDiscoverySectionProps {
  language: Language;
  genres: CategoryDefinition[];
  indexLabel?: string;
  totalSectionsLabel?: string;
  showChapterDivider?: boolean;
  onSelectGenre: (genre: GenreId) => void;
  onOpenAllGenres: () => void;
}

export const GenreDiscoverySection: React.FC<GenreDiscoverySectionProps> = ({
  language,
  genres,
  indexLabel = '09',
  totalSectionsLabel,
  showChapterDivider = false,
  onSelectGenre,
  onOpenAllGenres,
}) => {
  const copy = HOME_REDESIGN_COPY[language];
  const isRtl = isRtlLanguage(language);
  const directionalArrowName: FenzoIconName = isRtl ? 'ui.back' : 'ui.forward';

  if (genres.length === 0) return null;

  return (
    <EditorialCarouselSection
      id="section-genres"
      indexLabel={indexLabel}
      totalSectionsLabel={totalSectionsLabel}
      showChapterDivider={showChapterDivider}
      showSignature={false}
      tone="genres"
      title={copy.genresTitle}
      count={0}
      items={genres}
      language={language}
      loop={false}
      visibleCards={{ base: 2, sm: 3, md: 3, lg: 4, xl: 5, xxl: 6, xxxl: 7 }}
      speed={1}
      actionLabel={copy.exploreGenresAction}
      onActionClick={onOpenAllGenres}
      getItemKey={(genre) => `genre-${genre.id}`}
      getItemImageUrl={(genre) => genre.artwork ?? undefined}
      onItemActivate={(genre) => onSelectGenre((genre.genreId ?? genre.id) as GenreId)}
      renderItem={(genre, idx) => {
        const genreId = (genre.genreId ?? genre.id) as GenreId;
        const mood = GENRE_MOODS[genreId] ?? DEFAULT_COLLECTION_MOOD;
        const title = tText(genre.title, language);

        return (
          <button
            type="button"
            onClick={() => onSelectGenre(genreId)}
            style={{ borderColor: mood.accentRim }}
            className="fenzo-home-card fenzo-home-sweep group relative flex min-h-[132px] sm:min-h-[146px] w-full flex-col justify-between overflow-hidden rounded-[16px] border bg-[#F4F6F5] dark:bg-[#111416] p-3.5 text-start cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#70E000]"
          >
            {/* Unique Per-Genre Backdrop */}
            <div className="pointer-events-none absolute inset-0 bg-[#F4F6F5] dark:bg-[#111416]">
              <MediaImage
                src={genre.artwork || ''}
                alt={title}
                contentId={`genre:${genre.id}`}
                titleFallback={title}
                loading="lazy"
                sizes="(max-width: 640px) 46vw, (max-width: 1024px) 25vw, 220px"
                className="h-full w-full"
                imgClassName={`transition-transform duration-700 ease-out group-hover:scale-[1.07] ${mood.imageFilterClass}`}
              />

              <div
                aria-hidden="true"
                className="absolute inset-0 transition-opacity duration-300"
                style={{ background: mood.tintGradient }}
              />
            </div>

            <div className="relative z-10 flex items-center justify-between gap-2 text-[11px] font-mono-tabular">
              <span className="text-[#555E58] dark:text-[#92999A] font-semibold">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <span className="font-bold text-[#141815]/85 dark:text-[#F5F7F5]/85 group-hover:text-[#2D6200] dark:group-hover:text-[#70E000] transition-colors">
                {genre.count} {copy.titlesUnit}
              </span>
            </div>

            <div className="relative z-10 mt-auto pt-6 flex items-end justify-between gap-2">
              <h3 className="text-base sm:text-lg font-black tracking-tight text-[#141815] dark:text-[#F5F7F5] group-hover:text-[#2D6200] dark:group-hover:text-[#70E000] transition-colors truncate">
                {title}
              </h3>
              <AppIcon
                name={directionalArrowName}
                size="xs"
                className="shrink-0 text-[#555E58] dark:text-[#92999A] group-hover:text-[#2D6200] dark:group-hover:text-[#70E000] transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
              />
            </div>
          </button>
        );
      }}
    />
  );
};
