import { LocalizedText, SubtitleLang, SubtitleSize } from '../../types/streaming';

export type PlayerMode = 'standard' | 'theater' | 'fullscreen';

export type PlaybackEngineType = 'html5' | 'hls' | 'dash';

export type PlayerPopoverType = 'settings' | 'subtitles' | 'audio' | 'quality' | null;

export type PlayerSettingsTab = 'speed' | 'quality' | 'subtitles' | 'audio';

export type PlayerStatus = 'loading' | 'ready' | 'playing' | 'paused' | 'buffering' | 'ended' | 'error';

export interface QualityOption {
  id: string;
  label: string;
  resolution: string;
  url: string;
  isAuto?: boolean;
  available: boolean;
}

export interface SubtitleTrackOption {
  id: SubtitleLang;
  srclang: string;
  label: LocalizedText;
  src: string | null;
  available: boolean;
}

export interface AudioTrackOption {
  id: string;
  languageCode: string;
  label: LocalizedText;
  channelNote?: string;
  available: boolean;
}

export interface TimelineThumbnailCue {
  startSeconds: number;
  endSeconds: number;
  imageUrl: string;
}

export interface PlaybackManifest {
  mediaId: string;
  episodeId?: string;
  engine: PlaybackEngineType;
  sourceUrl: string;
  mimeType: string;
  posterUrl: string;
  isTestSource: boolean;
  qualities: QualityOption[];
  subtitles: SubtitleTrackOption[];
  audioTracks: AudioTrackOption[];
  /**
   * Only populated when genuine storyboard/sprite thumbnail frames exist.
   * Keep null when unavailable — never fabricate fake thumbnails.
   */
  thumbnailCues: TimelineThumbnailCue[] | null;
}

export interface SubtitleAppearance {
  size: SubtitleSize;
  backdropOpacity: 'transparent' | 'soft' | 'cinema';
}

export interface PlayerErrorState {
  code: 'missing_source' | 'unsupported_format' | 'network_error' | 'playback_failed' | 'fullscreen_error';
  message: string;
  recoverable: boolean;
}

export interface PlaybackProgressRecord {
  movieId: string;
  episodeId?: string;
  seasonNumber?: number;
  currentTime: number;
  duration: number;
  updatedAt: number;
}
