import {
  ActiveTransferMetrics,
  DownloadErrorCode,
  DownloadRecord,
} from '../models/downloadModels';
import { storageService } from './storageService';

type QueueListener = () => void;

const MAX_CONCURRENT_TRANSFERS = 2;

const activeAbortControllers = new Map<string, AbortController>();
const partialChunksMap = new Map<string, Uint8Array[]>();
const metricsMap = new Map<string, ActiveTransferMetrics>();
const listeners = new Set<QueueListener>();

let isProcessing = false;

function notify(): void {
  listeners.forEach((cb) => cb());
}

async function cacheOfflineSidecars(record: DownloadRecord): Promise<void> {
  // 1. Cache subtitle WebVTT tracks into IndexedDB so subtitles play offline cleanly
  if (record.downloadedSubtitles.length > 0 && typeof fetch === 'function') {
    const trackBlobs: Record<string, { blob: Blob; srclang: string }> = {};
    await Promise.all(
      record.downloadedSubtitles.map(async (sub) => {
        try {
          const res = await fetch(sub.src);
          if (res.ok) {
            const blob = await res.blob();
            trackBlobs[sub.id] = { blob, srclang: sub.srclang };
          }
        } catch {
          // Skip unavailable subtitle track cleanly
        }
      })
    );
    if (Object.keys(trackBlobs).length > 0) {
      await storageService.saveSubtitleBlobs(record.id, trackBlobs);
    }
  }

  // 2. Cache poster artwork into IndexedDB so downloaded cards show posters offline
  if (record.posterUrl && typeof fetch === 'function') {
    try {
      const existing = await storageService.getPosterBlob(record.posterUrl);
      if (!existing) {
        const res = await fetch(record.posterUrl);
        if (res.ok) {
          const blob = await res.blob();
          await storageService.savePosterBlob(record.posterUrl, blob);
        }
      }
    } catch {
      // Non-fatal if poster image is unreachable
    }
  }
}

