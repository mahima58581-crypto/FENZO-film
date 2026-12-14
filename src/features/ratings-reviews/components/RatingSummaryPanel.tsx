import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Star } from 'lucide-react';
import { Language } from '../../../types/streaming';
import { RatingSummary } from '../models/ratingReviewModel';
import { RATING_SCORES } from '../utils/ratingReviewValidation';
import { RATINGS_REVIEWS_COPY } from '../utils/ratingsReviewsCopy';

interface RatingSummaryPanelProps {
  summary: RatingSummary;
  language: Language;
}

export const RatingSummaryPanel: React.FC<RatingSummaryPanelProps> = ({ summary, language }) => {
  const copy = RATINGS_REVIEWS_COPY[language];
  const prefersReducedMotion = useReducedMotion();
  const orderedScores = [...RATING_SCORES].reverse();
  const maxBucket = Math.max(
    1,
    ...orderedScores.map((score) => summary.distribution[score] ?? 0)
  );

  const countLabel =
    summary.totalRatings === 1 ? copy.ratingsCountSingle : copy.ratingsCountPlural;

  return (
    <div className="fenzo-surface rounded-2xl p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#9D9FA8]/22">
        <div>
          <p className="text-xs font-semibold text-[#191A1F]/75 dark:text-[#9D9FA8]">
            {copy.averageLabel}
          </p>
          {summary.averageRating !== null ? (
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="inline-flex items-center gap-1.5 text-3xl sm:text-4xl font-extrabold text-[#101114] dark:text-[#F5F5F7] font-mono-tabular">
                <Star className="h-6 w-6 fill-[#70E000] text-[#70E000] stroke-[#101114]/40 dark:stroke-none" aria-hidden="true" />
                {summary.averageRating.toFixed(1)}
              </span>
              <span className="text-sm font-medium text-[#191A1F]/75 dark:text-[#9D9FA8] font-mono-tabular">
                {copy.outOfTen}
              </span>
            </div>
          ) : (
            <p className="mt-1.5 text-base font-semibold text-[#101114] dark:text-[#F5F5F7]">
              {copy.noRatingsYet}
            </p>
          )}
        </div>

        <div className="text-xs sm:text-sm text-[#191A1F]/75 dark:text-[#9D9FA8] font-mono-tabular">
          <span className="text-lg font-bold text-[#3E414A] dark:text-[#70E000]">
            {summary.totalRatings}
          </span>{' '}
          <span>{countLabel}</span>
        </div>
      </div>

      <div className="mt-5">
        <h3 className="text-xs font-semibold text-[#191A1F]/75 dark:text-[#9D9FA8] mb-3">
          {copy.distributionTitle}
        </h3>
        <div className="space-y-2">
          {orderedScores.map((score) => {
            const count = summary.distribution[score] ?? 0;
            const ratio = summary.totalRatings > 0 ? count / maxBucket : 0;
            const sharePct =
              summary.totalRatings > 0 ? Math.round((count / summary.totalRatings) * 100) : 0;

            return (
              <div key={score} className="flex items-center gap-3 text-xs">
                <span className="w-6 text-end font-mono-tabular font-semibold text-[#101114] dark:text-[#F5F5F7]">
                  {score}
                </span>
                <div className="flex-1 h-2 overflow-hidden rounded-full bg-[#191A1F]/15 dark:bg-[#101114]">
                  <motion.div
                    initial={prefersReducedMotion ? false : { scaleX: 0 }}
                    animate={{ scaleX: ratio }}
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    className="h-full w-full origin-left rtl:origin-right rounded-full bg-gradient-to-r from-[#9D9FA8] to-[#70E000]"
                  />
                </div>
                <span className="w-12 text-end font-mono-tabular text-[#191A1F]/75 dark:text-[#9D9FA8]">
                  {count} ({sharePct}%)
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
