import { Episode, MediaItem, OfflinePlaybackBundleRef } from '../../../types/streaming';
import { resolvePlaybackManifest } from '../data/testVideo';
import { PlaybackManifest, PlayerErrorState, PlayerPreferencesRecord } from '../types';
import { PlayerCopy } from '../data/playerCopy';

const PREFS_STORAGE_KEY = 'fenzo_hybrid_player_prefs_v1';

/**
 * Resolves the active playback manifest for a session.
 * Supports online MP4/HLS streams as well as offline IndexedDB Blob bundles.
 * Ready to swap `resolvePlaybackManifest` with a NestJS signed-stream endpoint.
 */
export function createPlaybackManifest(
  media: MediaItem,
  episode?: Episode,
  isTrailer = false,
  overrideSourceUrl?: string,
  offlineBundle?: OfflinePlaybackBundleRef
): PlaybackManifest {
  if (offlineBundle) {
    return {
      mediaId: media.id,
      episodeId: episode?.id,
      engine: 'html5',
      sourceUrl: offlineBundle.sourceObjectUrl,
      mimeType: offlineBundle.mimeType,
      posterUrl: offlineBundle.posterObjectUrl || episode?.thumbnail || media.backdrop,
      isTestSource: offlineBundle.isPrototypeTestFile,
      qualities: [
        {
          id: 'offline-saved',
          label: offlineBundle.qualityLabel,
          resolution: offlineBundle.resolution,
          url: offlineBundle.sourceObjectUrl,
          isAuto: false,
          available: true,
        },
      ],
      subtitles: offlineBundle.subtitleTracks ?? [],
      audioTracks: offlineBundle.audioTracks ?? [],
      thumbnailCues: null,
      introSegment: null,
      recapSegment: null,
    };
  }

  const resolved = resolvePlaybackManifest({
    media,
    episode: episode ?? null,
    isTrailer,
    overrideSourceUrl,
  });

  const isHls = resolved.sourceUrl.toLowerCase().includes('.m3u8');

  return {
    ...resolved,
    engine: isHls ? 'hls' : resolved.engine,
    mimeType: isHls ? 'application/vnd.apple.mpegurl' : resolved.mimeType,
    introSegment: null,
    recapSegment: null,
  } as PlaybackManifest;
}

export function canPlayManifestSource(
  videoEl: HTMLVideoElement | null,
  mimeType: string,
  sourceUrl?: string
): boolean {
  if (!videoEl || typeof videoEl.canPlayType !== 'function') {
    return true;
  }
  const isHls =
    mimeType === 'application/vnd.apple.mpegurl' ||
    Boolean(sourceUrl && sourceUrl.toLowerCase().includes('.m3u8'));
  if (isHls) {
    const nativeSupport =
      videoEl.canPlayType('application/vnd.apple.mpegurl') ||
      videoEl.canPlayType('application/x-mpegURL');
    return nativeSupport === 'probably' || nativeSupport === 'maybe';
  }
  const support = videoEl.canPlayType(mimeType);
  return support === 'probably' || support === 'maybe';
}

export function isPictureInPictureSupported(videoEl: HTMLVideoElement | null): boolean {
  if (typeof document === 'undefined' || !videoEl) return false;
  return Boolean(
    document.pictureInPictureEnabled &&
      typeof videoEl.requestPictureInPicture === 'function' &&
      !videoEl.disablePictureInPicture
  );
}

export function isLowPerformanceDevice(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return true;
    }
    const nav = navigator as Navigator & { deviceMemory?: number };
    if (typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency <= 2) {
      return true;
    }
    if (typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 2) {
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

export function mapMediaErrorToState(
  mediaError: MediaError | null,
  copy: PlayerCopy['errors'],
  isOffline = false
): PlayerErrorState {
  if (isOffline) {
    return {
      code: 'network_error',
      message: copy.network_error,
      recoverable: true,
    };
  }

  if (!mediaError) {
    return {
      code: 'playback_failed',
      message: copy.playback_failed,
      recoverable: true,
    };
  }

  switch (mediaError.code) {
    case MediaError.MEDIA_ERR_NETWORK:
      return {
        code: 'network_error',
        message: copy.network_error,
        recoverable: true,
      };
    case MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED:
      return {
        code: 'unsupported_format',
        message: copy.unsupported_format,
        recoverable: false,
      };
    case MediaError.MEDIA_ERR_DECODE:
    case MediaError.MEDIA_ERR_ABORTED:
    default:
      return {
        code: 'playback_failed',
        message: copy.playback_failed,
        recoverable: true,
      };
  }
}

export function loadPlayerPreferences(): PlayerPreferencesRecord {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return parsed as PlayerPreferencesRecord;
  } catch {
    return {};
  }
}

export function savePlayerPreferences(patch: Partial<PlayerPreferencesRecord>): void {
  if (typeof window === 'undefined') return;
  try {
    const current = loadPlayerPreferences();
    window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify({ ...current, ...patch }));
  } catch {
    // Safe ignore in private browsing or restricted storage environments
  }
}
