import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  AlertCircle,
  Disc3,
  ListMusic,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { Language, tText } from '../../../types/streaming';
import { MediaImage } from '../../../components/MediaImage';
import { SoundTrackAlbum, SoundTrackTrack } from '../models/soundtrackModel';
import { SOUNDTRACKS_COPY } from '../utils/soundtrackCopy';
import '../styles/soundtracks.css';

interface SoundtrackPlayerProps {
  currentAlbum: SoundTrackAlbum | null;
  currentTrack: SoundTrackTrack | null;
  isPlaying: boolean;
  language: Language;
  onTogglePlay: () => void;
  onNextTrack: () => void;
  onPrevTrack: () => void;
  onOpenAlbum: (album: SoundTrackAlbum) => void;
  onSelectTrack?: (album: SoundTrackAlbum, track: SoundTrackTrack) => void;
  onClosePlayer?: () => void;
}

type RepeatMode = 'off' | 'all' | 'one';

const formatSeconds = (secs: number): string => {
  const safe = Math.max(0, Math.floor(secs));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
};

export const SoundtrackPlayer: React.FC<SoundtrackPlayerProps> = ({
  currentAlbum,
  currentTrack,
  isPlaying,
  language,
  onTogglePlay,
  onNextTrack,
  onPrevTrack,
  onOpenAlbum,
  onSelectTrack,
  onClosePlayer,
}) => {
  const copy = SOUNDTRACKS_COPY[language];
  const prefersReduced = useReducedMotion();
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [shuffleEnabled, setShuffleEnabled] = useState(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('off');
  const [queueOpen, setQueueOpen] = useState(false);
  const [audioUnavailableError, setAudioUnavailableError] = useState(false);
  const [audioActuallyPlaying, setAudioActuallyPlaying] = useState(false);

  const hasValidAudioSource = Boolean(
    currentTrack && currentTrack.isPlayable && currentTrack.audioUrl && !audioUnavailableError
  );

  // Reset per-track runtime state when track changes
  useEffect(() => {
    setCurrentTime(0);
    setDuration(currentTrack?.durationSeconds ?? 0);
    setAudioUnavailableError(false);
    setAudioActuallyPlaying(false);
  }, [currentTrack?.id, currentTrack?.durationSeconds]);

  // Sync real <audio> element cleanly without faking playback
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!currentTrack || !currentTrack.audioUrl || !currentTrack.isPlayable) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      setAudioActuallyPlaying(false);
      return;
    }

    if (audio.src !== currentTrack.audioUrl) {
      audio.src = currentTrack.audioUrl;
      audio.load();
    }

    audio.muted = isMuted;
    audio.volume = volume;
    audio.loop = repeatMode === 'one';

    if (isPlaying) {
      audio.play().catch(() => {
        setAudioActuallyPlaying(false);
      });
    } else {
      audio.pause();
    }
  }, [currentTrack, isPlaying, isMuted, volume, repeatMode]);

  if (!currentAlbum || !currentTrack) return null;

  const trackDuration = Math.max(1, duration || currentTrack.durationSeconds || 1);
  const progressPct = hasValidAudioSource
    ? Math.min(100, Math.max(0, (currentTime / trackDuration) * 100))
    : 0;

  const handleSmartNext = () => {
    const tracks = currentAlbum.tracks;
    if (shuffleEnabled && tracks.length > 1 && onSelectTrack) {
      const candidates = tracks.filter((t) => t.id !== currentTrack.id && t.isPlayable);
      if (candidates.length > 0) {
        const pick = candidates[Math.floor(Math.random() * candidates.length)];
        onSelectTrack(currentAlbum, pick);
        return;
      }
    }
    const idx = tracks.findIndex((t) => t.id === currentTrack.id);
    if (repeatMode === 'all' && idx === tracks.length - 1 && onSelectTrack && tracks[0]) {
      onSelectTrack(currentAlbum, tracks[0]);
      return;
    }
    onNextTrack();
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!hasValidAudioSource) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const targetSec = ratio * trackDuration;
    setCurrentTime(targetSec);
    if (audioRef.current) {
      audioRef.current.currentTime = targetSec;
    }
  };

  const cycleRepeatMode = () => {
    setRepeatMode((prev) =>
      prev === 'off' ? 'all' : prev === 'all' ? 'one' : 'off'
    );
  };

  return (
    <aside
      role="region"
      aria-label="FENZO Audio Player"
      className="fixed bottom-16 md:bottom-0 inset-x-0 z-40 border-t border-white/[0.12] bg-[#111416]/96 backdrop-blur-2xl text-[#F5F7F5] shadow-[0_-18px_50px_rgba(0,0,0,0.92)]"
    >
      <div aria-hidden="true" className="h-[1.5px] w-full fenzo-st-hairline opacity-80" />

      <audio
        ref={audioRef}
        playsInline
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onDurationChange={(e) =>
          setDuration(e.currentTarget.duration || currentTrack.durationSeconds)
        }
        onPlaying={() => setAudioActuallyPlaying(true)}
        onPause={() => setAudioActuallyPlaying(false)}
        onError={() => {
          setAudioUnavailableError(true);
          setAudioActuallyPlaying(false);
        }}
        onEnded={() => {
          if (repeatMode === 'one') return;
          handleSmartNext();
        }}
      />

      {/* Expandable Playback Queue Drawer */}
      <AnimatePresence>
        {queueOpen && (
          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
            transition={{ duration: 0.2 }}
            className="border-b border-white/[0.08] bg-[#0B0D0E]/96"
          >
            <div className="fenzo-shell py-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-extrabold text-[#F5F7F5]">
                  <ListMusic className="h-4 w-4 text-[#70E000]" aria-hidden="true" />
                  <span>
                    {copy.queueTitle} · {tText(currentAlbum.title, language)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setQueueOpen(false)}
                  aria-label="Close queue"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-[8px] border border-white/10 bg-[#181C1E] text-[#92999A] hover:text-[#F5F7F5] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 max-h-48 overflow-y-auto no-scrollbar">
                {currentAlbum.tracks.map((track) => {
                  const isCurrent = track.id === currentTrack.id;
                  const playable = Boolean(track.isPlayable && track.audioUrl);
                  return (
                    <button
                      key={track.id}
                      type="button"
                      disabled={!playable || !onSelectTrack}
                      onClick={() => playable && onSelectTrack?.(currentAlbum, track)}
                      className={`flex items-center justify-between gap-2 rounded-[10px] border px-3 py-2 text-start text-xs transition-colors ${
                        isCurrent
                          ? 'border-[#70E000]/65 bg-[#70E000]/12 text-[#70E000]'
                          : 'border-white/[0.08] bg-[#181C1E]/85 text-[#F5F7F5] hover:border-white/25'
                      } ${!playable ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                    >
                      <span className="truncate font-semibold">
                        {String(track.trackNumber).padStart(2, '0')}. {tText(track.title, language)}
                      </span>
                      <span className="font-mono-tabular text-[11px] text-[#92999A] shrink-0">
                        {playable ? formatSeconds(track.durationSeconds) : '—'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Docked Player Bar */}
      <div className="fenzo-shell flex items-center justify-between gap-4 py-3">
        {/* Track & Album Identity */}
        <div className="flex items-center gap-3 min-w-0 max-w-[270px] sm:max-w-[330px]">
          <button
            type="button"
            onClick={() => onOpenAlbum(currentAlbum)}
            className="group relative h-12 w-12 shrink-0 overflow-hidden rounded-[10px] border border-white/15 bg-[#0B0D0E] cursor-pointer"
          >
            <MediaImage
              src={currentAlbum.coverImage}
              alt={tText(currentAlbum.title, language)}
              contentId={`soundtrack:${currentAlbum.id}`}
              titleFallback={tText(currentAlbum.title, language)}
              loading="eager"
              className="h-full w-full"
              imgClassName="transition-transform group-hover:scale-105"
            />
          </button>

          <div className="min-w-0">
            <button
              type="button"
              onClick={() => onOpenAlbum(currentAlbum)}
              className="block w-full truncate text-start text-xs sm:text-sm font-extrabold text-[#F5F7F5] hover:text-[#70E000] transition-colors cursor-pointer"
            >
              {tText(currentTrack.title, language)}
            </button>
            <p className="mt-0.5 truncate text-[11px] text-[#92999A]">
              {tText(currentTrack.artist, language)} ·{' '}
              <span className="text-[#F5F7F5]/80">{tText(currentAlbum.title, language)}</span>
            </p>
          </div>
        </div>

        {/* Center Controls + Seek Bar or Honest Unavailable State */}
        <div className="hidden sm:flex flex-1 max-w-[620px] flex-col items-center gap-1.5">
          {!hasValidAudioSource ? (
            <div className="flex items-center gap-2 rounded-[10px] border border-white/10 bg-[#181C1E] px-4 py-2 text-xs text-[#92999A]">
              <AlertCircle className="h-4 w-4 text-[#70E000] shrink-0" aria-hidden="true" />
              <span className="font-semibold text-[#F5F7F5]">{copy.audioUnavailableTitle}</span>
              <span className="hidden md:inline text-[11px]">
                ·{' '}
                {currentTrack.legalNotice
                  ? tText(currentTrack.legalNotice, language)
                  : copy.audioUnavailableHint}
              </span>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShuffleEnabled((v) => !v)}
                  aria-label={copy.shuffleLabel}
                  aria-pressed={shuffleEnabled}
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-[9px] transition-colors cursor-pointer ${
                    shuffleEnabled
                      ? 'bg-[#70E000]/15 text-[#70E000]'
                      : 'text-[#92999A] hover:text-[#F5F7F5]'
                  }`}
                >
                  <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={onPrevTrack}
                  aria-label="Previous track"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-[9px] text-[#F5F7F5] hover:text-[#70E000] transition-colors cursor-pointer"
                >
                  <SkipBack className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={onTogglePlay}
                  aria-label={isPlaying ? copy.pauseTrack : copy.playTrack}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-[11px] bg-[#70E000] text-[#0B0D0E] shadow-[0_8px_24px_-6px_rgba(112,224,0,0.6)] hover:bg-[#7EF20C] transition-transform hover:scale-105 cursor-pointer"
                >
                  {isPlaying ? (
                    <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
                  ) : (
                    <Play className="h-4 w-4 fill-current ms-0.5" aria-hidden="true" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleSmartNext}
                  aria-label="Next track"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-[9px] text-[#F5F7F5] hover:text-[#70E000] transition-colors cursor-pointer"
                >
                  <SkipForward className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={cycleRepeatMode}
                  aria-label={
                    repeatMode === 'one'
                      ? copy.repeatOneLabel
                      : repeatMode === 'all'
                      ? copy.repeatAllLabel
                      : copy.repeatOffLabel
                  }
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-[9px] transition-colors cursor-pointer ${
                    repeatMode !== 'off'
                      ? 'bg-[#70E000]/15 text-[#70E000]'
                      : 'text-[#92999A] hover:text-[#F5F7F5]'
                  }`}
                >
                  {repeatMode === 'one' ? (
                    <Repeat1 className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Repeat className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>

              <div
                dir="ltr"
                className="flex w-full items-center gap-2.5 text-[11px] font-mono-tabular text-[#92999A]"
              >
                <span className="w-9 text-end">{formatSeconds(currentTime)}</span>
                <div
                  role="slider"
                  tabIndex={0}
                  aria-label="Playback position"
                  aria-valuemin={0}
                  aria-valuemax={Math.round(trackDuration)}
                  aria-valuenow={Math.round(currentTime)}
                  onClick={handleSeek}
                  className="group relative flex h-5 flex-1 items-center cursor-pointer"
                >
                  <div className="relative h-1 group-hover:h-1.5 w-full overflow-hidden rounded-full bg-[#202426] transition-all">
                    <div
                      className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-[#70E000]/70 to-[#70E000]"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>
                <span className="w-9">{formatSeconds(trackDuration)}</span>
              </div>
            </>
          )}
        </div>

        {/* Right Controls: Live Waveform, Volume Slider, Queue, Close */}
        <div className="flex items-center gap-2.5 shrink-0">
          {/* Reactive Mini Waveform */}
          <div aria-hidden="true" className="hidden lg:flex h-5 items-end gap-0.5 me-1">
            {[45, 90, 55, 80, 40].map((h, idx) => (
              <span
                key={idx}
                style={{
                  height: `${h}%`,
                  animationDelay: `${idx * 0.12}s`,
                }}
                className={`w-0.5 rounded-full bg-[#70E000] ${
                  audioActuallyPlaying && hasValidAudioSource
                    ? 'fenzo-st-wave-bar-live'
                    : 'opacity-30'
                }`}
              />
            ))}
          </div>

          {/* Mobile Play/Pause */}
          {hasValidAudioSource && (
            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? copy.pauseTrack : copy.playTrack}
              className="sm:hidden inline-flex h-10 w-10 items-center justify-center rounded-[11px] bg-[#70E000] text-[#0B0D0E] cursor-pointer"
            >
              {isPlaying ? (
                <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
              ) : (
                <Play className="h-4 w-4 fill-current ms-0.5" aria-hidden="true" />
              )}
            </button>
          )}

          {/* Volume Control */}
          <div className="hidden md:flex items-center gap-2 rounded-[10px] border border-white/10 bg-[#181C1E] px-2.5 py-1.5">
            <button
              type="button"
              onClick={() => setIsMuted((prev) => !prev)}
              aria-label={isMuted ? copy.unmuteLabel : copy.muteLabel}
              className="text-[#92999A] hover:text-[#70E000] transition-colors cursor-pointer"
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Volume2 className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
            <input
              type="range"
              dir="ltr"
              min={0}
              max={1}
              step={0.02}
              value={isMuted ? 0 : volume}
              onChange={(e) => {
                const next = Number(e.target.value);
                setVolume(next);
                if (next > 0 && isMuted) setIsMuted(false);
              }}
              aria-label="Volume"
              className="w-16 accent-[#70E000] cursor-pointer"
            />
          </div>

          {/* Queue Drawer Toggle */}
          <button
            type="button"
            onClick={() => setQueueOpen((v) => !v)}
            aria-label={copy.queueTitle}
            aria-expanded={queueOpen}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-[10px] border transition-colors cursor-pointer ${
              queueOpen
                ? 'border-[#70E000]/60 bg-[#70E000]/15 text-[#70E000]'
                : 'border-white/10 bg-[#181C1E] text-[#92999A] hover:text-[#F5F7F5]'
            }`}
          >
            <ListMusic className="h-4 w-4" aria-hidden="true" />
          </button>

          {onClosePlayer && (
            <button
              type="button"
              onClick={onClosePlayer}
              aria-label="Close audio player"
              className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-white/10 bg-[#181C1E] text-[#92999A] hover:border-white/25 hover:text-[#F5F7F5] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
};
