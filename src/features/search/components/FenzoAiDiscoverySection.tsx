import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { GENRE_LABELS } from '../../../i18n/translations';
import { Language, MediaItem, tText } from '../../../types/streaming';
import { AppIcon } from '../../../components/icons';
import { MediaImage } from '../../../components/MediaImage';
import { ShimmerEffect, SkeletonBase } from '../../../components/Skeleton';
import { RatingSystemId } from '../../content-rating/models/contentRatingModel';
import { AgeRatingBadge } from '../../content-rating/components/AgeRatingBadge';
import { UserSearchIntent } from '../../fenzo-ai/engine/intentAnalyzer';
import {
  MOOD_LABELS,
  STORY_CHARACTERISTIC_LABELS,
} from '../../recommendations/utils/metadataNormalizer';
import { AiDiscoveryTurn } from '../hooks/useFenzoSearch';
import { SEARCH_DISCOVERY_COPY } from '../utils/searchCopy';
import { MagneticButton } from '../../../components/ui/MagneticButton';

interface FenzoAiDiscoverySectionProps {
  language: Language;
  ratingSystem: RatingSystemId;
  promptInput: string;
  isLoading: boolean;
  isEmptyCatalog: boolean;
  turns: AiDiscoveryTurn[];
  watchlist: string[];
  onChangePrompt: (value: string) => void;
  onSubmitPrompt: (prompt?: string) => void;
  onRefineIntent: (patch: Partial<UserSearchIntent>) => void;
  onApplyToMainCatalog: () => void;
  onResetSession: () => void;
  onOpenDetails: (item: MediaItem) => void;
  onPlay: (item: MediaItem) => void;
  onToggleWatchlist: (id: string) => void;
}

