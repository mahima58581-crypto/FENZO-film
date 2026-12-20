import { LocalizedText, SubtitleLang, SubtitleSize } from '../../types/streaming';

export type PlayerMode = 'standard' | 'theater' | 'immersive' | 'fullscreen';

export type PlaybackEngineType = 'html5' | 'hls' | 'dash';

export type PlayerPopoverType = 'settings' | 'subtitles' | 'audio' | 'quality' | 'info' | null;

export type PlayerSettingsTab = 'speed' | 'quality' | 'subtitles' | 'audio';

export type PlayerStatus = 'loading' | 'ready' | 'playing' | 'paused' | 'buffering' | 'ended' | 'error';

export type SubtitlePosition = 'bottom' | 'raised' | 'high';

export type SubtitleBackdropOpacity = 'transparent' | 'soft' | 'cinema';

export type PlayerErrorCode =
  | 'missing_source'
  | 'unsupported_format'
  | 'network_error'
  | 'playback_failed'
  | 'access_denied'
  | 'subscription_expired'
  | 'fullscreen_error';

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

export interface SegmentTimestamp {
  startSeconds: number;
  endSeconds: number;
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
  /**
   * Optional real intro/recap timestamps provided by a backend manifest.
   * Keep null/undefined when unavailable so Skip buttons only appear for real data.
   */
  introSegment?: SegmentTimestamp | null;
  recapSegment?: SegmentTimestamp | null;
}

export interface SubtitleAppearance {
  size: SubtitleSize;
  position: SubtitlePosition;
  backdropOpacity: SubtitleBackdropOpacity;
}

export interface PlayerErrorState {
  code: PlayerErrorCode;
  message: string;
  recoverable: boolean;
}

export interface SeekFeedbackState {
  direction: 'back' | 'forward';
  amountSeconds: number;
  nonce: number;
}

export interface PlaybackProgressRecord {
  movieId: string;
  episodeId?: string;
  seasonNumber?: number;
  currentTime: number;
  duration: number;
  updatedAt: number;
}

export interface PlayerPreferencesRecord {
  volume?: number;
  isMuted?: boolean;
  playbackSpeed?: number;
  subtitlePosition?: SubtitlePosition;
  subtitleBackdrop?: SubtitleBackdropOpacity;
  ambientLighting?: boolean;
}

export interface EpisodeNavTarget {
  episode: import('../../types/streaming').Episode;
  seasonNumber: number;
}
