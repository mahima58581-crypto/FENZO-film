import React from 'react';
import { GENRE_LABELS } from '../../../i18n/translations';
import { Language, MediaItem, tText } from '../../../types/streaming';
import { AppIcon } from '../../../components/icons';
import { MediaImage } from '../../../components/MediaImage';
import { PosterCard } from '../../../components/PosterCard';
import { AgeRatingBadge } from '../../content-rating/components/AgeRatingBadge';
import { RatingSystemId } from '../../content-rating/models/contentRatingModel';
import { EnrichedDiscoveryItem } from '../../categories/models/categoryModel';
import { UserSearchIntent } from '../../fenzo-ai/engine/intentAnalyzer';
import {
  MOOD_LABELS,
  STORY_CHARACTERISTIC_LABELS,
} from '../../recommendations/utils/metadataNormalizer';
import { AiDiscoveryTurn } from '../hooks/useFenzoSearch';
import { DiscoveryLayoutMode, SearchResultItem } from '../models/searchModel';
import { SEARCH_DISCOVERY_COPY } from '../utils/searchCopy';
import { SearchEmptyState } from './SearchEmptyState';
import { SearchSkeleton } from './SearchSkeleton';
import { FenzoServerError } from '../../../components/errors';

interface SearchResultsProps {
  language: Language;
  ratingSystem: RatingSystemId;
  searchMode: 'catalog' | 'ai';
  isEmptyCatalog: boolean;
  isLoading: boolean;
  searchError: string | null;
  searchErrorStatus?: number | null;
  queryText?: string;
  totalCount: number;
  visibleResults: SearchResultItem[];
  hasMoreResults: boolean;
  aiTurn: AiDiscoveryTurn | null;
  watchlist: string[];
  layoutMode: DiscoveryLayoutMode;
  activeFiltersCount: number;
  onLoadMore: () => void;
  onClearSearch: () => void;
  onResetFilters: () => void;
  onRetrySearch: () => void;
  onRefineAiIntent: (patch: Partial<UserSearchIntent>) => void;
  onApplyAiToCatalog: () => void;
  onBackToSearch?: () => void;
  onBackToHome?: () => void;
  onOpenDetails: (item: MediaItem) => void;
  onPlay: (item: MediaItem) => void;
  onToggleWatchlist: (id: string) => void;
}

