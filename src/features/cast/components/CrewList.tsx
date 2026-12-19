import React from 'react';
import { isRtlLanguage, Language, tText } from '../../../types/streaming';
import { AppIcon } from '../../../components/icons';
import { MovieCreditMember } from '../models/castModel';
import { castService } from '../services/castService';
import { CAST_EXPLORER_COPY } from '../utils/castCopy';
import { PersonPortrait } from './PersonPortrait';

interface CrewListProps {
  movieId: string;
  language: Language;
  onSelectPerson: (personId: string) => void;
}

export const CrewList: React.FC<CrewListProps> = ({ movieId, language, onSelectPerson }) => {
  const fullCredits = castService.getMovieFullCredits(movieId);
  const copy = CAST_EXPLORER_COPY[language].movieDetailCredits;
  const isRtl = isRtlLanguage(language);

  const groupedCrew: { categoryLabel: string; members: MovieCreditMember[] }[] = [
    { categoryLabel: copy.director, members: fullCredits.directors },
    { categoryLabel: copy.writer, members: fullCredits.writers },
    { categoryLabel: copy.producer, members: fullCredits.producers },
    { categoryLabel: copy.composer, members: fullCredits.composers },
  ].filter((g) => g.members.length > 0);

  if (groupedCrew.length === 0) return null;

  return (
    <div className="mt-8 space-y-4">
      <div className="flex items-center gap-2.5">
        <span aria-hidden="true" className="h-4 w-1 rounded-full bg-[#3E414A] dark:bg-[#70E000]" />
        <h3 className="text-sm font-bold uppercase tracking-wider text-[#3E414A] dark:text-[#70E000]">
          {language === 'fa'
            ? 'کارگردانی، نویسندگی، تولید و موسیقی'
            : language === 'ar'
            ? 'الإخراج والكتابة والإنتاج والموسيقى'
            : 'Director, Writer, Producer & Composer'}
        </h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {groupedCrew.flatMap((group) =>
          group.members.map((crew, idx) => {
            const name = tText(crew.name, language);
            return (
              <button
                key={`${group.categoryLabel}-${crew.personId}-${idx}`}
                type="button"
                onClick={() => onSelectPerson(crew.personId)}
                className="fenzo-surface fenzo-surface-interactive flex items-center justify-between gap-3 rounded-2xl p-3 text-start cursor-pointer group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-12 w-10 shrink-0 overflow-hidden rounded-xl bg-white dark:bg-[#191D1F]">
                    <PersonPortrait
                      src={crew.profileImage}
                      alt={name}
                      nameFallback={name}
                      showSpotlightLighting={false}
                      className="h-full w-full"
                    />
                  </div>
                  <div className="min-w-0">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-[#2D6200] dark:text-[#70E000]">
                      {group.categoryLabel}
                    </span>
                    <h4 className="mt-0.5 font-bold text-xs sm:text-sm text-[#101114] dark:text-[#F5F7F5] group-hover:text-[#2D6200] dark:group-hover:text-[#70E000] transition-colors truncate">
                      {name}
                    </h4>
                    <p className="text-[11px] text-[#52555E] dark:text-[#92999A] truncate">
                      {tText(crew.role, language)}
                    </p>
                  </div>
                </div>
                <AppIcon
                  name={isRtl ? 'ui.back' : 'ui.forward'}
                  size="xs"
                  className="shrink-0 text-[#555E58] dark:text-[#92999A] group-hover:text-[#2D6200] dark:group-hover:text-[#70E000] transition-colors"
                />
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};
