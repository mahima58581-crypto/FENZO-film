import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { AppIcon } from '../../../components/icons';
import { ALL_GENRES } from '../../../data/catalog';
import { GENRE_LABELS } from '../../../i18n/translations';
import { GenreId, Language, MediaItem, tText } from '../../../types/streaming';
import { UserTasteProfileModel } from '../models/recommendationModel';
import { RECOMMENDATIONS_COPY } from '../utils/recommendationsCopy';

interface UserTasteProfileCardProps {
  language: Language;
  profile: UserTasteProfileModel;
  explicitFavoriteGenres: GenreId[];
  catalog: MediaItem[];
  onToggleGenre: (genreId: GenreId) => void;
  onToggleFavoriteMovie: (movieId: string) => void;
  onRemoveExclusion: (movieId: string) => void;
  onOpenDetails: (item: MediaItem) => void;
}

export const UserTasteProfileCard: React.FC<UserTasteProfileCardProps> = ({
  language,
  profile,
  explicitFavoriteGenres,
  catalog,
  onToggleGenre,
  onToggleFavoriteMovie,
  onRemoveExclusion,
  onOpenDetails,
}) => {
  const copy = RECOMMENDATIONS_COPY[language].profile;
  const actionsCopy = RECOMMENDATIONS_COPY[language].actions;
  const prefersReducedMotion = useReducedMotion();

  const findMedia = (id: string) => catalog.find((m) => m.id === id);

  return (
    <section
      aria-labelledby="user-taste-profile-title"
      className="fenzo-surface rounded-3xl p-6 sm:p-8 space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#9D9FA8]/22 dark:border-[#9D9FA8]/20">
        <div>
          <h2
            id="user-taste-profile-title"
            className="text-lg sm:text-2xl font-bold text-[#101114] dark:text-[#F5F5F7]"
          >
            {copy.title}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[#191A1F]/80 dark:text-[#9D9FA8] max-w-2xl">
            {copy.subtitle}
          </p>
        </div>

        <div className="text-xs font-mono-tabular text-[#3E414A] dark:text-[#70E000] font-semibold shrink-0">
          {profile.signalCount} {copy.signalsCountLabel}
        </div>
      </div>

      {/* Interactive Favorite Genres selector */}
      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
          <h3 className="text-sm font-semibold text-[#101114] dark:text-[#F5F5F7]">
            {copy.preferredGenres}
          </h3>
          <span className="text-[11px] text-[#555E58] dark:text-[#9D9FA8]">
            {copy.manageGenresHint}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {ALL_GENRES.map((genreId) => {
            const isExplicit = explicitFavoriteGenres.includes(genreId);
            const ranked = profile.preferredGenres.find((g) => g.id === genreId);
            return (
              <button
                key={genreId}
                type="button"
                aria-pressed={isExplicit}
                onClick={() => onToggleGenre(genreId)}
                className={`fenzo-btn fenzo-btn-chip min-h-[36px] px-3 py-1.5 text-xs ${
                  isExplicit
                    ? 'is-active'
                    : ranked
                    ? 'border-[#9D9FA8]/60 text-[#101114] dark:text-[#70E000]'
                    : ''
                }`}
              >
                <span>{GENRE_LABELS[genreId][language]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {!profile.hasPreferences ? (
        <div className="rounded-2xl bg-[#F5F5F7] dark:bg-[#101114] p-6 ring-1 ring-[#9D9FA8]/25">
          <h3 className="text-sm font-semibold text-[#101114] dark:text-[#F5F5F7]">
            {copy.emptyTitle}
          </h3>
          <p className="mt-1 text-xs sm:text-sm text-[#191A1F]/80 dark:text-[#9D9FA8]">
            {copy.emptyBody}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Top Genre Affinities */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-[#3E414A] dark:text-[#70E000] uppercase tracking-wider">
              {copy.preferredGenres.split('(')[0].trim()}
            </h3>
            {profile.preferredGenres.length === 0 ? (
              <p className="text-xs text-[#555E58] dark:text-[#9D9FA8]">
                {copy.noDataInCategory}
              </p>
            ) : (
              <ul className="space-y-2.5">
                {profile.preferredGenres.slice(0, 5).map((entry) => (
                  <li key={entry.id}>
                    <div className="flex items-center justify-between text-xs text-[#101114] dark:text-[#F5F5F7]">
                      <span className="truncate">{tText(entry.label, language)}</span>
                      <span className="font-mono-tabular text-[#555E58] dark:text-[#9D9FA8]">
                        {Math.round(entry.strength * 100)}%
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#3E414A]/18 dark:bg-[#101114]">
                      <motion.div
                        initial={prefersReducedMotion ? false : { scaleX: 0 }}
                        animate={{ scaleX: entry.strength }}
                        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                        className="h-full w-full origin-left rtl:origin-right rounded-full bg-gradient-to-r from-[#9D9FA8] to-[#70E000]"
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Ratings Summary */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-[#3E414A] dark:text-[#70E000] uppercase tracking-wider">
              {copy.ratingsSummary}
            </h3>
            <div className="flex items-center gap-4 text-xs text-[#555E58] dark:text-[#9D9FA8] font-mono-tabular">
              <span className="inline-flex items-center gap-1 text-[#101114] dark:text-[#F5F5F7]">
                <AppIcon name="media.thumbsUp" size={14} className="text-[#3E414A] dark:text-[#70E000]" />
                {profile.positiveRatings.length} {copy.positiveRatings}
              </span>
              <span className="inline-flex items-center gap-1 text-[#101114] dark:text-[#F5F5F7]">
                <AppIcon name="media.dislike" size={14} tone="default" />
                {profile.negativeRatings.length} {copy.negativeRatings}
              </span>
            </div>

            {profile.positiveRatings.length === 0 && profile.negativeRatings.length === 0 ? (
              <p className="text-xs text-[#555E58] dark:text-[#9D9FA8]">
                {copy.noDataInCategory}
              </p>
            ) : (
              <ul className="space-y-1.5 text-xs">
                {[...profile.positiveRatings.slice(0, 3), ...profile.negativeRatings.slice(0, 2)].map(
                  (r) => {
                    const m = findMedia(r.movieId);
                    if (!m) return null;
                    return (
                      <li key={r.movieId} className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenDetails(m)}
                          className="truncate text-[#101114] dark:text-[#F5F5F7] hover:text-[#3E414A] dark:hover:text-[#70E000] text-start cursor-pointer"
                        >
                          {tText(m.title, language)}
                        </button>
                        <span className="inline-flex items-center gap-1 font-mono-tabular text-[#3E414A] dark:text-[#70E000] shrink-0">
                          <AppIcon name="media.rating" size={12} filled />
                          {r.score}/10
                        </span>
                      </li>
                    );
                  }
                )}
              </ul>
            )}
          </div>

          {/* Preferred Actors & Directors */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-[#3E414A] dark:text-[#70E000] uppercase tracking-wider">
              {copy.preferredDirectors} &amp; {copy.preferredActors}
            </h3>
            {profile.preferredDirectors.length === 0 && profile.preferredActors.length === 0 ? (
              <p className="text-xs text-[#555E58] dark:text-[#9D9FA8]">
                {copy.noDataInCategory}
              </p>
            ) : (
              <div className="space-y-2 text-xs text-[#555E58] dark:text-[#9D9FA8]">
                {profile.preferredDirectors.slice(0, 2).map((d) => (
                  <p key={d.id} className="truncate">
                    <span className="text-[#555E58] dark:text-[#9D9FA8]">Director · </span>
                    <span className="font-medium text-[#101114] dark:text-[#F5F5F7]">
                      {tText(d.label, language)}
                    </span>
                  </p>
                ))}
                {profile.preferredActors.slice(0, 3).map((a) => (
                  <p key={a.id} className="truncate">
                    <span className="text-[#555E58] dark:text-[#9D9FA8]">Cast · </span>
                    <span className="font-medium text-[#101114] dark:text-[#F5F5F7]">
                      {tText(a.label, language)}
                    </span>
                  </p>
                ))}
              </div>
            )}
          </div>

          {/* Watch Activity & Story Themes */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-[#3E414A] dark:text-[#70E000] uppercase tracking-wider">
              {copy.watchHistoryStats}
            </h3>
            <div className="flex items-center gap-3 text-xs font-mono-tabular text-[#101114] dark:text-[#F5F5F7]">
              <span>
                {profile.completedMovieIds.length} {copy.completedLabel}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {profile.partiallyWatchedIds.length} {copy.inProgressLabel}
              </span>
            </div>

            {profile.preferredThemes.length > 0 && (
              <div className="pt-1">
                <p className="text-[11px] text-[#555E58] dark:text-[#9D9FA8] mb-1">
                  {copy.storyThemesAndMoods}
                </p>
                <p className="text-xs text-[#101114] dark:text-[#F5F5F7] leading-relaxed">
                  {profile.preferredThemes
                    .slice(0, 3)
                    .map((t) => tText(t.label, language))
                    .join(' · ')}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Favorite Movies & Exclusions Footer */}
      {(profile.favoriteMovieIds.length > 0 || profile.excludedMovieIds.length > 0) && (
        <div className="pt-4 border-t border-[#9D9FA8]/22 dark:border-[#9D9FA8]/20 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {profile.favoriteMovieIds.length > 0 && (
            <div>
              <h3 className="font-semibold text-[#101114] dark:text-[#F5F5F7] mb-2">
                {copy.favoriteMovies}
              </h3>
              <div className="flex flex-wrap gap-2">
                {profile.favoriteMovieIds.map((id) => {
                  const m = findMedia(id);
                  if (!m) return null;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onToggleFavoriteMovie(id)}
                      className="fenzo-btn fenzo-btn-chip is-active min-h-[32px] px-3 py-1 text-xs"
                    >
                      <span>{tText(m.title, language)}</span>
                      <AppIcon name="ui.close" size={12} />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {profile.excludedMovieIds.length > 0 && (
            <div>
              <h3 className="font-semibold text-[#101114] dark:text-[#F5F5F7] mb-2">
                {copy.excludedSection}
              </h3>
              <div className="flex flex-wrap gap-2">
                {profile.excludedMovieIds.map((id) => {
                  const m = findMedia(id);
                  if (!m) return null;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onRemoveExclusion(id)}
                      className="fenzo-btn fenzo-btn-chip min-h-[32px] px-3 py-1 text-xs"
                    >
                      <AppIcon name="ui.reset" size={12} />
                      <span>
                        {tText(m.title, language)} · {actionsCopy.restoreExcluded}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      <p className="text-[11px] text-[#555E58] dark:text-[#9D9FA8]">{copy.localNote}</p>
    </section>
  );
};