export const SearchResults: React.FC<SearchResultsProps> = ({
  language,
  ratingSystem,
  searchMode,
  isEmptyCatalog,
  isLoading,
  searchError,
  searchErrorStatus = null,
  queryText = '',
  totalCount,
  visibleResults,
  hasMoreResults,
  aiTurn,
  watchlist,
  layoutMode,
  activeFiltersCount,
  onLoadMore,
  onClearSearch,
  onResetFilters,
  onRetrySearch,
  onRefineAiIntent,
  onApplyAiToCatalog,
  onBackToSearch,
  onBackToHome,
  onOpenDetails,
  onPlay,
  onToggleWatchlist,
}) => {
  const copy = SEARCH_DISCOVERY_COPY[language].results;
  const heroCopy = SEARCH_DISCOVERY_COPY[language].hero;
  const aiCopy = SEARCH_DISCOVERY_COPY[language].ai;
  const filterCopy = SEARCH_DISCOVERY_COPY[language].filters;

  const isAiMode = searchMode === 'ai';
  const latestIntent = isAiMode ? aiTurn?.result.intent ?? null : null;

  const effectiveResults: Array<{
    item: MediaItem;
    subtitleNote?: string;
  }> = isAiMode
    ? (aiTurn?.result.matches ?? []).map((match) => ({
        item: match.movie,
        subtitleNote:
          match.reasons.length > 0
            ? match.reasons.map((r) => tText(r, language)).join(' · ')
            : undefined,
      }))
    : visibleResults.map((entry) => ({
        item: entry.item,
        subtitleNote:
          entry.matchedFields.length > 0
            ? entry.matchedFields.map((f) => tText(f, language)).join(' · ')
            : undefined,
      }));

  const effectiveTotalCount = isAiMode
    ? aiTurn?.result.matches.length ?? 0
    : totalCount;

  const intentTokens: Array<{
    id: string;
    label: string;
    onRemove: () => void;
  }> = [];

  if (latestIntent) {
    if (latestIntent.contentType) {
      intentTokens.push({
        id: 'type',
        label:
          latestIntent.contentType === 'movie'
            ? filterCopy.moviesOnly
            : filterCopy.seriesOnly,
        onRemove: () => onRefineAiIntent({ contentType: null }),
      });
    }
    for (const g of latestIntent.genres) {
      intentTokens.push({
        id: `genre-${g}`,
        label: GENRE_LABELS[g][language],
        onRemove: () =>
          onRefineAiIntent({ genres: latestIntent.genres.filter((x) => x !== g) }),
      });
    }
    for (const eg of latestIntent.excludedGenres) {
      intentTokens.push({
        id: `excl-${eg}`,
        label: `${aiCopy.excludedPrefix}: ${GENRE_LABELS[eg][language]}`,
        onRemove: () =>
          onRefineAiIntent({
            excludedGenres: latestIntent.excludedGenres.filter((x) => x !== eg),
          }),
      });
    }
    for (const m of latestIntent.moods) {
      intentTokens.push({
        id: `mood-${m}`,
        label: tText(MOOD_LABELS[m], language),
        onRemove: () =>
          onRefineAiIntent({ moods: latestIntent.moods.filter((x) => x !== m) }),
      });
    }
    for (const s of latestIntent.storyCharacteristics) {
      intentTokens.push({
        id: `story-${s}`,
        label: tText(STORY_CHARACTERISTIC_LABELS[s], language),
        onRemove: () =>
          onRefineAiIntent({
            storyCharacteristics: latestIntent.storyCharacteristics.filter(
              (x) => x !== s
            ),
          }),
      });
    }
    for (const d of latestIntent.directors) {
      intentTokens.push({
        id: `dir-${d}`,
        label: d,
        onRemove: () =>
          onRefineAiIntent({
            directors: latestIntent.directors.filter((x) => x !== d),
          }),
      });
    }
    for (const a of latestIntent.actors) {
      intentTokens.push({
        id: `act-${a}`,
        label: a,
        onRemove: () =>
          onRefineAiIntent({ actors: latestIntent.actors.filter((x) => x !== a) }),
      });
    }
    if (latestIntent.releaseYear !== null) {
      intentTokens.push({
        id: 'year',
        label: String(latestIntent.releaseYear),
        onRemove: () => onRefineAiIntent({ releaseYear: null }),
      });
    }
    for (const sim of latestIntent.similarTo) {
      intentTokens.push({
        id: `sim-${sim}`,
        label: `${aiCopy.similarPrefix}: ${sim}`,
        onRemove: () =>
          onRefineAiIntent({
            similarTo: latestIntent.similarTo.filter((x) => x !== sim),
            similarHintGenres: [],
            similarHintMoods: [],
            similarHintCharacteristics: [],
          }),
      });
    }
  }

  const renderListCard = (item: MediaItem, subtitleNote?: string) => {
    const title = tText(item.title, language);
    const tagline = tText(item.tagline, language);
    const inWatchlist = watchlist.includes(item.id);
    const genresStr = item.genres
      .slice(0, 3)
      .map((g) => GENRE_LABELS[g][language])
      .join(' · ');

    const durationMinutes =
      (item as EnrichedDiscoveryItem).durationMinutes ?? item.durationMinutes ?? 0;

    return (
      <article
        key={item.id}
        className="group relative flex flex-col sm:flex-row sm:items-center gap-4 overflow-hidden rounded-2xl border border-[#111412]/10 dark:border-white/[0.09] bg-white/90 dark:bg-[#0E1410]/90 p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#70E000]/50 hover:shadow-[0_20px_44px_-22px_rgba(0,0,0,0.48)]"
      >
        <button
          type="button"
          onClick={() => onOpenDetails(item)}
          className="relative h-32 sm:h-24 w-full sm:w-44 shrink-0 overflow-hidden rounded-xl bg-[#F4F6F5] dark:bg-[#080B09] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#70E000]"
        >
          <MediaImage
            src={item.backdrop || item.poster}
            alt={title}
            titleFallback={title}
            className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-108"
          />
        </button>

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <button
              type="button"
              onClick={() => onOpenDetails(item)}
              className="text-start text-base font-semibold text-[#141815] dark:text-[#F5F7F4] hover:text-[#2D6200] dark:hover:text-[#70E000] transition-colors cursor-pointer"
            >
              {title}
            </button>
            <AgeRatingBadge
              rawRating={item.rating}
              systemId={ratingSystem}
              language={language}
              variant="card"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-[#555E58] dark:text-[#A0AAA2]">
            {item.imdbScore && (
              <>
                <span className="inline-flex items-center gap-1 font-mono-tabular font-semibold text-[#141815] dark:text-[#F5F7F4]">
                  <AppIcon
                    name="media.rating"
                    size={13}
                    filled
                    className="text-[#2D6200] dark:text-[#70E000]"
                  />
                  {item.imdbScore}
                </span>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span className="font-mono-tabular">{item.year}</span>
            {durationMinutes > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">
                  {durationMinutes} {copy.minutesUnit}
                </span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span>{genresStr}</span>
          </div>

          <p className="text-xs text-[#555E58] dark:text-[#A0AAA2] line-clamp-1">
            {subtitleNote ? (
              <span className="text-[#2D6200] dark:text-[#70E000]">{subtitleNote}</span>
            ) : (
              tagline
            )}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onPlay(item)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#70E000] px-3.5 text-xs font-semibold text-[#080B09] hover:bg-[#82EB14] transition-colors cursor-pointer whitespace-nowrap"
          >
            <AppIcon name="media.play" size={13} filled />
            <span>{copy.playLabel}</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenDetails(item)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#111412]/10 dark:border-white/[0.08] px-3 text-xs font-medium text-[#141815] dark:text-[#F5F7F4] hover:border-white/[0.18] transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>{copy.detailsLabel}</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleWatchlist(item.id)}
            aria-label="Toggle watchlist"
            aria-pressed={inWatchlist}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
              inWatchlist
                ? 'border-[#70E000]/45 bg-[#70E000]/12 text-[#2D6200] dark:text-[#70E000]'
                : 'border-[#111412]/10 dark:border-white/[0.08] text-[#555E58] dark:text-[#A0AAA2] hover:text-[#141815] dark:hover:text-[#F5F7F4]'
            }`}
          >
            {inWatchlist ? (
              <AppIcon name="ui.check" size={14} />
            ) : (
              <AppIcon name="media.watchlist" size={14} />
            )}
          </button>
        </div>
      </article>
    );
  };

  const activeHeading = isAiMode ? aiCopy.kicker : copy.heading;
  const activeQueryDisplay = (isAiMode ? aiTurn?.prompt : queryText)?.trim() ?? '';

  return (
    <section
      id="fenzo-search-results-anchor"
      aria-labelledby="fenzo-search-results-heading"
      className="space-y-5 scroll-mt-24"
    >
      {/* Unified Search Results Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#111412]/10 dark:border-white/[0.08]">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h2
            id="fenzo-search-results-heading"
            className="text-xl sm:text-2xl font-bold tracking-tight text-[#141815] dark:text-[#F5F7F4]"
          >
            {activeHeading}
          </h2>

          {!isLoading && !searchError && !isEmptyCatalog && effectiveTotalCount > 0 && (
            <span className="font-mono-tabular text-xs font-semibold text-[#2D6200] dark:text-[#70E000]">
              {effectiveTotalCount}{' '}
              {effectiveTotalCount === 1 ? copy.countSingular : copy.countPlural}
            </span>
          )}

          {activeQueryDisplay && (
            <span className="text-xs text-[#555E58] dark:text-[#A0AAA2] truncate max-w-[260px] sm:max-w-md">
              “{activeQueryDisplay}”
            </span>
          )}
        </div>

        {(activeQueryDisplay || activeFiltersCount > 0 || isAiMode) && (
          <button
            type="button"
            onClick={onClearSearch}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#111412]/10 dark:border-white/[0.08] px-3 text-xs font-medium text-[#555E58] dark:text-[#A0AAA2] hover:text-[#141815] dark:hover:text-[#F5F7F4] hover:border-white/[0.16] transition-colors cursor-pointer"
          >
            <AppIcon name="ui.close" size={12} />
            <span>{heroCopy.clearSearch}</span>
          </button>
        )}
      </div>

      {/* Extracted Intent Refinement Row (when AI Story Discovery is active) */}
      {isAiMode && !isLoading && !searchError && intentTokens.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-[#111412]/10 dark:border-white/[0.08] bg-white/80 dark:bg-[#111713] px-3.5 py-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-[#555E58] dark:text-[#A0AAA2]">
              {aiCopy.extractedIntentLabel}:
            </span>
            {intentTokens.map((token) => (
              <button
                key={token.id}
                type="button"
                onClick={token.onRemove}
                className="inline-flex h-7 items-center gap-1 rounded-lg border border-[#70E000]/35 bg-[#70E000]/10 px-2.5 text-xs font-medium text-[#2D6200] dark:text-[#70E000] hover:bg-[#70E000]/18 transition-colors cursor-pointer"
              >
                <span>{token.label}</span>
                <AppIcon name="ui.close" size={11} />
              </button>
            ))}
          </div>

          {!isEmptyCatalog && (
            <button
              type="button"
              onClick={onApplyAiToCatalog}
              className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-[#111412]/10 dark:border-white/[0.08] px-2.5 text-xs font-medium text-[#141815] dark:text-[#F5F7F4] hover:border-[#70E000]/45 transition-colors cursor-pointer whitespace-nowrap"
            >
              <AppIcon name="ui.filter" size={12} />
              <span>{aiCopy.applyToGridButton}</span>
            </button>
          )}
        </div>
      )}

      {/* State Machine: Empty Catalog -> Server Error -> Skeleton -> Zero Results -> Results Grid */}
      {isEmptyCatalog ? (
        <SearchEmptyState language={language} variant="empty-catalog" />
      ) : searchError ? (
        <FenzoServerError
          variant="section"
          language={language}
          error={searchError}
          statusCode={searchErrorStatus}
          onRetry={onRetrySearch}
          onBackToHome={onBackToHome}
        />
      ) : isLoading ? (
        <SearchSkeleton
          layoutMode={layoutMode}
          count={layoutMode === 'list' ? 4 : 10}
          showPagination={false}
          statusLabel={copy.loadingLabel}
        />
      ) : effectiveResults.length === 0 ? (
        <SearchEmptyState
          language={language}
          variant="no-results"
          queryText={activeQueryDisplay}
          hasActiveFilters={!isAiMode && activeFiltersCount > 0}
          onBackToSearch={onBackToSearch}
          onBackToHome={onBackToHome}
          onResetFilters={!isAiMode && activeFiltersCount > 0 ? onResetFilters : undefined}
        />
      ) : (
        <div className="space-y-6">
          {layoutMode === 'grid' ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-5">
              {effectiveResults.map((entry) => (
                <div key={entry.item.id} className="space-y-1.5 min-w-0">
                  <PosterCard
                    item={entry.item}
                    language={language}
                    ratingSystem={ratingSystem}
                    fluid
                    isInWatchlist={watchlist.includes(entry.item.id)}
                    onOpenDetails={onOpenDetails}
                    onPlay={onPlay}
                    onToggleWatchlist={onToggleWatchlist}
                  />
                  {entry.subtitleNote && (
                    <p className="text-[11px] text-[#2D6200] dark:text-[#70E000] truncate">
                      {entry.subtitleNote}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {effectiveResults.map((entry) =>
                renderListCard(entry.item, entry.subtitleNote)
              )}
            </div>
          )}

          {!isAiMode && hasMoreResults && (
            <div className="flex justify-center pt-4">
              <button
                type="button"
                onClick={onLoadMore}
                className="inline-flex h-11 items-center justify-center rounded-xl border border-[#111412]/12 dark:border-white/[0.12] bg-white/90 dark:bg-[#0E1410] px-7 text-xs sm:text-sm font-bold text-[#101114] dark:text-[#F5F7F4] hover:border-[#70E000]/55 hover:text-[#2D6200] dark:hover:text-[#70E000] hover:-translate-y-0.5 transition-all cursor-pointer"
              >
                {copy.loadMore}
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
