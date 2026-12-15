import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Language, isRtlLanguage } from '../../types/streaming';
import { MagneticButton } from '../ui/MagneticButton';
import { HERO_COPY } from './heroScheduleData';

interface HeroNavigationProps {
  language: Language;
  activeKey?: string;
  autoAdvanceMs?: number;
  isPaused?: boolean;
  prefersReducedMotion?: boolean | null;
  onPrev: () => void;
  onNext: () => void;
}

export const HeroNavigation: React.FC<HeroNavigationProps> = ({
  language,
  onPrev,
  onNext,
}) => {
  const copy = HERO_COPY[language];
  const isRtl = isRtlLanguage(language);

  const PrevIcon = isRtl ? ChevronRight : ChevronLeft;
  const NextIcon = isRtl ? ChevronLeft : ChevronRight;

  return (
    <div className="inline-flex items-center gap-1.5 p-1 rounded-[12px] bg-[#70E000]/15 hover:bg-[#70E000]/30 border border-[#70E000]/35 hover:border-[#70E000]/70 backdrop-blur-md shadow-[0_8px_24px_-6px_rgba(112,224,0,0.25)] hover:shadow-[0_8px_32px_rgba(112,224,0,0.45)] transition-all duration-300">
      {/* Previous Button */}
      <MagneticButton
        variant="custom"
        magneticStrength="subtle"
        onClick={onPrev}
        aria-label={copy.previousTitle}
        className="fenzo-btn group relative overflow-hidden flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-[8px] bg-[#70E000]/20 hover:bg-[#70E000] border border-[#70E000]/40 hover:border-[#70E000] text-[#70E000] hover:text-[#17191D] shadow-[0_4px_14px_-3px_rgba(112,224,0,0.2)] hover:shadow-[0_8px_24px_rgba(112,224,0,0.7)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-105 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#70E000]"
      >
        <PrevIcon
          className={`h-4 w-4 stroke-[2.5] text-[#70E000] group-hover:text-[#17191D] transition-colors duration-200 ${
            isRtl ? 'group-hover:translate-x-0.5' : 'group-hover:-translate-x-0.5'
          }`}
          aria-hidden="true"
        />
      </MagneticButton>

      {/* Subtle Divider */}
      <span aria-hidden="true" className="h-4 w-px bg-[#70E000]/35 shrink-0" />

      {/* Next Button */}
      <MagneticButton
        variant="custom"
        magneticStrength="subtle"
        onClick={onNext}
        aria-label={copy.nextTitle}
        className="fenzo-btn group relative overflow-hidden flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-[8px] bg-[#70E000]/20 hover:bg-[#70E000] border border-[#70E000]/40 hover:border-[#70E000] text-[#70E000] hover:text-[#17191D] shadow-[0_4px_14px_-3px_rgba(112,224,0,0.2)] hover:shadow-[0_8px_24px_rgba(112,224,0,0.7)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-105 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#70E000]"
      >
        <NextIcon
          className={`relative z-10 h-4 w-4 stroke-[2.5] text-[#70E000] group-hover:text-[#17191D] transition-colors duration-200 ${
            isRtl ? 'group-hover:-translate-x-0.5' : 'group-hover:translate-x-0.5'
          }`}
          aria-hidden="true"
        />
      </MagneticButton>
    </div>
  );
};
