import { LocalizedText, MediaType, SubtitleLang } from '../../../types/streaming';
import { AccountPlanId } from '../../../data/subscription';

export type QualityTier = 'low' | 'medium' | 'high' | 'full_hd' | '4k';

/**
 * Complete set of download & licensing UX states required across FENZO.
 */
export type DownloadUxState =
  | 'ready'
  | 'queued'
  | 'downloading'
  | 'paused'
  | 'completed'
  | 'failed'
  | 'not_licensed'
  | 'subscription_required'
  | 'insufficient_storage'
  | 'expired'
  | 'incompatible_browser';

export type DownloadTransferStatus = 'queued' | 'downloading' | 'paused' | 'completed' | 'failed';

export type DownloadErrorCode =
  | 'network_offline'
  | 'network_error'
  | 'http_error'
  | 'insufficient_storage'
  | 'not_licensed'
  | 'subscription_required'
  | 'device_limit_reached'
  | 'expired_license'
  | 'incompatible_browser'
  | 'aborted'
  | 'unknown';

export type DrmScheme = 'Widevine' | 'FairPlay' | 'PlayReady' | 'None (Prototype MP4)';

export interface DownloadSubtitleSpec {
  id: Exclude<SubtitleLang, 'off'>;
  srclang: string;
  label: LocalizedText;
  src: string;
}

export interface DownloadAudioSpec {
  id: string;
  languageCode: string;
  label: LocalizedText;
  channelNote?: string;
}

/**
 * Represents a real, backed downloadable media encoding.
 * Never expose a quality tier without a real verifiable sourceUrl.
 */
export interface LicensedMediaVersion {
  versionId: string;
  tier: QualityTier;
  tierLabel: LocalizedText;
  resolution: string;
  format: string;
  codec: string;
  mimeType: string;
  /** Real file size in bytes when verified via HEAD / Content-Length, or null if unknown. */
  fileSizeBytes: number | null;
  isSizeVerified: boolean;
  sourceUrl: string;
  streamSourceKind: 'prototype_local_mp4' | 'signed_cdn_url';
  isPrototypeTestFile: boolean;
  requiredPlanIds: AccountPlanId[];
  subtitleTracks: DownloadSubtitleSpec[];
  audioTracks: DownloadAudioSpec[];
}

export interface MediaDownloadLicensePolicy {
  mediaId: string;
  episodeId?: string;
  downloadPermitted: boolean;
  rightsHolderNote: LocalizedText;
  denialReason?: LocalizedText;
  offlineValidityDays: number;
  maxDevicesAllowed: number;
  drmSchemeRequired: DrmScheme;
  versions: LicensedMediaVersion[];
}

export interface OfflineLicenseRecord {
  licenseId: string;
  userId: string;
  deviceId: string;
  mediaId: string;
  episodeId?: string;
  issuedAt: string;
  expiresAt: string;
  maxDevices: number;
  drmScheme: DrmScheme;
  /** True when production NestJS + Widevine/FairPlay token signature verification is needed. */
  requiresBackendVerification: boolean;
}

export interface DownloadRecord {
  id: string;
  userId: string;
  mediaId: string;
  mediaType: MediaType;
  episodeId?: string;
  seasonNumber?: number;
  episodeNumber?: number;
  title: LocalizedText;
  episodeTitle?: LocalizedText;
  posterUrl: string;
  backdropUrl: string;
  durationMinutes: number;
  qualityTier: QualityTier;
  qualityLabel: LocalizedText;
  resolution: string;
  format: string;
  mimeType: string;
  totalBytes: number | null;
  downloadedBytes: number;
  progressPercent: number;
  status: DownloadTransferStatus;
  errorCode?: DownloadErrorCode;
  errorMessage?: string;
  createdAt: number;
  updatedAt: number;
  completedAt?: number;
  sourceUrl: string;
  isPrototypeTestFile: boolean;
  offlineLicense?: OfflineLicenseRecord;
  downloadedSubtitles: DownloadSubtitleSpec[];
  downloadedAudioTracks: DownloadAudioSpec[];
}

export interface ActiveTransferMetrics {
  downloadId: string;
  /** Real measured speed in bytes/sec; null until enough bytes/elapsed time is measured. */
  bytesPerSecond: number | null;
  /** Validly computed ETA in seconds; null when totalBytes or speed is unavailable. */
  etaSeconds: number | null;
  loadedBytes: number;
  totalBytes: number | null;
}

export interface RegisteredOfflineDevice {
  deviceId: string;
  label: string;
  platform: string;
  registeredAt: number;
  lastActiveAt: number;
}

export interface BrowserCompatibilityReport {
  supported: boolean;
  hasIndexedDb: boolean;
  hasReadableStream: boolean;
  hasBlobUrl: boolean;
  hasServiceWorker: boolean;
  hasStorageEstimate: boolean;
  emeSupported: boolean;
  emeTestedSystems: string[];
  reason?: LocalizedText;
}

export interface StorageEstimateSnapshot {
  estimateSupported: boolean;
  browserUsageBytes: number | null;
  browserQuotaBytes: number | null;
  browserAvailableBytes: number | null;
}

export interface StorageSummary {
  fenzoUsedBytes: number;
  fenzoMoviesBytes: number;
  fenzoSeriesBytes: number;
  itemCount: number;
  movieCount: number;
  seriesCount: number;
  estimate: StorageEstimateSnapshot;
}

export interface DownloadPermissionEvaluation {
  allowed: boolean;
  uxState: DownloadUxState;
  denialCode?: DownloadErrorCode;
  denialReason?: LocalizedText;
  policy: MediaDownloadLicensePolicy;
  availableVersions: LicensedMediaVersion[];
  eligibleVersions: LicensedMediaVersion[];
  storageEstimate: StorageEstimateSnapshot;
  compatibility: BrowserCompatibilityReport;
  activeDevicesCount: number;
  maxDevicesAllowed: number;
  subscriptionStatusLabel: LocalizedText;
}

/**
 * Clean NestJS + PostgreSQL backend adapter contract.
 * Replace `LocalPrototypeDownloadBackend` with HTTP calls to NestJS endpoints
 * without changing UI components or queue orchestration.
 */
export interface SignedDownloadUrlRequestDto {
  userId: string;
  deviceId: string;
  mediaId: string;
  episodeId?: string;
  versionId: string;
}

export interface SignedDownloadUrlResponseDto {
  allowed: boolean;
  signedUrl?: string;
  expiresAt?: string;
  offlineLicense?: OfflineLicenseRecord;
  denialCode?: DownloadErrorCode;
  denialReason?: string;
}

export interface NestJsDownloadBackendAdapter {
  readonly mode: 'react-prototype' | 'nestjs-api';
  requestSignedDownloadUrl(
    payload: SignedDownloadUrlRequestDto
  ): Promise<SignedDownloadUrlResponseDto>;
  verifyOfflinePlaybackAuthorization(
    record: DownloadRecord,
    currentUserId: string,
    currentDeviceId: string
  ): Promise<{
    allowed: boolean;
    reasonCode?: 'expired_license' | 'unauthorized_user' | 'device_mismatch' | 'incomplete_file';
  }>;
  registerCurrentDevice(userId: string, maxDevices: number): Promise<{
    allowed: boolean;
    devices: RegisteredOfflineDevice[];
    currentDeviceId: string;
  }>;
  revokeDevice(userId: string, deviceId: string): Promise<RegisteredOfflineDevice[]>;
}
