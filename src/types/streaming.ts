export type Language = 'en' | 'ar' | 'fa';

export const isRtlLanguage = (lang: Language): boolean => lang === 'ar' || lang === 'fa';

export type MediaType = 'movie' | 'series';

export type GenreId =
  | 'action'
  | 'comedy'
  | 'drama'
  | 'horror'
  | 'romance'
  | 'adventure'
  | 'sci-fi'
  | 'thriller'
  | 'animation'
  | 'documentary'
  | 'fantasy'
  | 'crime'
  | 'historical'
  | 'family'
  | 'mystery'
  | 'war';

export type SpecialCollectionId =
  | 'iranian-movies'
  | 'arabic-movies'
  | 'international-movies'
  | 'fenzo-originals'
  | 'popular-series'
  | 'award-winning'
  | 'recently-added';

export type CategorySlug = GenreId | SpecialCollectionId;

export type ScreenView =
  | 'home'
  | 'discovery'
  | 'release-calendar'
  | 'movies'
  | 'series'
  | 'categories'
  | 'clips'
  | 'subscription'
  | 'search'
  | 'watchlist'
  | 'history'
  | 'details'
  | 'profile'
  | 'settings'
  | 'fenzo-ai'
  | 'membership'
  | 'downloads'
  | 'profiles'
  | 'watch-party'
  | 'soundtracks'
  | 'soundtrack-detail'
  | 'cast-explorer'
  | 'cast-profile'
  | 'academy';

export type ClipFeedCategory = 'for-you' | 'trending' | 'movies' | 'series' | 'new-clips';

export type ClipKind = 'scene' | 'trailer' | 'highlight' | 'interview' | 'promo';

export interface LocalizedText {
  en: string;
  ar: string;
  fa?: string;
}

export const tText = (text: LocalizedText, lang: Language): string => {
  if (lang === 'fa') return text.fa || text.ar;
  return text[lang];
};

export interface CastMember {
  id: string;
  name: LocalizedText;
  role: LocalizedText;
}

export interface Episode {
  id: string;
  number: number;
  title: LocalizedText;
  description: LocalizedText;
  durationMinutes: number;
  thumbnail: string;
}

export interface Season {
  seasonNumber: number;
  title: LocalizedText;
  year: number;
  episodes: Episode[];
}

export interface MediaItem {
  id: string;
  type: MediaType;
  region: 'international' | 'arabic' | 'iranian';
  originalTitle: string;
  title: LocalizedText;
  tagline: LocalizedText;
  synopsis: LocalizedText;
  year: number;
  durationMinutes: number;
  rating: string;
  imdbScore: string;
  quality: '4K HDR' | '4K Dolby Vision' | 'HD';
  genres: GenreId[];
  poster: string;
  backdrop: string;
  director: LocalizedText;
  cast: CastMember[];
  featured?: boolean;
  isExclusive?: boolean;
  trending?: boolean;
  recentlyAdded?: boolean;
  recommended?: boolean;
  awardWinning?: boolean;
  seasons?: Season[];
  accentHue: string;
}

export interface FenzoClip {
  id: string;
  mediaId: string;
  feedCategories: ClipFeedCategory[];
  clipKind: ClipKind;
  title: LocalizedText;
  description: LocalizedText;
  episodeLabel?: LocalizedText;
  creatorSource: LocalizedText;
  durationSeconds: number;
  posterImage: string;
  /**
   * Replace with a production MP4 or HLS stream URL (e.g. https://cdn.fenzo.tv/clips/...)
   * and set isDemoContent: false to stream live video directly in VerticalVideoPlayer.
   */
  videoUrl: string;
  isDemoContent: boolean;
  likesCount: number;
  sharesCount: number;
}

export interface SpecialCollectionMeta {
  id: SpecialCollectionId;
  title: LocalizedText;
  subtitle: LocalizedText;
  artwork: string;
}

export interface WatchProgress {
  mediaId: string;
  episodeId?: string;
  seasonNumber?: number;
  progressPercent: number;
  positionSeconds: number;
  durationSeconds: number;
  updatedAt: number;
}

export interface OfflinePlaybackBundleRef {
  downloadId: string;
  sourceObjectUrl: string;
  mimeType: string;
  posterObjectUrl?: string;
  qualityLabel: string;
  resolution: string;
  licenseExpiresAt?: string;
  isPrototypeTestFile: boolean;
  subtitleTracks?: {
    id: SubtitleLang;
    srclang: string;
    label: LocalizedText;
    src: string | null;
    available: boolean;
  }[];
  audioTracks?: {
    id: string;
    languageCode: string;
    label: LocalizedText;
    channelNote?: string;
    available: boolean;
  }[];
}

export interface PlaybackSession {
  media: MediaItem;
  episode?: Episode;
  seasonNumber?: number;
  isTrailer?: boolean;
  startSeconds?: number;
  offlineBundle?: OfflinePlaybackBundleRef;
}

export type VideoQuality = '4K UHD' | '1080p HD' | '720p';
export type SubtitleLang = 'off' | 'en' | 'ar' | 'fr';
export type AudioLang = 'en' | 'ar' | 'orig';
export type SubtitleSize = 'small' | 'medium' | 'large';

export interface UserPreferences {
  language: Language;
  defaultQuality: VideoQuality;
  autoplayNext: boolean;
  defaultSpeed: number;
  subtitleLang: SubtitleLang;
  subtitleSize: SubtitleSize;
  audioLang: AudioLang;
  notifyNewReleases: boolean;
  notifyContinueWatching: boolean;
  notifyRecommendations: boolean;
  theme?: 'system' | 'light' | 'dark';
  ratingSystem?: 'US' | 'IR' | 'MENA' | 'UK';
}

export interface UserAccount {
  id?: string;
  name: string;
  email: string;
  isSignedIn: boolean;
  maskedPhone?: string;
  isPhoneVerified?: boolean;
  ageVerified?: boolean;
  isAdult?: boolean;
  contentPolicy?: 'adult-allowed' | 'teen-restricted';
  onboardingCompleted?: boolean;
  planId?: 'standard' | 'cinema' | 'signature';
  subscriptionPlan?: 'free' | 'premium';
  avatarUrl?: string;
  coverUrl?: string;
  coverPosition?: {
    x: number;
    y: number;
    zoom: number;
  };
}

export interface NotificationItem {
  id: string;
  mediaId: string;
  category: 'premiere' | 'resume' | 'curated';
  title: LocalizedText;
  message: LocalizedText;
  timeAgo: LocalizedText;
  read: boolean;
}

export interface GenreCollectionItem {
  id: string;
  genreId: GenreId;
  title: LocalizedText;
  subtitle: LocalizedText;
  artwork: string;
}