async function executeTransfer(recordId: string): Promise<void> {
  const initial = await storageService.getRecord(recordId);
  if (!initial || (initial.status !== 'queued' && initial.status !== 'downloading')) {
    return;
  }

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    await storageService.upsertRecord({
      ...initial,
      status: 'failed',
      errorCode: 'network_offline',
      errorMessage: 'No internet connection available to transfer this file.',
      updatedAt: Date.now(),
    });
    notify();
    return;
  }

  const controller = new AbortController();
  activeAbortControllers.set(recordId, controller);

  const existingChunks = partialChunksMap.get(recordId) ?? [];
  const existingByteOffset = existingChunks.reduce((sum, arr) => sum + arr.byteLength, 0);

  let currentRecord: DownloadRecord = {
    ...initial,
    status: 'downloading',
    errorCode: undefined,
    errorMessage: undefined,
    updatedAt: Date.now(),
  };
  await storageService.upsertRecord(currentRecord);
  metricsMap.set(recordId, {
    downloadId: recordId,
    bytesPerSecond: null,
    etaSeconds: null,
    loadedBytes: existingByteOffset,
    totalBytes: currentRecord.totalBytes,
  });
  notify();

  try {
    const headers: Record<string, string> = {};
    if (existingByteOffset > 0) {
      headers.Range = `bytes=${existingByteOffset}-`;
    }

    const response = await fetch(currentRecord.sourceUrl, {
      method: 'GET',
      headers,
      signal: controller.signal,
    });

    if (!response.ok) {
      const code: DownloadErrorCode = 'http_error';
      await storageService.upsertRecord({
        ...currentRecord,
        status: 'failed',
        errorCode: code,
        errorMessage: `Server returned HTTP ${response.status}`,
        updatedAt: Date.now(),
      });
      metricsMap.delete(recordId);
      activeAbortControllers.delete(recordId);
      notify();
      return;
    }

    // Determine whether server honored HTTP 206 Partial Content or sent full 200 OK
    const isPartialResume = response.status === 206 && existingByteOffset > 0;
    const chunks: Uint8Array[] = isPartialResume ? [...existingChunks] : [];
    let loadedBytes = isPartialResume ? existingByteOffset : 0;

    const contentLengthHeader = response.headers.get('content-length');
    const parsedContentLen =
      contentLengthHeader && Number.isFinite(Number(contentLengthHeader))
        ? Number(contentLengthHeader)
        : null;

    let totalBytes: number | null = currentRecord.totalBytes;
    if (parsedContentLen !== null && parsedContentLen > 0) {
      totalBytes = isPartialResume ? existingByteOffset + parsedContentLen : parsedContentLen;
    }

    // Check storage quota if totalBytes is known
    if (totalBytes !== null) {
      const est = await storageService.getStorageEstimate();
      if (est.estimateSupported && est.browserAvailableBytes !== null && totalBytes > est.browserAvailableBytes) {
        await storageService.upsertRecord({
          ...currentRecord,
          status: 'failed',
          errorCode: 'insufficient_storage',
          errorMessage: 'Available browser storage quota exceeded.',
          updatedAt: Date.now(),
        });
        partialChunksMap.delete(recordId);
        metricsMap.delete(recordId);
        activeAbortControllers.delete(recordId);
        notify();
        return;
      }
    }

    const transferStartedAt = performance.now();
    let windowStartMs = transferStartedAt;
    let windowBytes = 0;
    let smoothedSpeedBps: number | null = null;
    let lastPersistMs = Date.now();

    if (response.body && typeof response.body.getReader === 'function') {
      const reader = response.body.getReader();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value && value.byteLength > 0) {
          chunks.push(value);
          loadedBytes += value.byteLength;
          windowBytes += value.byteLength;
          partialChunksMap.set(recordId, chunks);

          const nowPerf = performance.now();
          const windowElapsedSec = (nowPerf - windowStartMs) / 1000;
          const totalElapsedSec = (nowPerf - transferStartedAt) / 1000;

          if (windowElapsedSec >= 0.25 && windowBytes > 0) {
            const instantBps = windowBytes / windowElapsedSec;
            smoothedSpeedBps =
              smoothedSpeedBps === null ? instantBps : smoothedSpeedBps * 0.65 + instantBps * 0.35;
            windowStartMs = nowPerf;
            windowBytes = 0;
          } else if (smoothedSpeedBps === null && totalElapsedSec >= 0.08 && loadedBytes > 0) {
            smoothedSpeedBps = loadedBytes / totalElapsedSec;
          }

          const etaSeconds =
            smoothedSpeedBps && smoothedSpeedBps > 0 && totalBytes && totalBytes > loadedBytes
              ? (totalBytes - loadedBytes) / smoothedSpeedBps
              : null;

          const pct =
            totalBytes && totalBytes > 0
              ? Math.min(99, Math.max(1, Math.round((loadedBytes / totalBytes) * 100)))
              : 0;

          metricsMap.set(recordId, {
            downloadId: recordId,
            bytesPerSecond: smoothedSpeedBps,
            etaSeconds,
            loadedBytes,
            totalBytes,
          });

          const nowClock = Date.now();
          if (nowClock - lastPersistMs >= 350) {
            lastPersistMs = nowClock;
            currentRecord = {
              ...currentRecord,
              totalBytes,
              downloadedBytes: loadedBytes,
              progressPercent: pct,
              updatedAt: nowClock,
            };
            await storageService.upsertRecord(currentRecord);
            notify();
          }
        }
      }
    } else {
      const buf = new Uint8Array(await response.arrayBuffer());
      chunks.push(buf);
      loadedBytes = buf.byteLength;
      totalBytes = totalBytes ?? loadedBytes;
    }

    // Re-check latest record status in case user paused/cancelled right at the end
    const latest = await storageService.getRecord(recordId);
    if (!latest || latest.status === 'paused') {
      metricsMap.delete(recordId);
      activeAbortControllers.delete(recordId);
      notify();
      return;
    }

    const blobParts: BlobPart[] = chunks.map((chunk) => {
      const copy = new Uint8Array(chunk.byteLength);
      copy.set(chunk);
      return copy.buffer;
    });
    const finalBlob = new Blob(blobParts, { type: currentRecord.mimeType || 'video/mp4' });
    const finalSize = finalBlob.size;

    await storageService.saveMediaBlob(recordId, finalBlob, currentRecord.mimeType || 'video/mp4');

    const completedAt = Date.now();
    const completedRecord: DownloadRecord = {
      ...latest,
      status: 'completed',
      totalBytes: finalSize,
      downloadedBytes: finalSize,
      progressPercent: 100,
      errorCode: undefined,
      errorMessage: undefined,
      completedAt,
      updatedAt: completedAt,
    };

    await storageService.upsertRecord(completedRecord);
    partialChunksMap.delete(recordId);
    metricsMap.delete(recordId);
    activeAbortControllers.delete(recordId);

    // Cache subtitles & poster artwork for full offline availability
    await cacheOfflineSidecars(completedRecord);
    notify();
  } catch (err) {
    activeAbortControllers.delete(recordId);
    metricsMap.delete(recordId);

    const latest = await storageService.getRecord(recordId);
    // If paused or deleted by user, honor that state without marking failed
    if (!latest || latest.status === 'paused') {
      notify();
      return;
    }

    if (err instanceof DOMException && err.name === 'AbortError') {
      // Aborted without explicit pause means user cancelled
      notify();
      return;
    }

    const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
    const isQuotaError =
      err instanceof DOMException &&
      (err.name === 'QuotaExceededError' || err.name === 'NS_ERROR_DOM_QUOTA_REACHED');

    const errorCode: DownloadErrorCode = isQuotaError
      ? 'insufficient_storage'
      : isOffline
      ? 'network_offline'
      : 'network_error';

    const errorMessage =
      err instanceof Error && err.message
        ? err.message
        : isOffline
        ? 'Connection lost during transfer.'
        : 'Transfer interrupted.';

    await storageService.upsertRecord({
      ...latest,
      status: 'failed',
      errorCode,
      errorMessage,
      updatedAt: Date.now(),
    });
    partialChunksMap.delete(recordId);
    notify();
  }
}

