import { Language, MediaItem, UserAccount } from '../../../types/streaming';
import { membershipService } from '../../membership/services/membershipService';
import {
  BrowserCompatibilityReport,
  DownloadErrorCode,
  DownloadPermissionEvaluation,
  DownloadRecord,
  LicensedMediaVersion,
  NestJsDownloadBackendAdapter,
  OfflineLicenseRecord,
  RegisteredOfflineDevice,
  SignedDownloadUrlRequestDto,
  SignedDownloadUrlResponseDto,
} from '../models/downloadModels';
import { isOfflineLicenseExpired } from '../utils/downloadFormatters';
import { downloadCatalogService } from './downloadCatalogService';
import { storageService } from './storageService';

const DEVICE_ID_STORAGE_KEY = 'fenzo_offline_device_id_v1';
const REGISTERED_DEVICES_KEY_PREFIX = 'fenzo_offline_devices_';

function safeReadLocalStorage(key: string): string | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeWriteLocalStorage(key: string, val: string): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(key, val);
  } catch {
    // Ignore quota errors
  }
}

function getOrCreateCurrentDeviceId(): string {
  const existing = safeReadLocalStorage(DEVICE_ID_STORAGE_KEY);
  if (existing) return existing;
  const generated = `fnz-web-${Math.random().toString(36).slice(2, 10)}-${Date.now().toString(36)}`;
  safeWriteLocalStorage(DEVICE_ID_STORAGE_KEY, generated);
  return generated;
}

function detectBrowserPlatformLabel(): { label: string; platform: string } {
  if (typeof navigator === 'undefined') {
    return { label: 'Headless / Test Runtime', platform: 'Node' };
  }
  const ua = navigator.userAgent || '';
  const isMobile = /Android|iPhone|iPad|iPod/i.test(ua);
  const browser = /Edg/i.test(ua)
    ? 'Edge'
    : /Chrome/i.test(ua)
    ? 'Chrome'
    : /Safari/i.test(ua)
    ? 'Safari'
    : /Firefox/i.test(ua)
    ? 'Firefox'
    : 'Browser';
  return {
    label: `${browser} (${isMobile ? 'Mobile Web' : 'Desktop Web'})`,
    platform: isMobile ? 'Mobile Browser' : 'Web Browser',
  };
}

function devicesStorageKey(userId: string): string {
  return `${REGISTERED_DEVICES_KEY_PREFIX}${(userId || 'guest').replace(/[^a-zA-Z0-9_-]/g, '_')}`;
}

function readRegisteredDevices(userId: string): RegisteredOfflineDevice[] {
  const raw = safeReadLocalStorage(devicesStorageKey(userId));
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as RegisteredOfflineDevice[]) : [];
  } catch {
    return [];
  }
}

function writeRegisteredDevices(userId: string, list: RegisteredOfflineDevice[]): void {
  safeWriteLocalStorage(devicesStorageKey(userId), JSON.stringify(list));
}

/**
 * Local React Prototype adapter implementing NestJsDownloadBackendAdapter.
 * Keeps secrets/signing keys OUT of the browser and clearly separates backend-dependent logic
 * for future drop-in replacement with NestJS + PostgreSQL API endpoints.
 */
