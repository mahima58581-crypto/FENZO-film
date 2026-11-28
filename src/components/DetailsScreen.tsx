import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Bookmark, Check, Film, Play, Star } from 'lucide-react';
import {
  Episode,
  isRtlLanguage,
  Language,
  MediaItem,
  tText,
  WatchProgress,
} from '../types/streaming';
import { GENRE_LABELS, UI_COPY } from '../i18n/translations';
import { MediaImage } from './MediaImage';
import { CarouselRow } from './CarouselRow';
import { PosterCard } from './PosterCard';
import { getEnrichedCatalog } from '../features/smart-discovery/data/movieMetadata';
import { scoreMovieSimilarity } from '../features/smart-discovery/engine/recommendationEngine';
import { CastCarousel } from '../features/cast/components/CastCarousel';
import { CrewList } from '../features/cast/components/CrewList';
import { PersonDetailsModal } from '../features/cast/components/PersonDetailsModal';

interface DetailsScreenProps {
  item: MediaItem;
  catalog: MediaItem[];
  language: Language;
  watchlist: string[];
  progressMap: Record<string, WatchProgress>;
  onBack: () => void;
  onPlay: (item: MediaItem, episode?: Episode, seasonNumber?: number, isTrailer?: boolean) => void;
  onOpenDetails: (item: MediaItem) => void;
  onToggleWatchlist: (id: string) => void;
}

