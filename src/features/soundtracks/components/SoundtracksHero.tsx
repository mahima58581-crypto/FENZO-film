import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Language, MediaItem, tText } from '../../../types/streaming';
import { MediaImage } from '../../../components/MediaImage';
import { AppIcon } from '../../../components/icons';
import { SoundTrackAlbum, SoundTrackTrack } from '../models/soundtrackModel';
import { SOUNDTRACKS_COPY } from '../utils/soundtrackCopy';

interface SoundtracksHeroProps {
  language: Language;
  catalog: MediaItem[];
  featuredAlbum: SoundTrackAlbum;
  currentAlbum: SoundTrackAlbum | null;
  currentTrack: SoundTrackTrack | null;
  isAudioPlaying: boolean;
  totalAlbumsCount: number;
  totalTracksCount: number;
  onPlayAlbum: (album: SoundTrackAlbum, track?: SoundTrackTrack) => void;
  onTogglePlay?: () => void;
  onOpenAlbum: (album: SoundTrackAlbum) => void;
  onExploreAlbums: () => void;
}

const WAVE_BAR_HEIGHTS = [
  24, 42, 68, 38, 84, 52, 92, 46, 76, 60, 96, 44, 72, 58, 88, 34,
  64, 78, 48, 90, 56, 70, 40, 82, 50, 66, 36, 58, 44, 30,
];

