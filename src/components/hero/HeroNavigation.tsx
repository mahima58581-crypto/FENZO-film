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
    <div className="inline-flex items-center gap-1.5 p-1 rounded-[12px] bg-[#191A1F]/85 border border-white/10 backdrop-blur-md shadow-[0_8px_24px_-6px_rgba(0,0,0,0.65)]">
      {/* Previous Button */}
      <MagneticButton
        variant="custom"
        magneticStrength="subtle"
        onClick={onPrev}
        aria-label={copy.previousTitle}
        className="fenzo-btn group relative overflow-hidden flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-[8px] bg-[#70E000] border border-[#70E000] text-[#17191D] shadow-[0_4px_14px_-3px_rgba(112,224,0,0.4)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:brightness-110 hover:shadow-[0_8px_22px_-4px_rgba(112,224,0,0.6)] active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5F5F5]"
      >
        <PrevIcon
          className={`h-4 w-4 stroke-[2.5] text-[#17191D] transition-transform duration-200 ${
            isRtl ? 'group-hover:translate-x-0.5' : 'group-hover:-translate-x-0.5'
          }`}
          aria-hidden="true"
        />
      </MagneticButton>

      {/* Subtle Divider */}
      <span aria-hidden="true" className="h-4 w-px bg-white/10 shrink-0" />

      {/* Next Button */}
      <MagneticButton
        variant="custom"
        magneticStrength="subtle"
        onClick={onNext}
        aria-label={copy.nextTitle}
        className="fenzo-btn group relative overflow-hidden flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-[8px] bg-[#70E000] border border-[#70E000] text-[#17191D] shadow-[0_4px_14px_-3px_rgba(112,224,0,0.4)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:brightness-110 hover:shadow-[0_8px_22px_-4px_rgba(112,224,0,0.6)] active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5F5F5]"
      >
        <NextIcon
          className={`relative z-10 h-4 w-4 stroke-[2.5] text-[#17191D] transition-transform duration-200 ${
            isRtl ? 'group-hover:-translate-x-0.5' : 'group-hover:translate-x-0.5'
          }`}
          aria-hidden="true"
        />
      </MagneticButton>
    </div>
  );
};
