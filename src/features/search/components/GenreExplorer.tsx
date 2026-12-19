import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { GenreId, isRtlLanguage, Language, tText } from '../../../types/streaming';
import { AppIcon } from '../../../components/icons';
import { MediaImage } from '../../../components/MediaImage';
import { CategoryDefinition } from '../../categories/models/categoryModel';
import { SEARCH_DISCOVERY_COPY } from '../utils/searchCopy';

interface GenreExplorerProps {
  language: Language;
  genres: CategoryDefinition[];
  onSelectCategoryRoute: (routeSlug: string) => void;
}

const EXPLORER_GENRE_ORDER: GenreId[] = [
  'action',
  'adventure',
  'comedy',
  'drama',
  'mystery',
  'thriller',
  'crime',
  'sci-fi',
  'fantasy',
  'romance',
  'animation',
  'documentary',
  'historical',
];

export const GenreExplorer: React.FC<GenreExplorerProps> = ({
  language,
  genres,
  onSelectCategoryRoute,
}) => {
  const copy = SEARCH_DISCOVERY_COPY[language].explorer;
  const rCopy = SEARCH_DISCOVERY_COPY[language].results;
  const isRtl = isRtlLanguage(language);
  const prefersReducedMotion = useReducedMotion();

  const orderedGenres = EXPLORER_GENRE_ORDER.map((id) =>
    genres.find((g) => g.genreId === id)
  ).filter((g): g is CategoryDefinition => Boolean(g));

  if (orderedGenres.length === 0) return null;

  return (
    <section aria-labelledby="fenzo-search-explorer-heading" className="space-y-5">
      <div>
        <h2
          id="fenzo-search-explorer-heading"
          className="text-2xl sm:text-3xl font-bold tracking-tight text-[#101114] dark:text-[#F5F5F7]"
        >
          {copy.title}
        </h2>
        <p className="mt-1.5 text-sm text-[#191A1F]/80 dark:text-[#9D9FA8] max-w-2xl">
          {copy.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 sm:gap-5">
        {orderedGenres.map((genre, index) => {
          const isWide = index === 0 || index === 4 || index === 7 || index === 11;
          const spanClass = isWide ? 'lg:col-span-6' : 'lg:col-span-3';
          const heightClass =
            index === 0 || index === 7
              ? 'min-h-[210px] sm:min-h-[240px]'
              : 'min-h-[185px] sm:min-h-[205px]';

          const title = tText(genre.title, language);
          const desc = tText(genre.description, language);

          return (
            <motion.button
              key={genre.id}
              type="button"
              onClick={() => onSelectCategoryRoute(genre.routeSlug)}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.34,
                delay: Math.min(index * 0.025, 0.2),
                ease: [0.16, 1, 0.3, 1],
              }}
              className={`group relative overflow-hidden rounded-2xl bg-white dark:bg-[#191A1F] text-start flex flex-col justify-end p-5 sm:p-6 ring-1 ring-[#9D9FA8]/25 hover:-translate-y-1 hover:ring-[#9D9FA8] transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D9FA8] ${spanClass} ${heightClass}`}
            >
              {genre.artwork ? (
                <MediaImage
                  src={genre.artwork}
                  alt={title}
                  titleFallback={title}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover opacity-65 transition-transform duration-700 ease-out group-hover:scale-105 group-hover:opacity-80"
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-br from-[#3E414A] via-white dark:via-[#191A1F] to-[#F4F6F5] dark:to-[#101114]"
                />
              )}

              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#101114] via-[#191A1F]/72 to-[#191A1F]/18"
              />

              <div className="relative z-10 flex items-end justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-mono-tabular text-xs font-semibold text-[#2D6200] dark:text-[#70E000]">
                    {genre.count}{' '}
                    {genre.count === 1 ? rCopy.countSingular : rCopy.countPlural}
                  </p>
                  <h3 className="mt-1 text-xl font-bold tracking-tight text-[#141815] dark:text-[#F5F5F7] group-hover:text-[#2D6200] dark:group-hover:text-[#70E000] transition-colors">
                    {title}
                  </h3>
                  <p className="mt-1 text-xs text-[#555E58] dark:text-[#9D9FA8] line-clamp-2 max-w-[36ch]">
                    {desc}
                  </p>
                </div>

                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F4F6F5]/85 dark:bg-[#101114]/85 text-[#141815] dark:text-[#F5F5F7] ring-1 ring-[#9D9FA8]/30 group-hover:bg-[#3E414A] group-hover:text-[#141815] dark:group-hover:text-[#F5F5F7] group-hover:ring-[#9D9FA8] transition-colors"
                >
                  {isRtl ? (
                    <AppIcon name="ui.upLeft" size="xs" />
                  ) : (
                    <AppIcon name="ui.upRight" size="xs" />
                  )}
                </span>
              </div>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
};
