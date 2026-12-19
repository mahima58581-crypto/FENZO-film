import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { AppIcon, FenzoIconName } from '../../../components/icons';
import { Language, MediaItem, isRtlLanguage, tText } from '../../../types/streaming';
import { MediaImage } from '../../../components/MediaImage';
import { SoundTrackAlbum, SoundTrackTrack } from '../models/soundtrackModel';
import { SOUNDTRACKS_COPY } from '../utils/soundtrackCopy';

interface ExclusiveAlbumShowcaseProps {
  albums: SoundTrackAlbum[];
  catalog: MediaItem[];
  language: Language;
  currentTrack: SoundTrackTrack | null;
  isAudioPlaying: boolean;
  onOpenAlbum: (album: SoundTrackAlbum) => void;
  onPlayTrack: (album: SoundTrackAlbum, track: SoundTrackTrack) => void;
}

const formatSeconds = (secs: number): string => {
  const safe = Math.max(0, Math.floor(secs));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
};

export const ExclusiveAlbumShowcase: React.FC<ExclusiveAlbumShowcaseProps> = ({
  albums,
  catalog,
  language,
  currentTrack,
  isAudioPlaying,
  onOpenAlbum,
  onPlayTrack,
}) => {
  const copy = SOUNDTRACKS_COPY[language];
  const prefersReduced = useReducedMotion();
  const isRtl = isRtlLanguage(language);
  const directionalArrow: FenzoIconName = isRtl ? 'ui.back' : 'ui.forward';

  if (albums.length === 0) return null;

  const anchorAlbum = albums[0];
  const supportingAlbums = albums.slice(1, 4);
  const anchorMedia = catalog.find((m) => m.id === anchorAlbum.mediaId);

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold tracking-[0.16em] text-[#2D6200] dark:text-[#70E000]">
            {copy.exclusiveEyebrow}
          </p>
          <h2 className="mt-1 text-xl sm:text-2xl font-black tracking-tight text-[#141815] dark:text-[#F5F7F5]">
            {copy.exclusiveHeading}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[#555E58] dark:text-[#92999A]">{copy.exclusiveSubtitle}</p>
        </div>
      </div>

      {/* Editorial Asymmetric Bento Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Monumental Flagship Album Card */}
        <motion.div
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-7 relative overflow-hidden rounded-[20px] border border-[#111412]/10 dark:border-white/10 bg-[#F4F6F5] dark:bg-[#111416] flex flex-col justify-between min-h-[400px]"
        >
          {/* Full-bleed atmospheric backdrop */}
          <div aria-hidden="true" className="absolute inset-0">
            <MediaImage
              src={anchorAlbum.backdropImage || anchorAlbum.coverImage}
              alt=""
              ariaHidden
              contentId={`soundtrack:${anchorAlbum.id}`}
              loading="lazy"
              className="h-full w-full opacity-38"
              imgClassName="transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D0E] via-[#0B0D0E]/82 to-[#0B0D0E]/45" />
          </div>

          <div className="relative z-10 p-5 sm:p-7 flex flex-col justify-between h-full gap-6">
            {/* Top Artwork + Details */}
            <div className="flex flex-col sm:flex-row sm:items-start gap-5">
              <button
                type="button"
                onClick={() => onOpenAlbum(anchorAlbum)}
                className="group relative h-32 w-32 sm:h-36 sm:w-36 shrink-0 overflow-hidden rounded-[14px] border border-[#70E000]/45 bg-[#F4F6F5] dark:bg-[#0B0D0E] shadow-[0_20px_50px_-14px_rgba(0,0,0,0.92)] cursor-pointer"
              >
                <MediaImage
                  src={anchorAlbum.coverImage}
                  alt={tText(anchorAlbum.title, language)}
                  contentId={`soundtrack:${anchorAlbum.id}`}
                  titleFallback={tText(anchorAlbum.title, language)}
                  loading="lazy"
                  className="h-full w-full"
                  imgClassName="transition-transform duration-500 group-hover:scale-105"
                />
              </button>

              <div className="min-w-0 flex-1 space-y-2.5">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono-tabular text-[#555E58] dark:text-[#92999A]">
                  <span className="font-bold text-[#2D6200] dark:text-[#70E000]">{copy.genres[anchorAlbum.genre]}</span>
                  <span aria-hidden="true">·</span>
                  <span>{anchorAlbum.releaseYear}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {anchorAlbum.trackCount} {copy.tracksCount}
                  </span>
                  {anchorMedia && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#141815] dark:text-[#F5F7F5]">{tText(anchorMedia.title, language)}</span>
                    </>
                  )}
                </div>

                <h3 className="text-xl sm:text-2xl font-black text-[#141815] dark:text-[#F5F7F5] leading-snug">
                  <button
                    type="button"
                    onClick={() => onOpenAlbum(anchorAlbum)}
                    className="text-start hover:text-[#2D6200] dark:hover:text-[#70E000] transition-colors cursor-pointer"
                  >
                    {tText(anchorAlbum.title, language)}
                  </button>
                </h3>

                <p className="text-xs sm:text-sm font-semibold text-[#141815]/90 dark:text-[#F5F7F5]/90">
                  {copy.composerLabel}: <span className="text-[#2D6200] dark:text-[#70E000]">{tText(anchorAlbum.composer, language)}</span>
                </p>

                <p className="text-xs sm:text-sm text-[#555E58] dark:text-[#92999A] leading-relaxed line-clamp-3">
                  {tText(anchorAlbum.description, language)}
                </p>
              </div>
            </div>

            {/* Inline Quick-Cue Track Preview List */}
            <div className="space-y-2">
              {anchorAlbum.tracks.slice(0, 3).map((track) => {
                const isSelected = currentTrack?.id === track.id;
                const isThisPlaying = isSelected && isAudioPlaying;
                return (
                  <button
                    key={track.id}
                    type="button"
                    disabled={!track.isPlayable}
                    onClick={() => track.isPlayable && onPlayTrack(anchorAlbum, track)}
                    className={`flex w-full items-center justify-between gap-3 rounded-[11px] border px-3.5 py-2.5 text-start transition-colors ${
                      isSelected
                        ? 'border-[#70E000]/55 bg-[#70E000]/12'
                        : 'border-[#111412]/[0.08] dark:border-white/[0.08] bg-[#F4F6F5]/75 dark:bg-[#0B0D0E]/75 hover:border-[#111412]/20 dark:hover:border-white/20'
                    } ${track.isPlayable ? 'cursor-pointer' : 'opacity-55 cursor-not-allowed'}`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] ${
                          isSelected
                            ? 'bg-[#70E000] text-[#0B0D0E]'
                            : 'bg-white dark:bg-[#181C1E] text-[#141815] dark:text-[#F5F7F5]'
                        }`}
                      >
                        {isThisPlaying ? (
                          <AppIcon name="player.volumeHigh" size={14} />
                        ) : (
                          <AppIcon name="media.play" size={12} filled stateMotion="play" className="ms-0.5" />
                        )}
                      </span>
                      <span
                        className={`text-xs font-bold truncate ${
                          isSelected ? 'text-[#2D6200] dark:text-[#70E000]' : 'text-[#141815] dark:text-[#F5F7F5]'
                        }`}
                      >
                        {String(track.trackNumber).padStart(2, '0')} · {tText(track.title, language)}
                      </span>
                    </div>

                    <span className="font-mono-tabular text-[11px] text-[#555E58] dark:text-[#92999A] shrink-0">
                      {formatSeconds(track.durationSeconds)}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Primary CTA */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#111412]/[0.08] dark:border-white/[0.08]">
              <button
                type="button"
                onClick={() => {
                  const first = anchorAlbum.tracks.find((t) => t.isPlayable) ?? anchorAlbum.tracks[0];
                  if (first) onPlayTrack(anchorAlbum, first);
                }}
                className="inline-flex items-center gap-2 rounded-[11px] bg-[#70E000] px-5 py-2.5 text-xs font-black text-[#0B0D0E] hover:bg-[#7EF20C] transition-colors cursor-pointer"
              >
                <AppIcon name="media.play" size={14} filled stateMotion="play" />
                <span>{copy.playAlbum}</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenAlbum(anchorAlbum)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#141815] dark:text-[#F5F7F5] hover:text-[#2D6200] dark:hover:text-[#70E000] transition-colors cursor-pointer"
              >
                <span>{copy.tracksHeading}</span>
                <AppIcon name={directionalArrow} size={14} />
              </button>
            </div>
          </div>
        </motion.div>

        {/* Supporting Editorial Albums Stack */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-3.5">
          {supportingAlbums.map((album, idx) => {
            const media = catalog.find((m) => m.id === album.mediaId);
            const firstPlayable = album.tracks.find((t) => t.isPlayable) ?? album.tracks[0];
            return (
              <motion.div
                key={album.id}
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
                onClick={() => onOpenAlbum(album)}
                className="group relative flex flex-1 items-center gap-4 overflow-hidden rounded-[16px] border border-[#111412]/[0.09] dark:border-white/[0.09] bg-white/92 dark:bg-[#181C1E]/92 p-4 transition-all hover:border-[#70E000]/45 hover:bg-[#ECEFED] dark:hover:bg-[#202426] cursor-pointer"
              >
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-[11px] border border-[#111412]/10 dark:border-white/10 bg-[#F4F6F5] dark:bg-[#0B0D0E]">
                  <MediaImage
                    src={album.coverImage}
                    alt={tText(album.title, language)}
                    contentId={`soundtrack:${album.id}`}
                    titleFallback={tText(album.title, language)}
                    loading="lazy"
                    className="h-full w-full"
                    imgClassName="transition-transform duration-500 group-hover:scale-105"
                  />
                  {firstPlayable && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onPlayTrack(album, firstPlayable);
                      }}
                      aria-label={copy.playTrack}
                      className="absolute inset-0 flex items-center justify-center bg-[#F4F6F5]/55 dark:bg-[#0B0D0E]/55 opacity-0 group-hover:opacity-100 transition-opacity text-[#2D6200] dark:text-[#70E000] cursor-pointer"
                    >
                      <AppIcon name="media.play" size="md" filled stateMotion="play" className="ms-0.5" />
                    </button>
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-2 text-[11px] font-mono-tabular text-[#555E58] dark:text-[#92999A]">
                    <span className="text-[#2D6200] dark:text-[#70E000] font-bold">{copy.genres[album.genre]}</span>
                    <span aria-hidden="true">·</span>
                    <span>{album.releaseYear}</span>
                  </div>

                  <h3 className="text-sm font-extrabold text-[#141815] dark:text-[#F5F7F5] group-hover:text-[#2D6200] dark:group-hover:text-[#70E000] transition-colors truncate">
                    {tText(album.title, language)}
                  </h3>

                  <p className="text-xs text-[#555E58] dark:text-[#92999A] truncate">
                    {tText(album.composer, language)}
                    {media ? ` · ${tText(media.title, language)}` : ''}
                  </p>

                  <div className="flex items-center gap-1.5 text-[11px] font-mono-tabular text-[#555E58] dark:text-[#92999A]">
                    <AppIcon name="media.disc" size={12} tone="active" />
                    <span>
                      {album.trackCount} {copy.tracksCount}
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
