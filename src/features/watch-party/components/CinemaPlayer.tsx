import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Captions,
  Film,
  Headphones,
  Lock,
  Maximize,
  Minimize,
  Pause,
  Play,
  SlidersHorizontal,
  Volume1,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  Episode,
  Language,
  MediaItem,
  SubtitleLang,
  tText,
  UserPreferences,
} from '../../../types/streaming';
import { useMediaTracks } from '../../media-tracks/hooks/useMediaTracks';
import { createPlaybackManifest } from '../../player/services/playbackEngine';
import { FloatingReaction, WatchPartyRoom } from '../types/watchParty';
import { formatTimecode } from '../utils/roomHelpers';
import { WATCH_PARTY_COPY } from '../utils/watchPartyCopy';
import { FloatingReactionLayer } from './ReactionBar';

interface CinemaPlayerProps {
  room: WatchPartyRoom;
  media: MediaItem;
  language: Language;
  preferences: UserPreferences;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  isController: boolean;
  isReconnecting: boolean;
  floatingReactions: FloatingReaction[];
  onPlayPause: (isCurrentlyPlaying: boolean, currentTime: number) => void;
  onSeek: (targetTime: number) => void;
  onEpisodeChange: (episode: Episode, seasonNumber: number) => void;
  onPlaybackEnded: () => void;
  onMetadataLoaded: () => void;
}

