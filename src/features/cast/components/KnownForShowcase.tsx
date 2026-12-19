import React from 'react';
import { isRtlLanguage, Language, MediaItem, tText } from '../../../types/streaming';
import { AppIcon } from '../../../components/icons';
import { CATALOG } from '../../../data/catalog';
import { MediaImage } from '../../../components/MediaImage';
import { FilmographyCredit } from '../models/castModel';
import { CAST_EXPLORER_COPY } from '../utils/castCopy';

interface KnownForShowcaseProps {
  credits: FilmographyCredit[];
  language: Language;
  onOpenDetails: (item: MediaItem) => void;
}

export const KnownForShowcase: React.FC<KnownForShowcaseProps> = ({
  credits,
  language,
  onOpenDetails,
}) => {
  const copy = CAST_EXPLORER_COPY[language].profile;
  const isRtl = isRtlLanguage(language);

  if (credits.length === 0) return null;

  return (
    <section className="space-y-5">
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="mt-1 h-6 w-1 shrink-0 rounded-full bg-gradient-to-b from-[#70E000] to-[#3E414A]"
        />
        <div>
          <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#101114] dark:text-[#F5F7F5]">
            {copy.knownForTitle}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[#52555E] dark:text-[#92999A]">
            {copy.knownForSubtitle}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {credits.map((credit) => {
          const media = CATALOG.find((m) => m.id === credit.movieId);
          if (!media) return null;
          const title = tText(credit.title, language);
          const roleText = credit.character
            ? `${copy.roleAsPrefix} ${tText(credit.character, language)}`
            : credit.job
            ? tText(credit.job, language)
            : '';

          return (
            <button
              key={`${credit.movieId}-${credit.department}`}
              type="button"
              onClick={() => onOpenDetails(media)}
              className="group relative overflow-hidden rounded-2xl bg-[#ECEFED] dark:bg-[#202426] border border-[#191A1F]/12 dark:border-white/[0.08] text-start shadow-[0_18px_46px_-18px_rgba(0,0,0,0.65)] transition-all duration-300 hover:-translate-y-1 hover:border-[#70E000]/60 cursor-pointer flex flex-col"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F4F6F5] dark:bg-[#101213]">
                <MediaImage
                  src={credit.backdrop || credit.poster}
                  alt={title}
                  className="h-full w-full transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#202426] via-[#101213]/35 to-transparent"
                />
                <div className="absolute top-3 end-3 inline-flex items-center gap-1 rounded-lg bg-[#F4F6F5]/80 dark:bg-[#101213]/80 backdrop-blur-md px-2 py-1 text-xs font-bold font-mono-tabular text-[#2D6200] dark:text-[#70E000] border border-[#111412]/10 dark:border-white/10">
                  <AppIcon name="media.rating" size={12} filled />
                  <span>{credit.imdbScore}</span>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-4 bg-white dark:bg-[#202426]">
                <div>
                  <div className="text-[11px] font-mono-tabular text-[#52555E] dark:text-[#92999A]">
                    {credit.year}
                  </div>
                  <h3 className="mt-1 text-base font-bold text-[#101114] dark:text-[#F5F7F5] group-hover:text-[#2D6200] dark:group-hover:text-[#70E000] transition-colors line-clamp-1">
                    {title}
                  </h3>
                  {roleText && (
                    <p className="mt-1 text-xs text-[#52555E] dark:text-[#92999A] line-clamp-1">
                      {roleText}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-end text-xs font-semibold text-[#101114] dark:text-[#70E000]">
                  <AppIcon name={isRtl ? 'ui.back' : 'ui.forward'} size="xs" className="transition-transform duration-200 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
