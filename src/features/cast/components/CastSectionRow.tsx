import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { isRtlLanguage, Language } from '../../../types/streaming';
import { Person } from '../models/castModel';
import { PersonCard } from './PersonCard';

interface CastSectionRowProps {
  id?: string;
  title: string;
  subtitle?: string;
  people: Person[];
  language: Language;
  favoritePersonIds: string[];
  onSelectPerson: (personId: string) => void;
  onToggleFavorite: (personId: string) => void;
}

export const CastSectionRow: React.FC<CastSectionRowProps> = ({
  id,
  title,
  subtitle,
  people,
  language,
  favoritePersonIds,
  onSelectPerson,
  onToggleFavorite,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const isRtl = isRtlLanguage(language);

  if (people.length === 0) return null;

  const scrollBy = (delta: number) => {
    scrollRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  return (
    <section id={id} className="space-y-4">
      <div className="flex items-end justify-between gap-4">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-1 h-6 w-1 shrink-0 rounded-full bg-gradient-to-b from-[#70E000] to-[#3E414A]"
          />
          <div>
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#101114] dark:text-[#F5F7F5]">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-1 text-xs sm:text-sm text-[#52555E] dark:text-[#92999A]">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => scrollBy(isRtl ? 440 : -440)}
            aria-label="Scroll previous"
            className="fenzo-btn fenzo-btn-icon h-9 w-9"
          >
            <ChevronLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => scrollBy(isRtl ? -440 : 440)}
            aria-label="Scroll next"
            className="fenzo-btn fenzo-btn-icon h-9 w-9"
          >
            <ChevronRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex items-stretch gap-4 overflow-x-auto no-scrollbar pb-2 pt-1 scroll-smooth"
      >
        {people.map((person) => (
          <PersonCard
            key={person.id}
            person={person}
            language={language}
            isFavorite={favoritePersonIds.includes(person.id)}
            onSelectPerson={onSelectPerson}
            onToggleFavorite={onToggleFavorite}
          />
        ))}
      </div>
    </section>
  );
};
