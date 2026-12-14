import React from 'react';
import { AlertTriangle, Database, Film, RotateCcw } from 'lucide-react';
import { Language } from '../../../types/streaming';
import { SEARCH_DISCOVERY_COPY } from '../utils/searchCopy';
import { MagneticButton } from '../../../components/ui/MagneticButton';

interface SearchEmptyStateProps {
  language: Language;
  variant: 'no-results' | 'empty-catalog' | 'error';
  onResetFilters?: () => void;
  onRetry?: () => void;
}

export const SearchEmptyState: React.FC<SearchEmptyStateProps> = ({
  language,
  variant,
  onResetFilters,
  onRetry,
}) => {
  const copy = SEARCH_DISCOVERY_COPY[language].results;

  const icon =
    variant === 'error' ? (
      <AlertTriangle className="h-6 w-6 text-[#3E414A] dark:text-[#70E000]" />
    ) : variant === 'empty-catalog' ? (
      <Database className="h-6 w-6 text-[#3E414A] dark:text-[#70E000]" />
    ) : (
      <Film className="h-6 w-6 text-[#3E414A] dark:text-[#70E000]" />
    );

  const title =
    variant === 'error'
      ? copy.errorTitle
      : variant === 'empty-catalog'
      ? copy.emptyCatalogTitle
      : copy.noResultsTitle;

  const subtitle =
    variant === 'error'
      ? copy.errorSubtitle
      : variant === 'empty-catalog'
      ? copy.emptyCatalogSubtitle
      : copy.noResultsSubtitle;

  return (
    <div className="fenzo-surface rounded-3xl px-6 py-14 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#3E414A]/12 dark:bg-[#101114] ring-1 ring-[#9D9FA8]/25 dark:ring-[#9D9FA8]/25">
        {icon}
      </div>

      <h3 className="mt-4 text-lg sm:text-xl font-bold text-[#101114] dark:text-[#F5F5F7]">
        {title}
      </h3>
      <p className="mt-2 mx-auto max-w-md text-sm text-[#191A1F]/80 dark:text-[#9D9FA8] leading-relaxed">
        {subtitle}
      </p>

      {variant === 'no-results' && onResetFilters && (
        <MagneticButton
          type="button"
          variant="custom"
          magneticStrength="strong"
          onClick={onResetFilters}
          className="fenzo-btn fenzo-btn-primary mt-6 min-h-[44px] px-6 text-xs sm:text-sm"
        >
          <RotateCcw className="h-4 w-4" />
          <span>{copy.resetAction}</span>
        </MagneticButton>
      )}

      {variant === 'error' && onRetry && (
        <MagneticButton
          type="button"
          variant="custom"
          magneticStrength="strong"
          onClick={onRetry}
          className="fenzo-btn fenzo-btn-primary mt-6 min-h-[44px] px-6 text-xs sm:text-sm"
        >
          <RotateCcw className="h-4 w-4" />
          <span>{copy.retryAction}</span>
        </MagneticButton>
      )}
    </div>
  );
};
