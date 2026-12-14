import { Language, LocalizedText } from '../../../types/streaming';

export type SoundtrackGenre =
  | 'orchestral'
  | 'electronic'
  | 'ambient'
  | 'persian-traditional'
  | 'cinematic-score'
  | 'jazz-noir'
  | 'synthwave';

export interface SoundTrackTrack {
  id: string;
  trackNumber: number;
  title: LocalizedText;
  artist: LocalizedText;
  durationSeconds: number;
  /** Licensed ambient / public domain / preview audio URL or empty if legal notice only */
  audioUrl?: string;
  isPlayable: boolean;
  legalNotice?: LocalizedText;
}

export interface SoundTrackAlbum {
  id: string;
  mediaId: string;
  title: LocalizedText;
  composer: LocalizedText;
  releaseYear: number;
  genre: SoundtrackGenre;
  coverImage: string;
  backdropImage: string;
  trackCount: number;
  totalDurationSeconds: number;
  description: LocalizedText;
  isFeatured?: boolean;
  isIconic?: boolean;
  isLatest?: boolean;
  tracks: SoundTrackTrack[];
}
