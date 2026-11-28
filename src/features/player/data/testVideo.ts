import { Language, LocalizedText } from '../../../types/streaming';

/**
 * FENZO Player — Configurable Test Video & Track Source
 * ----------------------------------------------------
 * Centralizes development playback sources so components never hardcode media URLs.
 * Replace `PRIMARY_TEST_VIDEO_URL` (or point `resolvePlaybackManifest` to a NestJS API
 * returning HLS .m3u8 / DASH .mpd manifests) when backend streaming is ready.
 */

export const TEST_VIDEO_CONFIG = {
  /** Local development H.264/AAC MP4 generated for zero-dependency offline playback */
  primaryUrl: '/videos/fenzo-test-cinema.mp4',
  mimeType: 'video/mp4',
  engine: 'html5' as const,
  resolution: '1280×720',
  qualityLabel: '720p HD',
  isTestSource: true,

  /**
   * Real WebVTT subtitle tracks stored in /public/videos/.
   * Set `src: null` when a track is absent.
   */
  subtitleTracks: [
    {
      id: 'off' as const,
      srclang: 'off',
      label: { en: 'Off', ar: 'إيقاف', fa: 'خاموش' } as LocalizedText,
      src: null as string | null,
      available: true,
    },
    {
      id: 'en' as const,
      srclang: 'en',
      label: { en: 'English', ar: 'الإنجليزية', fa: 'انگلیسی' } as LocalizedText,
      src: '/videos/subtitles-en.vtt',
      available: true,
    },
    {
      id: 'ar' as const,
      srclang: 'ar',
      label: { en: 'Arabic', ar: 'العربية', fa: 'عربی' } as LocalizedText,
      src: '/videos/subtitles-ar.vtt',
      available: true,
    },
    {
      id: 'fr' as const,
      srclang: 'fr',
      label: { en: 'French', ar: 'الفرنسية', fa: 'فرانسوی' } as LocalizedText,
      src: '/videos/subtitles-fr.vtt',
      available: true,
    },
  ],

  /**
   * Honest single-track audio definition for the HTML5 MP4 source.
   * Add additional tracks only when the real stream exposes multiple audio tracks.
   */
  audioTracks: [
    {
      id: 'orig',
      languageCode: 'und',
      label: {
        en: 'Original Stereo (AAC)',
        ar: 'الصوت الأصلي (ستيريو AAC)',
        fa: 'صدای اصلی (استریو AAC)',
      } as LocalizedText,
      channelNote: '2.0 Stereo',
      available: true,
    },
  ],
};

/**
 * Resolves a playback manifest for a given movie/series/trailer session.
 * Designed as the single plug-in point for future NestJS / CDN signed stream URLs.
 */
export function resolvePlaybackManifest({
  media,
  episode,
  isTrailer = false,
  overrideSourceUrl,
}: {
  media: { id: string; backdrop: string };
  episode?: { id: string; thumbnail?: string } | null;
  isTrailer?: boolean;
  overrideSourceUrl?: string;
}) {
  const sourceUrl =
    typeof overrideSourceUrl === 'string'
      ? overrideSourceUrl.trim()
      : TEST_VIDEO_CONFIG.primaryUrl;

  const posterUrl = episode?.thumbnail || media.backdrop;

  return {
    mediaId: media.id,
    episodeId: episode?.id,
    engine: TEST_VIDEO_CONFIG.engine,
    sourceUrl,
    mimeType: TEST_VIDEO_CONFIG.mimeType,
    posterUrl,
    isTestSource: TEST_VIDEO_CONFIG.isTestSource,
    qualities: sourceUrl
      ? [
          {
            id: 'auto',
            label: 'Auto',
            resolution: TEST_VIDEO_CONFIG.resolution,
            url: sourceUrl,
            isAuto: true,
            available: true,
          },
          {
            id: '720p',
            label: TEST_VIDEO_CONFIG.qualityLabel,
            resolution: TEST_VIDEO_CONFIG.resolution,
            url: sourceUrl,
            isAuto: false,
            available: true,
          },
        ]
      : [],
    subtitles: TEST_VIDEO_CONFIG.subtitleTracks,
    audioTracks: TEST_VIDEO_CONFIG.audioTracks,
    // Keep null unless real storyboard thumbnails are provided by a stream manifest.
    thumbnailCues: null,
    isTrailer,
  };
}
