import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Film } from 'lucide-react';
import { GenreId, isRtlLanguage, Language, tText } from '../../../types/streaming';
import { CategoryDefinition } from '../../categories/models/categoryModel';
import {
  DEFAULT_COLLECTION_MOOD,
  GENRE_MOODS,
} from '../../categories/utils/collectionsArtDirection';
import { HOME_REDESIGN_COPY } from '../utils/homeCopy';
import { HomeSectionHeader } from './HomeSectionHeader';

interface GenreDiscoverySectionProps {
  language: Language;
  genres: CategoryDefinition[];
  onSelectGenre: (genre: GenreId) => void;
  onOpenAllGenres: () => void;
}

export const GenreDiscoverySection: React.FC<GenreDiscoverySectionProps> = ({
  language,
  genres,
  onSelectGenre,
  onOpenAllGenres,
}) => {
  const copy = HOME_REDESIGN_COPY[language];
  const isRtl = isRtlLanguage(language);
  const DirectionalArrow = isRtl ? ArrowLeft : ArrowRight;
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  if (genres.length === 0) return null;

  return (
    <section
      id="section-genres"
      aria-labelledby="home-genres-heading"
      className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 scroll-mt-24"
    >
      <HomeSectionHeader
        id="home-genres-heading"
        indexLabel="09"
        title={copy.genresTitle}
        subtitle={copy.genresSubtitle}
        actionSlot={
          <button
            type="button"
            onClick={onOpenAllGenres}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[10px] border border-black/10 dark:border-white/14 bg-white/80 dark:bg-[#181C1E] px-3.5 text-xs font-bold text-[#101114] dark:text-[#F5F7F5] hover:border-[#70E000]/60 hover:text-[#4FAD00] dark:hover:text-[#70E000] transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>{copy.exploreGenresAction}</span>
            <DirectionalArrow className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        }
      />

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4">
        {genres.map((genre, idx) => {
          const genreId = (genre.genreId ?? genre.id) as GenreId;
          const mood = GENRE_MOODS[genreId] ?? DEFAULT_COLLECTION_MOOD;
          const title = tText(genre.title, language);
          const hasImage = Boolean(genre.artwork) && !failedImages[genre.id];

          return (
            <button
              key={genre.id}
              type="button"
              onClick={() => onSelectGenre(genreId)}
              style={{ borderColor: mood.accentRim }}
              className="fenzo-home-card fenzo-home-sweep group relative flex min-h-[156px] sm:min-h-[172px] flex-col justify-between overflow-hidden rounded-[18px] border bg-[#111416] p-4 text-start cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#70E000]"
            >
              {/* Unique Per-Genre Backdrop */}
              <div className="pointer-events-none absolute inset-0 bg-[#111416]">
                {hasImage ? (
                  <img
                    src={genre.artwork!}
                    alt={title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [genre.id]: true }))
                    }
                    className={`h-full w-full object-cover opacity-78 transition-transform duration-700 ease-out group-hover:scale-[1.09] ${mood.imageFilterClass}`}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[#181C1E] text-[#92999A]">
                    <Film className="h-7 w-7 opacity-40" aria-hidden="true" />
                  </div>
                )}

                <div
                  aria-hidden="true"
                  className="absolute inset-0 transition-opacity duration-300"
                  style={{ background: mood.tintGradient }}
                />
              </div>

              <div className="relative z-10 flex items-center justify-between gap-2 text-[11px] font-mono-tabular">
                <span className="text-[#92999A] font-semibold">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="font-bold text-[#F5F7F5]/85 group-hover:text-[#70E000] transition-colors">
                  {genre.count} {copy.titlesUnit}
                </span>
              </div>

              <div className="relative z-10 mt-auto pt-6 flex items-end justify-between gap-2">
                <h3 className="text-base sm:text-lg font-black tracking-tight text-[#F5F7F5] group-hover:text-[#70E000] transition-colors truncate">
                  {title}
                </h3>
                <DirectionalArrow
                  className="h-4 w-4 shrink-0 text-[#92999A] group-hover:text-[#70E000] transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
                  aria-hidden="true"
                />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
