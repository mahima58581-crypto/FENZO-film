import React from 'react';
import { Language, tText } from '../../../types/streaming';
import { RatingSystemId } from '../models/contentRatingModel';
import { contentRatingService } from '../services/contentRatingService';

interface AgeRatingBadgeProps {
  rawRating: string | null | undefined;
  systemId: RatingSystemId;
  language: Language;
  variant?: 'card' | 'detail' | 'modal';
  className?: string;
}

export const AgeRatingBadge: React.FC<AgeRatingBadgeProps> = ({
  rawRating,
  systemId,
  language,
  variant = 'card',
  className = '',
}) => {
  const resolved = contentRatingService.resolveAgeRating(rawRating, systemId);
  if (!resolved) return null;

  const isMature = resolved.tier === 'R18' || resolved.tier === 'R16';

  if (variant === 'card') {
    return (
      <span
        title={tText(resolved.label, language)}
        className={`inline-flex items-center justify-center rounded px-1.5 py-0.5 text-[10px] font-mono-tabular font-semibold tracking-tight ring-1 ${
          isMature
            ? 'bg-[#F4F6F5] dark:bg-[#101114] text-[#2D6200] dark:text-[#70E000] ring-[#70E000]/60'
            : 'bg-[#111412]/10 dark:bg-[#191A1F] text-[#101114] dark:text-[#F5F5F7] ring-[#9D9FA8]/35'
        } ${className}`}
      >
        {resolved.code}
      </span>
    );
  }

  return (
    <span
      title={tText(resolved.description, language)}
      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-mono-tabular font-bold ring-1 ${
        isMature
          ? 'bg-[#F4F6F5] dark:bg-[#101114] text-[#2D6200] dark:text-[#70E000] ring-[#70E000]/60'
          : 'bg-[#111412]/10 dark:bg-[#191A1F] text-[#101114] dark:text-[#F5F5F7] ring-[#9D9FA8]/30'
      } ${className}`}
    >
      <span>{resolved.code}</span>
    </span>
  );
};
