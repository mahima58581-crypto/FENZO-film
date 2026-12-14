import {
  OfflinePlaybackBundleRef,
  SubtitleLang,
  UserAccount,
} from '../../../types/streaming';
import { DownloadRecord } from '../models/downloadModels';
import {
  downloadPermissionService,
  localPrototypeDownloadBackend,
} from './downloadPermissionService';
import { storageService } from './storageService';

export type OfflinePlaybackPreparationResult =
  | {
      allowed: true;
      bundle: OfflinePlaybackBundleRef;
      revoke: () => void;
    }
  | {
      allowed: false;
      reasonCode:
        | 'expired_license'
        | 'unauthorized_user'
        | 'device_mismatch'
        | 'incomplete_file'
        | 'missing_blob';
    };

export const offlinePlaybackService = {
  async prepareOfflinePlayback(
    record: DownloadRecord,
    account: UserAccount
  ): Promise<OfflinePlaybackPreparationResult> {
    const currentUserId = account.isSignedIn ? account.email || 'active-member' : 'guest-viewer';
    const currentDeviceId = downloadPermissionService.getCurrentDeviceId();

    const authCheck =
      await localPrototypeDownloadBackend.verifyOfflinePlaybackAuthorization(
        record,
        currentUserId,
        currentDeviceId
      );

    if (!authCheck.allowed) {
      return {
        allowed: false,
        reasonCode: authCheck.reasonCode ?? 'unauthorized_user',
      };
    }

    const mediaBlobEntry = await storageService.getMediaBlob(record.id);
    if (!mediaBlobEntry || !mediaBlobEntry.blob) {
      return {
        allowed: false,
        reasonCode: 'missing_blob',
      };
    }

    const urlsToRevoke: string[] = [];
    const sourceObjectUrl = URL.createObjectURL(mediaBlobEntry.blob);
    urlsToRevoke.push(sourceObjectUrl);

    let posterObjectUrl: string | undefined;
    const posterBlobEntry = await storageService.getPosterBlob(record.posterUrl);
    if (posterBlobEntry?.blob) {
      posterObjectUrl = URL.createObjectURL(posterBlobEntry.blob);
      urlsToRevoke.push(posterObjectUrl);
    }

    const subtitleBlobMap = await storageService.getSubtitleBlobs(record.id);
    const subtitleTracks: OfflinePlaybackBundleRef['subtitleTracks'] = [
      {
        id: 'off' as SubtitleLang,
        srclang: 'off',
        label: { en: 'Off', ar: 'إيقاف', fa: 'خاموش' },
        src: null,
        available: true,
      },
    ];

    for (const spec of record.downloadedSubtitles) {
      const cachedTrack = subtitleBlobMap?.tracks?.[spec.id];
      if (cachedTrack?.blob) {
        const subUrl = URL.createObjectURL(cachedTrack.blob);
        urlsToRevoke.push(subUrl);
        subtitleTracks.push({
          id: spec.id,
          srclang: spec.srclang,
          label: spec.label,
          src: subUrl,
          available: true,
        });
      }
    }

    return {
      allowed: true,
      bundle: {
        downloadId: record.id,
        sourceObjectUrl,
        mimeType: mediaBlobEntry.mimeType || record.mimeType || 'video/mp4',
        posterObjectUrl: posterObjectUrl || record.backdropUrl || record.posterUrl,
        qualityLabel: record.qualityLabel.en,
        resolution: record.resolution,
        licenseExpiresAt: record.offlineLicense?.expiresAt,
        isPrototypeTestFile: record.isPrototypeTestFile,
        subtitleTracks,
        audioTracks: record.downloadedAudioTracks.map((track) => ({
          ...track,
          available: true,
        })),
      },
      revoke: () => {
        urlsToRevoke.forEach((url) => {
          try {
            URL.revokeObjectURL(url);
          } catch {
            // Ignore revoke failures
          }
        });
      },
    };
  },
};
