import React from 'react';
import { AppIcon } from '../icons';
import { Language } from '../../types/streaming';
import { HERO_COPY } from './heroScheduleData';

interface HeroActionButtonsProps {
  language: Language;
  onWatchOnline: () => void;
  onViewDetails?: () => void;
}

export const HeroActionButtons: React.FC<HeroActionButtonsProps> = ({
  language,
  onWatchOnline,
}) => {
  const copy = HERO_COPY[language];

  return (
    <div className="flex flex-wrap items-center gap-3 pt-1">
      {/* Signature FENZO Neon-Green Play Button */}
      <button
        type="button"
        onClick={onWatchOnline}
        className="group relative inline-flex items-center gap-2.5 rounded-xl bg-[#70E000] px-6 py-3.5 text-sm font-bold text-[#080A09] hover:bg-[#82EB14] active:scale-[0.98] shadow-[0_12px_32px_-8px_rgba(112,224,0,0.48),inset_0_1px_0_rgba(255,255,255,0.45)] hover:-translate-y-0.5 transition-all duration-200 cursor-pointer overflow-hidden"
      >
        {/* Subtle Light Sweep */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/35 to-transparent"
        />

        <span className="relative z-10 flex h-6 w-6 items-center justify-center rounded-full bg-[#080A09] text-[#70E000] shadow-sm">
          <AppIcon
            name="media.play"
            size={13}
            filled
            className="transition-transform duration-200 group-hover:scale-110 group-hover:translate-x-0.5 ms-0.5"
          />
        </span>
        <span className="relative z-10 whitespace-nowrap">{copy.watchOnline}</span>
      </button>
    </div>
  );
};