export const DetailsScreen: React.FC<DetailsScreenProps> = ({
  item,
  catalog,
  language,
  watchlist,
  progressMap,
  onBack,
  onPlay,
  onOpenDetails,
  onToggleWatchlist,
}) => {
  const copy = UI_COPY[language].details;
  const homeCopy = UI_COPY[language].home;
  const isRtl = isRtlLanguage(language);
  const [expandedSynopsis, setExpandedSynopsis] = useState(false);
  const [selectedSeasonIdx, setSelectedSeasonIdx] = useState(0);
  const [selectedPersonId, setSelectedPersonId] = useState<string | null>(null);

  const isInWatchlist = watchlist.includes(item.id);
  const itemProgress = progressMap[item.id];
  const localizedTitle = tText(item.title, language);

  const seasons = item.seasons || [];
  const activeSeason = seasons[selectedSeasonIdx];

  const { fallbackSimilar, relatedContent } = useMemo(() => {
    const enrichedCatalog = getEnrichedCatalog();
    const enrichedAnchor = enrichedCatalog.find((m) => m.id === item.id);
    const similarTitles = enrichedAnchor
      ? enrichedCatalog
          .filter((other) => other.id !== item.id && other.type === item.type)
          .map((other) => scoreMovieSimilarity(other, enrichedAnchor))
          .sort((a, b) => b.score - a.score)
          .slice(0, 6)
          .map((r) => r.movie)
      : catalog.filter(
          (other) =>
            other.id !== item.id &&
            other.type === item.type &&
            other.genres.some((g) => item.genres.includes(g))
        );
    const resolvedSimilar =
      similarTitles.length > 0
        ? similarTitles
        : catalog.filter((other) => other.id !== item.id && other.type === item.type);

    const resolvedRelated = catalog
      .filter(
        (other) =>
          other.id !== item.id &&
          !resolvedSimilar.some((sim) => sim.id === other.id)
      )
      .slice(0, 6);

    return { fallbackSimilar: resolvedSimilar, relatedContent: resolvedRelated };
  }, [catalog, item.genres, item.id, item.type]);

  const primaryEpisodeToResume = (() => {
    if (item.type !== 'series' || seasons.length === 0) return undefined;
    if (itemProgress?.episodeId) {
      for (const s of seasons) {
        const found = s.episodes.find((ep) => ep.id === itemProgress.episodeId);
        if (found) return { episode: found, seasonNumber: s.seasonNumber };
      }
    }
    return { episode: seasons[0].episodes[0], seasonNumber: seasons[0].seasonNumber };
  })();

  const formatRuntime = (minutes: number) => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return h > 0 ? `${h}h ${m}${copy.min}` : `${m}${copy.min}`;
  };

  return (
    <div className="pb-24 md:pb-16 bg-[#081A38]">
      <section className="relative min-h-[450px] sm:min-h-[520px] lg:min-h-[580px] flex items-end overflow-hidden bg-[#081A38]">
        <MediaImage
          src={item.backdrop}
          alt={localizedTitle}
          loading="eager"
          className="absolute inset-0 h-full w-full"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#081A38] via-[#081A38]/75 to-[#0A1020]/35"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0A1020]/95 via-[#081A38]/55 to-transparent rtl:bg-gradient-to-l"
        />

        <div className="absolute top-4 sm:top-6 inset-x-0 z-20 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#0A1020]/85 hover:bg-[#FFD000] text-sm font-medium text-[#F8FAFC] hover:text-[#081A38] backdrop-blur-md ring-1 ring-[#12366A] hover:ring-[#FFEB38] transition-colors cursor-pointer"
          >
            {isRtl ? <ArrowRight className="h-4 w-4" /> : <ArrowLeft className="h-4 w-4" />}
            <span>{copy.back}</span>
          </button>
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10 pt-24 pb-8 sm:pb-12">
          <div className="flex flex-col md:flex-row md:items-end gap-6 lg:gap-10">
            <div className="hidden sm:block w-44 lg:w-56 aspect-[3/4] shrink-0 overflow-hidden rounded-2xl bg-[#0A1020] shadow-2xl ring-1 ring-[#FFD000]/30">
              <MediaImage
                src={item.poster}
                alt={localizedTitle}
                loading="eager"
                className="h-full w-full"
              />
            </div>

            <div className="flex-1 min-w-0 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[#A9B6CA]">
                <span className="inline-flex items-center gap-1 text-[#FFD000] font-semibold font-mono-tabular">
                  <Star className="h-3.5 w-3.5 fill-[#FFD000] text-[#FFD000]" />
                  {item.imdbScore}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular text-[#F8FAFC]">{item.year}</span>
                <span aria-hidden="true">·</span>
                <span>{item.genres.map((g) => GENRE_LABELS[g][language]).join(' / ')}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">
                  {item.type === 'series'
                    ? `${seasons.length} ${copy.seasons}`
                    : formatRuntime(item.durationMinutes)}
                </span>
                <span aria-hidden="true">·</span>
                <span>{item.rating}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular text-[#FFEB38]">{item.quality}</span>
              </div>

              <h1
                className="mt-2.5 text-3xl sm:text-5xl font-bold tracking-tight text-[#F8FAFC] leading-tight"
                style={{ textWrap: 'balance' }}
              >
                {localizedTitle}
              </h1>

              {item.originalTitle && (
                <p className="mt-1.5 text-xs sm:text-sm text-[#A9B6CA]">
                  {copy.originalTitleLabel}:{' '}
                  <span className="text-[#F8FAFC] font-medium">{item.originalTitle}</span>
                </p>
              )}

              <p className="mt-2 text-sm sm:text-base font-medium text-[#FFEB38]">
                {tText(item.tagline, language)}
              </p>

              <div className="mt-4 max-w-2xl">
                <p
                  className={`text-sm sm:text-[15px] text-[#A9B6CA] leading-relaxed ${
                    expandedSynopsis ? '' : 'line-clamp-3'
                  }`}
                >
                  {tText(item.synopsis, language)}
                </p>
                <button
                  type="button"
                  onClick={() => setExpandedSynopsis((prev) => !prev)}
                  className="mt-1.5 text-xs font-semibold text-[#FFD000] hover:text-[#FFEB38] underline underline-offset-4 cursor-pointer"
                >
                  {expandedSynopsis ? copy.showLess : copy.readMore}
                </button>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    item.type === 'series' && primaryEpisodeToResume
                      ? onPlay(
                          item,
                          primaryEpisodeToResume.episode,
                          primaryEpisodeToResume.seasonNumber,
                          false
                        )
                      : onPlay(item, undefined, undefined, false)
                  }
                  className="inline-flex items-center justify-center gap-2.5 min-h-[46px] px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#FFD000] to-[#FFEB38] hover:brightness-105 active:scale-[0.98] text-sm font-bold text-[#081A38] shadow-[0_10px_28px_-6px_rgba(255,208,0,0.5)] transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>
                    {item.type === 'series'
                      ? itemProgress?.episodeId && primaryEpisodeToResume
                        ? `${copy.resumeEpisode} ${copy.episodePrefix}${primaryEpisodeToResume.episode.number}`
                        : copy.watchEpisode
                      : copy.watchMovie}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onPlay(item, undefined, undefined, true)}
                  className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-[#12366A]/85 hover:bg-[#12366A] text-sm font-medium text-[#F8FAFC] ring-1 ring-[#FFD000]/35 hover:ring-[#FFD000]/75 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Film className="h-4 w-4 text-[#FFD000]" />
                  <span>{copy.trailerPreview}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleWatchlist(item.id)}
                  className={`inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    isInWatchlist
                      ? 'bg-[#FFD000] text-[#081A38] font-semibold'
                      : 'bg-[#0A1020]/90 text-[#A9B6CA] hover:text-[#F8FAFC] hover:bg-[#12366A] ring-1 ring-[#12366A]'
                  }`}
                >
                  {isInWatchlist ? <Check className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                  <span>{isInWatchlist ? homeCopy.inWatchlist : homeCopy.addWatchlist}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] space-y-12 pt-8 sm:pt-10">
        {/* Official Trailer & Preview Section */}
        <section className="px-4 sm:px-6 lg:px-10">
          <div className="overflow-hidden rounded-2xl bg-[#0A1020] ring-1 ring-[#12366A] grid grid-cols-1 md:grid-cols-12 items-center">
            <button
              type="button"
              onClick={() => onPlay(item, undefined, undefined, true)}
              className="group relative md:col-span-5 aspect-video w-full overflow-hidden bg-[#081A38] cursor-pointer"
            >
              <MediaImage
                src={item.backdrop}
                alt={`${localizedTitle} — ${copy.trailerPreview}`}
                className="h-full w-full transition-transform duration-500 group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-[#0A1020]/45 flex items-center justify-center transition-colors group-hover:bg-[#081A38]/25">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FFD000] group-hover:bg-[#FFEB38] text-[#081A38] shadow-[0_0_24px_rgba(255,208,0,0.45)] transition-all group-hover:scale-110">
                  <Play className="h-5 w-5 fill-current ms-0.5" />
                </span>
              </div>
            </button>
            <div className="md:col-span-7 p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-base sm:text-lg font-semibold text-[#F8FAFC]">
                  {copy.trailerSectionTitle}
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-[#A9B6CA]">
                  {copy.trailerSectionDesc}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onPlay(item, undefined, undefined, true)}
                className="inline-flex items-center justify-center gap-2 min-h-[42px] px-5 py-2 rounded-xl bg-[#12366A] hover:bg-[#FFD000] text-xs sm:text-sm font-semibold text-[#F8FAFC] hover:text-[#081A38] ring-1 ring-[#FFD000]/30 transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
              >
                <Film className="h-4 w-4" />
                <span>{copy.trailerPreview}</span>
              </button>
            </div>
          </div>
        </section>

        {/* Cast & Crew Section */}
        <section className="px-4 sm:px-6 lg:px-10">
          <CastCarousel
            movieId={item.id}
            language={language}
            onSelectPerson={(pId) => setSelectedPersonId(pId)}
          />
          <CrewList
            movieId={item.id}
            language={language}
            onSelectPerson={(pId) => setSelectedPersonId(pId)}
          />
        </section>

        {item.type === 'series' && seasons.length > 0 && activeSeason && (
          <section className="px-4 sm:px-6 lg:px-10">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#12366A] pb-4">
              <div className="flex items-center gap-2.5">
                <span aria-hidden="true" className="h-5 w-1 rounded-full bg-[#FFD000]" />
                <h2 className="text-lg sm:text-xl font-semibold text-[#F8FAFC]">
                  {copy.episodes}
                </h2>
              </div>

              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                {seasons.map((season, index) => (
                  <button
                    key={season.seasonNumber}
                    type="button"
                    onClick={() => setSelectedSeasonIdx(index)}
                    className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      index === selectedSeasonIdx
                        ? 'bg-[#FFD000] text-[#081A38]'
                        : 'bg-[#0A1020] text-[#A9B6CA] hover:text-[#F8FAFC] hover:bg-[#12366A] ring-1 ring-[#12366A]'
                    }`}
                  >
                    {copy.season} {season.seasonNumber}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 lg:grid-cols-2 gap-4">
              {activeSeason.episodes.map((ep) => {
                const isCurrentProgress = itemProgress?.episodeId === ep.id;
                const pct = isCurrentProgress ? itemProgress.progressPercent : 0;
                const epTitle = tText(ep.title, language);

                return (
                  <button
                    key={ep.id}
                    type="button"
                    onClick={() => onPlay(item, ep, activeSeason.seasonNumber, false)}
                    className="group flex flex-col sm:flex-row gap-4 rounded-2xl bg-[#0A1020] hover:bg-[#12366A]/65 p-3.5 text-start ring-1 ring-[#12366A] hover:ring-[#FFD000]/70 transition-all cursor-pointer"
                  >
                    <div className="relative w-full sm:w-44 aspect-video shrink-0 overflow-hidden rounded-xl bg-[#081A38]">
                      <MediaImage
                        src={ep.thumbnail}
                        alt={epTitle}
                        className="h-full w-full transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-[#0A1020]/35 opacity-90 group-hover:bg-[#081A38]/45 transition-colors">
                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0A1020]/90 text-[#FFD000] group-hover:bg-[#FFD000] group-hover:text-[#081A38] transition-colors">
                          <Play className="h-4 w-4 fill-current ms-0.5" />
                        </span>
                      </div>
                      {pct > 0 && (
                        <div className="absolute inset-x-0 bottom-0 h-1 bg-[#12366A]">
                          <div className="h-full bg-[#FFD000]" style={{ width: `${pct}%` }} />
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col justify-center">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#A9B6CA]">
                        <span className="font-mono-tabular text-[#FFD000] font-semibold">
                          {copy.episodePrefix}
                          {ep.number}
                        </span>
                        <span className="font-mono-tabular text-[#A9B6CA]">
                          {ep.durationMinutes}
                          {copy.min}
                        </span>
                      </div>
                      <h3 className="mt-1 text-base font-semibold text-[#F8FAFC] group-hover:text-[#FFD000] transition-colors truncate">
                        {epTitle}
                      </h3>
                      <p className="mt-1.5 text-xs sm:text-sm text-[#A9B6CA] line-clamp-2 leading-relaxed">
                        {tText(ep.description, language)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        <section className="px-4 sm:px-6 lg:px-10">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
            <div className="flex items-center gap-2.5">
              <span aria-hidden="true" className="h-5 w-1 rounded-full bg-[#FFD000]" />
              <h2 className="text-lg sm:text-xl font-semibold text-[#F8FAFC]">{copy.castAndCrew}</h2>
            </div>
            <p className="text-xs sm:text-sm text-[#A9B6CA]">
              {copy.director}{' '}
              <span className="text-[#F8FAFC] font-medium">{tText(item.director, language)}</span>
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
            {item.cast.map((member) => {
              const memberName = tText(member.name, language);
              const initials = memberName
                .split(' ')
                .slice(0, 2)
                .map((part) => part[0])
                .join('');

              return (
                <div
                  key={member.id}
                  className="flex items-center gap-3 rounded-2xl bg-[#0A1020] p-3.5 ring-1 ring-[#12366A]"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#12366A] text-xs font-bold text-[#FFD000] ring-1 ring-[#FFD000]/35">
                    {initials}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#F8FAFC] truncate">{memberName}</p>
                    <p className="text-xs text-[#A9B6CA] truncate">{tText(member.role, language)}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {fallbackSimilar.length > 0 && (
          <CarouselRow
            title={item.type === 'series' ? copy.similarSeries : copy.similarMovies}
            language={language}
          >
            {fallbackSimilar.map((sim) => (
              <PosterCard
                key={sim.id}
                item={sim}
                language={language}
                isInWatchlist={watchlist.includes(sim.id)}
                onOpenDetails={onOpenDetails}
                onPlay={(m) => onPlay(m)}
                onToggleWatchlist={onToggleWatchlist}
              />
            ))}
          </CarouselRow>
        )}

        {relatedContent.length > 0 && (
          <CarouselRow title={copy.relatedContent} language={language}>
            {relatedContent.map((rel) => (
              <PosterCard
                key={rel.id}
                item={rel}
                language={language}
                isInWatchlist={watchlist.includes(rel.id)}
                onOpenDetails={onOpenDetails}
                onPlay={(m) => onPlay(m)}
                onToggleWatchlist={onToggleWatchlist}
              />
            ))}
          </CarouselRow>
        )}
      </div>

      <PersonDetailsModal
        personId={selectedPersonId}
        language={language}
        onClose={() => setSelectedPersonId(null)}
        onOpenDetails={onOpenDetails}
      />
    </div>
  );
};
