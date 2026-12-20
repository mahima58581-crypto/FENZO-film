import { UserAccount, UserPreferences } from '../../../types/streaming';
import {
  Profile,
  ProfileCreationInput,
  ProfileTier,
  ProfileUpdateInput,
} from '../models/profileModel';
import { PORTRAIT_BY_ID, PROFILE_AVATAR_URLS } from '../data/profilePortraits';
import {
  SubscriptionAccessService,
  SubscriptionPlan,
} from './SubscriptionAccessService';

const STORAGE_PROFILES_PREFIX = 'fenzo_profiles_v2_';
const ACTIVE_PROFILE_ID_KEY = 'fenzo_active_profile_id_v2';

export const PROFILE_AVATAR_GALLERY = PROFILE_AVATAR_URLS;

export class ProfileLimitError extends Error {
  public readonly code: 'limit_reached' | 'duplicate_name' | 'invalid_name' | 'owner_protected';
  public readonly localizedMessage: { ar: string; en: string; fa: string };

  constructor(
    code: 'limit_reached' | 'duplicate_name' | 'invalid_name' | 'owner_protected',
    localizedMessage: { ar: string; en: string; fa: string }
  ) {
    super(localizedMessage.ar);
    this.name = 'ProfileLimitError';
    this.code = code;
    this.localizedMessage = localizedMessage;
  }
}

function getStorageKey(accountId: string): string {
  const clean = (accountId || 'layla@fenzocinema.com').replace(/[^a-zA-Z0-9_-]/g, '_');
  return `${STORAGE_PROFILES_PREFIX}${clean}`;
}

function defaultAvatarForProfile(profile: Profile): string {
  if (profile.isKids || profile.profileType === 'kids') {
    return PORTRAIT_BY_ID['standard-kids'].url;
  }
  if (profile.id === 'prof-layla') return PORTRAIT_BY_ID['premium-cinema'].url;
  if (profile.id === 'prof-karim') return PORTRAIT_BY_ID['premium-noir'].url;
  if (profile.profileType === 'teen') return PORTRAIT_BY_ID['standard-creator'].url;
  return PORTRAIT_BY_ID['standard-wanderer'].url;
}

function normalizeProfiles(list: Profile[]): Profile[] {
  const hasExplicitOwner = list.some((p) => p.isOwner);
  const ownerIndex = hasExplicitOwner
    ? list.findIndex((p) => p.isOwner)
    : Math.max(
        0,
        list.findIndex((p) => p.isDefault)
      );

  return list.map((profile, idx) => {
    const isLegacyExternal =
      typeof profile.avatarUrl === 'string' &&
      (profile.avatarUrl.includes('images.unsplash.com') || !profile.avatarUrl.trim());

    const inferredTier: ProfileTier =
      profile.tier ??
      (profile.id === 'prof-layla' || profile.id === 'prof-karim' ? 'premium' : 'standard');

    return {
      ...profile,
      tier: inferredTier,
      isOwner: hasExplicitOwner ? Boolean(profile.isOwner) : idx === ownerIndex,
      avatarUrl: isLegacyExternal ? defaultAvatarForProfile(profile) : profile.avatarUrl,
    };
  });
}

export function generateDefaultProfiles(accountId: string): Profile[] {
  const now = Date.now();
  const defaultPrefs: UserPreferences = {
    language: 'en',
    defaultQuality: '4K UHD',
    autoplayNext: true,
    defaultSpeed: 1,
    subtitleLang: 'en',
    subtitleSize: 'medium',
    audioLang: 'en',
    notifyNewReleases: true,
    notifyContinueWatching: true,
    notifyRecommendations: true,
  };

  return [
    {
      id: 'prof-layla',
      accountId,
      name: 'Layla',
      avatarUrl: PORTRAIT_BY_ID['premium-cinema'].url,
      accentColor: 'yellow',
      profileType: 'adult',
      tier: 'premium',
      isKids: false,
      language: 'en',
      pinCodeHash: null,
      preferences: defaultPrefs,
      createdAt: now - 30 * 86400000,
      updatedAt: now - 30 * 86400000,
      isDefault: true,
      isOwner: true,
    },
    {
      id: 'prof-karim',
      accountId,
      name: 'Karim',
      avatarUrl: PORTRAIT_BY_ID['premium-noir'].url,
      accentColor: 'emerald',
      profileType: 'adult',
      tier: 'premium',
      isKids: false,
      language: 'ar',
      pinCodeHash: null,
      preferences: { ...defaultPrefs, language: 'ar' },
      createdAt: now - 20 * 86400000,
      updatedAt: now - 20 * 86400000,
      isDefault: false,
      isOwner: false,
    },
    {
      id: 'prof-sara',
      accountId,
      name: 'Sara',
      avatarUrl: PORTRAIT_BY_ID['standard-wanderer'].url,
      accentColor: 'blue',
      profileType: 'adult',
      tier: 'standard',
      isKids: false,
      language: 'fa',
      pinCodeHash: null,
      preferences: { ...defaultPrefs, language: 'fa' },
      createdAt: now - 14 * 86400000,
      updatedAt: now - 14 * 86400000,
      isDefault: false,
      isOwner: false,
    },
    {
      id: 'prof-zoya',
      accountId,
      name: 'Zoya Kids',
      avatarUrl: PORTRAIT_BY_ID['standard-kids'].url,
      accentColor: 'purple',
      profileType: 'kids',
      tier: 'standard',
      isKids: true,
      language: 'fa',
      pinCodeHash: null,
      preferences: { ...defaultPrefs, language: 'fa' },
      createdAt: now - 10 * 86400000,
      updatedAt: now - 10 * 86400000,
      isDefault: false,
      isOwner: false,
    },
  ];
}

