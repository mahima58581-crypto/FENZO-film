import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { GenreId, Language, MediaItem, isRtlLanguage, tText } from '../../../types/streaming';
import { AppIcon } from '../../../components/icons';
import { MediaImage } from '../../../components/MediaImage';
import { SoundTrackAlbum, SoundTrackTrack } from '../models/soundtrackModel';
import { SOUNDTRACKS_COPY } from '../utils/soundtrackCopy';
import { SoundtrackCard } from './SoundtrackCard';

interface SoundtracksDiscoverySectionsProps {
  albums: SoundTrackAlbum[];
  catalog: MediaItem[];
  language: Language;
  currentAlbum: SoundTrackAlbum | null;
  currentTrack: SoundTrackTrack | null;
  isAudioPlaying: boolean;
  onOpenAlbum: (album: SoundTrackAlbum) => void;
  onPlayTrack: (album: SoundTrackAlbum, track: SoundTrackTrack) => void;
}

type MoodTabId = 'action-adventure' | 'drama-emotional' | 'sci-fi' | 'mystery-thriller';

const MOOD_GENRE_MAP: Record<MoodTabId, GenreId[]> = {
  'action-adventure': ['action', 'adventure'],
  'drama-emotional': ['drama', 'animation', 'family'],
  'sci-fi': ['sci-fi'],
  'mystery-thriller': ['mystery', 'thriller', 'crime', 'historical'],
};

const formatDurationMinutes = (secs: number, language: Language): string => {
  const mins = Math.max(1, Math.round(secs / 60));
  return language === 'fa' ? `${mins} دقیقه` : language === 'ar' ? `${mins} د` : `${mins} min`;
};

