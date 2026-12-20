import React, { useState } from 'react';
import { AppIcon } from '../icons';
import { isRtlLanguage, Language, MediaItem, tText } from '../../types/streaming';
import { MediaImage } from '../MediaImage';
import './fenzo-content-not-found.css';

export const FENZO_CONTENT_NOT_FOUND_ARTWORK_SRC =
  '/assets/aistudio/___________________________19f90092.png';

export type FenzoContentNotFoundMode =
  | 'not_found'
  | 'search_empty'
  | 'unavailable'
  | 'invalid_page';

export interface FenzoContentNotFoundCopy {
  titleBefore: string;
  titleHighlight: string;
  titleAfter?: string;
  descriptionLine1: string;
  descriptionLine2: string;
  unavailableDescriptionLine1: string;
  unavailableDescriptionLine2: string;
  backToSearchLabel: string;
  backToHomeLabel: string;
  exploreSimilarLabel: string;
  resetFiltersLabel: string;
  searchedForPrefix: string;
}

export const FENZO_CONTENT_NOT_FOUND_COPY: Record<Language, FenzoContentNotFoundCopy> = {
  ar: {
    titleBefore: 'لم يتم العثور على',
    titleHighlight: 'المحتوى',
    descriptionLine1: 'عذراً، لا يمكننا العثور على الفيلم أو المسلسل الذي تبحث عنه.',
    descriptionLine2: 'قد يكون غير متوفر حالياً أو تمت إزالته.',
    unavailableDescriptionLine1: 'عذراً، هذا الفيلم أو المسلسل غير متوفر للمشاهدة حالياً.',
    unavailableDescriptionLine2: 'قد يكون غير متاح مؤقتاً في منطقتك أو تمت إزالته من الكتالوج.',
    backToSearchLabel: 'العودة إلى البحث',
    backToHomeLabel: 'العودة إلى الصفحة الرئيسية',
    exploreSimilarLabel: 'استكشف أفلاماً مشابهة',
    resetFiltersLabel: 'إعادة ضبط الفلاتر',
    searchedForPrefix: 'البحث عن:',
  },
  en: {
    titleBefore: 'Content',
    titleHighlight: 'Not Found',
    descriptionLine1: "Sorry, we couldn't find the movie or series you're looking for.",
    descriptionLine2: 'It may be unavailable or has been removed.',
    unavailableDescriptionLine1:
      'Sorry, this movie or series is currently unavailable for viewing.',
    unavailableDescriptionLine2:
      'It may be temporarily unavailable or removed from the catalog.',
    backToSearchLabel: 'Back to Search',
    backToHomeLabel: 'Back to Home',
    exploreSimilarLabel: 'Explore Similar Movies',
    resetFiltersLabel: 'Reset Filters',
    searchedForPrefix: 'Searched for:',
  },
  fa: {
    titleBefore: 'محتوا',
    titleHighlight: 'یافت نشد',
    descriptionLine1: 'متأسفیم، نتوانستیم فیلم یا سریال مورد نظر شما را پیدا کنیم.',
    descriptionLine2: 'ممکن است در حال حاضر در دسترس نباشد یا حذف شده باشد.',
    unavailableDescriptionLine1:
      'متأسفیم، این فیلم یا سریال در حال حاضر برای پخش در دسترس نیست.',
    unavailableDescriptionLine2:
      'ممکن است موقتاً در دسترس نباشد یا از فهرست حذف شده باشد.',
    backToSearchLabel: 'بازگشت به جستجو',
    backToHomeLabel: 'بازگشت به صفحه اصلی',
    exploreSimilarLabel: 'کاوش فیلم‌های مشابه',
    resetFiltersLabel: 'پاک کردن فیلترها',
    searchedForPrefix: 'عبارت جستجو:',
  },
};

