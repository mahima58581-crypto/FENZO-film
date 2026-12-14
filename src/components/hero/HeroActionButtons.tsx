import React from 'react';
import { Play } from 'lucide-react';
import { Language } from '../../types/streaming';
import { MagneticButton } from '../ui/MagneticButton';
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
      {/* Primary Action: تماشای آنلاین */}
      <MagneticButton
        variant="custom"
        magneticStrength="strong"
        onClick={onWatchOnline}
        className="fenzo-btn group relative overflow-hidden inline-flex items-center justify-center gap-2.5 min-h-[44px] h-[44px] px-5 sm:px-6 rounded-[8px] bg-[#70E000] text-[#17191D] text-xs sm:text-sm font-bold border border-[#70E000] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:brightness-105 hover:shadow-[0_12px_28px_-6px_rgba(112,224,0,0.55)] active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5F5F5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#17191D]"
      >
        <Play className="h-4 w-4 fill-[#17191D] text-[#17191D] shrink-0 transition-transform duration-200 group-hover:scale-110" aria-hidden="true" />
        <span className="whitespace-nowrap">{copy.watchOnline}</span>
      </MagneticButton>
    </div>
  );
};

