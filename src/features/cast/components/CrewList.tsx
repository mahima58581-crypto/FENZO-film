import React from 'react';
import { Language, tText } from '../../../types/streaming';
import { castService } from '../services/castService';

interface CrewListProps {
  movieId: string;
  language: Language;
  onSelectPerson: (personId: string) => void;
}

export const CrewList: React.FC<CrewListProps> = ({ movieId, language, onSelectPerson }) => {
  const crewMembers = castService.getCrewForMovie(movieId);

  if (crewMembers.length === 0) return null;

  return (
    <div className="mt-8">
      <h3 className="text-sm font-semibold uppercase tracking-wider text-[#FFD000] mb-4">
        {language === 'fa' ? 'عوامل تولید و کارگردانی' : language === 'ar' ? 'الطاقم الفني والإخراج' : 'Director & Crew'}
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {crewMembers.map((crew, idx) => (
          <button
            key={`${crew.personId}-${idx}`}
            type="button"
            onClick={() => onSelectPerson(crew.personId)}
            className="flex items-center justify-between gap-3 rounded-xl bg-[#081A38]/70 p-3 ring-1 ring-[#12366A] hover:bg-[#12366A]/60 hover:ring-[#FFD000]/50 transition-colors text-start cursor-pointer group"
          >
            <div>
              <h4 className="font-semibold text-xs sm:text-sm text-[#F8FAFC] group-hover:text-[#FFD000] transition-colors">
                {tText(crew.name, language)}
              </h4>
              <p className="mt-0.5 text-[11px] text-[#A9B6CA]">{crew.job}</p>
            </div>
            <span className="text-[10px] font-mono-tabular uppercase tracking-wider text-[#A9B6CA]/70">
              {crew.department}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};
