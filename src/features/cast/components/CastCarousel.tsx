import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight, User } from 'lucide-react';
import { Language, tText } from '../../../types/streaming';
import { castService } from '../services/castService';

interface CastCarouselProps {
  movieId: string;
  language: Language;
  onSelectPerson: (personId: string) => void;
}

export const CastCarousel: React.FC<CastCarouselProps> = ({
  movieId,
  language,
  onSelectPerson,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const castMembers = castService.getCastForMovie(movieId);

  if (castMembers.length === 0) {
    return null;
  }

  const scrollBy = (offset: number) => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: offset, behavior: 'smooth' });
    }
  };

  const isRtl = language === 'ar' || language === 'fa';

  return (
    <div className="mt-10">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-[#FFD000]">
          {language === 'fa' ? 'بازیگران اصلی' : language === 'ar' ? 'طاقم التمثيل الرئيسي' : 'Top Cast'}
        </h3>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => scrollBy(isRtl ? 320 : -320)}
            aria-label="Scroll left"
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#081A38] text-[#A9B6CA] hover:bg-[#FFD000] hover:text-[#081A38] ring-1 ring-[#12366A] transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
          </button>
          <button
            type="button"
            onClick={() => scrollBy(isRtl ? -320 : 320)}
            aria-label="Scroll right"
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#081A38] text-[#A9B6CA] hover:bg-[#FFD000] hover:text-[#081A38] ring-1 ring-[#12366A] transition-colors cursor-pointer"
          >
            <ChevronRight className="h-4 w-4 rtl:rotate-180" />
          </button>
        </div>
      </div>

      <div
        ref={scrollContainerRef}
        className="flex items-center gap-4 overflow-x-auto no-scrollbar pb-2 pt-1 scroll-smooth"
      >
        {castMembers.map((actor) => (
          <button
            key={actor.personId}
            type="button"
            onClick={() => onSelectPerson(actor.personId)}
            className="group flex flex-col items-center shrink-0 w-28 sm:w-32 text-start rounded-2xl bg-[#081A38]/75 p-2.5 ring-1 ring-[#12366A] hover:ring-[#FFD000]/60 hover:bg-[#12366A]/60 transition-all cursor-pointer"
          >
            <div className="relative h-24 w-24 sm:h-28 sm:w-28 overflow-hidden rounded-xl bg-[#050B16] shadow-md">
              {actor.profileImage ? (
                <img
                  src={actor.profileImage}
                  alt={tText(actor.name, language)}
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-[#A9B6CA]">
                  <User className="h-8 w-8" />
                </div>
              )}
            </div>
            <div className="mt-2.5 w-full text-center">
              <h4 className="font-semibold text-xs text-[#F8FAFC] truncate">
                {tText(actor.name, language)}
              </h4>
              <p className="mt-0.5 text-[11px] text-[#A9B6CA] truncate">
                {tText(actor.role, language)}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
