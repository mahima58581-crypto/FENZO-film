import React from 'react';
import { isRtlLanguage, Language, tText } from '../../../types/streaming';
import { AppIcon } from '../../../components/icons';
import { Person } from '../models/castModel';
import { castService } from '../services/castService';
import { CAST_EXPLORER_COPY, getDepartmentLabel } from '../utils/castCopy';
import { PersonPortrait } from './PersonPortrait';

interface PersonCardProps {
  person: Person;
  language: Language;
  isFavorite?: boolean;
  fluid?: boolean;
  onSelectPerson: (personId: string) => void;
  onToggleFavorite?: (personId: string) => void;
}

export const PersonCard: React.FC<PersonCardProps> = ({
  person,
  language,
  isFavorite = false,
  fluid = false,
  onSelectPerson,
  onToggleFavorite,
}) => {
  const copy = CAST_EXPLORER_COPY[language];
  const isRtl = isRtlLanguage(language);
  const displayName = tText(person.name, language);
  const worksCount = castService.getUniqueWorksCount(person);
  const professionLabel = getDepartmentLabel(person.knownForDepartment, language);
  const nationalityLabel = person.nationality ? tText(person.nationality, language) : null;

  return (
    <article
      className={`group relative flex flex-col overflow-hidden rounded-2xl bg-white dark:bg-[#202426] border border-[#191A1F]/12 dark:border-white/[0.07] shadow-[0_12px_32px_-16px_rgba(16,18,19,0.28)] dark:shadow-[0_18px_42px_-18px_rgba(0,0,0,0.75)] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-[#70E000]/55 ${
        fluid ? 'w-full' : 'w-[196px] sm:w-[220px] shrink-0'
      }`}
    >
      {/* Editorial 3:4 Portrait */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => onSelectPerson(person.id)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelectPerson(person.id);
          }
        }}
        className="relative aspect-[3/4] w-full overflow-hidden bg-white dark:bg-[#191D1F] cursor-pointer"
      >
        <PersonPortrait
          src={person.profileImage}
          alt={displayName}
          nameFallback={displayName}
          className="h-full w-full"
          imageClassName="group-hover:scale-[1.06]"
        />

        {/* Subtle Hover Rim Illumination */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-[radial-gradient(circle_at_50%_0%,rgba(112,224,0,0.18),transparent_62%)]"
        />

        {/* Top Favorite Action */}
        {onToggleFavorite && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(person.id);
            }}
            aria-label={isFavorite ? copy.profile.favorited : copy.profile.addToFavorites}
            aria-pressed={isFavorite}
            className={`absolute top-2.5 end-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-xl backdrop-blur-md transition-all cursor-pointer ${
              isFavorite
                ? 'bg-[#70E000] text-[#101213] shadow-[0_8px_20px_-6px_rgba(112,224,0,0.65)]'
                : 'bg-[#F4F6F5]/70 dark:bg-[#101213]/70 text-[#141815]/85 dark:text-[#F5F7F5]/85 border border-[#111412]/15 dark:border-white/15 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 hover:bg-white dark:hover:bg-[#191D1F] hover:text-[#2D6200] dark:hover:text-[#70E000]'
            }`}
          >
            <AppIcon name="media.like" size={14} filled={isFavorite} stateMotion="favorite" />
          </button>
        )}

        {/* Bottom Portrait Caption Overlay */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3.5">
          <p className="text-[11px] font-semibold tracking-wider uppercase text-[#2D6200] dark:text-[#70E000]">
            {professionLabel}
          </p>
          <h3 className="mt-0.5 text-sm sm:text-base font-bold leading-snug text-[#141815] dark:text-[#F5F7F5] line-clamp-1 group-hover:text-[#2D6200] dark:group-hover:text-[#70E000] transition-colors">
            {displayName}
          </h3>
        </div>
      </div>

      {/* Minimal Metadata & Action Footer */}
      <div className="flex flex-1 flex-col justify-between p-3.5 gap-3 bg-white dark:bg-[#202426]">
        <div className="text-xs text-[#52555E] dark:text-[#92999A] flex flex-wrap items-center gap-x-1.5 gap-y-0.5 min-h-[1.25rem]">
          {nationalityLabel && (
            <>
              <span className="truncate max-w-[130px]">{nationalityLabel}</span>
              <span aria-hidden="true">·</span>
            </>
          )}
          <span className="font-mono-tabular">
            {worksCount} {worksCount === 1 ? copy.singleWorkSuffix : copy.worksCountSuffix}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onSelectPerson(person.id)}
          className="inline-flex w-full items-center justify-between gap-2 rounded-xl bg-[#111412]/[0.06] dark:bg-[#191D1F] px-3 py-2 text-xs font-semibold text-[#101114] dark:text-[#F5F7F5] border border-[#191A1F]/10 dark:border-white/[0.08] transition-all group-hover:bg-[#70E000] group-hover:text-[#101213] group-hover:border-[#70E000] cursor-pointer"
        >
          <span>{copy.viewProfile}</span>
          <AppIcon name={isRtl ? 'ui.back' : 'ui.forward'} size={14} className="transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
        </button>
      </div>
    </article>
  );
};
