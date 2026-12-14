import { useCallback, useEffect, useMemo, useState } from 'react';
import { Episode, Language, MediaItem, UserAccount } from '../../../types/streaming';
import {
  ActiveTransferMetrics,
  DownloadRecord,
  LicensedMediaVersion,
  RegisteredOfflineDevice,
  StorageSummary,
} from '../models/downloadModels';
import { downloadPermissionService } from '../services/downloadPermissionService';
import { downloadQueueService } from '../services/downloadQueueService';
import { downloadService } from '../services/downloadService';
import { storageService } from '../services/storageService';
import { DOWNLOADS_COPY } from '../utils/downloadsCopy';

export function useDownloads(
  account: UserAccount,
  language: Language,
  onShowToast?: (msg: string) => void
) {
  const userId = account.isSignedIn ? account.email || 'active-member' : 'guest-viewer';
  const copy = DOWNLOADS_COPY[language];

  const [records, setRecords] = useState<DownloadRecord[]>([]);
  const [metricsMap, setMetricsMap] = useState<Record<string, ActiveTransferMetrics>>({});
  const [storageSummary, setStorageSummary] = useState<StorageSummary>({
    fenzoUsedBytes: 0,
    fenzoMoviesBytes: 0,
    fenzoSeriesBytes: 0,
    itemCount: 0,
    movieCount: 0,
    seriesCount: 0,
    estimate: {
      estimateSupported: false,
      browserUsageBytes: null,
      browserQuotaBytes: null,
      browserAvailableBytes: null,
    },
  });
  const [devices, setDevices] = useState<RegisteredOfflineDevice[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshAll = useCallback(async () => {
    const [allRecords, summary] = await Promise.all([
      storageService.getAllRecords(userId),
      storageService.getStorageSummary(userId),
    ]);
    setRecords(allRecords);
    setStorageSummary(summary);
    setMetricsMap(downloadQueueService.getMetricsSnapshot());
    setDevices(downloadPermissionService.getRegisteredDevices(userId));
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    let mounted = true;
    const init = async () => {
      await storageService.reconcileInterruptedTransfers(userId);
      if (mounted) {
        await refreshAll();
      }
    };
    void init();

    const unsubscribe = downloadQueueService.subscribe(() => {
      if (mounted) {
        void refreshAll();
      }
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, [refreshAll, userId]);

  const activeDownloads = useMemo(
    () =>
      records.filter(
        (r) => r.status === 'downloading' || r.status === 'queued' || r.status === 'paused'
      ),
    [records]
  );

  const completedDownloads = useMemo(
    () => records.filter((r) => r.status === 'completed'),
    [records]
  );

  const failedDownloads = useMemo(
    () => records.filter((r) => r.status === 'failed'),
    [records]
  );

  const startDownload = useCallback(
    async (params: {
      media: MediaItem;
      episode?: Episode;
      seasonNumber?: number;
      version: LicensedMediaVersion;
    }) => {
      const res = await downloadService.startDownload({
        ...params,
        account,
        language,
      });
      if (res.alreadyExists) {
        onShowToast?.(copy.toasts.alreadyDownloaded);
      } else if (res.started) {
        onShowToast?.(copy.toasts.started);
      } else if (res.errorMessage) {
        onShowToast?.(res.errorMessage);
      }
      await refreshAll();
      return res;
    },
    [account, copy.toasts.alreadyDownloaded, copy.toasts.started, language, onShowToast, refreshAll]
  );

  const startSeasonDownload = useCallback(
    async (params: { media: MediaItem; seasonNumber: number; episodes: Episode[] }) => {
      const res = await downloadService.startSeasonDownload({
        ...params,
        account,
        language,
      });
      if (res.blockedReason) {
        onShowToast?.(res.blockedReason);
      } else if (res.queuedCount > 0) {
        onShowToast?.(copy.toasts.seasonQueued);
      }
      await refreshAll();
      return res;
    },
    [account, copy.toasts.seasonQueued, language, onShowToast, refreshAll]
  );

  const pauseDownload = useCallback(
    async (id: string) => {
      await downloadService.pauseDownload(id);
      onShowToast?.(copy.toasts.paused);
    },
    [copy.toasts.paused, onShowToast]
  );

  const resumeDownload = useCallback(
    async (id: string) => {
      await downloadService.resumeDownload(id);
      onShowToast?.(copy.toasts.resumed);
    },
    [copy.toasts.resumed, onShowToast]
  );

  const cancelDownload = useCallback(
    async (id: string) => {
      await downloadService.cancelDownload(id);
      onShowToast?.(copy.toasts.cancelled);
    },
    [copy.toasts.cancelled, onShowToast]
  );

  const cancelMultipleDownloads = useCallback(
    async (ids: string[]) => {
      await downloadService.cancelMultipleDownloads(ids);
      onShowToast?.(copy.toasts.cancelled);
    },
    [copy.toasts.cancelled, onShowToast]
  );

  const retryDownload = useCallback(
    async (id: string) => {
      await downloadService.retryDownload(id);
      onShowToast?.(copy.toasts.resumed);
    },
    [copy.toasts.resumed, onShowToast]
  );

  const deleteDownload = useCallback(
    async (id: string) => {
      await downloadService.deleteDownload(id);
      onShowToast?.(copy.toasts.deleted);
    },
    [copy.toasts.deleted, onShowToast]
  );

  const deleteMultipleDownloads = useCallback(
    async (ids: string[]) => {
      await downloadService.deleteMultipleDownloads(ids);
      onShowToast?.(copy.toasts.deletedMany);
    },
    [copy.toasts.deletedMany, onShowToast]
  );

  const deleteAllDownloads = useCallback(async () => {
    await downloadService.deleteAllDownloads(userId);
    onShowToast?.(copy.toasts.deletedAll);
  }, [copy.toasts.deletedAll, onShowToast, userId]);

  const revokeDevice = useCallback(
    async (deviceId: string) => {
      const next = await downloadPermissionService.revokeDevice(userId, deviceId);
      setDevices(next);
    },
    [userId]
  );

  const getRecordForMedia = useCallback(
    (mediaId: string, episodeId?: string): DownloadRecord | undefined => {
      return records.find(
        (r) => r.mediaId === mediaId && (episodeId ? r.episodeId === episodeId : !r.episodeId)
      );
    },
    [records]
  );

  return {
    userId,
    records,
    activeDownloads,
    completedDownloads,
    failedDownloads,
    metricsMap,
    storageSummary,
    devices,
    currentDeviceId: downloadPermissionService.getCurrentDeviceId(),
    loading,
    refreshAll,
    startDownload,
    startSeasonDownload,
    pauseDownload,
    resumeDownload,
    cancelDownload,
    cancelMultipleDownloads,
    retryDownload,
    deleteDownload,
    deleteMultipleDownloads,
    deleteAllDownloads,
    revokeDevice,
    getRecordForMedia,
  };
}
