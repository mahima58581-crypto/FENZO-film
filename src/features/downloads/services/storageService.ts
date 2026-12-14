import {
  DownloadRecord,
  DownloadTransferStatus,
  StorageEstimateSnapshot,
  StorageSummary,
} from '../models/downloadModels';

const DB_NAME = 'fenzo_offline_db_v1';
const DB_VERSION = 1;
const STORE_META = 'downloads_meta';
const STORE_MEDIA_BLOBS = 'media_blobs';
const STORE_SUBTITLE_BLOBS = 'subtitle_blobs';
const STORE_POSTER_BLOBS = 'poster_blobs';

export interface StoredMediaBlob {
  id: string;
  blob: Blob;
  mimeType: string;
  sizeBytes: number;
  updatedAt: number;
}

export interface StoredSubtitleBlobMap {
  id: string;
  tracks: Record<string, { blob: Blob; srclang: string }>;
  updatedAt: number;
}

export interface StoredPosterBlob {
  url: string;
  blob: Blob;
  updatedAt: number;
}

export type LibraryFilterType = 'all' | 'movie' | 'series';
export type LibrarySortType = 'newest' | 'largest' | 'expiring';

// In-memory fallback for non-browser unit tests (Node/tsx)
const memoryMeta = new Map<string, DownloadRecord>();
const memoryMediaBlobs = new Map<string, StoredMediaBlob>();
const memorySubtitleBlobs = new Map<string, StoredSubtitleBlobMap>();
const memoryPosterBlobs = new Map<string, StoredPosterBlob>();

function hasIdb(): boolean {
  return typeof indexedDB !== 'undefined';
}

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (!hasIdb()) {
    return Promise.reject(new Error('IndexedDB unavailable'));
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_META)) {
        db.createObjectStore(STORE_META, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_MEDIA_BLOBS)) {
        db.createObjectStore(STORE_MEDIA_BLOBS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_SUBTITLE_BLOBS)) {
        db.createObjectStore(STORE_SUBTITLE_BLOBS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_POSTER_BLOBS)) {
        db.createObjectStore(STORE_POSTER_BLOBS, { keyPath: 'url' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => {
      dbPromise = null;
      reject(req.error || new Error('Failed to open IndexedDB'));
    };
  });

  return dbPromise;
}

function idbRequest<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function txComplete(tx: IDBTransaction): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

