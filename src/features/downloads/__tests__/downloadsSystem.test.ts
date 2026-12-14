import assert from 'node:assert/strict';
import { CATALOG } from '../../../data/catalog';
import { UserAccount } from '../../../types/streaming';
import { DownloadRecord } from '../models/downloadModels';
import { downloadCatalogService } from '../services/downloadCatalogService';
import { localPrototypeDownloadBackend } from '../services/downloadPermissionService';
import { storageService } from '../services/storageService';
import { formatBytes, formatEtaDuration, formatTransferSpeed, isOfflineLicenseExpired } from '../utils/downloadFormatters';

async function runTests() {
  storageService._resetMemoryStoreForTests();

  // 1. Catalog licensing & no fake unbacked quality tiers
  const dune = CATALOG.find((m) => m.id === 'dune-part-two')!;
  const oppenheimer = CATALOG.find((m) => m.id === 'oppenheimer')!;
  const alHayba = CATALOG.find((m) => m.id === 'al-hayba')!;

  const dunePolicy = downloadCatalogService.getMediaLicensePolicy(dune, undefined, 216000);
  assert.equal(dunePolicy.downloadPermitted, true, 'Dune should be licensed for download');
  assert.equal(dunePolicy.versions.length, 1, 'Only real backed version should be exposed');
  assert.equal(dunePolicy.versions[0].tier, 'high');
  assert.equal(dunePolicy.versions[0].fileSizeBytes, 216000);

  const oppPolicy = downloadCatalogService.getMediaLicensePolicy(oppenheimer);
  assert.equal(oppPolicy.downloadPermitted, false, 'Oppenheimer is streaming-only in catalog');
  assert.equal(oppPolicy.versions.length, 0, 'Unlicensed title must expose 0 downloadable versions');

  const ep1Policy = downloadCatalogService.getMediaLicensePolicy(alHayba, 'hb-s1e1');
  const ep4Policy = downloadCatalogService.getMediaLicensePolicy(alHayba, 'hb-s1e4');
  assert.equal(ep1Policy.downloadPermitted, true);
  assert.equal(ep4Policy.downloadPermitted, false, 'hb-s1e4 is streaming-only');

  // 2. Storage service categorization, filtering, sorting, and deletion
  const userId = 'layla@fenzocinema.com';
  const now = Date.now();

  const movieRec: DownloadRecord = {
    id: 'dune-part-two::movie::high',
    userId,
    mediaId: 'dune-part-two',
    mediaType: 'movie',
    title: dune.title,
    posterUrl: dune.poster,
    backdropUrl: dune.backdrop,
    durationMinutes: 166,
    qualityTier: 'high',
    qualityLabel: { en: 'High (720p HD)', ar: 'عالية', fa: 'بالا' },
    resolution: '1280×720',
    format: 'MP4 (H.264 / AAC)',
    mimeType: 'video/mp4',
    totalBytes: 216000,
    downloadedBytes: 216000,
    progressPercent: 100,
    status: 'completed',
    createdAt: now - 5000,
    updatedAt: now - 4000,
    completedAt: now - 4000,
    sourceUrl: '/videos/fenzo-test-cinema.mp4',
    isPrototypeTestFile: true,
    offlineLicense: {
      licenseId: 'lic-1',
      userId,
      deviceId: 'dev-a',
      mediaId: 'dune-part-two',
      issuedAt: new Date(now - 5000).toISOString(),
      expiresAt: new Date(now + 10 * 86400000).toISOString(),
      maxDevices: 4,
      drmScheme: 'None (Prototype MP4)',
      requiresBackendVerification: true,
    },
    downloadedSubtitles: [],
    downloadedAudioTracks: [],
  };

  const seriesRec: DownloadRecord = {
    ...movieRec,
    id: 'severance::sev-s1e1::high',
    mediaId: 'severance',
    mediaType: 'series',
    episodeId: 'sev-s1e1',
    seasonNumber: 1,
    episodeNumber: 1,
    totalBytes: 512000,
    downloadedBytes: 512000,
    completedAt: now - 1000,
    updatedAt: now - 1000,
    offlineLicense: {
      ...movieRec.offlineLicense!,
      licenseId: 'lic-2',
      expiresAt: new Date(now + 2 * 86400000).toISOString(),
    },
  };

  await storageService.upsertRecord(movieRec);
  await storageService.upsertRecord(seriesRec);

  const summary = await storageService.getStorageSummary(userId);
  assert.equal(summary.itemCount, 2);
  assert.equal(summary.movieCount, 1);
  assert.equal(summary.seriesCount, 1);
  assert.equal(summary.fenzoMoviesBytes, 216000);
  assert.equal(summary.fenzoSeriesBytes, 512000);
  assert.equal(summary.fenzoUsedBytes, 728000);

  const byLargest = storageService.filterAndSortRecords([movieRec, seriesRec], 'all', 'largest');
  assert.equal(byLargest[0].id, seriesRec.id);

  const byExpiring = storageService.filterAndSortRecords([movieRec, seriesRec], 'all', 'expiring');
  assert.equal(byExpiring[0].id, seriesRec.id);

  const moviesOnly = storageService.filterAndSortRecords([movieRec, seriesRec], 'movie', 'newest');
  assert.equal(moviesOnly.length, 1);
  assert.equal(moviesOnly[0].mediaType, 'movie');

  // 3. Offline playback license & user/device authorization checks
  const validAuth = await localPrototypeDownloadBackend.verifyOfflinePlaybackAuthorization(
    movieRec,
    userId,
    'dev-a'
  );
  assert.equal(validAuth.allowed, true);

  const wrongUserAuth = await localPrototypeDownloadBackend.verifyOfflinePlaybackAuthorization(
    movieRec,
    'other@example.com',
    'dev-a'
  );
  assert.equal(wrongUserAuth.allowed, false);
  assert.equal(wrongUserAuth.reasonCode, 'unauthorized_user');

  const wrongDeviceAuth = await localPrototypeDownloadBackend.verifyOfflinePlaybackAuthorization(
    movieRec,
    userId,
    'dev-b'
  );
  assert.equal(wrongDeviceAuth.allowed, false);
  assert.equal(wrongDeviceAuth.reasonCode, 'device_mismatch');

  const expiredRec: DownloadRecord = {
    ...movieRec,
    offlineLicense: {
      ...movieRec.offlineLicense!,
      expiresAt: new Date(now - 60000).toISOString(),
    },
  };
  assert.equal(isOfflineLicenseExpired(expiredRec), true);
  const expiredAuth = await localPrototypeDownloadBackend.verifyOfflinePlaybackAuthorization(
    expiredRec,
    userId,
    'dev-a'
  );
  assert.equal(expiredAuth.allowed, false);
  assert.equal(expiredAuth.reasonCode, 'expired_license');

  // 4. Reconcile interrupted transfers on restart
  await storageService.upsertRecord({
    ...movieRec,
    id: 'interrupted::movie::high',
    status: 'downloading',
  });
  await storageService.reconcileInterruptedTransfers(userId);
  const reconciled = await storageService.getRecord('interrupted::movie::high');
  assert.equal(reconciled?.status, 'paused', 'Interrupted downloads should reconcile cleanly to paused');

  // 5. Formatter edge-cases (never invent speeds/ETAs when null/0)
  assert.equal(formatTransferSpeed(null, 'en'), null);
  assert.equal(formatTransferSpeed(0, 'en'), null);
  assert.equal(formatEtaDuration(null, 'en'), null);
  assert.ok(formatBytes(1024 * 1024, 'en').includes('MB'));

  // 6. Delete cleanup
  await storageService.deleteAll(userId);
  const afterClear = await storageService.getAllRecords(userId);
  assert.equal(afterClear.length, 0);

  // Unused account import sanity check
  const guestAccount: UserAccount = { name: 'Guest', email: '', isSignedIn: false };
  assert.equal(guestAccount.isSignedIn, false);

  console.log('ALL FENZO OFFLINE DOWNLOAD SYSTEM TESTS PASSED');
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