export const localPrototypeDownloadBackend: NestJsDownloadBackendAdapter = {
  mode: 'react-prototype',

  async requestSignedDownloadUrl(
    payload: SignedDownloadUrlRequestDto
  ): Promise<SignedDownloadUrlResponseDto> {
    const apiBase = import.meta?.env?.VITE_FENZO_API_BASE_URL as string | undefined;
    if (apiBase) {
      try {
        const res = await fetch(`${apiBase.replace(/\/$/, '')}/downloads/signed-url`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          return (await res.json()) as SignedDownloadUrlResponseDto;
        }
      } catch {
        // Fall through only when API base isn't reachable in prototype
      }
    }

    // Prototype signed-license envelope (zero private keys in client code)
    const now = Date.now();
    const expiresAt = new Date(now + 14 * 86400000).toISOString();
    const offlineLicense: OfflineLicenseRecord = {
      licenseId: `lic-proto-${payload.mediaId}-${now.toString(36)}`,
      userId: payload.userId,
      deviceId: payload.deviceId,
      mediaId: payload.mediaId,
      episodeId: payload.episodeId,
      issuedAt: new Date(now).toISOString(),
      expiresAt,
      maxDevices: 4,
      drmScheme: 'None (Prototype MP4)',
      requiresBackendVerification: true,
    };

    return {
      allowed: true,
      expiresAt,
      offlineLicense,
    };
  },

  async verifyOfflinePlaybackAuthorization(
    record: DownloadRecord,
    currentUserId: string,
    currentDeviceId: string
  ) {
    if (record.status !== 'completed') {
      return { allowed: false, reasonCode: 'incomplete_file' as const };
    }
    if (record.userId && currentUserId && record.userId !== currentUserId) {
      return { allowed: false, reasonCode: 'unauthorized_user' as const };
    }
    if (record.offlineLicense?.deviceId && record.offlineLicense.deviceId !== currentDeviceId) {
      return { allowed: false, reasonCode: 'device_mismatch' as const };
    }
    if (isOfflineLicenseExpired(record)) {
      return { allowed: false, reasonCode: 'expired_license' as const };
    }
    return { allowed: true };
  },

  async registerCurrentDevice(userId: string, maxDevices: number) {
    const currentDeviceId = getOrCreateCurrentDeviceId();
    const existing = readRegisteredDevices(userId);
    const match = existing.find((d) => d.deviceId === currentDeviceId);
    const now = Date.now();

    if (match) {
      const updated = existing.map((d) =>
        d.deviceId === currentDeviceId ? { ...d, lastActiveAt: now } : d
      );
      writeRegisteredDevices(userId, updated);
      return { allowed: true, devices: updated, currentDeviceId };
    }

    if (existing.length >= Math.max(1, maxDevices)) {
      return { allowed: false, devices: existing, currentDeviceId };
    }

    const info = detectBrowserPlatformLabel();
    const nextList: RegisteredOfflineDevice[] = [
      ...existing,
      {
        deviceId: currentDeviceId,
        label: info.label,
        platform: info.platform,
        registeredAt: now,
        lastActiveAt: now,
      },
    ];
    writeRegisteredDevices(userId, nextList);
    return { allowed: true, devices: nextList, currentDeviceId };
  },

  async revokeDevice(userId: string, deviceId: string) {
    const next = readRegisteredDevices(userId).filter((d) => d.deviceId !== deviceId);
    writeRegisteredDevices(userId, next);
    return next;
  },
};

