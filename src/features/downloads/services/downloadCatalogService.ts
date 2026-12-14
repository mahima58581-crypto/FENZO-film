import { LocalizedText, MediaItem } from '../../../types/streaming';
import { TEST_VIDEO_CONFIG } from '../../player/data/testVideo';
import {
  DownloadAudioSpec,
  DownloadSubtitleSpec,
  LicensedMediaVersion,
  MediaDownloadLicensePolicy,
  QualityTier,
} from '../models/downloadModels';

/**
 * Titles explicitly restricted to online streaming only by licensor/distributor rights
 * in the FENZO prototype catalog, demonstrating real legal download gating.
 */
const STREAMING_ONLY_MEDIA_IDS = new Set<string>([
  'oppenheimer',
  'theeb',
  'free-solo',
  'get-out',
]);

/**
 * Specific episode(s) restricted to streaming-only to demonstrate partial licensed season downloads.
 */
const STREAMING_ONLY_EPISODE_IDS = new Set<string>(['hb-s1e4']);

const PROTOTYPE_SUBTITLE_SPECS: DownloadSubtitleSpec[] = TEST_VIDEO_CONFIG.subtitleTracks
  .filter((t) => t.id !== 'off' && Boolean(t.src))
  .map((t) => ({
    id: t.id as Exclude<DownloadSubtitleSpec['id'], never>,
    srclang: t.srclang,
    label: t.label,
    src: t.src as string,
  }));

const PROTOTYPE_AUDIO_SPECS: DownloadAudioSpec[] = TEST_VIDEO_CONFIG.audioTracks.map((a) => ({
  id: a.id,
  languageCode: a.languageCode,
  label: a.label,
  channelNote: a.channelNote,
}));

const TIER_LABELS: Record<QualityTier, LocalizedText> = {
  low: { en: 'Low', ar: 'منخفضة', fa: 'پایین' },
  medium: { en: 'Medium', ar: 'متوسطة', fa: 'متوسط' },
  high: { en: 'High (720p HD)', ar: 'عالية (720p HD)', fa: 'بالا (720p HD)' },
  full_hd: { en: 'Full HD (1080p)', ar: 'Full HD (1080p)', fa: 'Full HD (1080p)' },
  '4k': { en: '4K Ultra HD', ar: '4K Ultra HD', fa: '4K Ultra HD' },
};

const sizeCache = new Map<string, number>();

export const downloadCatalogService = {
  /**
   * Probes real Content-Length of a verified downloadable asset via HTTP HEAD.
   * Returns null if server/network does not report Content-Length — never invents sizes.
   */
  async resolveVerifiedByteSize(url: string): Promise<number | null> {
    if (sizeCache.has(url)) {
      return sizeCache.get(url) ?? null;
    }
    if (typeof fetch !== 'function' || typeof window === 'undefined') {
      return null;
    }
    try {
      const res = await fetch(url, { method: 'HEAD' });
      if (!res.ok) return null;
      const lenHeader = res.headers.get('content-length');
      if (!lenHeader) return null;
      const parsed = Number(lenHeader);
      if (!Number.isFinite(parsed) || parsed <= 0) return null;
      sizeCache.set(url, parsed);
      return parsed;
    } catch {
      return null;
    }
  },

  getMediaLicensePolicy(
    media: MediaItem,
    episodeId?: string,
    verifiedSizeBytes: number | null = null
  ): MediaDownloadLicensePolicy {
    const isMediaRestricted = STREAMING_ONLY_MEDIA_IDS.has(media.id);
    const isEpisodeRestricted = Boolean(episodeId && STREAMING_ONLY_EPISODE_IDS.has(episodeId));

    if (isMediaRestricted || isEpisodeRestricted) {
      return {
        mediaId: media.id,
        episodeId,
        downloadPermitted: false,
        rightsHolderNote: {
          en: 'Streaming-only distribution agreement.',
          ar: 'اتفاقية بث مباشر فقط دون ترخيص حفظ محلي.',
          fa: 'قرارداد پخش اختصاصی آنلاین بدون مجوز ذخیره آفلاین.',
        },
        denialReason: isEpisodeRestricted
          ? {
              en: 'This episode is restricted to online streaming only by the content distributor.',
              ar: 'هذه الحلقة مخصصة للبث المباشر فقط بموجب قيود الموزع.',
              fa: 'این قسمت طبق محدودیت صاحب‌اثر فقط مجوز پخش آنلاین دارد و امکان دانلود آن فعال نیست.',
            }
          : {
              en: 'The distributor for this title permits online streaming only; offline download is disabled.',
              ar: 'حقوق توزيع هذا العمل تقتصر على البث المباشر فقط ولا تشمل التنزيل للمشاهدة دون اتصال.',
              fa: 'قرارداد پخش صاحب‌اثر برای این عنوان فقط شامل استریم آنلاین است و مجوز دانلود آفلاین صادر نشده است.',
            },
        offlineValidityDays: 0,
        maxDevicesAllowed: 0,
        drmSchemeRequired: 'Widevine',
        versions: [],
      };
    }

    // Only expose real file versions actually backed by an existing playable/downloadable file.
    // In React prototype mode, ONLY /videos/fenzo-test-cinema.mp4 (720p H.264/AAC) exists.
    // Low / Medium / Full HD / 4K tiers are intentionally omitted unless real encodes exist.
    const resolvedSize =
      verifiedSizeBytes ?? (sizeCache.get(TEST_VIDEO_CONFIG.primaryUrl) ?? null);

    const realVersion: LicensedMediaVersion = {
      versionId: `${media.id}${episodeId ? `-${episodeId}` : ''}-high-720p`,
      tier: 'high',
      tierLabel: TIER_LABELS.high,
      resolution: TEST_VIDEO_CONFIG.resolution,
      format: 'MP4 (H.264 / AAC)',
      codec: 'avc1.42E01E / mp4a.40.2',
      mimeType: TEST_VIDEO_CONFIG.mimeType,
      fileSizeBytes: resolvedSize,
      isSizeVerified: resolvedSize !== null,
      sourceUrl: TEST_VIDEO_CONFIG.primaryUrl,
      streamSourceKind: 'prototype_local_mp4',
      isPrototypeTestFile: true,
      requiredPlanIds: ['standard', 'cinema', 'signature'],
      subtitleTracks: PROTOTYPE_SUBTITLE_SPECS,
      audioTracks: PROTOTYPE_AUDIO_SPECS,
    };

    return {
      mediaId: media.id,
      episodeId,
      downloadPermitted: true,
      rightsHolderNote: {
        en: 'Authorized for FENZO offline vault playback (14-day renewable license).',
        ar: 'مرخص للتخزين المؤقت والمشاهدة دون اتصال داخل FENZO لمدة ١٤ يوماً.',
        fa: 'دارای مجوز دانلود قانونی در FENZO با اعتبار آفلاین ۱۴ روزه.',
      },
      offlineValidityDays: 14,
      maxDevicesAllowed: 4,
      drmSchemeRequired: 'None (Prototype MP4)',
      versions: [realVersion],
    };
  },

  getTierLabel(tier: QualityTier): LocalizedText {
    return TIER_LABELS[tier];
  },
};
