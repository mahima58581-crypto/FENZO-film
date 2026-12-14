import { Episode, MediaItem, OfflinePlaybackBundleRef } from '../../../types/streaming';
import { resolvePlaybackManifest } from '../data/testVideo.js';
import { PlaybackManifest, PlayerErrorState } from '../types';
import { PlayerCopy } from '../data/playerCopy';

/**
 * Resolves the active playback manifest for a session.
 * Supports online streams as well as verified offline IndexedDB Blob bundles.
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
    };
  }

  const resolved = resolvePlaybackManifest({
    media,
    episode: episode ?? null,
    isTrailer,
    overrideSourceUrl,
  });

  return resolved as PlaybackManifest;
}

export function canPlayManifestSource(
  videoEl: HTMLVideoElement | null,
  mimeType: string
): boolean {
  if (!videoEl || typeof videoEl.canPlayType !== 'function') {
    return true;
  }
  const support = videoEl.canPlayType(mimeType);
  return support === 'probably' || support === 'maybe';
}

export function mapMediaErrorToState(
  mediaError: MediaError | null,
  copy: PlayerCopy['errors']
): PlayerErrorState {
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
