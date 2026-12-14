import React, { useState } from 'react';
import { AlertTriangle, ChevronDown, ChevronUp, ShieldCheck } from 'lucide-react';
import { Language, MediaItem, tText } from '../../../types/streaming';
import { RatingSystemId } from '../models/contentRatingModel';
import {
  RATING_SYSTEMS,
  WARNING_CATEGORY_LABELS,
  WARNING_SEVERITY_LABELS,
} from '../data/ratingSystems';
import { useContentRating } from '../hooks/useContentRating';
import { AgeRatingBadge } from './AgeRatingBadge';

interface ContentAdvisorySectionProps {
  media: MediaItem;
  language: Language;
  ratingSystem: RatingSystemId;
  onChangeRatingSystem?: (systemId: RatingSystemId) => void;
}

const COPY: Record<
  Language,
  {
    sectionTitle: string;
    regionLabel: string;
    viewDetails: string;
    hideDetails: string;
    noWarningsVerified: string;
    advisoryCount: string;
  }
> = {
  en: {
    sectionTitle: 'Age Rating & Content Information',
    regionLabel: 'Rating Standard',
    viewDetails: 'View detailed content info',
    hideDetails: 'Hide content details',
    noWarningsVerified: 'No specific content warnings recorded for this title.',
    advisoryCount: 'content advisories',
  },
  ar: {
    sectionTitle: 'التصنيف العمري ومعلومات المحتوى',
    regionLabel: 'نظام التصنيف',
    viewDetails: 'عرض تفاصيل المحتوى',
    hideDetails: 'إخفاء تفاصيل المحتوى',
    noWarningsVerified: 'لا توجد تنبيهات محتوى خاصة مسجلة لهذا العمل.',
    advisoryCount: 'تنبيهات محتوى',
  },
  fa: {
    sectionTitle: 'رده‌بندی سنی و اطلاعات محتوا',
    regionLabel: 'استاندارد رده‌بندی',
    viewDetails: 'مشاهده جزئیات محتوا',
    hideDetails: 'بستن جزئیات محتوا',
    noWarningsVerified: 'هشدار محتوایی خاصی برای این عنوان ثبت نشده است.',
    advisoryCount: 'مورد هشدار محتوایی',
  },
};

export const ContentAdvisorySection: React.FC<ContentAdvisorySectionProps> = ({
  media,
  language,
  ratingSystem,
  onChangeRatingSystem,
}) => {
  const copy = COPY[language];
  const { ageRating, warnings, hasAnyInfo } = useContentRating(media, ratingSystem);
  const [expanded, setExpanded] = useState(false);

  if (!hasAnyInfo) {
    return null;
  }

  return (
    <section className="px-4 sm:px-6 lg:px-10">
      <div className="fenzo-surface rounded-2xl p-5 sm:p-6 transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#3E414A]/12 dark:bg-[#101114] text-[#3E414A] dark:text-[#70E000] ring-1 ring-[#9D9FA8]/30">
              {warnings.length > 0 ? (
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              ) : (
                <ShieldCheck className="h-5 w-5 text-[#3E414A] dark:text-[#70E000]" aria-hidden="true" />
              )}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-base sm:text-lg font-semibold text-[#101114] dark:text-[#F5F5F7]">
                  {copy.sectionTitle}
                </h2>
                {ageRating && (
                  <AgeRatingBadge
                    rawRating={media.rating}
                    systemId={ratingSystem}
                    language={language}
                    variant="detail"
                  />
                )}
              </div>
              {ageRating && (
                <p className="mt-1 text-xs sm:text-sm text-[#191A1F]/80 dark:text-[#9D9FA8]">
                  <span className="font-medium text-[#101114] dark:text-[#F5F5F7]">
                    {tText(ageRating.label, language)}
                  </span>
                  {' — '}
                  {tText(ageRating.description, language)}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {onChangeRatingSystem && (
              <label className="inline-flex items-center gap-2 text-xs text-[#191A1F]/80 dark:text-[#9D9FA8]">
                <span>{copy.regionLabel}:</span>
                <select
                  value={ratingSystem}
                  onChange={(e) => onChangeRatingSystem(e.target.value as RatingSystemId)}
                  aria-label={copy.regionLabel}
                  className="min-h-[38px] rounded-xl bg-[#F5F5F7] dark:bg-[#101114] px-3 py-1.5 text-xs font-semibold text-[#101114] dark:text-[#F5F5F7] ring-1 ring-[#9D9FA8]/30 focus:outline-none focus:ring-2 focus:ring-[#9D9FA8] cursor-pointer"
                >
                  {(Object.keys(RATING_SYSTEMS) as RatingSystemId[]).map((sysId) => (
                    <option key={sysId} value={sysId}>
                      {tText(RATING_SYSTEMS[sysId].name, language)}
                    </option>
                  ))}
                </select>
              </label>
            )}

            {warnings.length > 0 && (
              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                aria-expanded={expanded}
                className="fenzo-btn fenzo-btn-secondary min-h-[38px] px-3.5 py-1.5 text-xs font-semibold"
              >
                <span>{expanded ? copy.hideDetails : copy.viewDetails}</span>
                <span className="font-mono-tabular text-[#70E000]">({warnings.length})</span>
                {expanded ? (
                  <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            )}
          </div>
        </div>

        {warnings.length > 0 && expanded && (
          <div className="mt-5 pt-4 border-t border-[#9D9FA8]/22 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {warnings.map((w) => (
              <div
                key={w.category}
                className="rounded-xl bg-[#F5F5F7] dark:bg-[#101114]/85 p-3.5 ring-1 ring-[#9D9FA8]/22"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs sm:text-sm font-semibold text-[#101114] dark:text-[#F5F5F7]">
                    {tText(WARNING_CATEGORY_LABELS[w.category], language)}
                  </span>
                  <span
                    className={`rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                      w.severity === 'strong'
                        ? 'bg-[#70E000] text-[#101114]'
                        : w.severity === 'moderate'
                        ? 'bg-[#3E414A] text-[#F5F5F7]'
                        : 'bg-[#191A1F]/10 text-[#191A1F] dark:bg-[#191A1F] dark:text-[#9D9FA8] ring-1 ring-[#9D9FA8]/25'
                    }`}
                  >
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
    </section>
  );
};