export const downloadPermissionService = {
  getCurrentDeviceId(): string {
    return getOrCreateCurrentDeviceId();
  },

  getRegisteredDevices(userId: string): RegisteredOfflineDevice[] {
    return readRegisteredDevices(userId);
  },

  async revokeDevice(userId: string, deviceId: string): Promise<RegisteredOfflineDevice[]> {
    return localPrototypeDownloadBackend.revokeDevice(userId, deviceId);
  },

  async checkBrowserCompatibility(): Promise<BrowserCompatibilityReport> {
    const hasIndexedDb = typeof indexedDB !== 'undefined';
    const hasReadableStream = typeof ReadableStream !== 'undefined';
    const hasBlobUrl =
      typeof Blob !== 'undefined' &&
      typeof URL !== 'undefined' &&
      typeof URL.createObjectURL === 'function';
    const hasServiceWorker = typeof navigator !== 'undefined' && 'serviceWorker' in navigator;
    const hasStorageEstimate =
      typeof navigator !== 'undefined' &&
      Boolean(navigator.storage) &&
      typeof navigator.storage.estimate === 'function';

    const emeSupported =
      typeof navigator !== 'undefined' &&
      typeof navigator.requestMediaKeySystemAccess === 'function';
    const emeTestedSystems: string[] = [];

    if (emeSupported) {
      const candidates = ['com.widevine.alpha', 'com.apple.fps.1_0', 'com.microsoft.playready'];
      for (const sys of candidates) {
        try {
          await navigator.requestMediaKeySystemAccess(sys, [
            {
              initDataTypes: ['cenc'],
              videoCapabilities: [{ contentType: 'video/mp4; codecs="avc1.42E01E"' }],
            },
          ]);
          emeTestedSystems.push(sys);
        } catch {
          // Key system not supported in this browser
        }
      }
    }

    const supported = hasIndexedDb && hasReadableStream && hasBlobUrl;

    return {
      supported,
      hasIndexedDb,
      hasReadableStream,
      hasBlobUrl,
      hasServiceWorker,
      hasStorageEstimate,
      emeSupported,
      emeTestedSystems,
      reason: supported
        ? undefined
        : {
            en: 'This browser lacks IndexedDB, Blob URL, or Fetch ReadableStream support required for offline media caching.',
            ar: 'هذا المتصفح لا يدعم IndexedDB أو ReadableStream أو Blob URLs اللازمة للتخزين دون اتصال.',
            fa: 'مرورگر شما از قابلیت‌های IndexedDB، ReadableStream یا Blob URL برای ذخیره آفلاین پشتیبانی نمی‌کند.',
          },
    };
  },

  async evaluateDownloadPermission(params: {
    media: MediaItem;
    episodeId?: string;
    account: UserAccount;
    language?: Language;
    requestedVersion?: LicensedMediaVersion;
  }): Promise<DownloadPermissionEvaluation> {
    const { media, episodeId, account, requestedVersion } = params;
    const userId = account.isSignedIn ? account.email || 'active-member' : 'guest-viewer';

    const [compatibility, storageEstimate, subRecord] = await Promise.all([
      this.checkBrowserCompatibility(),
      storageService.getStorageEstimate(),
      account.isSignedIn ? membershipService.getSubscription(userId) : Promise.resolve(null),
    ]);

    // Resolve policy with real verified file size if available
    const basePolicy = downloadCatalogService.getMediaLicensePolicy(media, episodeId);
    let policy = basePolicy;
    if (basePolicy.downloadPermitted && basePolicy.versions.length > 0) {
      const firstUrl = basePolicy.versions[0].sourceUrl;
      const verifiedBytes = await downloadCatalogService.resolveVerifiedByteSize(firstUrl);
      if (verifiedBytes !== null) {
        policy = downloadCatalogService.getMediaLicensePolicy(media, episodeId, verifiedBytes);
      }
    }

    const activeDevices = readRegisteredDevices(userId);
    const planMaxDevices = account.planId === 'standard' ? 2 : 4;
    const effectiveMaxDevices = Math.min(
      policy.maxDevicesAllowed > 0 ? policy.maxDevicesAllowed : planMaxDevices,
      planMaxDevices
    );

    // 1. Browser Compatibility Check
    if (!compatibility.supported) {
      return {
        allowed: false,
        uxState: 'incompatible_browser',
        denialCode: 'incompatible_browser',
        denialReason: compatibility.reason,
        policy,
        availableVersions: [],
        eligibleVersions: [],
        storageEstimate,
        compatibility,
        activeDevicesCount: activeDevices.length,
        maxDevicesAllowed: effectiveMaxDevices,
        subscriptionStatusLabel: { en: 'N/A', ar: 'غير متاح', fa: 'نامشخص' },
      };
    }

    // 2. Content Owner / Distributor License Check
    if (!policy.downloadPermitted) {
      return {
        allowed: false,
        uxState: 'not_licensed',
        denialCode: 'not_licensed',
        denialReason: policy.denialReason,
        policy,
        availableVersions: [],
        eligibleVersions: [],
        storageEstimate,
        compatibility,
        activeDevicesCount: activeDevices.length,
        maxDevicesAllowed: effectiveMaxDevices,
        subscriptionStatusLabel: { en: 'Streaming Only', ar: 'بث فقط', fa: 'فقط پخش آنلاین' },
      };
    }

    // 3. Sign-in & Subscription Validity Check
    const subExpiresMs = subRecord?.expiresAt ? Date.parse(subRecord.expiresAt) : 0;
    const isSubActive =
      Boolean(account.isSignedIn) &&
      Boolean(account.planId) &&
      Boolean(subRecord) &&
      (subRecord!.status === 'active' ||
        subRecord!.status === 'expiring_soon' ||
        subRecord!.status === 'cancelled') &&
      (!subExpiresMs || Date.now() < subExpiresMs);

    if (!isSubActive) {
      return {
        allowed: false,
        uxState: 'subscription_required',
        denialCode: 'subscription_required',
        denialReason: !account.isSignedIn
          ? {
              en: 'Sign in with an active FENZO membership to download titles for offline viewing.',
              ar: 'سجّل الدخول بعضوية FENZO نشطة لتنزيل الأعمال للمشاهدة دون اتصال.',
              fa: 'برای دانلود و تماشای آفلاین، با حساب دارای اشتراک فعال FENZO وارد شوید.',
            }
          : {
              en: 'An active, unexpired FENZO subscription is required for offline downloads.',
              ar: 'يتطلب التنزيل للمشاهدة دون اتصال وجود اشتراك FENZO نشط وساري المفعول.',
              fa: 'برای دانلود آفلاین نیاز به اشتراک فعال و منقضی‌نشده FENZO دارید.',
            },
        policy,
        availableVersions: policy.versions,
        eligibleVersions: [],
        storageEstimate,
        compatibility,
        activeDevicesCount: activeDevices.length,
        maxDevicesAllowed: effectiveMaxDevices,
        subscriptionStatusLabel: {
          en: subRecord?.status === 'expired' ? 'Expired Membership' : 'Membership Required',
          ar: subRecord?.status === 'expired' ? 'اشتراك منتهي' : 'مطلوب عضوية نشطة',
          fa: subRecord?.status === 'expired' ? 'اشتراک منقضی‌شده' : 'نیازمند اشتراک',
        },
      };
    }

    const eligibleVersions = policy.versions.filter((v) =>
      v.requiredPlanIds.includes(account.planId!)
    );

    if (eligibleVersions.length === 0) {
      return {
        allowed: false,
        uxState: 'subscription_required',
        denialCode: 'subscription_required',
        denialReason: {
          en: 'Your current membership tier does not include any of the licensed download qualities for this title.',
          ar: 'باقتك الحالية لا تشمل جودات التنزيل المرخصة لهذا العمل.',
          fa: 'طرح اشتراک فعلی شما شامل کیفیت‌های مجاز دانلود این اثر نیست.',
        },
        policy,
        availableVersions: policy.versions,
        eligibleVersions: [],
        storageEstimate,
        compatibility,
        activeDevicesCount: activeDevices.length,
        maxDevicesAllowed: effectiveMaxDevices,
        subscriptionStatusLabel: {
          en: subRecord?.planName || 'Active Membership',
          ar: subRecord?.planName || 'عضوية نشطة',
          fa: subRecord?.planName || 'اشتراک فعال',
        },
      };
    }

    // 4. Device Limit Check (if current device is not yet registered and limit reached)
    const currentDeviceId = getOrCreateCurrentDeviceId();
    const isCurrentRegistered = activeDevices.some((d) => d.deviceId === currentDeviceId);
    if (!isCurrentRegistered && activeDevices.length >= effectiveMaxDevices) {
      return {
        allowed: false,
        uxState: 'subscription_required',
        denialCode: 'device_limit_reached',
        denialReason: {
          en: `Offline device limit reached (${activeDevices.length}/${effectiveMaxDevices}). Revoke a device in FENZO Downloads > Storage Manager.`,
          ar: `تم بلوغ الحد الأقصى للأجهزة (${activeDevices.length}/${effectiveMaxDevices}). ألغِ تصريح جهاز من إدارة التخزين.`,
          fa: `سقف تعداد دستگاه‌های مجاز آفلاین پر شده است (${activeDevices.length}/${effectiveMaxDevices}). یکی از دستگاه‌ها را در مدیریت فضا لغو کنید.`,
        },
        policy,
        availableVersions: policy.versions,
        eligibleVersions,
        storageEstimate,
        compatibility,
        activeDevicesCount: activeDevices.length,
        maxDevicesAllowed: effectiveMaxDevices,
        subscriptionStatusLabel: {
          en: subRecord?.planName || 'Active Membership',
          ar: subRecord?.planName || 'عضوية نشطة',
          fa: subRecord?.planName || 'اشتراک فعال',
        },
      };
    }

    // 5. Storage Quota Check (when browser reports available space & version size is known)
    const versionToCheck = requestedVersion ?? eligibleVersions[0];
    if (
      storageEstimate.estimateSupported &&
      storageEstimate.browserAvailableBytes !== null &&
      versionToCheck?.fileSizeBytes !== null &&
      versionToCheck.fileSizeBytes > storageEstimate.browserAvailableBytes
    ) {
      return {
        allowed: false,
        uxState: 'insufficient_storage',
        denialCode: 'insufficient_storage',
        denialReason: {
          en: 'Not enough browser storage space available for this download. Free up space in Storage Manager.',
          ar: 'لا توجد مساحة تخزين كافية في المتصفح لهذا التنزيل. حرر مساحة من إدارة التخزين.',
          fa: 'فضای ذخیره‌سازی مرورگر برای این فایل کافی نیست. از بخش مدیریت فضا برخی فایل‌ها را پاک کنید.',
        },
        policy,
        availableVersions: policy.versions,
        eligibleVersions,
        storageEstimate,
        compatibility,
        activeDevicesCount: activeDevices.length,
        maxDevicesAllowed: effectiveMaxDevices,
        subscriptionStatusLabel: {
          en: subRecord?.planName || 'Active Membership',
          ar: subRecord?.planName || 'عضوية نشطة',
          fa: subRecord?.planName || 'اشتراک فعال',
        },
      };
    }

    return {
      allowed: true,
      uxState: 'ready',
      policy,
      availableVersions: policy.versions,
      eligibleVersions,
      storageEstimate,
      compatibility,
      activeDevicesCount: activeDevices.length,
      maxDevicesAllowed: effectiveMaxDevices,
      subscriptionStatusLabel: {
        en: subRecord?.planName || 'Active Membership',
        ar: subRecord?.planName || 'عضوية نشطة',
        fa: subRecord?.planName || 'اشتراک فعال',
      },
    };
  },

  async ensureDeviceRegisteredForDownload(
    userId: string,
    maxDevices: number
  ): Promise<{ allowed: boolean; currentDeviceId: string }> {
    const res = await localPrototypeDownloadBackend.registerCurrentDevice(userId, maxDevices);
    return { allowed: res.allowed, currentDeviceId: res.currentDeviceId };
  },
};
