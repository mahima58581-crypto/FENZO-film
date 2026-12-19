import React from 'react';
import { AppIcon } from '../../../components/icons';
import { Language, MediaItem, tText } from '../../../types/streaming';
import { MediaImage } from '../../../components/MediaImage';
import { useInteractivePlanCard } from '../../membership/components/plans/useInteractivePlanCard';
import { SoundTrackAlbum } from '../models/soundtrackModel';
import { SOUNDTRACKS_COPY } from '../utils/soundtrackCopy';

interface SoundtrackCardProps {
  album: SoundTrackAlbum;
  language: Language;
  associatedMedia?: MediaItem;
  isActiveAlbum?: boolean;
  isAudioPlaying?: boolean;
  onOpenAlbum: (album: SoundTrackAlbum) => void;
  onPlayAlbum: (album: SoundTrackAlbum) => void;
}

export const SoundtrackCard: React.FC<SoundtrackCardProps> = ({
  album,
  language,
  associatedMedia,
  isActiveAlbum = false,
  isAudioPlaying = false,
  onOpenAlbum,
  onPlayAlbum,
}) => {
  const copy = SOUNDTRACKS_COPY[language];
  const genreLabel = copy.genres[album.genre];

  const { cardRef, canHoverDesktop, isHovered, glareX, glareY, rotateX, rotateY, parallaxX, parallaxY, bind } =
    useInteractivePlanCard({
      tiltStrength: 3.6,
      parallaxStrength: 5,
    });

  const albumTitle = tText(album.title, language);
  const composerName = tText(album.composer, language);
  const mediaTitle = associatedMedia ? tText(associatedMedia.title, language) : null;
  const isPlayingThis = isActiveAlbum && isAudioPlaying;

  return (
    <div
      ref={cardRef}
      {...bind}
      onClick={() => onOpenAlbum(album)}
      role="article"
      style={
        canHoverDesktop
          ? {
              transform: `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
              transition: isHovered ? 'transform 90ms linear' : 'transform 300ms cubic-bezier(0.16, 1, 0.3, 1)',
            }
          : undefined
      }
      className={`group relative flex flex-col overflow-hidden rounded-[16px] border transition-colors duration-250 cursor-pointer text-start ${
        isActiveAlbum
          ? 'border-[#70E000]/70 bg-white dark:bg-[#181C1E] shadow-[0_18px_40px_-14px_rgba(112,224,0,0.28)]'
          : 'border-[#111412]/[0.09] dark:border-white/[0.09] bg-white dark:bg-[#181C1E] hover:border-[#70E000]/50 shadow-[0_16px_38px_-20px_rgba(0,0,0,0.9)]'
      }`}
    >
      {/* Desktop Cursor-Following Emerald Spotlight */}
      {canHoverDesktop && isHovered && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 transition-opacity"
          style={{
            background: `radial-gradient(280px circle at ${glareX}% ${glareY}%, rgba(112, 224, 0, 0.13), transparent 65%)`,
          }}
        />
      )}

      {/* Large Cinematic Artwork Container */}
      <div className="relative aspect-[16/11] w-full overflow-hidden bg-[#F4F6F5] dark:bg-[#0B0D0E]">
        <MediaImage
          src={album.backdropImage || album.coverImage}
          alt={albumTitle}
          contentId={`soundtrack:${album.id}`}
          titleFallback={albumTitle}
          loading="lazy"
          imgStyle={
            canHoverDesktop
              ? {
                  transform: `translate3d(${parallaxX * 0.45}px, ${parallaxY * 0.45}px, 0) scale(${
                    isHovered ? 1.07 : 1.01
                  })`,
                  transition: isHovered ? 'transform 180ms ease-out' : 'transform 480ms cubic-bezier(0.16, 1, 0.3, 1)',
                }
              : undefined
          }
          className="h-full w-full"
          imgClassName={!canHoverDesktop ? 'group-hover:scale-105 transition-transform duration-500' : ''}
        />

        {/* Measured Gradient Scrim for 4.5:1 Legibility */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#181C1E] via-[#0B0D0E]/35 to-transparent"
        />

        {/* Animated Play Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onPlayAlbum(album);
          }}
          aria-label={isPlayingThis ? copy.pauseTrack : copy.playTrack}
          className={`absolute bottom-3 start-3 z-20 flex h-11 w-11 items-center justify-center rounded-[12px] bg-[#70E000] text-[#0B0D0E] shadow-[0_10px_26px_-6px_rgba(112,224,0,0.65)] transition-all duration-250 cursor-pointer hover:scale-105 ${
            isPlayingThis
              ? 'opacity-100 translate-y-0'
              : 'opacity-95 sm:opacity-0 sm:translate-y-2 group-hover:opacity-100 group-hover:translate-y-0'
          }`}
        >
          {isPlayingThis ? (
            <AppIcon name="media.pause" size="xs" filled />
          ) : (
            <AppIcon name="media.play" size="xs" filled stateMotion="play" className="ms-0.5" />
          )}
        </button>

        {/* Track Count & Duration Text Strip */}
        <div className="absolute bottom-3 end-3 z-20 rounded-[8px] border border-[#111412]/10 dark:border-white/10 bg-[#F4F6F5]/82 dark:bg-[#0B0D0E]/82 px-2.5 py-1 text-[11px] font-mono-tabular font-semibold text-[#141815] dark:text-[#F5F7F5] backdrop-blur-md">
          {album.trackCount} {copy.tracksCount}
        </div>
      </div>

      {/* Card Body with Zero-Pill Unboxed Metadata */}
      <div className="relative z-10 flex flex-1 flex-col justify-between p-4 sm:p-5 space-y-3">
        <div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#555E58] dark:text-[#92999A]">
            <span className="font-bold text-[#2D6200] dark:text-[#70E000]">{genreLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">{album.releaseYear}</span>
            {mediaTitle && (
              <>
                <span aria-hidden="true">·</span>
                <span className="truncate max-w-[140px]">{mediaTitle}</span>
              </>
            )}
          </div>

          <h3 className="mt-1.5 text-sm sm:text-[15px] font-extrabold text-[#141815] dark:text-[#F5F7F5] group-hover:text-[#2D6200] dark:group-hover:text-[#70E000] transition-colors line-clamp-1">
            {albumTitle}
          </h3>
        </div>

        <p className="text-xs text-[#555E58] dark:text-[#92999A] truncate">
          <span className="text-[#141815]/80 dark:text-[#F5F7F5]/80">{copy.composerLabel}:</span> {composerName}
        </p>
      </div>
    </div>
  );
};