export const CinemaPlayer: React.FC<CinemaPlayerProps> = ({
  room,
  media,
  language,
  preferences,
  videoRef,
  isController,
  isReconnecting,
  floatingReactions,
  onPlayPause,
  onSeek,
  onEpisodeChange,
  onPlaybackEnded,
  onMetadataLoaded,
}) => {
  const copy = WATCH_PARTY_COPY[language].cinema;
  const stageRef = useRef<HTMLDivElement | null>(null);

  const activeEpisode = useMemo(() => {
    if (media.type !== 'series' || !media.seasons) return undefined;
    const epId = room.playback.episodeId ?? room.episodeId;
    for (const s of media.seasons) {
      const found = s.episodes.find((ep) => ep.id === epId);
      if (found) return { episode: found, seasonNumber: s.seasonNumber };
    }
    const first = media.seasons[0]?.episodes[0];
    return first
      ? { episode: first, seasonNumber: media.seasons[0].seasonNumber }
      : undefined;
  }, [media, room.playback.episodeId, room.episodeId]);

  const manifest = useMemo(
    () => createPlaybackManifest(media, activeEpisode?.episode, false),
    [media, activeEpisode?.episode]
  );

  const [selectedQualityId, setSelectedQualityId] = useState<string>(
    manifest.qualities[0]?.id || 'auto'
  );
  const [localTime, setLocalTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isPlayingLocal, setIsPlayingLocal] = useState(room.playback.isPlaying);
  const [volume, setVolume] = useState(0.85);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [openMenu, setOpenMenu] = useState<'subtitles' | 'audio' | 'quality' | 'episodes' | null>(
    null
  );

  const activeSourceUrl = useMemo(() => {
    const q = manifest.qualities.find((item) => item.id === selectedQualityId && item.available);
    return q?.url || manifest.sourceUrl;
  }, [manifest, selectedQualityId]);

  const mediaTracks = useMediaTracks({
    videoRef,
    manifestSubtitles: manifest.subtitles,
    manifestAudio: manifest.audioTracks,
    initialSubtitleLang: preferences.subtitleLang,
    initialSubtitleSize: preferences.subtitleSize,
    initialAudioLang: preferences.audioLang,
    sourceKey: `${manifest.mediaId}-${manifest.episodeId || 'movie'}-${selectedQualityId}`,
  });

  const [activeCueText, setActiveCueText] = useState('');

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.volume = isMuted ? 0 : volume;
    video.muted = isMuted;
  }, [videoRef, volume, isMuted]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      setLocalTime(video.currentTime || 0);
      if (video.textTracks && mediaTracks.subtitleLang !== 'off') {
        let cueStr = '';
        for (let i = 0; i < video.textTracks.length; i++) {
          const track = video.textTracks[i];
          if (track.mode === 'showing' && track.activeCues && track.activeCues.length > 0) {
            const firstCue = track.activeCues[0] as VTTCue;
            if (firstCue?.text) cueStr = firstCue.text;
            break;
          }
        }
        setActiveCueText(cueStr);
      } else {
        setActiveCueText('');
      }
    };

    const handleLoadedMetadata = () => {
      setDuration(Number.isFinite(video.duration) ? video.duration : 0);
      onMetadataLoaded();
    };

    const handlePlay = () => setIsPlayingLocal(true);
    const handlePause = () => setIsPlayingLocal(false);
    const handleEnded = () => {
      setIsPlayingLocal(false);
      onPlaybackEnded();
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    video.addEventListener('play', handlePlay);
    video.addEventListener('pause', handlePause);
    video.addEventListener('ended', handleEnded);

    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('pause', handlePause);
      video.removeEventListener('ended', handleEnded);
    };
  }, [videoRef, mediaTracks.subtitleLang, onMetadataLoaded, onPlaybackEnded]);

  const toggleFullscreen = async () => {
    const el = stageRef.current;
    if (!el) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await el.requestFullscreen();
      }
    } catch {
      // Ignore fullscreen permissions failure
    }
  };

  const VolumeIcon = isMuted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;
  const progressPct = duration > 0 ? Math.min(100, (localTime / duration) * 100) : 0;

  return (
    <div
      ref={stageRef}
      className="relative w-full aspect-video bg-[#101114] rounded-[6px] overflow-hidden border border-[#9D9FA8]/35 shadow-[0_28px_72px_-16px_rgba(16,17,20,0.98)] select-none"
    >
      <video
        ref={videoRef}
        src={activeSourceUrl || undefined}
        poster={manifest.posterUrl}
        playsInline
        preload="metadata"
        crossOrigin="anonymous"
        onClick={() => onPlayPause(isPlayingLocal, localTime)}
        className="h-full w-full object-contain bg-[#101114] cursor-pointer"
      >
        {manifest.subtitles
          .filter((t) => t.id !== 'off' && Boolean(t.src))
          .map((track) => (
            <track
              key={track.id}
              kind="subtitles"
              src={track.src ?? undefined}
              srcLang={track.srclang}
              label={tText(track.label, language)}
            />
          ))}
      </video>

      {/* Top Subtle Title Overlay */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-3 bg-gradient-to-b from-[#101114]/90 via-[#101114]/45 to-transparent px-4 pt-3 pb-8">
        <div className="min-w-0">
          <h2 className="text-xs sm:text-sm font-extrabold text-[#F5F5F7] truncate">
            {tText(media.title, language)}
          </h2>
          {activeEpisode && (
            <p className="text-[11px] font-semibold text-[#70E000] truncate">
              S{activeEpisode.seasonNumber} · E{activeEpisode.episode.number} —{' '}
              {tText(activeEpisode.episode.title, language)}
            </p>
          )}
        </div>

        {!isController && (
          <div className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#101114]/90 border border-[#70E000]/45 px-2.5 py-1 text-[10px] font-bold text-[#70E000]">
            <Lock className="h-3 w-3" />
            <span>{copy.hostControlsNotice}</span>
          </div>
        )}
      </div>

      {/* Floating Non-Obstructive Reactions Layer */}
      <FloatingReactionLayer reactions={floatingReactions} />

      {/* Reconnecting Overlay */}
      {isReconnecting && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#101114]/75 backdrop-blur-sm">
          <div className="rounded-[5px] bg-[#191A1F] border border-[#9D9FA8]/60 px-4 py-2.5 text-xs font-bold text-[#F5F5F7]">
            {copy.reconnectingLabel}
          </div>
        </div>
      )}

      {/* Room Playback Ended Overlay */}
      {room.status === 'ended' && !isReconnecting && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#101114]/80 px-4 text-center">
          <div className="max-w-sm space-y-3">
            <p className="text-xs sm:text-sm font-semibold text-[#F5F5F7]">{copy.endedBanner}</p>
            {isController && (
              <button
                type="button"
                onClick={() => onSeek(0)}
                className="fenzo-btn fenzo-btn-primary min-h-[40px] px-4 text-xs"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>Replay</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* WebVTT Subtitle Overlay */}
      {activeCueText && (
        <div className="pointer-events-none absolute inset-x-6 bottom-20 z-20 flex justify-center">
          <p className="max-w-2xl rounded-[4px] bg-[#101114]/90 px-3 py-1.5 text-center text-xs sm:text-sm font-medium text-[#F5F5F7] shadow-xl">
            {activeCueText}
          </p>
        </div>
      )}

      {/* Settings Popovers (Subtitles, Audio, Quality, Episodes) */}
      {openMenu && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute bottom-16 end-3 z-30 w-64 rounded-[6px] bg-[#191A1F]/98 border border-[#9D9FA8]/45 p-3 shadow-2xl space-y-2"
        >
          {openMenu === 'subtitles' && (
            <div className="space-y-1">
              <p className="text-[11px] font-bold text-[#9D9FA8] mb-1.5">{copy.subtitlesLabel}</p>
              {mediaTracks.detectedSubtitles.map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => {
                    mediaTracks.setSubtitleLang(sub.id as SubtitleLang);
                    setOpenMenu(null);
                  }}
                  className={`w-full text-start rounded-[4px] px-2.5 py-1.5 text-xs cursor-pointer ${
                    mediaTracks.subtitleLang === sub.id
                      ? 'bg-[#101114] border border-[#70E000]/60 text-[#70E000] font-bold'
                      : 'text-[#F5F5F7] hover:bg-[#101114]'
                  }`}
                >
                  {tText(sub.label, language)}
                </button>
              ))}
            </div>
          )}

          {openMenu === 'audio' && (
            <div className="space-y-1">
              <p className="text-[11px] font-bold text-[#9D9FA8] mb-1.5">{copy.audioLabel}</p>
              {mediaTracks.detectedAudioTracks.map((aud) => (
                <button
                  key={aud.id}
                  type="button"
                  onClick={() => {
                    mediaTracks.setSelectedAudioId(aud.id);
                    setOpenMenu(null);
                  }}
                  className={`w-full text-start rounded-[4px] px-2.5 py-1.5 text-xs cursor-pointer ${
                    mediaTracks.selectedAudioId === aud.id
                      ? 'bg-[#101114] border border-[#70E000]/60 text-[#70E000] font-bold'
                      : 'text-[#F5F5F7] hover:bg-[#101114]'
                  }`}
                >
                  {tText(aud.label, language)}
                </button>
              ))}
            </div>
          )}

          {openMenu === 'quality' && (
            <div className="space-y-1">
              <p className="text-[11px] font-bold text-[#9D9FA8] mb-1.5">{copy.qualityLabel}</p>
              {manifest.qualities.map((q) => (
                <button
                  key={q.id}
                  type="button"
                  disabled={!q.available}
                  onClick={() => {
                    setSelectedQualityId(q.id);
                    setOpenMenu(null);
                  }}
                  className={`w-full flex items-center justify-between rounded-[4px] px-2.5 py-1.5 text-xs cursor-pointer disabled:opacity-45 ${
                    selectedQualityId === q.id
                      ? 'bg-[#101114] border border-[#70E000]/60 text-[#70E000] font-bold'
                      : 'text-[#F5F5F7] hover:bg-[#101114]'
                  }`}
                >
                  <span>{q.label}</span>
                  <span className="text-[10px] font-mono-tabular text-[#9D9FA8]">
                    {q.resolution}
                  </span>
                </button>
              ))}
            </div>
          )}

          {openMenu === 'episodes' && media.seasons && (
            <div className="space-y-1.5 max-h-52 overflow-y-auto no-scrollbar">
              <p className="text-[11px] font-bold text-[#70E000] mb-1">{copy.episodesButton}</p>
              {media.seasons.flatMap((season) =>
                season.episodes.map((ep) => {
                  const active = ep.id === activeEpisode?.episode.id;
                  return (
                    <button
                      key={ep.id}
                      type="button"
                      disabled={!isController}
                      onClick={() => {
                        onEpisodeChange(ep, season.seasonNumber);
                        setOpenMenu(null);
                      }}
                      className={`w-full text-start rounded-[4px] px-2.5 py-1.5 text-xs cursor-pointer disabled:opacity-50 ${
                        active
                          ? 'bg-[#101114] border border-[#70E000]/70 text-[#70E000] font-bold'
                          : 'text-[#F5F5F7] hover:bg-[#101114]'
                      }`}
                    >
                      S{season.seasonNumber} · E{ep.number} — {tText(ep.title, language)}
                    </button>
                  );
                })
              )}
            </div>
          )}
        </div>
      )}

      {/* Bottom Synchronized Control Bar */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#101114] via-[#101114]/90 to-transparent px-3 sm:px-4 pt-8 pb-2.5"
      >
        {/* Timeline Scrub Bar */}
        <div className="relative flex items-center gap-2 mb-2">
          <input
            type="range"
            min={0}
            max={duration || 100}
            step={0.5}
            value={localTime}
            disabled={!isController}
            onChange={(e) => onSeek(Number(e.target.value))}
            aria-label="Synchronized playback timeline"
            style={{
              background: `linear-gradient(to right, #70E000 0%, #3E414A ${progressPct}%, rgba(157,159,168,0.3) ${progressPct}%, rgba(157,159,168,0.3) 100%)`,
            }}
            className="h-1.5 w-full appearance-none rounded-[2px] cursor-pointer disabled:cursor-not-allowed accent-[#70E000]"
          />
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            {/* Play / Pause */}
            <button
              type="button"
              onClick={() => onPlayPause(isPlayingLocal, localTime)}
              aria-label={isPlayingLocal ? 'Pause' : 'Play'}
              className={`fenzo-btn fenzo-btn-play h-9 w-9 !p-0 ${
                !isController ? 'opacity-75' : ''
              }`}
            >
              {isPlayingLocal ? (
                <Pause className="h-4 w-4 fill-current" />
              ) : (
                <Play className="h-4 w-4 fill-current ms-0.5" />
              )}
            </button>

            {/* Volume */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsMuted((m) => !m)}
                aria-label={isMuted ? 'Unmute' : 'Mute'}
                className="fenzo-btn fenzo-btn-icon fenzo-btn-on-dark h-8 w-8"
              >
                <VolumeIcon className="h-3.5 w-3.5" />
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={isMuted ? 0 : volume}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setVolume(val);
                  if (val > 0 && isMuted) setIsMuted(false);
                }}
                aria-label="Volume"
                className="hidden sm:block w-16 h-1 accent-[#3E414A] cursor-pointer"
              />
            </div>

            {/* Timecode */}
            <span className="font-mono-tabular text-[11px] font-semibold text-[#F5F5F7]">
              {formatTimecode(localTime)}{' '}
              <span className="text-[#9D9FA8]">/ {formatTimecode(duration)}</span>
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {media.type === 'series' && media.seasons && media.seasons.length > 0 && (
              <button
                type="button"
                onClick={() => setOpenMenu((m) => (m === 'episodes' ? null : 'episodes'))}
                className="fenzo-btn fenzo-btn-secondary fenzo-btn-on-dark min-h-[32px] px-2.5 text-[11px]"
              >
                <Film className="h-3.5 w-3.5 text-[#70E000]" />
                <span className="hidden sm:inline">{copy.episodesButton}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setOpenMenu((m) => (m === 'subtitles' ? null : 'subtitles'))}
              aria-label={copy.subtitlesLabel}
              title={copy.subtitlesLabel}
              className="fenzo-btn fenzo-btn-icon fenzo-btn-on-dark h-8 w-8"
            >
              <Captions
                className={`h-3.5 w-3.5 ${
                  mediaTracks.subtitleLang !== 'off' ? 'text-[#70E000]' : ''
                }`}
              />
            </button>

            <button
              type="button"
              onClick={() => setOpenMenu((m) => (m === 'audio' ? null : 'audio'))}
              aria-label={copy.audioLabel}
              title={copy.audioLabel}
              className="fenzo-btn fenzo-btn-icon fenzo-btn-on-dark h-8 w-8"
            >
              <Headphones className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setOpenMenu((m) => (m === 'quality' ? null : 'quality'))}
              aria-label={copy.qualityLabel}
              title={copy.qualityLabel}
              className="fenzo-btn fenzo-btn-icon fenzo-btn-on-dark h-8 w-8"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => void toggleFullscreen()}
              aria-label="Fullscreen"
              className="fenzo-btn fenzo-btn-icon fenzo-btn-on-dark h-8 w-8"
            >
              {isFullscreen ? (
                <Minimize className="h-3.5 w-3.5" />
              ) : (
                <Maximize className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
