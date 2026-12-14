import React, { useRef } from 'react';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Users } from 'lucide-react';
import { isRtlLanguage, Language, tText } from '../../../types/streaming';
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
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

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
                  } overflow-hidden rounded-xl bg-[#191D1F] shadow-md`}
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
                  <h4 className="font-bold text-xs text-[#101114] dark:text-[#F5F7F5] group-hover:text-[#70E000] truncate transition-colors">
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
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#191A1F]/[0.06] dark:bg-[#191D1F] px-3 py-1.5 text-xs font-semibold text-[#101114] dark:text-[#F5F7F5] border border-[#191A1F]/12 dark:border-white/10 hover:border-[#70E000] hover:text-[#70E000] transition-colors cursor-pointer"
            >
              <Users className="h-3.5 w-3.5 text-[#70E000]" aria-hidden="true" />
              <span>{copy.movieDetailCredits.exploreAllPeople}</span>
              <ArrowIcon className="h-3 w-3" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={() => scrollBy(isRtl ? 320 : -320)}
            aria-label="Scroll left"
            className="fenzo-btn fenzo-btn-icon h-9 w-9"
          >
            <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
          </button>
          <button
            type="button"
            onClick={() => scrollBy(isRtl ? -320 : 320)}
            aria-label="Scroll right"
            className="fenzo-btn fenzo-btn-icon h-9 w-9"
          >
            <ChevronRight className="h-4 w-4 rtl:rotate-180" />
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
