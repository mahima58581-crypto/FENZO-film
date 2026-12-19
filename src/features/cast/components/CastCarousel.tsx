import React, { useRef } from 'react';
import { isRtlLanguage, Language, tText } from '../../../types/streaming';
import { AppIcon } from '../../../components/icons';
import { MovieCreditMember } from '../models/castModel';
import { castService } from '../services/castService';
import { CAST_EXPLORER_COPY } from '../utils/castCopy';
import { PersonPortrait } from './PersonPortrait';

interface CastCarouselProps {
  movieId: string;
  language: Language;
  onSelectPerson: (personId: string) => void;
  onOpenCastExplorer?: () => void;
}

export const CastCarousel: React.FC<CastCarouselProps> = ({
  movieId,
  language,
  onSelectPerson,
  onOpenCastExplorer,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const fullCredits = castService.getMovieFullCredits(movieId);
  const allCast = [...fullCredits.leadCast, ...fullCredits.supportingCast];

  if (allCast.length === 0) {
    return null;
  }

  const copy = CAST_EXPLORER_COPY[language];
  const isRtl = isRtlLanguage(language);

  const scrollBy = (offset: number) => {
    scrollContainerRef.current?.scrollBy({ left: offset, behavior: 'smooth' });
  };

  const renderGroup = (members: MovieCreditMember[], label: string, isLeadGroup: boolean) => {
    if (members.length === 0) return null;
    return (
      <div className="space-y-3">
        <div className="text-xs font-semibold uppercase tracking-wider text-[#52555E] dark:text-[#92999A]">
          {label}
        </div>
        <div className="flex items-stretch gap-3.5 overflow-x-auto no-scrollbar pb-2 pt-1 scroll-smooth">
          {members.map((actor) => {
            const name = tText(actor.name, language);
            return (
              <button
                key={`${actor.personId}-${actor.order}`}
                type="button"
                onClick={() => onSelectPerson(actor.personId)}
                className={`fenzo-surface fenzo-surface-interactive group flex flex-col items-center shrink-0 ${
                  isLeadGroup ? 'w-32 sm:w-36' : 'w-28 sm:w-32'
                } text-start rounded-2xl p-2.5 cursor-pointer`}
              >
                <div
                  className={`relative ${
                    isLeadGroup ? 'h-36 w-full' : 'h-28 w-full'
                  } overflow-hidden rounded-xl bg-white dark:bg-[#191D1F] shadow-md`}
                >
                  <PersonPortrait
                    src={actor.profileImage}
                    alt={name}
                    nameFallback={name}
                    className="h-full w-full"
                    imageClassName="group-hover:scale-105"
                  />
                </div>
                <div className="mt-2.5 w-full text-center">
                  <h4 className="font-bold text-xs text-[#101114] dark:text-[#F5F7F5] group-hover:text-[#2D6200] dark:group-hover:text-[#70E000] truncate transition-colors">
                    {name}
                  </h4>
                  <p className="mt-0.5 text-[11px] text-[#52555E] dark:text-[#92999A] truncate">
                    {tText(actor.role, language)}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="mt-10 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span aria-hidden="true" className="h-4 w-1 rounded-full bg-[#3E414A] dark:bg-[#70E000]" />
          <h3 className="text-sm font-bold uppercase tracking-wider text-[#3E414A] dark:text-[#70E000]">
            {language === 'fa'
              ? 'بازیگران و ستارگان اثر'
              : language === 'ar'
              ? 'طاقم التمثيل والنجوم'
              : 'Cast & Performers'}
          </h3>
        </div>

        <div className="flex items-center gap-2">
          {onOpenCastExplorer && (
            <button
              type="button"
              onClick={onOpenCastExplorer}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#111412]/[0.06] dark:bg-[#191D1F] px-3 py-1.5 text-xs font-semibold text-[#101114] dark:text-[#F5F7F5] border border-[#191A1F]/12 dark:border-white/10 hover:border-[#70E000] hover:text-[#2D6200] dark:hover:text-[#70E000] transition-colors cursor-pointer"
            >
              <AppIcon name="nav.watchParty" size={14} className="text-[#2D6200] dark:text-[#70E000]" />
              <span>{copy.movieDetailCredits.exploreAllPeople}</span>
              <AppIcon name={isRtl ? 'ui.back' : 'ui.forward'} size={12} />
            </button>
          )}
          <button
            type="button"
            onClick={() => scrollBy(isRtl ? 320 : -320)}
            aria-label="Scroll left"
            className="fenzo-btn fenzo-btn-icon h-9 w-9"
          >
            <AppIcon name="ui.chevronLeft" size="xs" className="rtl:rotate-180" />
          </button>
          <button
            type="button"
            onClick={() => scrollBy(isRtl ? -320 : 320)}
            aria-label="Scroll right"
            className="fenzo-btn fenzo-btn-icon h-9 w-9"
          >
            <AppIcon name="ui.chevronRight" size="xs" className="rtl:rotate-180" />
          </button>
        </div>
      </div>

      <div ref={scrollContainerRef} className="space-y-5">
        {renderGroup(fullCredits.leadCast, copy.movieDetailCredits.leadCast, true)}
        {renderGroup(fullCredits.supportingCast, copy.movieDetailCredits.supportingCast, false)}
      </div>
    </div>
  );
};