function hashPin(pin?: string): string | null {
  if (!pin || pin.trim().length === 0) return null;
  try {
    return btoa(`fenzo_salt_${pin.trim()}_2026`);
  } catch {
    return pin.trim();
  }
}

const memoryProfilesStore: Record<string, Profile[]> = {};

export const profileService = {
  getProfiles(accountId: string): Profile[] {
    const key = getStorageKey(accountId);
    if (typeof window === 'undefined') {
      if (!memoryProfilesStore[key]) {
        memoryProfilesStore[key] = generateDefaultProfiles(accountId);
      }
      return memoryProfilesStore[key];
    }
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) {
        const defs = generateDefaultProfiles(accountId);
        this.saveProfiles(accountId, defs);
        return defs;
      }
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return normalizeProfiles(parsed as Profile[]);
      }
      return generateDefaultProfiles(accountId);
    } catch {
      return generateDefaultProfiles(accountId);
    }
  },

  saveProfiles(accountId: string, profiles: Profile[]): void {
    const key = getStorageKey(accountId);
    if (typeof window === 'undefined') {
      memoryProfilesStore[key] = profiles;
      return;
    }
    try {
      window.localStorage.setItem(key, JSON.stringify(profiles));
    } catch {
      // Ignore storage quota
    }
  },

  getActiveProfileId(): string | null {
    if (typeof window === 'undefined') return null;
    try {
      return window.localStorage.getItem(ACTIVE_PROFILE_ID_KEY);
    } catch {
      return null;
    }
  },

  setActiveProfileId(profileId: string | null): void {
    if (typeof window === 'undefined') return;
    try {
      if (profileId) {
        window.localStorage.setItem(ACTIVE_PROFILE_ID_KEY, profileId);
      } else {
        window.localStorage.removeItem(ACTIVE_PROFILE_ID_KEY);
      }
    } catch {
      // Ignore
    }
  },

  getMaxProfilesForPlan(
    accountOrPlan?:
      | Pick<UserAccount, 'subscriptionPlan' | 'planId' | 'isSignedIn'>
      | SubscriptionPlan
      | 'standard'
      | 'cinema'
      | 'signature'
      | null
  ): 5 | 10 {
    return SubscriptionAccessService.getMaxProfiles(accountOrPlan);
  },

  createProfile(
    accountId: string,
    input: ProfileCreationInput,
    accountOrPlan?:
      | Pick<UserAccount, 'subscriptionPlan' | 'planId' | 'isSignedIn'>
      | SubscriptionPlan
      | 'standard'
      | 'cinema'
      | 'signature'
      | null
  ): Profile {
    const current = this.getProfiles(accountId);
    const guard = SubscriptionAccessService.canCreateProfile(
      accountOrPlan,
      current,
      input.name
    );

    if (!guard.allowed) {
      throw new ProfileLimitError(
        guard.reason || 'limit_reached',
        guard.message || {
          ar: 'تعذر إنشاء الملف الشخصي حالياً.',
          en: 'Unable to create profile right now.',
          fa: 'در حال حاضر امکان ساخت پروفایل وجود ندارد.',
        }
      );
    }

    const now = Date.now();
    const newId = `prof-${now.toString(36)}-${Math.random().toString(36).substring(2, 7)}`;
    const newProfile: Profile = {
      id: newId,
      accountId,
      name: input.name.trim(),
      avatarUrl: input.avatarUrl || PORTRAIT_BY_ID['standard-wanderer'].url,
      accentColor: input.accentColor || 'yellow',
      profileType: input.profileType || 'adult',
      tier: input.tier || 'standard',
      isKids: input.isKids || input.profileType === 'kids',
      language: input.language || 'en',
      pinCodeHash: hashPin(input.pinCode),
      preferences: {
        language: input.language || 'en',
        defaultQuality: '4K UHD',
        autoplayNext: true,
        defaultSpeed: 1,
        subtitleLang: 'en',
        subtitleSize: 'medium',
        audioLang: 'en',
        notifyNewReleases: true,
        notifyContinueWatching: true,
        notifyRecommendations: true,
      },
      createdAt: now,
      updatedAt: now,
      isDefault: current.length === 0,
      isOwner: current.length === 0,
    };

    const next = [...current, newProfile];
    this.saveProfiles(accountId, next);
    return newProfile;
  },

  updateProfile(accountId: string, input: ProfileUpdateInput): Profile[] {
    const current = this.getProfiles(accountId);
    if (input.name !== undefined) {
      const normalized = input.name.trim();
      if (!normalized) {
        throw new ProfileLimitError('invalid_name', {
          ar: 'يرجى إدخال اسم صالح للملف الشخصي.',
          en: 'Please enter a valid profile name.',
          fa: 'لطفاً یک نام معتبر برای پروفایل وارد کنید.',
        });
      }
      const duplicate = current.some(
        (p) => p.id !== input.id && p.name.trim().toLowerCase() === normalized.toLowerCase()
      );
      if (duplicate) {
        throw new ProfileLimitError('duplicate_name', {
          ar: 'يوجد ملف شخصي بهذا الاسم بالفعل. يرجى اختيار اسم آخر.',
          en: 'A profile with this name already exists. Please choose another name.',
          fa: 'پروفایلی با این نام وجود دارد. لطفاً نام دیگری انتخاب کنید.',
        });
      }
    }

    const updated = current.map((p) => {
      if (p.id !== input.id) return p;
      return {
        ...p,
        name: input.name !== undefined ? input.name.trim() : p.name,
        avatarUrl: input.avatarUrl !== undefined ? input.avatarUrl : p.avatarUrl,
        accentColor: input.accentColor !== undefined ? input.accentColor : p.accentColor,
        profileType: input.profileType !== undefined ? input.profileType : p.profileType,
        tier: input.tier !== undefined ? input.tier : p.tier ?? 'standard',
        isKids:
          input.isKids !== undefined
            ? input.isKids
            : input.profileType === 'kids'
            ? true
            : p.isKids,
        language: input.language !== undefined ? input.language : p.language,
        pinCodeHash: input.pinCode !== undefined ? hashPin(input.pinCode) : p.pinCodeHash,
        updatedAt: Date.now(),
      };
    });
    this.saveProfiles(accountId, updated);
    return updated;
  },

  deleteProfile(accountId: string, profileId: string): Profile[] {
    const current = this.getProfiles(accountId);
    const target = current.find((p) => p.id === profileId);
    if (!target) return current;

    if (!SubscriptionAccessService.canDeleteProfile(target, current)) {
      throw new ProfileLimitError('owner_protected', {
        ar: 'لا يمكن حذف الملف الشخصي الأساسي لمالك الحساب.',
        en: 'The primary account-owner profile cannot be deleted.',
        fa: 'پروفایل اصلی مالک حساب قابل حذف نیست.',
      });
    }

    const next = current.filter((p) => p.id !== profileId);
    if (!next.some((p) => p.isDefault) && next.length > 0) {
      const owner = next.find((p) => p.isOwner) || next[0];
      owner.isDefault = true;
    }
    this.saveProfiles(accountId, next);

    try {
      window.localStorage.removeItem(`fenzo_watchlist_p_${profileId}`);
      window.localStorage.removeItem(`fenzo_progress_p_${profileId}`);
      window.localStorage.removeItem(`fenzo_history_p_${profileId}`);
      window.localStorage.removeItem(`fenzo_search_p_${profileId}`);
      window.localStorage.removeItem(`fenzo_prefs_p_${profileId}`);
    } catch {
      // Ignore
    }

    return next;
  },

  setDefaultProfile(accountId: string, profileId: string): Profile[] {
    const current = this.getProfiles(accountId);
    const updated = current.map((p) => ({
      ...p,
      isDefault: p.id === profileId,
      updatedAt: p.id === profileId ? Date.now() : p.updatedAt,
    }));
    this.saveProfiles(accountId, updated);
    return updated;
  },

  verifyPin(profile: Profile, pin: string): boolean {
    if (!profile.pinCodeHash) return true;
    const inputHash = hashPin(pin);
    return inputHash === profile.pinCodeHash;
  },

  getScopedStorageKey(profileId: string, baseKey: string): string {
    return `${baseKey}_p_${profileId || 'default'}`;
  },
};
