import React from 'react';
import { Disc3, Play } from 'lucide-react';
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
    <div className="space-y-4 pt-6 border-t border-white/[0.08]">
      <div className="flex items-center gap-2.5">
        <Disc3 className="h-5 w-5 text-[#70E000]" aria-hidden="true" />
        <h3 className="text-lg font-extrabold text-[#F5F7F5]">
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
              className="group flex items-center gap-4 rounded-[15px] bg-[#181C1E] border border-white/[0.09] p-3.5 hover:border-[#70E000]/55 transition-all cursor-pointer text-start"
            >
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-[10px] border border-white/10 bg-[#0B0D0E]">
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
                    className="absolute inset-0 bg-[#0B0D0E]/55 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-[#70E000] cursor-pointer"
                  >
                    <Play className="h-5 w-5 fill-current ms-0.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-1">
                <p className="text-xs sm:text-sm font-bold text-[#F5F7F5] group-hover:text-[#70E000] transition-colors truncate">
                  {tText(album.title, language)}
                </p>
                <p className="text-[11px] text-[#92999A] truncate">
                  {language === 'fa' ? 'آهنگ‌ساز:' : language === 'ar' ? 'المؤلف:' : 'Composer:'}{' '}
                  {tText(album.composer, language)}
                </p>
                <p className="text-[11px] font-mono-tabular text-[#70E000]">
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
