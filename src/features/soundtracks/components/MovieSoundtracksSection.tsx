import React from 'react';
import { AppIcon } from '../../../components/icons';
import { Language, MediaItem, tText } from '../../../types/streaming';
import { MediaImage } from '../../../components/MediaImage';
import { SoundTrackAlbum, SoundTrackTrack } from '../models/soundtrackModel';
import { FENZO_SOUNDTRACKS } from '../data/soundtracksData';

interface MovieSoundtracksSectionProps {
  media: MediaItem;
  language: Language;
  onOpenAlbum: (album: SoundTrackAlbum) => void;
  onPlayTrack: (album: SoundTrackAlbum, track: SoundTrackTrack) => void;
}

export const MovieSoundtracksSection: React.FC<MovieSoundtracksSectionProps> = ({
  media,
  language,
  onOpenAlbum,
  onPlayTrack,
}) => {
  const matchingAlbums = FENZO_SOUNDTRACKS.filter((a) => a.mediaId === media.id);
  if (matchingAlbums.length === 0) return null;

  return (
    <div className="w-full px-3 sm:px-5 lg:px-6 space-y-4 pt-6 border-t border-[#111412]/[0.08] dark:border-white/[0.08]">
      <div className="flex items-center gap-2.5">
        <AppIcon name="media.disc" size="md" tone="active" />
        <h3 className="text-lg font-extrabold text-[#141815] dark:text-[#F5F7F5]">
          {language === 'fa'
            ? 'موسیقی متن رسمی'
            : language === 'ar'
            ? 'الموسيقى التصويرية الرسمية'
            : 'Official Soundtracks'}
        </h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {matchingAlbums.map((album) => {
          const firstTrack = album.tracks.find((t) => t.isPlayable) ?? album.tracks[0];
          return (
            <div
              key={album.id}
              onClick={() => onOpenAlbum(album)}
              className="group flex items-center gap-4 rounded-[15px] bg-white dark:bg-[#181C1E] border border-[#111412]/[0.09] dark:border-white/[0.09] p-3.5 hover:border-[#70E000]/55 transition-all cursor-pointer text-start"
            >
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-[10px] border border-[#111412]/10 dark:border-white/10 bg-[#F4F6F5] dark:bg-[#0B0D0E]">
                <MediaImage
                  src={album.coverImage}
                  alt={tText(album.title, language)}
                  contentId={`soundtrack:${album.id}`}
                  titleFallback={tText(album.title, language)}
                  loading="lazy"
                  className="h-full w-full"
                  imgClassName="transition-transform group-hover:scale-105"
                />
                {firstTrack && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onPlayTrack(album, firstTrack);
                    }}
                    aria-label="Play album"
                    className="absolute inset-0 bg-[#F4F6F5]/55 dark:bg-[#0B0D0E]/55 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-[#2D6200] dark:text-[#70E000] cursor-pointer"
                  >
                    <AppIcon name="media.play" size="md" filled stateMotion="play" className="ms-0.5" />
                  </button>
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-1">
                <p className="text-xs sm:text-sm font-bold text-[#141815] dark:text-[#F5F7F5] group-hover:text-[#2D6200] dark:group-hover:text-[#70E000] transition-colors truncate">
                  {tText(album.title, language)}
                </p>
                <p className="text-[11px] text-[#555E58] dark:text-[#92999A] truncate">
                  {language === 'fa' ? 'آهنگ‌ساز:' : language === 'ar' ? 'المؤلف:' : 'Composer:'}{' '}
                  {tText(album.composer, language)}
                </p>
                <p className="text-[11px] font-mono-tabular text-[#2D6200] dark:text-[#70E000]">
                  {album.trackCount}{' '}
                  {language === 'fa' ? 'قطعه' : language === 'ar' ? 'مقاطع' : 'tracks'} ·{' '}
                  {album.releaseYear}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
