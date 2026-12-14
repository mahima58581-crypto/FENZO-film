import React, { useState } from 'react';
import { Star, X } from 'lucide-react';
import { Language } from '../../../types/streaming';
import { RATING_SCORES } from '../utils/ratingReviewValidation';
import { RATINGS_REVIEWS_COPY } from '../utils/ratingsReviewsCopy';

interface RatingSelectorProps {
  language: Language;
  currentScore: number | null;
  disabled?: boolean;
  onSelectScore: (score: number) => void;
  onRemoveScore?: () => void;
}

export const RatingSelector: React.FC<RatingSelectorProps> = ({
  language,
  currentScore,
  disabled = false,
  onSelectScore,
  onRemoveScore,
}) => {
  const copy = RATINGS_REVIEWS_COPY[language];
  const [hovered, setHovered] = useState<number | null>(null);
  const previewScore = hovered ?? currentScore;

  return (
    <div className="fenzo-surface rounded-2xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-[#101114] dark:text-[#F5F5F7]">
            {copy.yourRatingTitle}
          </h3>
          <p className="mt-0.5 text-xs text-[#191A1F]/75 dark:text-[#9D9FA8]">
            {currentScore !== null
              ? `${copy.yourRatingSavedPrefix}: ${currentScore} ${copy.outOfTen}`
              : copy.yourRatingPrompt}
          </p>
        </div>

        {currentScore !== null && onRemoveScore && (
          <button
            type="button"
            disabled={disabled}
            onClick={onRemoveScore}
            className="fenzo-btn fenzo-btn-ghost min-h-[34px] px-3 py-1.5 text-xs"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.removeRating}</span>
          </button>
        )}
      </div>

      <div
        role="radiogroup"
        aria-label={copy.yourRatingTitle}
        className="mt-4 grid grid-cols-5 sm:grid-cols-10 gap-1.5"
        onMouseLeave={() => setHovered(null)}
      >
        {RATING_SCORES.map((score) => {
          const isSelected = currentScore === score;
          const isHighlighted = previewScore !== null && score <= previewScore;
          return (
            <button
              key={score}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={`${score} / 10`}
              disabled={disabled}
              onMouseEnter={() => setHovered(score)}
              onFocus={() => setHovered(score)}
              onBlur={() => setHovered(null)}
              onClick={() => onSelectScore(score)}
              className={`fenzo-btn fenzo-btn-chip min-h-[42px] flex-col gap-0.5 text-xs font-bold font-mono-tabular ${
                isSelected
                  ? 'is-active'
                  : isHighlighted
                  ? 'border-[#9D9FA8]/75 text-[#3E414A] dark:text-[#70E000]'
                  : ''
              }`}
            >
              <Star
                className={`h-3 w-3 ${
                  isSelected || isHighlighted
                    ? 'fill-[#70E000] text-[#70E000] stroke-[#101114]/40 dark:stroke-none'
                    : 'text-current'
                }`}
                aria-hidden="true"
              />
              <span>{score}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
