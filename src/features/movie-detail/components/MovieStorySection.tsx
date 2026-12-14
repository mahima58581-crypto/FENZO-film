import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Film } from 'lucide-react';
import { Language, tText } from '../../../types/streaming';
import { MOOD_LABELS, STORY_CHARACTERISTIC_LABELS } from '../../recommendations/utils/metadataNormalizer';
import { MovieDetailRecord } from '../models/movieDetailModel';
import { MOVIE_DETAIL_COPY } from '../utils/movieDetailCopy';

interface MovieStorySectionProps {
  movie: MovieDetailRecord;
  language: Language;
  onOpenTrailer?: () => void;
}

export const MovieStorySection: React.FC<MovieStorySectionProps> = ({
  movie,
  language,
  onOpenTrailer,
}) => {
  const copy = MOVIE_DETAIL_COPY[language].story;
  const heroCopy = MOVIE_DETAIL_COPY[language].hero;
  const [expanded, setExpanded] = useState(false);

  const taglineText = movie.tagline ? tText(movie.tagline, language) : null;
  const synopsisText = movie.synopsis ? tText(movie.synopsis, language) : null;

  if (!taglineText && !synopsisText && movie.storyThemes.length === 0 && movie.moods.length === 0) {
    return null;
  }

  return (
    <section className="px-4 sm:px-6 lg:px-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Editorial Synopsis Column */}
        <div className="lg:col-span-8">
          <div className="flex items-center gap-2.5">
            <span aria-hidden="true" className="h-5 w-1 rounded-full bg-[#3E414A] dark:bg-[#70E000]" />
            <h2 className="text-lg sm:text-xl font-bold text-[#101114] dark:text-[#F5F5F7]">
              {copy.sectionTitle}
            </h2>
          </div>

          {taglineText && (
            <p className="mt-3 text-base sm:text-lg font-semibold text-[#3E414A] dark:text-[#70E000] leading-snug">
              “{taglineText}”
            </p>
          )}

          {synopsisText && (
            <div className="mt-4">
              <p
                className={`max-w-3xl text-sm sm:text-base text-[#191A1F]/85 dark:text-[#F5F5F7]/85 leading-[1.82] transition-opacity duration-200 ${
                  expanded ? '' : 'line-clamp-3'
                }`}
              >
                {synopsisText}
              </p>

              {synopsisText.length > 140 && (
                <button
                  type="button"
                  onClick={() => setExpanded((prev) => !prev)}
                  aria-expanded={expanded}
                  className="fenzo-btn fenzo-btn-ghost mt-2.5 min-h-[34px] px-2.5 text-xs sm:text-sm"
                >
                  <span>{expanded ? copy.showLess : copy.readMore}</span>
                  {expanded ? (
                    <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Themes, Moods & Honest Trailer Status Column */}
        <div className="fenzo-surface rounded-2xl p-5 lg:col-span-4 space-y-5">
          {movie.storyThemes.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold text-[#191A1F]/75 dark:text-[#9D9FA8]">
                {copy.themesLabel}
              </h3>
              <p className="mt-1.5 text-sm font-semibold text-[#101114] dark:text-[#F5F5F7] leading-relaxed">
                {movie.storyThemes
                  .map((t) =>
                    STORY_CHARACTERISTIC_LABELS[t]
                      ? tText(STORY_CHARACTERISTIC_LABELS[t], language)
                      : t
                  )
                  .join(' · ')}
              </p>
            </div>
          )}

          {movie.moods.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold text-[#191A1F]/75 dark:text-[#9D9FA8]">
                {copy.moodsLabel}
              </h3>
              <p className="mt-1.5 text-sm font-semibold text-[#101114] dark:text-[#F5F5F7] leading-relaxed">
                {movie.moods
                  .map((m) => (MOOD_LABELS[m] ? tText(MOOD_LABELS[m], language) : m))
                  .join(' · ')}
              </p>
            </div>
          )}

          <div className="pt-4 border-t border-[#9D9FA8]/22">
            <h3 className="text-xs font-semibold text-[#191A1F]/75 dark:text-[#9D9FA8]">
              {copy.trailerNoticeTitle}
            </h3>
            {movie.trailerUrl && onOpenTrailer ? (
              <button
                type="button"
                onClick={onOpenTrailer}
                className="fenzo-btn fenzo-btn-secondary mt-2.5 min-h-[40px] px-4 py-2 text-xs"
              >
                <Film className="h-4 w-4 text-[#3E414A] dark:text-[#70E000]" aria-hidden="true" />
                <span>{heroCopy.watchTrailer}</span>
              </button>
            ) : (
              <p className="mt-1.5 text-xs text-[#191A1F]/75 dark:text-[#9D9FA8] leading-relaxed">
                {copy.trailerNoticeUnavailable}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
