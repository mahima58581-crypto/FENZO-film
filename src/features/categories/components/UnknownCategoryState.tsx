import React from 'react';
import { ArrowLeft, ArrowRight, Compass } from 'lucide-react';
import { isRtlLanguage, Language, tText } from '../../../types/streaming';
import { CategoryDefinition } from '../models/categoryModel';
import { CATEGORY_DISCOVERY_COPY } from '../utils/categoryCopy';
import { MagneticButton } from '../../../components/ui/MagneticButton';

interface UnknownCategoryStateProps {
  language: Language;
  requestedSlug: string;
  suggestedGenres: CategoryDefinition[];
  onReturnToCategories: () => void;
  onSelectCategory: (routeSlug: string) => void;
}

export const UnknownCategoryState: React.FC<UnknownCategoryStateProps> = ({
  language,
  requestedSlug,
  suggestedGenres,
  onReturnToCategories,
  onSelectCategory,
}) => {
  const copy = CATEGORY_DISCOVERY_COPY[language].empty;
  const isRtl = isRtlLanguage(language);

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-16 sm:py-24">
      <div className="fenzo-surface mx-auto max-w-2xl rounded-3xl p-8 sm:p-12 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#3E414A]/12 dark:bg-[#101114] text-[#3E414A] dark:text-[#70E000] border border-[#9D9FA8]/30 dark:border-[#9D9FA8]/25">
          <Compass className="h-7 w-7" />
        </div>

        <p className="mt-5 font-mono-tabular text-xs font-semibold uppercase tracking-wider text-[#9D9FA8]">
          /categories/{requestedSlug}
        </p>

        <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#101114] dark:text-[#F5F5F7]">
          {copy.unknownCategoryTitle}
        </h1>

        <p className="mt-3 text-sm sm:text-base text-[#191A1F]/80 dark:text-[#9D9FA8] leading-relaxed">
          {copy.unknownCategoryBody}
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
          {suggestedGenres.slice(0, 6).map((genre) => (
            <MagneticButton
              key={genre.id}
              type="button"
              variant="custom"
              magneticStrength="subtle"
              onClick={() => onSelectCategory(genre.routeSlug)}
              className="fenzo-btn fenzo-btn-chip min-h-[38px] px-4 text-xs"
            >
              {tText(genre.title, language)}
            </MagneticButton>
          ))}
        </div>

        <div className="mt-8">
          <MagneticButton
            type="button"
            variant="custom"
            magneticStrength="strong"
            onClick={onReturnToCategories}
            className="fenzo-btn fenzo-btn-primary min-h-[44px] px-6 text-sm"
          >
            {isRtl ? (
              <ArrowRight className="h-4 w-4 fenzo-btn-arrow" />
            ) : (
              <ArrowLeft className="h-4 w-4 fenzo-btn-arrow" />
            )}
            <span>{copy.returnCategories}</span>
          </MagneticButton>
        </div>
      </div>
    </div>
  );
};
