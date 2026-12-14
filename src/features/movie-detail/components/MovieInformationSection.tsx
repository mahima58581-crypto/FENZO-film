import React, { useState } from 'react';
import { AlertTriangle, ChevronDown, ChevronUp, ShieldCheck } from 'lucide-react';
import { Language, tText } from '../../../types/streaming';
import { GENRE_LABELS } from '../../../i18n/translations';
import {
  WARNING_CATEGORY_LABELS,
  WARNING_SEVERITY_LABELS,
} from '../../content-rating/data/ratingSystems';
import { RatingSystemId } from '../../content-rating/models/contentRatingModel';
import { AgeRatingBadge } from '../../content-rating/components/AgeRatingBadge';
import { COUNTRY_LABELS, LANGUAGE_LABELS } from '../../smart-discovery/data/movieMetadata';
import { MovieDetailRecord } from '../models/movieDetailModel';
import { MOVIE_DETAIL_COPY } from '../utils/movieDetailCopy';

interface MovieInformationSectionProps {
  movie: MovieDetailRecord;
  language: Language;
  ratingSystem: RatingSystemId;
  onChangeRatingSystem: (systemId: RatingSystemId) => void;
}

interface SpecRow {
  key: string;
  label: string;
  value: string;
  isMono?: boolean;
}

