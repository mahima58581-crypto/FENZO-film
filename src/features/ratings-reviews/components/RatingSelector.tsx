import React, { useState } from 'react';
import { Language } from '../../../types/streaming';
import { AppIcon } from '../../../components/icons';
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
            <AppIcon name="ui.close" size={14} />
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
              <AppIcon
                name="media.rating"
                size={12}
                filled={isSelected || isHighlighted}
                className={
                  isSelected || isHighlighted
                    ? 'text-[#2D6200] dark:text-[#70E000]'
                    : 'text-current'
                }
              />
              <span>{score}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
