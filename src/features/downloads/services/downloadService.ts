import { Episode, Language, MediaItem, UserAccount } from '../../../types/streaming';
import {
  DownloadErrorCode,
  DownloadPermissionEvaluation,
  DownloadRecord,
  LicensedMediaVersion,
} from '../models/downloadModels';
import { buildDownloadItemId } from '../utils/downloadFormatters';
import { downloadCatalogService } from './downloadCatalogService';
import {
  downloadPermissionService,
  localPrototypeDownloadBackend,
} from './downloadPermissionService';
import { downloadQueueService } from './downloadQueueService';
import { storageService } from './storageService';

export interface StartDownloadResult {
  started: boolean;
  alreadyExists?: boolean;
  errorCode?: DownloadErrorCode;
  errorMessage?: string;
  record?: DownloadRecord;
}

export interface SeasonDownloadResult {
  queuedCount: number;
  skippedUnlicensedCount: number;
  alreadySavedCount: number;
  blockedReason?: string;
}

export const downloadService = {
  async inspectDownloadAvailability(params: {
    media: MediaItem;
    episodeId?: string;
    account: UserAccount;
    language: Language;
  }): Promise<DownloadPermissionEvaluation> {
    return downloadPermissionService.evaluateDownloadPermission(params);
  },

  async startDownload(params: {
    media: MediaItem;
    episode?: Episode;
    seasonNumber?: number;
    version: LicensedMediaVersion;
    account: UserAccount;
    language: Language;
  }): Promise<StartDownloadResult> {
    const { media, episode, seasonNumber, version, account, language } = params;
    const userId = account.isSignedIn ? account.email || 'active-member' : 'guest-viewer';

    const evaluation = await downloadPermissionService.evaluateDownloadPermission({
      media,
      episodeId: episode?.id,
      account,
      language,
      requestedVersion: version,
    });

    if (!evaluation.allowed) {
      return {
        started: false,
        errorCode: evaluation.denialCode,
        errorMessage: evaluation.denialReason?.[language] || evaluation.denialReason?.en,
      };
    }

    const downloadId = buildDownloadItemId(media.id, episode?.id, version.tier);
    const existing = await storageService.getRecord(downloadId);
    if (existing && existing.status === 'completed') {
      return {
        started: false,
        alreadyExists: true,
        record: existing,
      };
    }

    const deviceCheck = await downloadPermissionService.ensureDeviceRegisteredForDownload(
      userId,
      evaluation.maxDevicesAllowed
    );

    if (!deviceCheck.allowed) {
      return {
        started: false,
        errorCode: 'device_limit_reached',
      };
    }

    const signedResponse = await localPrototypeDownloadBackend.requestSignedDownloadUrl({
      userId,
      deviceId: deviceCheck.currentDeviceId,
      mediaId: media.id,
      episodeId: episode?.id,
      versionId: version.versionId,
    });

    if (!signedResponse.allowed) {
      return {
        started: false,
        errorCode: signedResponse.denialCode || 'not_licensed',
        errorMessage: signedResponse.denialReason,
      };
    }

    const resolvedSourceUrl = signedResponse.signedUrl || version.sourceUrl;
    const now = Date.now();

    const record: DownloadRecord = {
      id: downloadId,
      userId,
      mediaId: media.id,
      mediaType: media.type,
      episodeId: episode?.id,
      seasonNumber,
      episodeNumber: episode?.number,
      title: media.title,
      episodeTitle: episode?.title,
      posterUrl: episode?.thumbnail || media.poster,
      backdropUrl: media.backdrop,
      durationMinutes: episode?.durationMinutes || media.durationMinutes,
      qualityTier: version.tier,
      qualityLabel: version.tierLabel,
      resolution: version.resolution,
      format: version.format,
      mimeType: version.mimeType,
      totalBytes: version.fileSizeBytes,
      downloadedBytes: 0,
      progressPercent: 0,
      status: 'queued',
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
      sourceUrl: resolvedSourceUrl,
      isPrototypeTestFile: version.isPrototypeTestFile,
      offlineLicense: signedResponse.offlineLicense,
      downloadedSubtitles: version.subtitleTracks,
      downloadedAudioTracks: version.audioTracks,
    };

    await downloadQueueService.enqueue(record);
    return { started: true, record };
  },

  async startSeasonDownload(params: {
    media: MediaItem;
    seasonNumber: number;
    episodes: Episode[];
    account: UserAccount;
    language: Language;
  }): Promise<SeasonDownloadResult> {
    const { media, seasonNumber, episodes, account, language } = params;
    let queuedCount = 0;
    let skippedUnlicensedCount = 0;
    let alreadySavedCount = 0;

    for (const ep of episodes) {
      const policy = downloadCatalogService.getMediaLicensePolicy(media, ep.id);
      if (!policy.downloadPermitted || policy.versions.length === 0) {
        skippedUnlicensedCount += 1;
        continue;
      }

      const evaluation = await downloadPermissionService.evaluateDownloadPermission({
        media,
        episodeId: ep.id,
        account,
        language,
        requestedVersion: policy.versions[0],
      });

      if (!evaluation.allowed) {
        if (evaluation.denialCode === 'not_licensed') {
          skippedUnlicensedCount += 1;
          continue;
        }
        return {
          queuedCount,
          skippedUnlicensedCount,
          alreadySavedCount,
          blockedReason: evaluation.denialReason?.[language] || evaluation.denialReason?.en,
        };
      }

      const chosenVersion = evaluation.eligibleVersions[0];
      if (!chosenVersion) {
        skippedUnlicensedCount += 1;
        continue;
      }

      const res = await this.startDownload({
        media,
        episode: ep,
        seasonNumber,
        version: chosenVersion,
        account,
        language,
      });

      if (res.alreadyExists) {
        alreadySavedCount += 1;
      } else if (res.started) {
        queuedCount += 1;
      }
    }

    return {
      queuedCount,
      skippedUnlicensedCount,
      alreadySavedCount,
    };
  },

  async pauseDownload(id: string): Promise<void> {
    await downloadQueueService.pause(id);
  },

  async resumeDownload(id: string): Promise<void> {
    await downloadQueueService.resume(id);
  },

  async cancelDownload(id: string): Promise<void> {
    await downloadQueueService.cancel(id);
  },

  async cancelMultipleDownloads(ids: string[]): Promise<void> {
    await downloadQueueService.cancelMany(ids);
  },

  async retryDownload(id: string): Promise<void> {
    await downloadQueueService.retry(id);
  },

  async deleteDownload(id: string): Promise<void> {
    await storageService.deleteDownload(id);
    downloadQueueService.notifyExternalChange();
  },

  async deleteMultipleDownloads(ids: string[]): Promise<void> {
    await storageService.deleteMany(ids);
    downloadQueueService.notifyExternalChange();
  },

  async deleteAllDownloads(userId?: string): Promise<void> {
    await downloadQueueService.cancelMany(
      (await storageService.getAllRecords(userId))
        .filter((r) => r.status === 'downloading' || r.status === 'queued')
        .map((r) => r.id)
    );
    await storageService.deleteAll(userId);
    downloadQueueService.notifyExternalChange();
  },
};
