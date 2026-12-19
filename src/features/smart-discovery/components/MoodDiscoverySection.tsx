import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Language, MediaItem, tText } from '../../../types/streaming';
import { GENRE_LABELS } from '../../../i18n/translations';
import { MediaImage } from '../../../components/MediaImage';
import { DISCOVERY_COPY } from '../data/copy';
import { MOOD_DEFINITIONS } from '../data/moods';
import { MoodId, ScoredRecommendation, UserTasteProfile } from '../types';
import { DiscoveryMovieCard } from './DiscoveryMovieCard';
import { MagneticButton } from '../../../components/ui/MagneticButton';

interface MoodDiscoverySectionProps {
  language: Language;
  selectedMood: MoodId;
  moodFilter: 'all' | 'movie' | 'series';
  results: ScoredRecommendation[];
  watchlist: string[];
  profile: UserTasteProfile;
  onSelectMood: (moodId: MoodId) => void;
  onChangeFilter: (filter: 'all' | 'movie' | 'series') => void;
  onOpenDetails: (item: MediaItem) => void;
  onPlay: (item: MediaItem) => void;
  onToggleWatchlist: (id: string) => void;
  onLike: (id: string) => void;
  onDislike: (id: string) => void;
  onMarkWatched: (id: string) => void;
  onNotInterested: (id: string) => void;
  onShowSimilar: (item: MediaItem) => void;
}

export const MoodDiscoverySection: React.FC<MoodDiscoverySectionProps> = ({
  language,
  selectedMood,
  moodFilter,
  results,
  watchlist,
  profile,
  onSelectMood,
  onChangeFilter,
  onOpenDetails,
  onPlay,
  onToggleWatchlist,
  onLike,
  onDislike,
  onMarkWatched,
  onNotInterested,
  onShowSimilar,
}) => {
  const copy = DISCOVERY_COPY[language].moods;
  const prefersReducedMotion = useReducedMotion();
  const activeMoodDef =
    MOOD_DEFINITIONS.find((m) => m.id === selectedMood) ?? MOOD_DEFINITIONS[0];

  return (
    <section
      id="fenzo-mood-discovery"
      aria-labelledby="mood-discovery-heading"
      className="py-12 sm:py-16 bg-[#F5F5F7] dark:bg-[#101114] border-y border-[#9D9FA8]/22 dark:border-[#9D9FA8]/20 scroll-mt-24"
    >
      <div className="fenzo-shell">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#3E414A] dark:text-[#70E000]">
              {copy.kicker}
            </p>
            <h2
              id="mood-discovery-heading"
              className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#101114] dark:text-[#F5F5F7]"
            >
              {copy.title}
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-[#191A1F]/80 dark:text-[#9D9FA8] leading-relaxed">
              {copy.subtitle}
            </p>
          </div>

          {/* Refinement Filter Bar */}
          <div
            className="inline-flex items-center gap-1 rounded-[6px] bg-white dark:bg-[#191A1F] p-1 border border-[#9D9FA8]/30 self-start md:self-auto"
            role="group"
            aria-label="Mood refinement filter"
          >
            {(
              [
                { id: 'all', label: copy.refineAll },
                { id: 'movie', label: copy.refineMovies },
                { id: 'series', label: copy.refineSeries },
              ] as const
            ).map((opt) => (
              <MagneticButton
                key={opt.id}
                variant="custom"
                magneticStrength="subtle"
                maxOffset={3}
                type="button"
                aria-pressed={moodFilter === opt.id}
                onClick={() => onChangeFilter(opt.id)}
                className={`fenzo-btn fenzo-btn-chip min-h-[38px] px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap ${
                  moodFilter === opt.id ? 'is-active' : ''
                }`}
              >
                {opt.label}
              </MagneticButton>
            ))}
          </div>
        </div>

        {/* 8 Interactive Mood Cards */}
        <div className="mt-7 grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-4">
          {MOOD_DEFINITIONS.map((mood) => {
            const isSelected = mood.id === selectedMood;
            return (
              <motion.button
                key={mood.id}
                type="button"
                onClick={() => onSelectMood(mood.id)}
                whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                transition={{ duration: 0.18 }}
                aria-pressed={isSelected}
                className={`group relative overflow-hidden rounded-2xl aspect-[16/10] sm:aspect-[16/9] text-start cursor-pointer transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D9FA8] ${
                  isSelected
                    ? 'ring-2 ring-[#70E000] shadow-[0_16px_36px_-12px_rgba(157,159,168,0.45)]'
                    : 'ring-1 ring-[#9D9FA8]/28 hover:ring-[#9D9FA8]'
                }`}
              >
                <MediaImage
                  src={mood.artwork}
                  alt={tText(mood.title, language)}
                  className="absolute inset-0 h-full w-full transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className={`absolute inset-0 transition-opacity ${
                    isSelected
                      ? 'bg-gradient-to-t from-[#101114] via-white/72 dark:via-[#191A1F]/72 to-[#3E414A]/28'
                      : 'bg-gradient-to-t from-[#101114]/95 via-white/72 dark:via-[#191A1F]/72 to-[#F4F6F5]/45 dark:to-[#101114]/45'
                  }`}
                />
                <div className="relative flex h-full flex-col justify-end p-3.5 sm:p-4">
                  <span
                    className={`text-xs sm:text-sm font-bold leading-snug ${
                      isSelected ? 'text-[#2D6200] dark:text-[#70E000]' : 'text-[#141815] dark:text-[#F5F5F7]'
                    }`}
                  >
                    {tText(mood.title, language)}
                  </span>
                  <span className="mt-1 text-[11px] text-[#555E58] dark:text-[#9D9FA8] truncate">
                    {mood.genres
                      .slice(0, 2)
                      .map((g) => GENRE_LABELS[g][language])
                      .join(' · ')}
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Selected Mood Ranked Results */}
        <div className="mt-9 pt-7 border-t border-[#9D9FA8]/22 dark:border-[#9D9FA8]/20">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-[#101114] dark:text-[#F5F5F7]">
                {copy.resultsForPrefix}{' '}
                <span className="text-[#3E414A] dark:text-[#70E000]">
                  {tText(activeMoodDef.title, language)}
                </span>
              </h3>
              <p className="mt-0.5 text-xs text-[#555E58] dark:text-[#9D9FA8]">
                {tText(activeMoodDef.subtitle, language)}
              </p>
            </div>
            <span className="text-xs font-mono-tabular text-[#555E58] dark:text-[#9D9FA8]">
              {results.length} {results.length === 1 ? 'title' : 'titles'}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-5">
            {results.map((rec) => (
              <DiscoveryMovieCard
                key={`${selectedMood}-${rec.movie.id}`}
                recommendation={rec}
                language={language}
                fluid
                isInWatchlist={watchlist.includes(rec.movie.id)}
                isLiked={profile.likedMovieIds.includes(rec.movie.id)}
                isDisliked={profile.dislikedMovieIds.includes(rec.movie.id)}
                isCompleted={profile.completedMovieIds.includes(rec.movie.id)}
                onOpenDetails={onOpenDetails}
                onPlay={onPlay}
                onToggleWatchlist={onToggleWatchlist}
                onLike={onLike}
                onDislike={onDislike}
                onMarkWatched={onMarkWatched}
                onNotInterested={onNotInterested}
                onShowSimilar={onShowSimilar}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
