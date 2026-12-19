import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { AppIcon } from '../../../../components/icons';
import { GENRE_LABELS } from '../../../../i18n/translations';
import { Language, MediaItem, tText } from '../../../../types/streaming';
import { MediaImage } from '../../../../components/MediaImage';
import { useInteractivePlanCard } from '../../../membership/components/plans/useInteractivePlanCard';
import { WATCH_PARTY_COPY } from '../../utils/watchPartyCopy';

interface MediaDiscoveryCardProps {
  item: MediaItem;
  language: Language;
  isSelected: boolean;
  onSelect: (item: MediaItem) => void;
}

const MediaDiscoveryCard: React.FC<MediaDiscoveryCardProps> = ({
  item,
  language,
  isSelected,
  onSelect,
}) => {
  const hubCopy = WATCH_PARTY_COPY[language].hub;
  const title = tText(item.title, language);
  const genreText = item.genres
    .slice(0, 2)
    .map((g) => GENRE_LABELS[g]?.[language] ?? g)
    .join(' · ');

  const { cardRef, canHoverDesktop, isHovered, glareX, glareY, rotateX, rotateY, bind } =
    useInteractivePlanCard({
      tiltStrength: 3.4,
      parallaxStrength: 4,
    });

  return (
    <div
      ref={cardRef}
      {...bind}
      style={
        canHoverDesktop
          ? {
              transform: `perspective(820px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
              transition: isHovered ? 'transform 80ms linear' : 'transform 300ms cubic-bezier(0.16, 1, 0.3, 1)',
            }
          : undefined
      }
      className="relative"
    >
      <button
        type="button"
        onClick={() => onSelect(item)}
        aria-pressed={isSelected}
        className={`group relative w-full overflow-hidden rounded-[13px] border text-start transition-all duration-200 cursor-pointer ${
          isSelected
            ? 'border-[#70E000] bg-white dark:bg-[#181C1E] shadow-[0_0_0_1px_rgba(112,224,0,0.45),0_18px_36px_-14px_rgba(112,224,0,0.28)]'
            : 'border-[#111412]/[0.09] dark:border-white/[0.09] bg-[#F4F6F5] dark:bg-[#111416] hover:border-[#70E000]/45'
        }`}
      >
        {/* Subtle cursor-following green light on desktop */}
        {canHoverDesktop && isHovered && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 opacity-75 transition-opacity"
            style={{
              background: `radial-gradient(240px circle at ${glareX}% ${glareY}%, rgba(112, 224, 0, 0.14), transparent 68%)`,
            }}
          />
        )}

        {/* Poster Frame */}
        <div className="relative aspect-[2/3] w-full overflow-hidden bg-[#F4F6F5] dark:bg-[#0B0D0E]">
          <MediaImage
            src={item.poster}
            alt={title}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
          />

          {/* Bottom Cinema Scrim */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0B0D0E] via-[#0B0D0E]/30 to-transparent"
          />

          {/* Top Row: Type Badge + Check / Rating */}
          <div className="absolute top-2 start-2 end-2 z-20 flex items-center justify-between gap-1.5">
            <span
              className={`inline-flex items-center gap-1 rounded-[7px] border px-2 py-0.5 text-[10px] font-bold backdrop-blur-md ${
                item.type === 'series'
                  ? 'border-[#111412]/15 dark:border-white/15 bg-[#F4F6F5]/80 dark:bg-[#0B0D0E]/80 text-[#141815] dark:text-[#F5F7F5]'
                  : 'border-[#70E000]/35 bg-[#F4F6F5]/85 dark:bg-[#0B0D0E]/85 text-[#2D6200] dark:text-[#70E000]'
              }`}
            >
              <AppIcon name={item.type === 'series' ? 'nav.series' : 'nav.movies'} size={10} />
              <span>{item.type === 'series' ? hubCopy.seriesBadge : hubCopy.movieBadge}</span>
            </span>

            {isSelected ? (
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-[7px] bg-[#70E000] text-[#0B0D0E] shadow-[0_0_16px_rgba(112,224,0,0.55)]">
                <AppIcon name="ui.check" size={14} />
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-[7px] border border-[#111412]/10 dark:border-white/10 bg-[#F4F6F5]/80 dark:bg-[#0B0D0E]/80 px-1.5 py-0.5 font-mono-tabular text-[10px] font-bold text-[#141815] dark:text-[#F5F7F5] backdrop-blur-md">
                <AppIcon name="media.rating" size={10} tone="active" filled />
                <span>{item.imdbScore}</span>
              </span>
            )}
          </div>

          {/* Hover-Expanded Details & Metadata Footer */}
          <div className="absolute inset-x-0 bottom-0 z-20 p-2.5">
            <h3 className="text-xs sm:text-[13px] font-extrabold text-[#141815] dark:text-[#F5F7F5] leading-snug line-clamp-1 group-hover:text-[#2D6200] dark:group-hover:text-[#70E000] transition-colors">
              {title}
            </h3>
            <div className="mt-1 flex items-center justify-between gap-1 text-[10px] text-[#555E58] dark:text-[#92999A]">
              <span className="font-mono-tabular">{item.year}</span>
              <span className="truncate">{genreText}</span>
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-[10px] text-[#555E58] dark:text-[#92999A] opacity-85 group-hover:opacity-100 transition-opacity">
              <AppIcon name="media.duration" size={10} tone="active" />
              <span className="font-mono-tabular">{item.durationMinutes}m</span>
              <span aria-hidden="true">·</span>
              <span>{item.rating}</span>
            </div>
          </div>
        </div>
      </button>
    </div>
  );
};

interface WatchPartyDiscoveryProps {
  language: Language;
  mediaFilter: 'all' | 'movie' | 'series';
  mediaQuery: string;
  filteredCatalog: MediaItem[];
  selectedMedia: MediaItem | null;
  selectedSeasonNum?: number;
  selectedEpisodeId?: string;
  onMediaFilterChange: (filter: 'all' | 'movie' | 'series') => void;
  onMediaQueryChange: (query: string) => void;
  onSelectMedia: (item: MediaItem) => void;
  onClearSelectedMedia: () => void;
  onSelectSeason: (seasonNumber: number) => void;
  onSelectEpisode: (episodeId: string) => void;
}

export const WatchPartyDiscovery: React.FC<WatchPartyDiscoveryProps> = ({
  language,
  mediaFilter,
  mediaQuery,
  filteredCatalog,
  selectedMedia,
  selectedSeasonNum,
  selectedEpisodeId,
  onMediaFilterChange,
  onMediaQueryChange,
  onSelectMedia,
  onClearSelectedMedia,
  onSelectSeason,
  onSelectEpisode,
}) => {
  const copy = WATCH_PARTY_COPY[language];
  const hubCopy = copy.hub;
  const createCopy = copy.create;
  const prefersReduced = useReducedMotion();

  const activeSeason =
    selectedMedia?.type === 'series'
      ? selectedMedia.seasons?.find((s) => s.seasonNumber === selectedSeasonNum) ??
        selectedMedia.seasons?.[0]
      : undefined;

  return (
    <div className="space-y-5">
      {/* Header + Segmented Media Type Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-extrabold text-[#141815] dark:text-[#F5F7F5] flex items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-[8px] bg-[#70E000]/12 border border-[#70E000]/30 text-[#2D6200] dark:text-[#70E000]">
              <AppIcon name="nav.movies" size={14} />
            </span>
            <span>{hubCopy.step1Title}</span>
          </h2>
        </div>

        <div
          role="tablist"
          aria-label={hubCopy.step1Title}
          className="inline-flex items-center gap-1 rounded-[11px] bg-[#F4F6F5] dark:bg-[#0B0D0E] p-1 border border-[#111412]/10 dark:border-white/10"
        >
          {(
            [
              { id: 'all', label: hubCopy.allMedia },
              { id: 'movie', label: hubCopy.moviesOnly },
              { id: 'series', label: hubCopy.seriesOnly },
            ] as const
          ).map((tab) => {
            const active = mediaFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onMediaFilterChange(tab.id)}
                className={`rounded-[8px] px-3 py-1.5 text-[11px] font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#70E000] text-[#0B0D0E] shadow-[0_0_16px_-3px_rgba(112,224,0,0.6)]'
                    : 'text-[#555E58] dark:text-[#92999A] hover:text-[#141815] dark:hover:text-[#F5F7F5]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <AppIcon
          name="nav.search"
          size="xs"
          className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-[#555E58] dark:text-[#92999A]"
        />
        <input
          type="search"
          value={mediaQuery}
          onChange={(e) => onMediaQueryChange(e.target.value)}
          placeholder={hubCopy.searchMediaPlaceholder}
          aria-label={hubCopy.searchMediaPlaceholder}
          className="fenzo-wp-input ps-10 pe-10 py-3 text-xs sm:text-sm"
        />
        {mediaQuery.trim().length > 0 && (
          <button
            type="button"
            onClick={() => onMediaQueryChange('')}
            aria-label={hubCopy.resetSearchCta}
            className="absolute end-3 top-1/2 -translate-y-1/2 rounded-[6px] p-1 text-[#555E58] dark:text-[#92999A] hover:bg-[#111412]/10 dark:hover:bg-white/10 hover:text-[#141815] dark:hover:text-[#F5F7F5] cursor-pointer"
          >
            <AppIcon name="ui.close" size={14} />
          </button>
        )}
      </div>

      {/* Cinematic Poster Grid or Designed No-Results Empty State */}
      {filteredCatalog.length === 0 ? (
        <div className="fenzo-wp-well flex flex-col items-center justify-center gap-3 px-5 py-9 text-center">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-[12px] border border-[#111412]/10 dark:border-white/10 bg-white dark:bg-[#181C1E] text-[#555E58] dark:text-[#92999A]">
            <AppIcon name="nav.search" size="md" />
          </span>
          <div>
            <p className="text-sm font-bold text-[#141815] dark:text-[#F5F7F5]">{hubCopy.noMediaMatches}</p>
            <p className="mt-1 text-xs text-[#555E58] dark:text-[#92999A]">{hubCopy.noMediaMatchesHint}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              onMediaQueryChange('');
              onMediaFilterChange('all');
            }}
            className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#70E000]/40 bg-[#70E000]/10 px-3.5 py-2 text-xs font-bold text-[#2D6200] dark:text-[#70E000] hover:bg-[#70E000]/20 transition-colors cursor-pointer"
          >
            <AppIcon name="ui.reset" size={14} />
            <span>{hubCopy.resetSearchCta}</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-h-[370px] overflow-y-auto no-scrollbar pe-1 pb-1">
          {filteredCatalog.map((item) => (
            <MediaDiscoveryCard
              key={item.id}
              item={item}
              language={language}
              isSelected={selectedMedia?.id === item.id}
              onSelect={onSelectMedia}
            />
          ))}
        </div>
      )}

      {/* Selected-Content Cinematic Preview Card (or Designed Empty State) */}
      {selectedMedia ? (
        <motion.div
          key={selectedMedia.id}
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="relative overflow-hidden rounded-[15px] border border-[#70E000]/35 bg-[#F4F6F5] dark:bg-[#111416]"
        >
          {/* Blurred backdrop wash */}
          <div aria-hidden="true" className="absolute inset-0">
            <MediaImage
              src={selectedMedia.backdrop}
              alt=""
              className="h-full w-full object-cover opacity-20 blur-[2px] scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0B0D0E]/95 via-[#F4F6F5]/92 dark:via-[#111416]/92 to-[#ECEFED]/85 dark:to-[#181C1E]/85" />
          </div>

          <div className="relative p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="h-24 w-16 sm:h-28 sm:w-20 shrink-0 overflow-hidden rounded-[10px] border border-[#70E000]/45 bg-[#F4F6F5] dark:bg-[#0B0D0E] shadow-[0_12px_28px_-10px_rgba(0,0,0,0.9)]">
                <MediaImage
                  src={selectedMedia.poster}
                  alt={tText(selectedMedia.title, language)}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#2D6200] dark:text-[#70E000]">
                    <AppIcon name="ui.ai" size={12} />
                    <span>{hubCopy.selectedPreviewBadge}</span>
                  </span>

                  <button
                    type="button"
                    onClick={onClearSelectedMedia}
                    className="inline-flex items-center gap-1 rounded-[7px] border border-[#111412]/10 dark:border-white/10 bg-[#F4F6F5]/65 dark:bg-[#0B0D0E]/65 px-2.5 py-1 text-[11px] font-semibold text-[#555E58] dark:text-[#92999A] hover:border-[#111412]/25 dark:hover:border-white/25 hover:text-[#141815] dark:hover:text-[#F5F7F5] transition-colors cursor-pointer"
                  >
                    <AppIcon name="ui.close" size={12} />
                    <span>{hubCopy.clearSelectionCta}</span>
                  </button>
                </div>

                <h3 className="mt-1 text-base sm:text-lg font-black text-[#141815] dark:text-[#F5F7F5] truncate">
                  {tText(selectedMedia.title, language)}
                </h3>

                <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#555E58] dark:text-[#92999A]">
                  <span className="font-mono-tabular font-bold text-[#141815] dark:text-[#F5F7F5]">
                    {selectedMedia.year}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {selectedMedia.genres
                      .slice(0, 3)
                      .map((g) => GENRE_LABELS[g]?.[language] ?? g)
                      .join(' · ')}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">{selectedMedia.durationMinutes}m</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 font-mono-tabular font-bold text-[#2D6200] dark:text-[#70E000]">
                    <AppIcon name="media.rating" size={12} filled />
                    {selectedMedia.imdbScore}
                  </span>
                </div>

                <p className="mt-2 text-xs text-[#555E58] dark:text-[#92999A] line-clamp-2 leading-relaxed">
                  {tText(selectedMedia.tagline, language)}
                </p>
              </div>
            </div>

            {/* Season & Episode Picker for Series */}
            {selectedMedia.type === 'series' &&
              selectedMedia.seasons &&
              selectedMedia.seasons.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[#111412]/[0.08] dark:border-white/[0.08]">
                  <div>
                    <label
                      htmlFor="wp-season-select"
                      className="block text-[11px] font-bold text-[#555E58] dark:text-[#92999A] mb-1.5"
                    >
                      {createCopy.episodeLabel}
                    </label>
                    <select
                      id="wp-season-select"
                      value={selectedSeasonNum}
                      onChange={(e) => onSelectSeason(Number(e.target.value))}
                      className="fenzo-wp-input px-3 py-2.5 text-xs font-semibold cursor-pointer"
                    >
                      {selectedMedia.seasons.map((s) => (
                        <option key={s.seasonNumber} value={s.seasonNumber} className="bg-[#F4F6F5] dark:bg-[#111416]">
                          {tText(s.title, language)}
                        </option>
                      ))}
                    </select>
                  </div>

                  {activeSeason && (
                    <div className="sm:pt-6">
                      <select
                        aria-label={createCopy.episodeLabel}
                        value={selectedEpisodeId}
                        onChange={(e) => onSelectEpisode(e.target.value)}
                        className="fenzo-wp-input px-3 py-2.5 text-xs font-semibold cursor-pointer"
                      >
                        {activeSeason.episodes.map((ep) => (
                          <option key={ep.id} value={ep.id} className="bg-[#F4F6F5] dark:bg-[#111416]">
                            E{ep.number} · {tText(ep.title, language)}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              )}
          </div>
        </motion.div>
      ) : (
        <div className="fenzo-wp-well flex items-center gap-3.5 p-4 border-dashed border-[#111412]/15 dark:border-white/15">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[11px] border border-[#70E000]/25 bg-white dark:bg-[#181C1E] text-[#2D6200] dark:text-[#70E000]">
            <AppIcon name="nav.movies" size="md" />
          </span>
          <div>
            <p className="text-xs sm:text-sm font-bold text-[#141815] dark:text-[#F5F7F5]">
              {hubCopy.noSelectedMovieTitle}
            </p>
            <p className="mt-0.5 text-xs text-[#555E58] dark:text-[#92999A] leading-relaxed">
              {hubCopy.noSelectedMovieBody}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