export const FenzoAiDiscoverySection: React.FC<FenzoAiDiscoverySectionProps> = ({
  language,
  ratingSystem,
  promptInput,
  isLoading,
  isEmptyCatalog,
  turns,
  watchlist,
  onChangePrompt,
  onSubmitPrompt,
  onRefineIntent,
  onApplyToMainCatalog,
  onResetSession,
  onOpenDetails,
  onPlay,
  onToggleWatchlist,
}) => {
  const copy = SEARCH_DISCOVERY_COPY[language].ai;
  const rCopy = SEARCH_DISCOVERY_COPY[language].results;
  const prefersReducedMotion = useReducedMotion();

  const latestTurn = turns.length > 0 ? turns[turns.length - 1] : null;
  const latestIntent = latestTurn?.result.intent ?? null;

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
            ? SEARCH_DISCOVERY_COPY[language].filters.moviesOnly
            : SEARCH_DISCOVERY_COPY[language].filters.seriesOnly,
        onRemove: () => onRefineIntent({ contentType: null }),
      });
    }
    for (const g of latestIntent.genres) {
      intentTokens.push({
        id: `genre-${g}`,
        label: GENRE_LABELS[g][language],
        onRemove: () =>
          onRefineIntent({ genres: latestIntent.genres.filter((x) => x !== g) }),
      });
    }
    for (const eg of latestIntent.excludedGenres) {
      intentTokens.push({
        id: `excl-${eg}`,
        label: `${copy.excludedPrefix}: ${GENRE_LABELS[eg][language]}`,
        onRemove: () =>
          onRefineIntent({
            excludedGenres: latestIntent.excludedGenres.filter((x) => x !== eg),
          }),
      });
    }
    for (const m of latestIntent.moods) {
      intentTokens.push({
        id: `mood-${m}`,
        label: tText(MOOD_LABELS[m], language),
        onRemove: () =>
          onRefineIntent({ moods: latestIntent.moods.filter((x) => x !== m) }),
      });
    }
    for (const s of latestIntent.storyCharacteristics) {
      intentTokens.push({
        id: `story-${s}`,
        label: tText(STORY_CHARACTERISTIC_LABELS[s], language),
        onRemove: () =>
          onRefineIntent({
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
          onRefineIntent({
            directors: latestIntent.directors.filter((x) => x !== d),
          }),
      });
    }
    for (const a of latestIntent.actors) {
      intentTokens.push({
        id: `act-${a}`,
        label: a,
        onRemove: () =>
          onRefineIntent({ actors: latestIntent.actors.filter((x) => x !== a) }),
      });
    }
    for (const l of latestIntent.languages) {
      intentTokens.push({
        id: `lang-${l}`,
        label: l,
        onRemove: () =>
          onRefineIntent({
            languages: latestIntent.languages.filter((x) => x !== l),
          }),
      });
    }
    for (const c of latestIntent.countries) {
      intentTokens.push({
        id: `country-${c}`,
        label: c,
        onRemove: () =>
          onRefineIntent({
            countries: latestIntent.countries.filter((x) => x !== c),
          }),
      });
    }
    if (latestIntent.releaseYear !== null) {
      intentTokens.push({
        id: 'year',
        label: String(latestIntent.releaseYear),
        onRemove: () => onRefineIntent({ releaseYear: null }),
      });
    }
    for (const sim of latestIntent.similarTo) {
      intentTokens.push({
        id: `sim-${sim}`,
        label: `${copy.similarPrefix}: ${sim}`,
        onRemove: () =>
          onRefineIntent({
            similarTo: latestIntent.similarTo.filter((x) => x !== sim),
            similarHintGenres: [],
            similarHintMoods: [],
            similarHintCharacteristics: [],
          }),
      });
    }
  }

  return (
    <section
      id="fenzo-ai-discovery-section"
      aria-labelledby="fenzo-ai-discovery-heading"
      className="relative overflow-hidden rounded-3xl border border-[#9D9FA8]/25 bg-gradient-to-br from-white dark:from-[#191A1F] via-[#F4F6F5] dark:via-[#101114] to-[#F4F6F5] dark:to-[#101114] p-6 sm:p-8 lg:p-10 text-[#141815] dark:text-[#F5F5F7] shadow-[0_28px_68px_-22px_rgba(16,17,20,0.94),inset_0_1px_0_rgba(245,245,247,0.12)] scroll-mt-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 end-0 h-64 w-64 rounded-full bg-[#3E414A]/20 blur-3xl"
      />

      <div className="relative z-10 space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#9D9FA8]/20 pb-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#2D6200] dark:text-[#70E000]">
              <AppIcon name="ui.ai" size="xs" className="shrink-0 text-[#2D6200] dark:text-[#70E000]" />
              <span>{copy.kicker}</span>
            </div>

            <h2
              id="fenzo-ai-discovery-heading"
              className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-[#141815] dark:text-[#F5F5F7]"
            >
              {copy.title}
            </h2>

            <p className="text-sm sm:text-base text-[#555E58] dark:text-[#9D9FA8] leading-relaxed">
              {copy.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-xs font-mono-tabular text-[#555E58] dark:text-[#9D9FA8]">
              {copy.prototypeBadge}
            </span>
            {turns.length > 0 && (
              <MagneticButton
                type="button"
                variant="custom"
                magneticStrength="subtle"
                onClick={onResetSession}
                className="fenzo-btn fenzo-btn-secondary fenzo-btn-on-dark min-h-[38px] px-3.5 text-xs font-semibold"
              >
                <AppIcon name="ui.reset" size={14} />
                <span>{copy.newSessionButton}</span>
              </MagneticButton>
            )}
          </div>
        </div>

        {/* Prompt Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmitPrompt();
          }}
          className="space-y-3"
        >
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={promptInput}
              onChange={(e) => onChangePrompt(e.target.value)}
              placeholder={copy.inputPlaceholder}
              aria-label={copy.editQueryLabel}
              className="h-13 flex-1 rounded-2xl bg-[#F4F6F5] dark:bg-[#101114] px-4 text-sm text-[#141815] dark:text-[#F5F5F7] placeholder:text-[#555E58] dark:placeholder:text-[#9D9FA8] ring-1 ring-[#9D9FA8]/30 focus:outline-none focus:ring-2 focus:ring-[#9D9FA8]"
            />
            <MagneticButton
              type="submit"
              variant="custom"
              magneticStrength="strong"
              disabled={isLoading || !promptInput.trim()}
              className={`fenzo-btn fenzo-btn-primary ${isLoading ? 'is-loading' : ''} h-13 px-6 text-sm`}
            >
              {isLoading ? (
                <AppIcon name="ui.loading" size="xs" className="animate-spin" />
              ) : (
                <AppIcon name="party.send" size="xs" />
              )}
              <span>{turns.length > 0 ? copy.refineButton : copy.submitButton}</span>
            </MagneticButton>
          </div>
        </form>

        {/* Example Discovery Prompts */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-[#555E58] dark:text-[#9D9FA8]">{copy.examplesLabel}</p>
          <div className="flex flex-wrap gap-2">
            {copy.examples.map((example) => (
              <MagneticButton
                key={example}
                type="button"
                variant="custom"
                magneticStrength="subtle"
                maxOffset={3}
                onClick={() => onSubmitPrompt(example)}
                className="fenzo-btn fenzo-btn-chip fenzo-btn-on-dark min-h-[38px] px-3.5 py-1.5 text-start text-xs !whitespace-normal"
              >
                {example}
              </MagneticButton>
            ))}
          </div>
        </div>

        {/* AI Loading Skeleton Preview */}
        {isLoading && (
          <div
            role="status"
            aria-busy="true"
            aria-live="polite"
            aria-label={SEARCH_DISCOVERY_COPY[language].results.loadingLabel}
            className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-[#9D9FA8]/20 pointer-events-none select-none"
          >
            {[1, 2].map((idx) => (
              <ShimmerEffect
                key={idx}
                onDark
                className="flex flex-col sm:flex-row gap-4 rounded-2xl p-4"
              >
                <SkeletonBase
                  rounded="md"
                  tone="on-dark"
                  stagger={idx as 1 | 2}
                  className="h-36 sm:h-32 w-24 shrink-0"
                />
                <div className="min-w-0 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-2">
                    <SkeletonBase rounded="sm" tone="on-dark" stagger={idx as 1 | 2} className="h-5 w-3/4" />
                    <SkeletonBase rounded="xs" tone="on-dark" stagger={idx as 1 | 2} className="h-3 w-1/2" />
                    <SkeletonBase rounded="xs" tone="on-dark" stagger={idx as 1 | 2} className="h-3 w-full" />
                  </div>
                  <div className="flex items-center gap-2">
                    <SkeletonBase rounded="md" tone="accent" className="h-9 w-24" />
                    <SkeletonBase rounded="md" tone="on-dark" stagger={2} className="h-9 w-20" />
                  </div>
                </div>
              </ShimmerEffect>
            ))}
          </div>
        )}

        {/* Conversational Results Reveal */}
        <AnimatePresence mode="wait">
          {!isLoading && latestTurn && (
            <motion.div
              key={latestTurn.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-5 pt-4 border-t border-[#9D9FA8]/20"
            >
              {/* Extracted Intent Criteria (Editable) */}
              {intentTokens.length > 0 && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-[#141815] dark:text-[#F5F5F7]">
                      {copy.extractedIntentLabel}:
                    </span>
                    {intentTokens.map((token) => (
                      <MagneticButton
                        key={token.id}
                        type="button"
                        variant="custom"
                        magneticStrength="subtle"
                        maxOffset={3}
                        onClick={token.onRemove}
                        className="fenzo-btn fenzo-btn-chip fenzo-btn-on-dark is-active min-h-[30px] px-2.5 text-xs font-medium"
                      >
                        <span>{token.label}</span>
                        <AppIcon name="ui.close" size={12} />
                      </MagneticButton>
                    ))}
                  </div>

                  {!isEmptyCatalog && (
                    <MagneticButton
                      type="button"
                      variant="custom"
                      magneticStrength="subtle"
                      onClick={onApplyToMainCatalog}
                      className="fenzo-btn fenzo-btn-secondary fenzo-btn-on-dark min-h-[36px] px-3.5 text-xs font-semibold whitespace-nowrap shrink-0"
                    >
                      <AppIcon name="ui.filter" size={14} />
                      <span>{copy.applyToGridButton}</span>
                    </MagneticButton>
                  )}
                </div>
              )}

              {isEmptyCatalog ? (
                <p className="rounded-2xl bg-[#F4F6F5]/85 dark:bg-[#101114]/85 p-5 text-sm text-[#555E58] dark:text-[#9D9FA8] ring-1 ring-[#9D9FA8]/25">
                  {copy.emptyCatalogText}
                </p>
              ) : latestTurn.result.matches.length === 0 ? (
                <p className="rounded-2xl bg-[#F4F6F5]/85 dark:bg-[#101114]/85 p-5 text-sm text-[#555E58] dark:text-[#9D9FA8] ring-1 ring-[#9D9FA8]/25">
                  {copy.noMatchesText}
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {latestTurn.result.matches.map((match) => {
                    const title = tText(match.movie.title, language);
                    const inWatchlist = watchlist.includes(match.movie.id);

                    return (
                      <article
                        key={match.movie.id}
                        className="flex flex-col sm:flex-row gap-4 rounded-2xl border border-[#9D9FA8]/25 bg-[#F4F6F5]/90 dark:bg-[#101114]/90 p-4 transition-colors hover:border-[#9D9FA8]"
                      >
                        <button
                          type="button"
                          onClick={() => onOpenDetails(match.movie)}
                          className="h-36 sm:h-32 w-24 shrink-0 overflow-hidden rounded-xl bg-white dark:bg-[#191A1F] ring-1 ring-[#9D9FA8]/25 cursor-pointer"
                        >
                          <MediaImage
                            src={match.movie.poster}
                            alt={title}
                            titleFallback={title}
                            className="h-full w-full object-cover"
                          />
                        </button>

                        <div className="min-w-0 flex-1 flex flex-col justify-between gap-3">
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => onOpenDetails(match.movie)}
                                className="text-start text-base font-bold text-[#141815] dark:text-[#F5F5F7] hover:text-[#2D6200] dark:hover:text-[#70E000] transition-colors cursor-pointer"
                              >
                                {title}
                              </button>
                              <AgeRatingBadge
                                rawRating={match.movie.rating}
                                systemId={ratingSystem}
                                language={language}
                                variant="card"
                              />
                            </div>

                            <div className="flex flex-wrap items-center gap-2 text-xs text-[#555E58] dark:text-[#9D9FA8]">
                              <span className="inline-flex items-center gap-1 font-mono-tabular font-semibold text-[#141815] dark:text-[#F5F5F7]">
                                <AppIcon name="media.rating" size={12} filled className="text-[#2D6200] dark:text-[#70E000]" />
                                {match.movie.imdbScore}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono-tabular">{match.movie.year}</span>
                              <span aria-hidden="true">·</span>
                              <span>
                                {match.movie.genres
                                  .slice(0, 2)
                                  .map((g) => GENRE_LABELS[g][language])
                                  .join(' / ')}
                              </span>
                            </div>

                            {match.reasons.length > 0 && (
                              <p className="text-xs text-[#141815]/90 dark:text-[#F5F5F7]/90 leading-relaxed">
                                <span className="text-[#555E58] dark:text-[#9D9FA8]">
                                  {copy.whyMatchedLabel}:{' '}
                                </span>
                                {match.reasons.map((r) => tText(r, language)).join(' · ')}
                              </p>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <MagneticButton
                              type="button"
                              variant="custom"
                              magneticStrength="medium"
                              onClick={() => onOpenDetails(match.movie)}
                              className="fenzo-btn fenzo-btn-play min-h-[36px] px-3.5 text-xs font-bold"
                            >
                              <AppIcon name="media.play" size={14} filled stateMotion="play" />
                              <span>{rCopy.playLabel}</span>
                            </MagneticButton>

                            <MagneticButton
                              type="button"
                              variant="custom"
                              magneticStrength="subtle"
                              onClick={() => onOpenDetails(match.movie)}
                              className="fenzo-btn fenzo-btn-secondary fenzo-btn-on-dark min-h-[36px] px-3 text-xs font-semibold"
                            >
                              <AppIcon name="media.info" size={14} />
                              <span>{rCopy.detailsLabel}</span>
                            </MagneticButton>

                            <MagneticButton
                              type="button"
                              variant="custom"
                              magneticStrength="subtle"
                              maxOffset={3}
                              onClick={() => onToggleWatchlist(match.movie.id)}
                              aria-label="Toggle watchlist"
                              aria-pressed={inWatchlist}
                              className={`fenzo-btn fenzo-btn-icon fenzo-btn-on-dark ${
                                inWatchlist ? 'fenzo-btn-icon-gold is-active' : ''
                              } h-[36px] w-[36px]`}
                            >
                              {inWatchlist ? (
                                <AppIcon name="ui.check" size="xs" />
                              ) : (
                                <AppIcon name="media.watchlist" size="xs" />
                              )}
                            </MagneticButton>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};
