import React, { useMemo } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  Clock,
  Disc3,
  Film,
  Pause,
  Play,
  Share2,
  UserRound,
} from 'lucide-react';
import { Language, MediaItem, isRtlLanguage, tText } from '../../../types/streaming';
import { MediaImage } from '../../../components/MediaImage';
import { VERIFIED_PEOPLE_DB } from '../../cast/data/peopleDatabase';
import { SoundtrackCard } from '../components/SoundtrackCard';
import { FENZO_SOUNDTRACKS } from '../data/soundtracksData';
import { SoundTrackAlbum, SoundTrackTrack } from '../models/soundtrackModel';
import { SOUNDTRACKS_COPY } from '../utils/soundtrackCopy';
import '../styles/soundtracks.css';

interface SoundtrackDetailPageProps {
  album: SoundTrackAlbum;
  catalog: MediaItem[];
  language: Language;
  watchlist: string[];
  currentTrack: SoundTrackTrack | null;
  isPlaying: boolean;
  onBack: () => void;
  onOpenDetails: (item: MediaItem) => void;
  onToggleWatchlist: (id: string) => void;
  onPlayTrack: (album: SoundTrackAlbum, track: SoundTrackTrack) => void;
  onTogglePlay: () => void;
  onSelectAlbum?: (album: SoundTrackAlbum) => void;
  onOpenComposerProfile?: (personId: string) => void;
  onShowToast: (msg: string) => void;
}

const formatSeconds = (secs: number): string => {
  const safe = Math.max(0, Math.floor(secs));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
};