export const MovieInformationSection: React.FC<MovieInformationSectionProps> = ({
  movie,
  language,
  ratingSystem,
  onChangeRatingSystem,
}) => {
  const copy = MOVIE_DETAIL_COPY[language].info;
  const heroCopy = MOVIE_DETAIL_COPY[language].hero;
  const [warningsExpanded, setWarningsExpanded] = useState(false);

  const formatDuration = (minutes: number) => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return h > 0 ? `${h}${heroCopy.hourUnit} ${m}${heroCopy.minUnit}` : `${m}${heroCopy.minUnit}`;
  };

  const rows: SpecRow[] = [];

  if (movie.originalTitle) {
    rows.push({
      key: 'originalTitle',
      label: copy.originalTitle,
      value: movie.originalTitle,
    });
  }

  if (movie.releaseDate) {
    rows.push({
      key: 'releaseYear',
      label: copy.releaseYear,
      value: movie.releaseDate,
      isMono: true,
    });
  }

  if (movie.type === 'movie' && movie.runtime) {
    rows.push({
      key: 'runtime',
      label: copy.runtime,
      value: formatDuration(movie.runtime),
      isMono: true,
    });
  } else if (movie.type === 'series') {
    if (movie.seasons.length > 0) {
      rows.push({
        key: 'seasons',
        label: copy.seasons,
        value: String(movie.seasons.length),
        isMono: true,
      });
    }
    if (movie.episodeRuntime) {
      rows.push({
        key: 'episodeRuntime',
        label: copy.episodeRuntime,
        value: formatDuration(movie.episodeRuntime),
        isMono: true,
      });
    }
  }

  if (movie.genres.length > 0) {
    rows.push({
      key: 'genres',
      label: copy.genres,
      value: movie.genres.map((g) => GENRE_LABELS[g]?.[language] ?? g).join(' · '),
    });
  }

  if (movie.countries.length > 0) {
    rows.push({
      key: 'country',
      label: copy.country,
      value: movie.countries
        .map((c) => (COUNTRY_LABELS[c] ? tText(COUNTRY_LABELS[c], language) : c))
        .join(', '),
    });
  }

  if (movie.languages.length > 0) {
    rows.push({
      key: 'language',
      label: copy.originalLanguage,
      value: movie.languages
        .map((l) => (LANGUAGE_LABELS[l] ? tText(LANGUAGE_LABELS[l], language) : l))
        .join(', '),
    });
  }

  if (movie.productionCompany) {
    rows.push({
      key: 'production',
      label: copy.productionCompany,
      value: movie.productionCompany,
    });
  }

  return (
    <section className="px-4 sm:px-6 lg:px-10">
      <div className="border-b border-[#9D9FA8]/22 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span aria-hidden="true" className="h-5 w-1 rounded-full bg-[#3E414A] dark:bg-[#70E000]" />
          <h2 className="text-lg sm:text-xl font-bold text-[#101114] dark:text-[#F5F5F7]">
            {copy.sectionTitle}
          </h2>
        </div>
      </div>

      {/* Editorial Key/Value Spec Grid with Hairline Dividers */}
      <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-b border-[#9D9FA8]/22">
        {rows.map((row) => (
          <div
            key={row.key}
            className="py-4 sm:pe-6 border-t border-[#9D9FA8]/18 first:border-t-0 sm:first:border-t"
          >
            <dt className="text-xs font-medium text-[#191A1F]/75 dark:text-[#9D9FA8]">
              {row.label}
            </dt>
            <dd
              className={`mt-1 text-sm sm:text-[15px] font-semibold text-[#101114] dark:text-[#F5F5F7] ${
                row.isMono ? 'font-mono-tabular' : ''
              }`}
            >
              {row.value}
            </dd>
          </div>
        ))}

        {movie.ageRating && (
          <div className="py-4 sm:pe-6 border-t border-[#9D9FA8]/18">
            <dt className="text-xs font-medium text-[#191A1F]/75 dark:text-[#9D9FA8]">
              {copy.ageRating}
            </dt>
            <dd className="mt-1.5 flex items-center gap-2.5">
              <AgeRatingBadge
                rawRating={movie.rawAgeRating ?? undefined}
                systemId={ratingSystem}
                language={language}
                variant="detail"
              />
              <span className="text-xs text-[#191A1F]/75 dark:text-[#9D9FA8]">
                {tText(movie.ageRating.label, language)}
              </span>
            </dd>
          </div>
        )}
      </dl>

      {/* Content Warnings & Advisories */}
      {(movie.contentWarnings.length > 0 || movie.ageRating) && (
        <div className="pt-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs sm:text-sm text-[#191A1F]/80 dark:text-[#9D9FA8]">
              {movie.contentWarnings.length > 0 ? (
                <AlertTriangle className="h-4 w-4 text-[#3E414A] dark:text-[#70E000]" aria-hidden="true" />
              ) : (
                <ShieldCheck className="h-4 w-4 text-[#3E414A] dark:text-[#70E000]" aria-hidden="true" />
              )}
              <span className="font-semibold text-[#101114] dark:text-[#F5F5F7]">
                {copy.contentWarningsTitle}
              </span>
              {movie.contentWarnings.length > 0 ? (
                <span>
                  ·{' '}
                  {movie.contentWarnings
                    .map((w) => tText(WARNING_CATEGORY_LABELS[w.category], language))
                    .join(' · ')}
                </span>
              ) : (
                <span>· {copy.noWarningsRecorded}</span>
              )}
            </div>

            {movie.contentWarnings.length > 0 && (
              <button
                type="button"
                onClick={() => setWarningsExpanded((prev) => !prev)}
                aria-expanded={warningsExpanded}
                className="fenzo-btn fenzo-btn-secondary min-h-[38px] px-3.5 py-1.5 text-xs"
              >
                <span>{warningsExpanded ? copy.hideWarnings : copy.showWarnings}</span>
                {warningsExpanded ? (
                  <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            )}
          </div>

          {warningsExpanded && movie.contentWarnings.length > 0 && (
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {movie.contentWarnings.map((w) => (
                <div
                  key={w.category}
                  className="fenzo-surface rounded-2xl p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs sm:text-sm font-bold text-[#101114] dark:text-[#F5F5F7]">
                      {tText(WARNING_CATEGORY_LABELS[w.category], language)}
                    </span>
                    <span className="text-[11px] font-semibold font-mono-tabular text-[#3E414A] dark:text-[#70E000]">
                      {tText(WARNING_SEVERITY_LABELS[w.severity], language)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-[#191A1F]/80 dark:text-[#9D9FA8] leading-relaxed">
                    {tText(w.reason, language)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
