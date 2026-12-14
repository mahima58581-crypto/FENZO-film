import React from 'react';
import { Clock } from 'lucide-react';
import { Language } from '../../types/streaming';
import { HERO_COPY } from './heroScheduleData';

interface ShowtimeSelectorProps {
  showtimes: string[];
  selectedTime: string;
  language: Language;
  onSelectTime: (time: string) => void;
}

export const ShowtimeSelector: React.FC<ShowtimeSelectorProps> = ({
  showtimes,
  selectedTime,
  language,
  onSelectTime,
}) => {
  const copy = HERO_COPY[language];

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-medium text-[#A0A4AB]">
        <Clock className="h-3.5 w-3.5 text-[#70E000]" aria-hidden="true" />
        <span>{copy.scheduleTitle}</span>
      </div>

      <div
        role="radiogroup"
        aria-label={copy.scheduleTitle}
        className="flex flex-wrap items-center gap-1.5 sm:gap-2"
      >
        {showtimes.map((time) => {
          const isSelected = selectedTime === time;
          return (
            <button
              key={time}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onSelectTime(time)}
              className={`min-h-[32px] px-2.5 sm:px-3 py-1 rounded-[7px] font-mono-tabular text-[11px] sm:text-xs font-medium tracking-wide border transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#70E000] active:scale-[0.97] ${
                isSelected
                  ? 'bg-[#70E000]/16 border-[#70E000] text-[#70E000] font-semibold shadow-[0_0_16px_-4px_rgba(112,224,0,0.45)]'
                  : 'bg-[#17191D]/65 border-white/12 text-[#F5F5F5]/85 hover:bg-[#202329]/85 hover:border-[#70E000]/50 hover:text-[#F5F5F5]'
              }`}
            >
              {time}
            </button>
          );
        })}
      </div>
    </div>
  );
};