export const SoundtrackDetailPage: React.FC<SoundtrackDetailPageProps> = ({
  album,
  catalog,
  language,
  watchlist,
  currentTrack,
  isPlaying,
  onBack,
  onOpenDetails,
  onToggleWatchlist,
  onPlayTrack,
  onTogglePlay,
  onSelectAlbum,
  onOpenComposerProfile,
  onShowToast,
}) => {
  const copy = SOUNDTRACKS_COPY[language];
  const prefersReduced = useReducedMotion();
  const isRtl = isRtlLanguage(language);
  const BackArrow = isRtl ? ArrowRight : ArrowLeft;

  const associatedMedia = catalog.find((m) => m.id === album.mediaId) || catalog[0];
  const isSaved = watchlist.includes(associatedMedia.id);
  const genreLabel = copy.genres[album.genre];

  const matchedComposer = useMemo(() => {
    const compLower = album.composer.en.toLowerCase();
    return Object.values(VERIFIED_PEOPLE_DB).find(
      (p) =>
        p.knownForDepartment === 'Composing' &&
        compLower.includes(p.name.en.toLowerCase())
    );
  }, [album.composer.en]);

  const relatedAlbums = useMemo(() => {
    return FENZO_SOUNDTRACKS.filter((other) => other.id !== album.id)
      .sort((a, b) => {
        const aScore =
          (a.genre === album.genre ? 2 : 0) +
          (a.composer.en === album.composer.en ? 3 : 0);
        const bScore =
          (b.genre === album.genre ? 2 : 0) +
          (b.composer.en === album.composer.en ? 3 : 0);
        return bScore - aScore;
      })
      .slice(0, 4);
  }, [album]);

  const handleShare = async () => {
    const title = tText(album.title, language);
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // Fallback
      }
    }
    try {
      await navigator.clipboard?.writeText(url);
    } catch {
      // Ignore
    }
    onShowToast(`${title} · ${copy.linkCopied}`);
  };

  const isAnyTrackInThisAlbumPlaying =
    Boolean(isPlaying && currentTrack && album.tracks.some((t) => t.id === currentTrack.id));

  return (
    <div className="fenzo-st-canvas min-h-screen pb-32 pt-6">
      {/* Back button */}
      <div className="fenzo-shell mb-6">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-[11px] border border-white/12 bg-[#181C1E]/90 px-4 py-2 text-xs font-bold text-[#F5F7F5] hover:border-[#70E000]/50 hover:text-[#70E000] transition-colors cursor-pointer"
        >
          <BackArrow className="h-4 w-4" aria-hidden="true" />
          <span>{copy.backToSoundtracks}</span>
        </button>
      </div>

      {/* Immersive Album Hero Header */}
      <div className="fenzo-shell mb-10">
        <motion.div
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
          className="relative overflow-hidden rounded-[22px] border border-white/10 bg-[#181C1E] p-6 sm:p-10 shadow-[0_28px_80px_rgba(0,0,0,0.9)]"
        >
          {/* Blurred backdrop artwork */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden opacity-28 blur-3xl scale-110"
          >
            <MediaImage
              src={album.backdropImage || album.coverImage}
              alt=""
              ariaHidden
              contentId={`soundtrack:${album.id}`}
              loading="eager"
              className="h-full w-full"
            />
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B0D0E]/96 via-[#111416]/90 to-[#181C1E]/78"
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Large 1:1 Album Artwork */}
            <div className="lg:col-span-4 flex justify-center">
              <div className="relative aspect-square w-60 sm:w-80 overflow-hidden rounded-[18px] border border-[#70E000]/35 bg-[#0B0D0E] shadow-[0_24px_60px_rgba(0,0,0,0.85)]">
                <MediaImage
                  src={album.coverImage}
                  alt={tText(album.title, language)}
                  contentId={`soundtrack:${album.id}`}
                  titleFallback={tText(album.title, language)}
                  loading="eager"
                  fetchPriority="high"
                  className="h-full w-full"
                />
              </div>
            </div>

            {/* Album Info & Actions */}
            <div className="lg:col-span-8 space-y-4 text-start">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono-tabular text-[#92999A]">
                <span className="font-bold text-[#70E000]">{genreLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{album.releaseYear}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {album.trackCount} {copy.tracksCount}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {Math.round(album.totalDurationSeconds / 60)}{' '}
                  {language === 'fa' ? 'دقیقه' : language === 'ar' ? 'د' : 'min'}
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-[#F5F7F5] text-balance">
                {tText(album.title, language)}
              </h1>

              <div className="flex flex-wrap items-center gap-3 text-sm">
                <p className="text-[#92999A]">
                  <span className="text-[#F5F7F5] font-bold">{copy.composerLabel}:</span>{' '}
                  {tText(album.composer, language)}
                </p>
                {matchedComposer && onOpenComposerProfile && (
                  <button
                    type="button"
                    onClick={() => onOpenComposerProfile(matchedComposer.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#70E000] hover:underline cursor-pointer"
                  >
                    <UserRound className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{copy.viewComposerProfile}</span>
                  </button>
                )}
              </div>

              <p className="text-xs sm:text-sm text-[#F5F7F5]/85 leading-relaxed max-w-3xl">
                {tText(album.description, language)}
              </p>

              {/* Primary & Secondary Actions */}
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    if (isAnyTrackInThisAlbumPlaying) {
                      onTogglePlay();
                      return;
                    }
                    const playable = album.tracks.find((t) => t.isPlayable) ?? album.tracks[0];
                    if (playable) onPlayTrack(album, playable);
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-[12px] bg-[#70E000] px-6 py-3 text-xs sm:text-sm font-black text-[#0B0D0E] shadow-[0_14px_32px_-10px_rgba(112,224,0,0.55)] hover:bg-[#7EF20C] transition-colors cursor-pointer"
                >
                  {isAnyTrackInThisAlbumPlaying ? (
                    <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
                  ) : (
                    <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                  )}
                  <span>
                    {isAnyTrackInThisAlbumPlaying ? copy.pauseTrack : copy.playAlbum}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenDetails(associatedMedia)}
                  className="inline-flex items-center gap-2 rounded-[12px] border border-white/14 bg-[#111416] px-4 py-3 text-xs sm:text-sm font-bold text-[#F5F7F5] hover:border-[#70E000]/50 transition-colors cursor-pointer"
                >
                  <Film className="h-4 w-4 text-[#70E000]" aria-hidden="true" />
                  <span>
                    {copy.viewMovie}: {tText(associatedMedia.title, language)}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleWatchlist(associatedMedia.id)}
                  className={`inline-flex items-center gap-2 rounded-[12px] border px-4 py-3 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                    isSaved
                      ? 'border-[#70E000]/55 bg-[#70E000]/12 text-[#70E000]'
                      : 'border-white/14 bg-[#111416] text-[#F5F7F5] hover:border-white/25'
                  }`}
                >
                  {isSaved ? (
                    <Check className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Bookmark className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>{isSaved ? copy.savedAlbum : copy.saveAlbum}</span>
                </button>

                <button
                  type="button"
                  onClick={handleShare}
                  aria-label={copy.shareAlbum}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-[12px] border border-white/14 bg-[#111416] text-[#F5F7F5] hover:border-[#70E000]/50 hover:text-[#70E000] transition-colors cursor-pointer"
                >
                  <Share2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Tracklist Section */}
      <div className="fenzo-shell space-y-12">
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg sm:text-xl font-black text-[#F5F7F5]">
              {copy.tracksHeading} ({album.tracks.length})
            </h2>
            <span className="inline-flex items-center gap-1.5 text-xs text-[#92999A]">
              <Clock className="h-3.5 w-3.5 text-[#70E000]" aria-hidden="true" />
              <span className="font-mono-tabular">
                {formatSeconds(
                  album.tracks.reduce((sum, t) => sum + t.durationSeconds, 0)
                )}
              </span>
            </span>
          </div>

          <div className="fenzo-st-surface rounded-[18px] divide-y divide-white/[0.07] overflow-hidden">
            {album.tracks.map((track) => {
              const isSelected = currentTrack?.id === track.id;
              const isThisPlaying = isSelected && isPlaying;
              const canPlay = Boolean(track.isPlayable && track.audioUrl);

              return (
                <div
                  key={track.id}
                  onClick={() => {
                    if (isSelected && canPlay) {
                      onTogglePlay();
                    } else if (canPlay) {
                      onPlayTrack(album, track);
                    }
                  }}
                  className={`group flex items-center justify-between gap-4 p-4 sm:px-6 transition-colors ${
                    canPlay ? 'cursor-pointer hover:bg-white/[0.04]' : 'opacity-75'
                  } ${isSelected ? 'bg-[#70E000]/[0.08]' : ''}`}
                >
                  <div className="flex items-center gap-4 min-w-0">
                    {isThisPlaying ? (
                      <div aria-hidden="true" className="flex w-6 h-4 items-end justify-center gap-0.5">
                        <span className="fenzo-st-wave-bar-live h-3 w-0.5 rounded-full bg-[#70E000]" />
                        <span
                          className="fenzo-st-wave-bar-live h-4 w-0.5 rounded-full bg-[#70E000]"
                          style={{ animationDelay: '0.18s' }}
                        />
                        <span
                          className="fenzo-st-wave-bar-live h-2.5 w-0.5 rounded-full bg-[#70E000]"
                          style={{ animationDelay: '0.36s' }}
                        />
                      </div>
                    ) : (
                      <span
                        className={`w-6 text-center text-xs font-mono-tabular font-bold ${
                          isSelected ? 'text-[#70E000]' : 'text-[#92999A]'
                        }`}
                      >
                        {String(track.trackNumber).padStart(2, '0')}
                      </span>
                    )}

                    <div className="min-w-0 space-y-0.5">
                      <p
                        className={`text-xs sm:text-sm font-bold truncate ${
                          isSelected
                            ? 'text-[#70E000]'
                            : 'text-[#F5F7F5] group-hover:text-[#70E000]'
                        }`}
                      >
                        {tText(track.title, language)}
                      </p>
                      <p className="text-[11px] text-[#92999A] truncate">
                        {tText(track.artist, language)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    {canPlay ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (isSelected) {
                            onTogglePlay();
                          } else {
                            onPlayTrack(album, track);
                          }
                        }}
                        aria-label={isThisPlaying ? copy.pauseTrack : copy.playTrack}
                        className={`flex h-9 w-9 items-center justify-center rounded-[10px] border transition-colors cursor-pointer ${
                          isSelected
                            ? 'border-[#70E000] bg-[#70E000] text-[#0B0D0E]'
                            : 'border-white/12 bg-[#0B0D0E] text-[#F5F7F5] group-hover:border-[#70E000] group-hover:bg-[#70E000] group-hover:text-[#0B0D0E]'
                        }`}
                      >
                        {isThisPlaying ? (
                          <Pause className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        ) : (
                          <Play className="h-3.5 w-3.5 fill-current ms-0.5" aria-hidden="true" />
                        )}
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-[11px] text-[#92999A]">
                        <AlertCircle className="h-3.5 w-3.5 text-[#92999A]" aria-hidden="true" />
                        <span className="hidden sm:inline">
                          {track.legalNotice
                            ? tText(track.legalNotice, language)
                            : copy.audioUnavailableTitle}
                        </span>
                      </span>
                    )}

                    <span className="w-10 text-end text-xs font-mono-tabular text-[#92999A]">
                      {formatSeconds(track.durationSeconds)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Related Soundtracks */}
        {relatedAlbums.length > 0 && (
          <section className="space-y-5">
            <div className="flex items-center gap-2.5">
              <Disc3 className="h-5 w-5 text-[#70E000]" aria-hidden="true" />
              <h2 className="text-lg sm:text-xl font-black text-[#F5F7F5]">
                {copy.relatedHeading}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {relatedAlbums.map((rel) => (
                <SoundtrackCard
                  key={rel.id}
                  album={rel}
                  language={language}
                  associatedMedia={catalog.find((m) => m.id === rel.mediaId)}
                  isActiveAlbum={Boolean(
                    currentTrack && rel.tracks.some((t) => t.id === currentTrack.id)
                  )}
                  isAudioPlaying={isPlaying}
                  onOpenAlbum={(nextAlbum) => {
                    if (onSelectAlbum) {
                      onSelectAlbum(nextAlbum);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }
                  }}
                  onPlayAlbum={(nextAlbum) => {
                    const playable =
                      nextAlbum.tracks.find((t) => t.isPlayable) ?? nextAlbum.tracks[0];
                    if (playable) onPlayTrack(nextAlbum, playable);
                  }}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
