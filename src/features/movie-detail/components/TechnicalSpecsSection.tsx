import React, { useState } from 'react';
import { ChevronDown, ChevronUp, SlidersHorizontal } from 'lucide-react';
import { Language } from '../../../types/streaming';
import { MovieTechnicalDetails } from '../models/movieDetailModel';
import { MOVIE_DETAIL_COPY } from '../utils/movieDetailCopy';

interface TechnicalSpecsSectionProps {
  technicalDetails: MovieTechnicalDetails | null;
  language: Language;
}

export const TechnicalSpecsSection: React.FC<TechnicalSpecsSectionProps> = ({
  technicalDetails,
  language,
}) => {
  const copy = MOVIE_DETAIL_COPY[language].technical;
  const [expanded, setExpanded] = useState(false);

  if (!technicalDetails) return null;

  const specItems: { label: string; value: string; mono?: boolean }[] = [];

  if (technicalDetails.resolutions.length > 0) {
    specItems.push({
      label: copy.resolutions,
      value: technicalDetails.resolutions.join(' · '),
      mono: true,
    });
  }

  if (technicalDetails.hdrSupported !== null) {
    specItems.push({
      label: copy.hdrSupport,
      value: technicalDetails.hdrSupported ? copy.hdrYes : copy.hdrNo,
    });
  }

  if (technicalDetails.audioFormats.length > 0) {
    specItems.push({
      label: copy.audioFormats,
      value: technicalDetails.audioFormats.join(' · '),
    });
  }

  if (technicalDetails.audioLanguages.length > 0) {
    specItems.push({
      label: copy.audioLanguages,
      value: technicalDetails.audioLanguages.join(' · '),
    });
  }

  if (technicalDetails.subtitles.length > 0) {
    specItems.push({
      label: copy.subtitles,
      value: technicalDetails.subtitles.join(' · '),
    });
  }

  if (technicalDetails.aspectRatio) {
    specItems.push({
      label: copy.aspectRatio,
      value: technicalDetails.aspectRatio,
      mono: true,
    });
  }

  if (specItems.length === 0) return null;

  return (
    <section className="px-4 sm:px-6 lg:px-10">
      <div className="fenzo-surface rounded-2xl px-5 sm:px-6 py-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <SlidersHorizontal
              className="h-4 w-4 text-[#3E414A] dark:text-[#70E000] shrink-0"
              aria-hidden="true"
            />
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[#101114] dark:text-[#F5F5F7]">
                {copy.sectionTitle}
              </h2>
              <p className="mt-0.5 text-xs text-[#191A1F]/75 dark:text-[#9D9FA8]">
                {copy.sourceDisclosure}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            className="fenzo-btn fenzo-btn-secondary min-h-[40px] px-4 py-2 text-xs"
          >
            <span>{expanded ? copy.collapse : copy.expand}</span>
            {expanded ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>

        {expanded && (
          <dl className="mt-5 pt-4 border-t border-[#9D9FA8]/22 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-4">
            {specItems.map((spec) => (
              <div key={spec.label}>
                <dt className="text-xs font-medium text-[#191A1F]/75 dark:text-[#9D9FA8]">
                  {spec.label}
                </dt>
                <dd
                  className={`mt-1 text-sm font-semibold text-[#101114] dark:text-[#F5F5F7] ${
                    spec.mono ? 'font-mono-tabular' : ''
                  }`}
                >
                  {spec.value}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  );
};