async function pumpQueue(): Promise<void> {
  if (isProcessing) return;
  isProcessing = true;
  try {
    while (true) {
      const records = await storageService.getAllRecords();
      const activeCount = activeAbortControllers.size;
      if (activeCount >= MAX_CONCURRENT_TRANSFERS) break;

      const queued = records
        .filter((r) => r.status === 'queued')
        .sort((a, b) => a.createdAt - b.createdAt);

      if (queued.length === 0) break;

      const slots = MAX_CONCURRENT_TRANSFERS - activeCount;
      const nextBatch = queued.slice(0, slots);
      if (nextBatch.length === 0) break;

      for (const item of nextBatch) {
        void executeTransfer(item.id).finally(() => {
          void pumpQueue();
        });
      }
      break;
    }
  } finally {
    isProcessing = false;
  }
}

export const downloadQueueService = {
  subscribe(listener: QueueListener): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  getMetricsSnapshot(): Record<string, ActiveTransferMetrics> {
    const out: Record<string, ActiveTransferMetrics> = {};
    metricsMap.forEach((val, key) => {
      out[key] = { ...val };
    });
    return out;
  },

  async enqueue(record: DownloadRecord): Promise<void> {
    await storageService.upsertRecord({
      ...record,
      status: 'queued',
      updatedAt: Date.now(),
    });
    notify();
    void pumpQueue();
  },

  async pause(id: string): Promise<void> {
    const rec = await storageService.getRecord(id);
    if (!rec) return;

    const chunks = partialChunksMap.get(id);
    const loadedBytes = chunks
      ? chunks.reduce((sum, arr) => sum + arr.byteLength, 0)
      : rec.downloadedBytes;

    await storageService.upsertRecord({
      ...rec,
      status: 'paused',
      downloadedBytes: loadedBytes,
      progressPercent:
        rec.totalBytes && rec.totalBytes > 0
          ? Math.min(99, Math.round((loadedBytes / rec.totalBytes) * 100))
          : rec.progressPercent,
      updatedAt: Date.now(),
    });

    const controller = activeAbortControllers.get(id);
    if (controller) {
      controller.abort();
      activeAbortControllers.delete(id);
    }
    metricsMap.delete(id);
    notify();
    void pumpQueue();
  },

  async resume(id: string): Promise<void> {
    const rec = await storageService.getRecord(id);
    if (!rec) return;
    if (rec.status !== 'paused' && rec.status !== 'failed') return;

    await storageService.upsertRecord({
      ...rec,
      status: 'queued',
      errorCode: undefined,
      errorMessage: undefined,
      updatedAt: Date.now(),
    });
    notify();
    void pumpQueue();
  },

  async retry(id: string): Promise<void> {
    partialChunksMap.delete(id);
    const rec = await storageService.getRecord(id);
    if (!rec) return;

    await storageService.upsertRecord({
      ...rec,
      status: 'queued',
      downloadedBytes: 0,
      progressPercent: 0,
      errorCode: undefined,
      errorMessage: undefined,
      updatedAt: Date.now(),
    });
    notify();
    void pumpQueue();
  },

  async cancel(id: string): Promise<void> {
    const controller = activeAbortControllers.get(id);
    if (controller) {
      controller.abort();
      activeAbortControllers.delete(id);
    }
    partialChunksMap.delete(id);
    metricsMap.delete(id);
    await storageService.deleteDownload(id);
    notify();
    void pumpQueue();
  },

  async cancelMany(ids: string[]): Promise<void> {
    for (const id of ids) {
      const controller = activeAbortControllers.get(id);
      if (controller) {
        controller.abort();
        activeAbortControllers.delete(id);
      }
      partialChunksMap.delete(id);
      metricsMap.delete(id);
    }
    await storageService.deleteMany(ids);
    notify();
    void pumpQueue();
  },

  notifyExternalChange(): void {
    notify();
  },
};