export const storageService = {
  async getAllRecords(userId?: string): Promise<DownloadRecord[]> {
    let rows: DownloadRecord[];
    if (!hasIdb()) {
      rows = Array.from(memoryMeta.values());
    } else {
      const db = await openDb();
      const tx = db.transaction(STORE_META, 'readonly');
      const store = tx.objectStore(STORE_META);
      rows = (await idbRequest(store.getAll())) as DownloadRecord[];
    }

    const filtered = userId ? rows.filter((r) => r.userId === userId) : rows;
    return filtered.sort((a, b) => b.updatedAt - a.updatedAt);
  },

  async getRecord(id: string): Promise<DownloadRecord | null> {
    if (!hasIdb()) {
      return memoryMeta.get(id) ?? null;
    }
    const db = await openDb();
    const tx = db.transaction(STORE_META, 'readonly');
    const res = await idbRequest(tx.objectStore(STORE_META).get(id));
    return (res as DownloadRecord | undefined) ?? null;
  },

  async upsertRecord(record: DownloadRecord): Promise<void> {
    if (!hasIdb()) {
      memoryMeta.set(record.id, { ...record });
      return;
    }
    const db = await openDb();
    const tx = db.transaction(STORE_META, 'readwrite');
    tx.objectStore(STORE_META).put(record);
    await txComplete(tx);
  },

  async saveMediaBlob(id: string, blob: Blob, mimeType: string): Promise<void> {
    const entry: StoredMediaBlob = {
      id,
      blob,
      mimeType,
      sizeBytes: blob.size,
      updatedAt: Date.now(),
    };
    if (!hasIdb()) {
      memoryMediaBlobs.set(id, entry);
      return;
    }
    const db = await openDb();
    const tx = db.transaction(STORE_MEDIA_BLOBS, 'readwrite');
    tx.objectStore(STORE_MEDIA_BLOBS).put(entry);
    await txComplete(tx);
  },

  async getMediaBlob(id: string): Promise<StoredMediaBlob | null> {
    if (!hasIdb()) {
      return memoryMediaBlobs.get(id) ?? null;
    }
    const db = await openDb();
    const tx = db.transaction(STORE_MEDIA_BLOBS, 'readonly');
    const res = await idbRequest(tx.objectStore(STORE_MEDIA_BLOBS).get(id));
    return (res as StoredMediaBlob | undefined) ?? null;
  },

  async saveSubtitleBlobs(
    id: string,
    tracks: Record<string, { blob: Blob; srclang: string }>
  ): Promise<void> {
    const entry: StoredSubtitleBlobMap = {
      id,
      tracks,
      updatedAt: Date.now(),
    };
    if (!hasIdb()) {
      memorySubtitleBlobs.set(id, entry);
      return;
    }
    const db = await openDb();
    const tx = db.transaction(STORE_SUBTITLE_BLOBS, 'readwrite');
    tx.objectStore(STORE_SUBTITLE_BLOBS).put(entry);
    await txComplete(tx);
  },

  async getSubtitleBlobs(id: string): Promise<StoredSubtitleBlobMap | null> {
    if (!hasIdb()) {
      return memorySubtitleBlobs.get(id) ?? null;
    }
    const db = await openDb();
    const tx = db.transaction(STORE_SUBTITLE_BLOBS, 'readonly');
    const res = await idbRequest(tx.objectStore(STORE_SUBTITLE_BLOBS).get(id));
    return (res as StoredSubtitleBlobMap | undefined) ?? null;
  },

  async savePosterBlob(url: string, blob: Blob): Promise<void> {
    if (!url) return;
    const entry: StoredPosterBlob = { url, blob, updatedAt: Date.now() };
    if (!hasIdb()) {
      memoryPosterBlobs.set(url, entry);
      return;
    }
    const db = await openDb();
    const tx = db.transaction(STORE_POSTER_BLOBS, 'readwrite');
    tx.objectStore(STORE_POSTER_BLOBS).put(entry);
    await txComplete(tx);
  },

  async getPosterBlob(url: string): Promise<StoredPosterBlob | null> {
    if (!url) return null;
    if (!hasIdb()) {
      return memoryPosterBlobs.get(url) ?? null;
    }
    const db = await openDb();
    const tx = db.transaction(STORE_POSTER_BLOBS, 'readonly');
    const res = await idbRequest(tx.objectStore(STORE_POSTER_BLOBS).get(url));
    return (res as StoredPosterBlob | undefined) ?? null;
  },

  async deleteDownload(id: string): Promise<void> {
    if (!hasIdb()) {
      memoryMeta.delete(id);
      memoryMediaBlobs.delete(id);
      memorySubtitleBlobs.delete(id);
      return;
    }
    const db = await openDb();
    const tx = db.transaction(
      [STORE_META, STORE_MEDIA_BLOBS, STORE_SUBTITLE_BLOBS],
      'readwrite'
    );
    tx.objectStore(STORE_META).delete(id);
    tx.objectStore(STORE_MEDIA_BLOBS).delete(id);
    tx.objectStore(STORE_SUBTITLE_BLOBS).delete(id);
    await txComplete(tx);
  },

  async deleteMany(ids: string[]): Promise<void> {
    if (ids.length === 0) return;
    if (!hasIdb()) {
      ids.forEach((id) => {
        memoryMeta.delete(id);
        memoryMediaBlobs.delete(id);
        memorySubtitleBlobs.delete(id);
      });
      return;
    }
    const db = await openDb();
    const tx = db.transaction(
      [STORE_META, STORE_MEDIA_BLOBS, STORE_SUBTITLE_BLOBS],
      'readwrite'
    );
    const metaStore = tx.objectStore(STORE_META);
    const blobStore = tx.objectStore(STORE_MEDIA_BLOBS);
    const subStore = tx.objectStore(STORE_SUBTITLE_BLOBS);
    ids.forEach((id) => {
      metaStore.delete(id);
      blobStore.delete(id);
      subStore.delete(id);
    });
    await txComplete(tx);
  },

  async deleteAll(userId?: string): Promise<void> {
    const existing = await this.getAllRecords(userId);
    const ids = existing.map((r) => r.id);
    await this.deleteMany(ids);
  },

  async getStorageEstimate(): Promise<StorageEstimateSnapshot> {
    if (
      typeof navigator !== 'undefined' &&
      navigator.storage &&
      typeof navigator.storage.estimate === 'function'
    ) {
      try {
        const est = await navigator.storage.estimate();
        const quota = typeof est.quota === 'number' && Number.isFinite(est.quota) ? est.quota : null;
        const usage = typeof est.usage === 'number' && Number.isFinite(est.usage) ? est.usage : null;
        const available =
          quota !== null && usage !== null ? Math.max(0, quota - usage) : null;
        return {
          estimateSupported: true,
          browserUsageBytes: usage,
          browserQuotaBytes: quota,
          browserAvailableBytes: available,
        };
      } catch {
        // Fallback below
      }
    }
    return {
      estimateSupported: false,
      browserUsageBytes: null,
      browserQuotaBytes: null,
      browserAvailableBytes: null,
    };
  },

  async getStorageSummary(userId?: string): Promise<StorageSummary> {
    const [records, estimate] = await Promise.all([
      this.getAllRecords(userId),
      this.getStorageEstimate(),
    ]);

    const completed = records.filter((r) => r.status === 'completed');
    let fenzoMoviesBytes = 0;
    let fenzoSeriesBytes = 0;
    let movieCount = 0;
    let seriesCount = 0;

    for (const rec of completed) {
      const size = rec.totalBytes ?? rec.downloadedBytes ?? 0;
      if (rec.mediaType === 'movie') {
        fenzoMoviesBytes += size;
        movieCount += 1;
      } else {
        fenzoSeriesBytes += size;
        seriesCount += 1;
      }
    }

    return {
      fenzoUsedBytes: fenzoMoviesBytes + fenzoSeriesBytes,
      fenzoMoviesBytes,
      fenzoSeriesBytes,
      itemCount: completed.length,
      movieCount,
      seriesCount,
      estimate,
    };
  },

  /**
   * Ensures interrupted 'downloading' / 'queued' records from an earlier tab close
   * recover cleanly as 'paused' rather than hanging forever as fake active downloads.
   */
  async reconcileInterruptedTransfers(userId?: string): Promise<DownloadRecord[]> {
    const records = await this.getAllRecords(userId);
    const updated: DownloadRecord[] = [];
    for (const rec of records) {
      if (rec.status === 'downloading' || rec.status === 'queued') {
        const patched: DownloadRecord = {
          ...rec,
          status: 'paused' as DownloadTransferStatus,
          updatedAt: Date.now(),
        };
        await this.upsertRecord(patched);
        updated.push(patched);
      } else {
        updated.push(rec);
      }
    }
    return updated;
  },

  filterAndSortRecords(
    records: DownloadRecord[],
    filter: LibraryFilterType,
    sort: LibrarySortType
  ): DownloadRecord[] {
    const filtered =
      filter === 'all'
        ? [...records]
        : records.filter((r) => r.mediaType === filter);

    filtered.sort((a, b) => {
      if (sort === 'largest') {
        return (b.totalBytes ?? b.downloadedBytes) - (a.totalBytes ?? a.downloadedBytes);
      }
      if (sort === 'expiring') {
        const expA = a.offlineLicense?.expiresAt
          ? Date.parse(a.offlineLicense.expiresAt)
          : Number.MAX_SAFE_INTEGER;
        const expB = b.offlineLicense?.expiresAt
          ? Date.parse(b.offlineLicense.expiresAt)
          : Number.MAX_SAFE_INTEGER;
        return expA - expB;
      }
      return (b.completedAt ?? b.updatedAt) - (a.completedAt ?? a.updatedAt);
    });

    return filtered;
  },

  /** Helper for unit tests to clear in-memory store cleanly. */
  _resetMemoryStoreForTests(): void {
    memoryMeta.clear();
    memoryMediaBlobs.clear();
    memorySubtitleBlobs.clear();
    memoryPosterBlobs.clear();
  },
};