export interface FenzoContentNotFoundProps {
  language?: Language;
  variant?: 'page' | 'section';
  mode?: FenzoContentNotFoundMode;
  title?: string;
  description?: string;
  queryText?: string;
  requestedSlug?: string;
  hasActiveFilters?: boolean;
  onBackToSearch?: () => void;
  onBackToHome?: () => void;
  onExploreSimilar?: () => void;
  onResetFilters?: () => void;
  footerSlot?: React.ReactNode;
  className?: string;
}

/**
 * Core FENZO Content Not Found visual component.
 * Renders the approved clapperboard + magnifying glass + neon-green filmstrip stage
 * with localized copy and clear recovery navigation.
 */
export const FenzoContentNotFound: React.FC<FenzoContentNotFoundProps> = ({
  language = 'en',
  variant = 'section',
  mode = 'not_found',
  title,
  description,
  queryText,
  requestedSlug,
  hasActiveFilters = false,
  onBackToSearch,
  onBackToHome,
  onExploreSimilar,
  onResetFilters,
  footerSlot,
  className = '',
}) => {
  const isRtl = isRtlLanguage(language);
  const copy = FENZO_CONTENT_NOT_FOUND_COPY[language] || FENZO_CONTENT_NOT_FOUND_COPY.en;
  const isPage = variant === 'page';

  const line1 =
    mode === 'unavailable' ? copy.unavailableDescriptionLine1 : copy.descriptionLine1;
  const line2 =
    mode === 'unavailable' ? copy.unavailableDescriptionLine2 : copy.descriptionLine2;

  const trimmedQuery = queryText?.trim() ?? '';
  const trimmedSlug = requestedSlug?.trim() ?? '';

  return (
    <section
      role="status"
      aria-live="polite"
      dir={isRtl ? 'rtl' : 'ltr'}
      className={`fenzo-not-found-stage ${
        isPage ? 'fenzo-not-found-stage--page' : 'fenzo-not-found-stage--section'
      } mx-auto w-full max-w-3xl text-center ${className}`}
    >
      <div aria-hidden="true" className="fenzo-not-found-backdrop-glow" />

      {/* Cropped Cinematic Artwork (Clapperboard + Magnifying Glass + Neon Ring + Filmstrips) */}
      <div className="fenzo-not-found-artwork-frame">
        <div
          aria-hidden="true"
          className="fenzo-not-found-pulse-aura pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_62%,rgba(112,224,0,0.18)_0%,rgba(112,224,0,0.06)_38%,transparent_70%)]"
        />
        <img
          src={FENZO_CONTENT_NOT_FOUND_ARTWORK_SRC}
          alt=""
          aria-hidden="true"
          loading="eager"
          decoding="async"
          className="fenzo-not-found-artwork-img"
        />
      </div>

      {/* Luminous Neon-Green Floor Horizon Line */}
      <div aria-hidden="true" className="fenzo-not-found-horizon" />

      {/* Localized Typography & Actions */}
      <div className="relative z-10 px-5 sm:px-10 pt-6 sm:pt-7 pb-8 sm:pb-10">
        {trimmedQuery && (
          <div className="mb-3.5 flex justify-center">
            <span className="fenzo-not-found-query-chip">
              <AppIcon name="nav.search" size={13} className="shrink-0 text-[#70E000]" />
              <span className="shrink-0">{copy.searchedForPrefix}</span>
              <span className="truncate font-semibold text-[#F5F7F4]">
                &ldquo;{trimmedQuery}&rdquo;
              </span>
            </span>
          </div>
        )}

        <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#F5F7F4] leading-tight text-balance">
          {title ? (
            title
          ) : (
            <>
              <span>{copy.titleBefore}</span>{' '}
              <span className="text-[#70E000]">{copy.titleHighlight}</span>
              {copy.titleAfter ? ` ${copy.titleAfter}` : null}
            </>
          )}
        </h1>

        {description ? (
          <p className="mt-3 mx-auto max-w-lg text-sm sm:text-base text-[#A0AAA2] leading-relaxed">
            {description}
          </p>
        ) : (
          <p className="mt-3 mx-auto max-w-lg text-sm sm:text-base text-[#A0AAA2] leading-relaxed">
            <span className="block">{line1}</span>
            <span className="block mt-0.5">{line2}</span>
          </p>
        )}

        {trimmedSlug && mode === 'invalid_page' && (
          <p className="mt-3 text-xs font-mono-tabular text-[#A0AAA2]/75">
            /movie/{trimmedSlug}
          </p>
        )}

        {/* Primary & Secondary Navigation Actions */}
        {(onBackToSearch || onBackToHome || onExploreSimilar || (hasActiveFilters && onResetFilters)) && (
          <div className="mt-7 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-center gap-3">
            {onBackToSearch && (
              <button
                type="button"
                onClick={onBackToSearch}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#70E000] px-6 py-2.5 text-sm font-bold text-[#080B09] shadow-[0_10px_28px_-8px_rgba(112,224,0,0.48)] transition-all hover:bg-[#82F014] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#70E000] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080B09] cursor-pointer"
              >
                <AppIcon name="nav.search" size="xs" stateMotion="search" />
                <span>{copy.backToSearchLabel}</span>
              </button>
            )}

            {onBackToHome && (
              <button
                type="button"
                onClick={onBackToHome}
                className={`inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#70E000] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080B09] cursor-pointer ${
                  !onBackToSearch
                    ? 'bg-[#70E000] font-bold text-[#080B09] shadow-[0_10px_28px_-8px_rgba(112,224,0,0.48)] hover:bg-[#82F014]'
                    : 'border border-white/15 bg-[#111713] text-[#F5F7F4] hover:border-[#70E000]/65 hover:text-[#70E000]'
                }`}
              >
                <AppIcon name="nav.home" size="xs" />
                <span>{copy.backToHomeLabel}</span>
              </button>
            )}

            {onExploreSimilar && (
              <button
                type="button"
                onClick={onExploreSimilar}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#70E000]/45 bg-[#111713] px-5 py-2.5 text-sm font-semibold text-[#70E000] transition-colors hover:bg-[#70E000]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#70E000] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080B09] cursor-pointer"
              >
                <AppIcon name="nav.movies" size="xs" />
                <span>{copy.exploreSimilarLabel}</span>
              </button>
            )}

            {hasActiveFilters && onResetFilters && (
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-white/12 bg-[#111713] px-5 py-2.5 text-sm font-medium text-[#A0AAA2] transition-colors hover:border-white/25 hover:text-[#F5F7F4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#70E000] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080B09] cursor-pointer"
              >
                <AppIcon name="ui.reset" size="xs" />
                <span>{copy.resetFiltersLabel}</span>
              </button>
            )}
          </div>
        )}

        {footerSlot}
      </div>
    </section>
  );
};

export interface FenzoSearchEmptyStateProps {
  language?: Language;
  variant?: 'page' | 'section';
  queryText?: string;
  hasActiveFilters?: boolean;
  onBackToSearch?: () => void;
  onBackToHome?: () => void;
  onResetFilters?: () => void;
  className?: string;
}

/**
 * Dedicated zero-results state displayed inside the Search results container.
 * Preserves the search bar and query input above while giving clear recovery actions.
 */
export const FenzoSearchEmptyState: React.FC<FenzoSearchEmptyStateProps> = ({
  language = 'en',
  variant = 'section',
  queryText,
  hasActiveFilters = false,
  onBackToSearch,
  onBackToHome,
  onResetFilters,
  className = '',
}) => {
  return (
    <FenzoContentNotFound
      language={language}
      variant={variant}
      mode="search_empty"
      queryText={queryText}
      hasActiveFilters={hasActiveFilters}
      onBackToSearch={onBackToSearch}
      onBackToHome={onBackToHome}
      onResetFilters={onResetFilters}
      className={className}
    />
  );
};

export interface FenzoUnavailableContentProps {
  language?: Language;
  variant?: 'page' | 'section';
  title?: string;
  description?: string;
  similarMovies?: MediaItem[];
  onExploreSimilar?: () => void;
  onOpenSimilarMovie?: (item: MediaItem) => void;
  onBackToSearch?: () => void;
  onBackToHome?: () => void;
  className?: string;
}

/**
 * Dedicated state for catalog titles that exist by record/link but are unavailable or removed.
 * Only renders "Explore Similar Movies" when verified real alternative items exist.
 */
export const FenzoUnavailableContent: React.FC<FenzoUnavailableContentProps> = ({
  language = 'en',
  variant = 'page',
  title,
  description,
  similarMovies = [],
  onExploreSimilar,
  onOpenSimilarMovie,
  onBackToSearch,
  onBackToHome,
  className = '',
}) => {
  const [showSimilarList, setShowSimilarList] = useState(false);
  const copy = FENZO_CONTENT_NOT_FOUND_COPY[language] || FENZO_CONTENT_NOT_FOUND_COPY.en;
  const realAlternatives = similarMovies.filter((item) => Boolean(item?.id));
  const hasRealAlternatives = realAlternatives.length > 0;

  const handleExploreClick = hasRealAlternatives
    ? onExploreSimilar ?? (() => setShowSimilarList((prev) => !prev))
    : undefined;

  const stage = (
    <FenzoContentNotFound
      language={language}
      variant={variant}
      mode="unavailable"
      title={title}
      description={description}
      onBackToSearch={onBackToSearch}
      onBackToHome={onBackToHome}
      onExploreSimilar={handleExploreClick}
      footerSlot={
        hasRealAlternatives && showSimilarList && !onExploreSimilar ? (
          <div className="mt-8 border-t border-white/10 pt-6 text-start">
            <h2 className="text-sm font-bold text-[#F5F7F4] mb-3">
              {copy.exploreSimilarLabel}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {realAlternatives.slice(0, 6).map((item) => {
                const itemTitle = tText(item.title, language);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onOpenSimilarMovie?.(item)}
                    className="group flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#111713] p-2 text-start transition-colors hover:border-[#70E000]/55 cursor-pointer"
                  >
                    <div className="h-14 w-10 shrink-0 overflow-hidden rounded-lg bg-[#080B09]">
                      <MediaImage
                        src={item.poster}
                        alt={itemTitle}
                        titleFallback={itemTitle}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-[#F5F7F4] group-hover:text-[#70E000]">
                        {itemTitle}
                      </p>
                      <p className="mt-0.5 text-[11px] font-mono-tabular text-[#A0AAA2]">
                        {item.year}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : undefined
      }
      className={className}
    />
  );

  if (variant === 'page') {
    return (
      <div className="w-full min-h-[calc(100vh-5rem)] px-4 sm:px-6 lg:px-10 py-10 sm:py-16 flex items-center justify-center bg-[#080B09]">
        {stage}
      </div>
    );
  }

  return stage;
};

export interface FenzoInvalidContentPageProps {
  language?: Language;
  requestedSlug?: string;
  title?: string;
  description?: string;
  fullHeight?: boolean;
  onBackToSearch?: () => void;
  onBackToHome?: () => void;
  className?: string;
}

/**
 * Full-content-area page for invalid or removed movie/series links.
 * Lives inside <main> so the Navbar remains visible and functional.
 */
export const FenzoInvalidContentPage: React.FC<FenzoInvalidContentPageProps> = ({
  language = 'en',
  requestedSlug,
  title,
  description,
  fullHeight = true,
  onBackToSearch,
  onBackToHome,
  className = '',
}) => {
  return (
    <div
      className={`w-full px-4 sm:px-6 lg:px-10 py-10 sm:py-16 flex items-center justify-center bg-[#080B09] ${
        fullHeight ? 'min-h-[calc(100vh-5rem)]' : ''
      } ${className}`}
    >
      <FenzoContentNotFound
        language={language}
        variant="page"
        mode="invalid_page"
        requestedSlug={requestedSlug}
        title={title}
        description={description}
        onBackToSearch={onBackToSearch}
        onBackToHome={onBackToHome}
      />
    </div>
  );
};
