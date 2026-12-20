import React from 'react';
import { Language } from '../../../types/streaming';
import { PROFILES_COPY } from '../utils/profileCopy';

export interface AddProfileCardProps {
  language: Language;
  isDimmed?: boolean;
  onClick: () => void;
  className?: string;
}

/**
 * Architectural Obsidian Add Profile Card matching the exact 3:4 geometry of ProfileCard.
 */
export const AddProfileCard: React.FC<AddProfileCardProps> = React.memo(
  ({ language, isDimmed = false, onClick, className = '' }) => {
    const copy = PROFILES_COPY[language] || PROFILES_COPY.en;

    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={copy.addProfile}
        className={`fenzo-profile-add-card group cursor-pointer p-5 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#70E000] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080B09] ${
          isDimmed ? 'is-dimmed' : ''
        } ${className}`}
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-full border border-white/15 bg-[#111713] text-[#F5F7F4]/80 transition-all duration-300 group-hover:border-[#70E000]/70 group-hover:text-[#70E000] group-hover:scale-105">
          <svg
            aria-hidden="true"
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            className="transition-transform duration-300 group-hover:rotate-90"
          >
            <path
              d="M12 5V19M5 12H19"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <span className="mt-5 text-sm sm:text-base font-medium text-[#F5F7F4] group-hover:text-[#70E000] transition-colors">
          {copy.addProfile}
        </span>
        <span className="mt-1 text-[11px] sm:text-xs text-[#A0AAA2] max-w-[16ch] leading-relaxed">
          {copy.addProfileHint}
        </span>
      </button>
    );
  }
);

AddProfileCard.displayName = 'AddProfileCard';
