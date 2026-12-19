import React from 'react';
import { Language, MediaItem, tText } from '../../../types/streaming';
import { AppIcon } from '../../../components/icons';
import { CATALOG } from '../../../data/catalog';
import { PersonAward } from '../models/castModel';
import { CAST_EXPLORER_COPY } from '../utils/castCopy';

interface AwardsShowcaseProps {
  awards: PersonAward[];
  language: Language;
  onOpenDetails: (item: MediaItem) => void;
}

export const AwardsShowcase: React.FC<AwardsShowcaseProps> = ({
  awards,
  language,
  onOpenDetails,
}) => {
  const copy = CAST_EXPLORER_COPY[language].profile;

  if (!awards || awards.length === 0) return null;

  return (
    <section className="space-y-5">
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="mt-1 h-6 w-1 shrink-0 rounded-full bg-gradient-to-b from-[#70E000] to-[#3E414A]"
        />
        <div>
          <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#101114] dark:text-[#F5F7F5]">
            {copy.awardsTitle}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[#52555E] dark:text-[#92999A]">
            {copy.awardsSubtitle}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {awards.map((award) => {
          const linkedMovie = award.movieId
            ? CATALOG.find((m) => m.id === award.movieId)
            : undefined;
          const isWon = award.status === 'won';

          return (
            <div
              key={award.id}
              className="rounded-2xl bg-white dark:bg-[#191D1F] border border-[#191A1F]/12 dark:border-white/[0.08] p-4 sm:p-5 flex items-start justify-between gap-4 transition-colors hover:border-[#70E000]/45"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                    isWon
                      ? 'bg-[#70E000]/12 border-[#70E000]/40 text-[#2D6200] dark:text-[#70E000]'
                      : 'bg-[#ECEFED] dark:bg-[#202426] border-[#111412]/10 dark:border-white/10 text-[#555E58] dark:text-[#92999A]'
                  }`}
                >
                  <AppIcon name="academy.award" size="md" />
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                    <span className="font-mono-tabular font-bold text-[#2D6200] dark:text-[#70E000]">
                      {award.year}
                    </span>
                    <span aria-hidden="true" className="text-[#555E58] dark:text-[#92999A]">
                      ·
                    </span>
                    <span className="font-semibold text-[#52555E] dark:text-[#92999A]">
                      {tText(award.organization, language)}
                    </span>
                    <span aria-hidden="true" className="text-[#555E58] dark:text-[#92999A]">
                      ·
                    </span>
                    <span
                      className={`font-semibold ${
                        isWon ? 'text-[#2D6200] dark:text-[#70E000]' : 'text-[#52555E] dark:text-[#92999A]'
                      }`}
                    >
                      {isWon ? copy.awardWon : copy.awardNominated}
                    </span>
                  </div>

                  <h3 className="mt-1 text-sm sm:text-base font-bold text-[#101114] dark:text-[#F5F7F5]">
                    {tText(award.awardName, language)}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#52555E] dark:text-[#92999A]">
                    {tText(award.category, language)}
                    {award.workTitle ? ` · ${tText(award.workTitle, language)}` : ''}
                  </p>
                </div>
              </div>

              {linkedMovie && (
                <button
                  type="button"
                  onClick={() => onOpenDetails(linkedMovie)}
                  aria-label={tText(linkedMovie.title, language)}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#111412]/5 dark:bg-[#202426] text-[#52555E] dark:text-[#92999A] hover:bg-[#70E000] hover:text-[#101213] transition-colors cursor-pointer"
                >
                  <AppIcon name="ui.upRight" size="xs" className="rtl:rotate-[-90deg]" />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
