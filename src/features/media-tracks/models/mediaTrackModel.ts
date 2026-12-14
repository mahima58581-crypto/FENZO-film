import { LocalizedText, SubtitleLang, SubtitleSize } from '../../../types/streaming';

export type TrackDiscoverySource = 'html5-dom' | 'manifest' | 'hls-ready' | 'dash-ready';

export interface DetectedSubtitleTrack {
  id: SubtitleLang;
  srclang: string;
  label: LocalizedText;
  src: string | null;
  available: boolean;
  source: TrackDiscoverySource;
}

export interface DetectedAudioTrack {
  id: string;
  languageCode: string;
  label: LocalizedText;
  channelNote?: string;
  available: boolean;
  enabled: boolean;
  source: TrackDiscoverySource;
}

export interface MediaTrackPreferences {
  subtitleLang: SubtitleLang;
  subtitleEnabled: boolean;
  subtitleSize: SubtitleSize;
  audioLang: string;
}

/**
 * Abstraction interface for future HLS (hls.js) and DASH (dash.js) adapters.
 */
export interface MediaTrackAdapter {
  detectSubtitleTracks(
    videoEl: HTMLVideoElement | null,
    manifestSubtitles: DetectedSubtitleTrack[]
  ): DetectedSubtitleTrack[];
  detectAudioTracks(
    videoEl: HTMLVideoElement | null,
    manifestAudio: DetectedAudioTrack[]
  ): DetectedAudioTrack[];
  applySubtitleSelection(videoEl: HTMLVideoElement | null, subtitleLang: SubtitleLang): void;
  applyAudioSelection(videoEl: HTMLVideoElement | null, audioId: string): boolean;
}