export const SoundtracksHero: React.FC<SoundtracksHeroProps> = ({
  language,
  catalog,
  featuredAlbum,
  currentAlbum,
  currentTrack,
  isAudioPlaying,
  totalAlbumsCount,
  totalTracksCount,
  onPlayAlbum,
  onTogglePlay,
  onOpenAlbum,
  onExploreAlbums,
}) => {
  const copy = SOUNDTRACKS_COPY[language];
  const prefersReduced = useReducedMotion();

  const spotlightAlbum = currentAlbum ?? featuredAlbum;
  const spotlightTrack = currentTrack ?? spotlightAlbum.tracks.find((t) => t.isPlayable) ?? spotlightAlbum.tracks[0];
  const associatedMedia = catalog.find((m) => m.id === spotlightAlbum.mediaId);
  const isSpotlightCurrentlyPlaying =
    Boolean(isAudioPlaying && currentAlbum && spotlightAlbum.id === currentAlbum.id);

  return (
    <section className="relative overflow-hidden border-b border-[#111412]/[0.08] dark:border-white/[0.08] bg-[#F4F6F5] dark:bg-[#0B0D0E]">
      {/* Fine grid texture + layered obsidian/emerald radial light */}
      <div aria-hidden="true" className="fenzo-st-texture pointer-events-none absolute inset-0 opacity-60" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_62%_at_18%_0%,rgba(112,224,0,0.13),transparent_62%),radial-gradient(ellipse_52%_52%_at_88%_18%,rgba(245,247,245,0.05),transparent_68%)]"
      />
      <div
        aria-hidden="true"
        className="fenzo-st-ambient-orb pointer-events-none absolute -top-28 start-1/3 h-72 w-72 rounded-full bg-[#70E000]/10 blur-[120px]"
      />

      {/* Responsive Background Waveform Strip */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 flex h-28 items-end justify-between gap-1.5 px-6 sm:px-12 opacity-30"
      >
        {WAVE_BAR_HEIGHTS.map((heightPct, idx) => (
          <span
            key={idx}
            style={{
              height: `${heightPct}%`,
              animationDelay: `${(idx % 9) * 0.11}s`,
            }}
            className={`flex-1 rounded-t-[2px] bg-gradient-to-t from-[#70E000]/10 via-[#70E000]/45 to-[#70E000] ${
              isAudioPlaying ? 'fenzo-st-wave-bar-live' : 'fenzo-st-wave-bar-idle'
            }`}
          />
        ))}
      </div>

      <div className="relative z-10 fenzo-shell py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Editorial Title & Actions */}
          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 flex flex-col justify-between space-y-6"
          >
            <div className="space-y-4">
              {/* Custom Geometric Aperture Brand Identity (no generic music note icon) */}
              <div className="inline-flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-[9px] border border-[#70E000]/40 bg-[#F4F6F5] dark:bg-[#111416] text-[#2D6200] dark:text-[#70E000]"
                >
                  <AppIcon name="nav.soundtracks" size={18} />
                </span>
                <span className="text-xs font-extrabold tracking-[0.18em] text-[#2D6200] dark:text-[#70E000]">
                  {copy.brandLockup}
                </span>
              </div>

              <h1 className="max-w-2xl text-[clamp(2rem,4vw,3.5rem)] font-black tracking-tight text-[#141815] dark:text-[#F5F7F5] leading-[1.15] text-balance">
                {copy.pageTitle}
              </h1>

              <p className="max-w-2xl text-sm sm:text-base text-[#555E58] dark:text-[#92999A] leading-[1.75]">
                {copy.subtitle}
              </p>
            </div>

            <div className="space-y-5">
              {/* Primary & Secondary Hero Actions */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    if (isSpotlightCurrentlyPlaying && onTogglePlay) {
                      onTogglePlay();
                    } else if (spotlightTrack) {
                      onPlayAlbum(spotlightAlbum, spotlightTrack);
                    }
                  }}
                  className="inline-flex items-center justify-center gap-2.5 rounded-[12px] bg-[#70E000] px-6 py-3.5 text-sm font-black text-[#0B0D0E] shadow-[0_14px_34px_-10px_rgba(112,224,0,0.55)] transition-transform hover:-translate-y-0.5 hover:bg-[#7EF20C] cursor-pointer"
                >
                  {isSpotlightCurrentlyPlaying ? (
                    <AppIcon name="player.pause" size="xs" filled />
                  ) : (
                    <AppIcon name="player.play" size="xs" filled stateMotion="play" />
                  )}
                  <span>
                    {isSpotlightCurrentlyPlaying ? copy.pauseTrack : copy.heroListenFeaturedCta}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onExploreAlbums}
                  className="inline-flex items-center justify-center gap-2 rounded-[12px] border border-[#111412]/14 dark:border-white/14 bg-white/90 dark:bg-[#181C1E]/90 px-5 py-3.5 text-sm font-bold text-[#141815] dark:text-[#F5F7F5] transition-colors hover:border-[#70E000]/50 hover:bg-[#ECEFED] dark:hover:bg-[#202426] cursor-pointer"
                >
                  <span>{copy.heroExploreAlbumsCta}</span>
                  <AppIcon name="ui.arrowDown" size="xs" className="text-[#2D6200] dark:text-[#70E000]" />
                </button>
              </div>

              {/* Clean Unboxed Audio Catalog Summary */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#555E58] dark:text-[#92999A]">
                <span className="font-mono-tabular">
                  <strong className="text-[#141815] dark:text-[#F5F7F5]">{totalAlbumsCount}</strong> {copy.albumsCountLabel}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">
                  <strong className="text-[#141815] dark:text-[#F5F7F5]">{totalTracksCount}</strong> {copy.tracksCount}
                </span>
                {associatedMedia && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{tText(associatedMedia.title, language)}</span>
                  </>
                )}
              </div>
            </div>
          </motion.div>

          {/* Featured Studio Sound Console Card */}
          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.48, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 flex"
          >
            <div className="fenzo-st-surface-emerald flex w-full flex-col justify-between overflow-hidden rounded-[18px] p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#111412]/[0.08] dark:border-white/[0.08]">
                <span className="inline-flex items-center gap-2 text-xs font-bold text-[#2D6200] dark:text-[#70E000]">
                  {isSpotlightCurrentlyPlaying ? (
                    <AppIcon name="player.volumeHigh" size="xs" />
                  ) : (
                    <AppIcon name="media.disc" size="xs" />
                  )}
                  <span>
                    {isSpotlightCurrentlyPlaying
                      ? copy.heroNowPlayingLabel
                      : copy.exclusiveEyebrow}
                  </span>
                </span>

                <span className="font-mono-tabular text-xs font-semibold text-[#555E58] dark:text-[#92999A]">
                  {spotlightAlbum.releaseYear}
                </span>
              </div>

              <div className="my-5 flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => onOpenAlbum(spotlightAlbum)}
                  className="group relative h-24 w-24 sm:h-28 sm:w-28 shrink-0 overflow-hidden rounded-[14px] border border-[#111412]/15 dark:border-white/15 bg-[#F4F6F5] dark:bg-[#0B0D0E] cursor-pointer"
                >
                  <MediaImage
                    src={spotlightAlbum.coverImage}
                    alt={tText(spotlightAlbum.title, language)}
                    contentId={`soundtrack:${spotlightAlbum.id}`}
                    titleFallback={tText(spotlightAlbum.title, language)}
                    loading="eager"
                    fetchPriority="high"
                    className="h-full w-full"
                    imgClassName="transition-transform duration-500 group-hover:scale-105"
                  />
                </button>

                <div className="min-w-0 flex-1 space-y-1.5">
                  <p className="text-[11px] font-semibold text-[#2D6200] dark:text-[#70E000] truncate">
                    {copy.genres[spotlightAlbum.genre]}
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenAlbum(spotlightAlbum)}
                    className="block w-full text-start text-base sm:text-lg font-black text-[#141815] dark:text-[#F5F7F5] hover:text-[#2D6200] dark:hover:text-[#70E000] transition-colors line-clamp-2 cursor-pointer"
                  >
                    {tText(spotlightAlbum.title, language)}
                  </button>
                  <p className="text-xs text-[#555E58] dark:text-[#92999A] truncate">
                    {tText(spotlightAlbum.composer, language)}
                  </p>
                </div>
              </div>

              {/* Active Track Preview + Responsive Mini Waveform */}
              {spotlightTrack && (
                <div className="flex items-center justify-between gap-3 rounded-[12px] border border-[#111412]/[0.08] dark:border-white/[0.08] bg-[#F4F6F5]/85 dark:bg-[#0B0D0E]/85 px-3.5 py-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-[#141815] dark:text-[#F5F7F5] truncate">
                      {tText(spotlightTrack.title, language)}
                    </p>
                    <p className="mt-0.5 text-[11px] font-mono-tabular text-[#555E58] dark:text-[#92999A]">
                      {Math.floor(spotlightTrack.durationSeconds / 60)}:
                      {String(spotlightTrack.durationSeconds % 60).padStart(2, '0')}
                    </p>
                  </div>

                  {/* Live Acoustic Meter */}
                  <div aria-hidden="true" className="flex h-6 items-end gap-1">
                    {[55, 92, 42, 78, 60].map((h, i) => (
                      <span
                        key={i}
                        style={{
                          height: `${h}%`,
                          animationDelay: `${i * 0.14}s`,
                        }}
                        className={`w-1 rounded-full bg-[#70E000] ${
                          isSpotlightCurrentlyPlaying
                            ? 'fenzo-st-wave-bar-live'
                            : 'fenzo-st-wave-bar-idle opacity-45'
                        }`}
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (isSpotlightCurrentlyPlaying && onTogglePlay) {
                        onTogglePlay();
                      } else {
                        onPlayAlbum(spotlightAlbum, spotlightTrack);
                      }
                    }}
                    aria-label={isSpotlightCurrentlyPlaying ? copy.pauseTrack : copy.playTrack}
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#70E000] text-[#0B0D0E] transition-transform hover:scale-105 cursor-pointer"
                  >
                    {isSpotlightCurrentlyPlaying ? (
                      <AppIcon name="player.pause" size="xs" filled />
                    ) : (
                      <AppIcon name="player.play" size="xs" filled stateMotion="play" className="ms-0.5" />
                    )}
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