export const SoundtracksDiscoverySections: React.FC<SoundtracksDiscoverySectionsProps> = ({
  albums,
  catalog,
  language,
  currentAlbum,
  currentTrack,
  isAudioPlaying,
  onOpenAlbum,
  onPlayTrack,
}) => {
  const copy = SOUNDTRACKS_COPY[language];
  const prefersReduced = useReducedMotion();
  const isRtl = isRtlLanguage(language);

  const [activeMood, setActiveMood] = useState<MoodTabId>('sci-fi');

  const mediaById = useMemo(() => {
    const map = new Map<string, MediaItem>();
    catalog.forEach((m) => map.set(m.id, m));
    return map;
  }, [catalog]);

  const popularAndMostPlayed = useMemo(() => albums.filter((a) => a.isIconic), [albums]);
  const latestAlbums = useMemo(() => albums.filter((a) => a.isLatest), [albums]);
  const filmScores = useMemo(
    () => albums.filter((a) => mediaById.get(a.mediaId)?.type === 'movie'),
    [albums, mediaById]
  );
  const tvScores = useMemo(
    () => albums.filter((a) => mediaById.get(a.mediaId)?.type === 'series'),
    [albums, mediaById]
  );

  const moodAlbums = useMemo(() => {
    const targetGenres = MOOD_GENRE_MAP[activeMood];
    return albums.filter((album) => {
      const media = mediaById.get(album.mediaId);
      return media?.genres.some((g) => targetGenres.includes(g));
    });
  }, [albums, activeMood, mediaById]);

  return (
    <div className="space-y-14">
      {/* Popular & Most Played — Ranked Horizontal Editorial Strips */}
      {popularAndMostPlayed.length > 0 && (
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-[#141815] dark:text-[#F5F7F5]">
                {copy.popularHeading}
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-[#555E58] dark:text-[#92999A]">{copy.mostPlayedHeading}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {popularAndMostPlayed.map((album, index) => {
              const firstPlayable = album.tracks.find((t) => t.isPlayable) ?? album.tracks[0];
              const isPlayingThis = Boolean(
                isAudioPlaying && currentAlbum?.id === album.id
              );
              const media = mediaById.get(album.mediaId);

              return (
                <motion.div
                  key={album.id}
                  initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.3, delay: index * 0.04 }}
                  onClick={() => onOpenAlbum(album)}
                  className={`group flex items-center justify-between gap-4 rounded-[15px] border p-3.5 transition-all cursor-pointer ${
                    currentAlbum?.id === album.id
                      ? 'border-[#70E000]/55 bg-white dark:bg-[#181C1E]'
                      : 'border-[#111412]/[0.08] dark:border-white/[0.08] bg-[#F4F6F5] dark:bg-[#111416] hover:border-[#70E000]/45 hover:bg-white dark:hover:bg-[#181C1E]'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    <span className="w-6 shrink-0 text-center font-mono-tabular text-sm font-black text-[#2D6200] dark:text-[#70E000]">
                      {String(index + 1).padStart(2, '0')}
                    </span>

                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-[10px] border border-[#111412]/10 dark:border-white/10 bg-[#F4F6F5] dark:bg-[#0B0D0E]">
                      <MediaImage
                        src={album.coverImage}
                        alt={tText(album.title, language)}
                        contentId={`soundtrack:${album.id}`}
                        titleFallback={tText(album.title, language)}
                        loading="lazy"
                        className="h-full w-full"
                        imgClassName="transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>

                    <div className="min-w-0 flex-1 space-y-1">
                      <h3 className="text-sm font-extrabold text-[#141815] dark:text-[#F5F7F5] group-hover:text-[#2D6200] dark:group-hover:text-[#70E000] transition-colors truncate">
                        {tText(album.title, language)}
                      </h3>
                      <p className="text-xs text-[#555E58] dark:text-[#92999A] truncate">
                        {tText(album.composer, language)}
                        {media ? ` · ${tText(media.title, language)}` : ''}
                      </p>
                      <div className="flex items-center gap-2 text-[11px] font-mono-tabular text-[#555E58] dark:text-[#92999A]">
                        <span>{album.releaseYear}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {album.trackCount} {copy.tracksCount}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{formatDurationMinutes(album.totalDurationSeconds, language)}</span>
                      </div>
                    </div>
                  </div>

                  {firstPlayable && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onPlayTrack(album, firstPlayable);
                      }}
                      aria-label={copy.playTrack}
                      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] border transition-all cursor-pointer ${
                        isPlayingThis
                          ? 'border-[#70E000] bg-[#70E000] text-[#0B0D0E]'
                          : 'border-[#111412]/12 dark:border-white/12 bg-white dark:bg-[#181C1E] text-[#141815] dark:text-[#F5F7F5] group-hover:border-[#70E000]/60 group-hover:bg-[#70E000] group-hover:text-[#0B0D0E]'
                      }`}
                    >
                      {isPlayingThis ? (
                        <AppIcon name="player.volumeHigh" size="xs" />
                      ) : (
                        <AppIcon name="media.play" size="xs" filled stateMotion="play" className="ms-0.5" />
                      )}
                    </button>
                  )}
                </motion.div>
              );
            })}
          </div>
        </section>
      )}

      {/* Recently Added & Legendary Film Scores Split */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        {/* Recently Added */}
        {latestAlbums.length > 0 && (
          <section className="xl:col-span-5 space-y-4">
            <h2 className="text-lg sm:text-xl font-black tracking-tight text-[#141815] dark:text-[#F5F7F5]">
              {copy.latestHeading}
            </h2>
            <div className="space-y-3">
              {latestAlbums.map((album) => {
                const media = mediaById.get(album.mediaId);
                const firstTrack = album.tracks.find((t) => t.isPlayable) ?? album.tracks[0];
                const isSelected = currentAlbum?.id === album.id;
                return (
                  <div
                    key={album.id}
                    onClick={() => onOpenAlbum(album)}
                    className={`group flex items-center gap-3.5 rounded-[14px] border p-3 transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#70E000]/55 bg-white dark:bg-[#181C1E]'
                        : 'border-[#111412]/[0.08] dark:border-white/[0.08] bg-[#F4F6F5] dark:bg-[#111416] hover:border-[#111412]/25 dark:hover:border-white/25 hover:bg-white dark:hover:bg-[#181C1E]'
                    }`}
                  >
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-[9px] bg-[#F4F6F5] dark:bg-[#0B0D0E]">
                      <MediaImage
                        src={album.coverImage}
                        alt={tText(album.title, language)}
                        contentId={`soundtrack:${album.id}`}
                        titleFallback={tText(album.title, language)}
                        loading="lazy"
                        className="h-full w-full"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs sm:text-sm font-bold text-[#141815] dark:text-[#F5F7F5] group-hover:text-[#2D6200] dark:group-hover:text-[#70E000] transition-colors truncate">
                        {tText(album.title, language)}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#555E58] dark:text-[#92999A] truncate">
                        {tText(album.composer, language)} · {album.releaseYear}
                        {media ? ` · ${tText(media.title, language)}` : ''}
                      </p>
                    </div>
                    {firstTrack && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onPlayTrack(album, firstTrack);
                        }}
                        aria-label={copy.playTrack}
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] border border-[#111412]/10 dark:border-white/10 bg-white dark:bg-[#181C1E] text-[#141815] dark:text-[#F5F7F5] hover:border-[#70E000] hover:text-[#2D6200] dark:hover:text-[#70E000] cursor-pointer"
                      >
                        <AppIcon name="media.play" size={14} filled stateMotion="play" className="ms-0.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* TV Series Soundtracks */}
        {tvScores.length > 0 && (
          <section className="xl:col-span-7 space-y-4">
            <div className="flex items-center gap-2.5">
              <AppIcon name="nav.series" size="md" className="text-[#2D6200] dark:text-[#70E000]" />
              <h2 className="text-lg sm:text-xl font-black tracking-tight text-[#141815] dark:text-[#F5F7F5]">
                {copy.tvScoresHeading}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {tvScores.map((album) => {
                const media = mediaById.get(album.mediaId);
                const firstTrack = album.tracks.find((t) => t.isPlayable) ?? album.tracks[0];
                return (
                  <div
                    key={album.id}
                    onClick={() => onOpenAlbum(album)}
                    className="group relative overflow-hidden rounded-[16px] border border-[#111412]/[0.09] dark:border-white/[0.09] bg-white dark:bg-[#181C1E] hover:border-[#70E000]/50 transition-all cursor-pointer"
                  >
                    <div className="relative h-32 w-full overflow-hidden bg-[#F4F6F5] dark:bg-[#0B0D0E]">
                      <MediaImage
                        src={album.backdropImage || album.coverImage}
                        alt={tText(album.title, language)}
                        contentId={`soundtrack:${album.id}`}
                        titleFallback={tText(album.title, language)}
                        loading="lazy"
                        className="h-full w-full"
                        imgClassName="transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#181C1E] via-[#0B0D0E]/45 to-transparent" />
                      {firstTrack && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onPlayTrack(album, firstTrack);
                          }}
                          aria-label={copy.playTrack}
                          className="absolute bottom-3 start-3 flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#70E000] text-[#0B0D0E] shadow-lg transition-transform hover:scale-105 cursor-pointer"
                        >
                          <AppIcon name="media.play" size={14} filled stateMotion="play" className="ms-0.5" />
                        </button>
                      )}
                    </div>

                    <div className="p-4 space-y-1.5">
                      <div className="flex items-center gap-2 text-[11px] font-mono-tabular text-[#555E58] dark:text-[#92999A]">
                        <span className="text-[#2D6200] dark:text-[#70E000] font-bold">{copy.genres[album.genre]}</span>
                        <span aria-hidden="true">·</span>
                        <span>{album.releaseYear}</span>
                        {media?.seasons && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{media.seasons.length}S</span>
                          </>
                        )}
                      </div>
                      <h3 className="text-sm font-extrabold text-[#141815] dark:text-[#F5F7F5] group-hover:text-[#2D6200] dark:group-hover:text-[#70E000] transition-colors truncate">
                        {tText(album.title, language)}
                      </h3>
                      <p className="text-xs text-[#555E58] dark:text-[#92999A] truncate">
                        {tText(album.composer, language)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>

      {/* Legendary Film Scores */}
      {filmScores.length > 0 && (
        <section className="space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <AppIcon name="nav.movies" size="md" className="text-[#2D6200] dark:text-[#70E000]" />
              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-[#141815] dark:text-[#F5F7F5]">
                {copy.legendaryScoresHeading}
              </h2>
            </div>
            <span className="font-mono-tabular text-xs font-semibold text-[#555E58] dark:text-[#92999A]">
              {filmScores.length} {copy.albumsCountLabel}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filmScores.map((album) => (
              <SoundtrackCard
                key={album.id}
                album={album}
                language={language}
                associatedMedia={mediaById.get(album.mediaId)}
                isActiveAlbum={currentAlbum?.id === album.id && Boolean(currentTrack)}
                isAudioPlaying={isAudioPlaying}
                onOpenAlbum={onOpenAlbum}
                onPlayAlbum={(a) => {
                  const t = a.tracks.find((tr) => tr.isPlayable) ?? a.tracks[0];
                  if (t) onPlayTrack(a, t);
                }}
              />
            ))}
          </div>
        </section>
      )}

      {/* Interactive Mood & Cinematic Genre Collections (Action & Adventure, Drama & Emotional, Sci-Fi, Mystery & Thriller) */}
      <section className="fenzo-st-surface rounded-[20px] p-5 sm:p-7 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-[#141815] dark:text-[#F5F7F5]">
              {copy.moodCollectionsHeading}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#555E58] dark:text-[#92999A]">
              {copy.moodCollectionsSubtitle}
            </p>
          </div>

          <div
            role="tablist"
            aria-label={copy.moodCollectionsHeading}
            className="flex flex-wrap items-center gap-1.5 rounded-[12px] border border-[#111412]/10 dark:border-white/10 bg-[#F4F6F5] dark:bg-[#0B0D0E] p-1"
          >
            {(
              [
                'sci-fi',
                'drama-emotional',
                'action-adventure',
                'mystery-thriller',
              ] as MoodTabId[]
            ).map((moodId) => {
              const active = activeMood === moodId;
              return (
                <button
                  key={moodId}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveMood(moodId)}
                  className={`rounded-[9px] px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#70E000] text-[#0B0D0E]'
                      : 'text-[#555E58] dark:text-[#92999A] hover:text-[#141815] dark:hover:text-[#F5F7F5]'
                  }`}
                >
                  {copy.moodTabs[moodId]}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {moodAlbums.map((album) => {
            const media = mediaById.get(album.mediaId);
            const firstTrack = album.tracks.find((t) => t.isPlayable) ?? album.tracks[0];
            return (
              <div
                key={album.id}
                onClick={() => onOpenAlbum(album)}
                className="group flex flex-col justify-between gap-3 rounded-[14px] border border-[#111412]/[0.08] dark:border-white/[0.08] bg-[#F4F6F5] dark:bg-[#111416] p-4 hover:border-[#70E000]/45 transition-all cursor-pointer"
              >
                <div className="flex items-start gap-3">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-[10px] border border-[#111412]/10 dark:border-white/10 bg-[#F4F6F5] dark:bg-[#0B0D0E]">
                    <MediaImage
                      src={album.coverImage}
                      alt={tText(album.title, language)}
                      contentId={`soundtrack:${album.id}`}
                      titleFallback={tText(album.title, language)}
                      loading="lazy"
                      className="h-full w-full"
                      imgClassName="transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-extrabold text-[#141815] dark:text-[#F5F7F5] group-hover:text-[#2D6200] dark:group-hover:text-[#70E000] transition-colors line-clamp-2">
                      {tText(album.title, language)}
                    </p>
                    <p className="mt-1 text-[11px] text-[#555E58] dark:text-[#92999A] truncate">
                      {tText(album.composer, language)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#111412]/[0.06] dark:border-white/[0.06] text-[11px]">
                  <span className="text-[#555E58] dark:text-[#92999A] truncate">
                    {media ? tText(media.title, language) : album.releaseYear}
                  </span>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {firstTrack && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onPlayTrack(album, firstTrack);
                        }}
                        aria-label={copy.playTrack}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-[8px] bg-[#70E000]/15 text-[#2D6200] dark:text-[#70E000] hover:bg-[#70E000] hover:text-[#0B0D0E] transition-colors cursor-pointer"
                      >
                        <AppIcon name="media.play" size={12} filled stateMotion="play" className="ms-0.5" />
                      </button>
                    )}
                    <AppIcon
                      name={isRtl ? 'ui.back' : 'ui.forward'}
                      size={14}
                      className="text-[#555E58] dark:text-[#92999A] group-hover:text-[#2D6200] dark:group-hover:text-[#70E000] transition-colors"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
