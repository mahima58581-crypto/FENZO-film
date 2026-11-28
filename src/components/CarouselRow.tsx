import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { isRtlLanguage, Language } from '../types/streaming';

interface CarouselRowProps {
  title: string;
  language: Language;
  children: React.ReactNode;
  actionSlot?: React.ReactNode;
  id?: string;
}

export const CarouselRow: React.FC<CarouselRowProps> = ({
  title,
  language,
  children,
  actionSlot,
  id,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const isRtl = isRtlLanguage(language);

  const handleScroll = (direction: 'prev' | 'next') => {
    const container = scrollRef.current;
    if (!container) return;
    const distance = Math.max(300, container.clientWidth * 0.72);
    const delta =
      direction === 'next' ? (isRtl ? -distance : distance) : isRtl ? distance : -distance;
    container.scrollBy({ left: delta, behavior: 'smooth' });
  };

  return (
    <section id={id} className="relative scroll-mt-20">
      <div className="mb-4 flex items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
        <div className="flex items-center gap-2.5">
          <span aria-hidden="true" className="h-5 w-1 rounded-full bg-[#FFD000]" />
          <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-[#F8FAFC]">
            {title}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {actionSlot}
          <div className="hidden md:flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleScroll('prev')}
              aria-label="Scroll previous"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0A1020] text-[#A9B6CA] ring-1 ring-[#12366A] hover:bg-[#FFD000] hover:text-[#081A38] hover:ring-[#FFEB38] transition-colors cursor-pointer"
            >
              {isRtl ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </button>
            <button
              type="button"
              onClick={() => handleScroll('next')}
              aria-label="Scroll next"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0A1020] text-[#A9B6CA] ring-1 ring-[#12366A] hover:bg-[#FFD000] hover:text-[#081A38] hover:ring-[#FFEB38] transition-colors cursor-pointer"
            >
              {isRtl ? (
                <ChevronLeft className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-4 sm:gap-5 overflow-x-auto no-scrollbar snap-x snap-mandatory px-4 sm:px-6 lg:px-10 pb-2"
      >
        {children}
      </div>
    </section>
  );
};
