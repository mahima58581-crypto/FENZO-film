import { UserPreferences } from '../../../types/streaming';
import { Profile, ProfileCreationInput, ProfileUpdateInput } from '../models/profileModel';

const STORAGE_PROFILES_PREFIX = 'fenzo_profiles_v2_';
const ACTIVE_PROFILE_ID_KEY = 'fenzo_active_profile_id_v2';

const DEFAULT_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=400',
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=400',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=400',
  'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&q=80&w=400',
];

export const PROFILE_AVATAR_GALLERY = DEFAULT_AVATARS;

function getStorageKey(accountId: string): string {
  const clean = (accountId || 'layla@fenzocinema.com').replace(/[^a-zA-Z0-9_-]/g, '_');
  return `${STORAGE_PROFILES_PREFIX}${clean}`;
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
      avatarUrl: DEFAULT_AVATARS[0],
      accentColor: 'yellow',
      profileType: 'adult',
      isKids: false,
      language: 'en',
      pinCodeHash: null,
      preferences: defaultPrefs,
      createdAt: now - 30 * 86400000,
      updatedAt: now - 30 * 86400000,
      isDefault: true,
    },
    {
      id: 'prof-karim',
      accountId,
      name: 'Karim',
      avatarUrl: DEFAULT_AVATARS[1],
      accentColor: 'blue',
      profileType: 'teen',
      isKids: false,
      language: 'ar',
      pinCodeHash: null,
      preferences: { ...defaultPrefs, language: 'ar' },
      createdAt: now - 20 * 86400000,
      updatedAt: now - 20 * 86400000,
      isDefault: false,
    },
    {
      id: 'prof-zoya',
      accountId,
      name: 'Zoya Kids',
      avatarUrl: DEFAULT_AVATARS[4],
      accentColor: 'purple',
      profileType: 'kids',
      isKids: true,
      language: 'fa',
      pinCodeHash: null, // can be protected
      preferences: { ...defaultPrefs, language: 'fa' },
      createdAt: now - 10 * 86400000,
      updatedAt: now - 10 * 86400000,
      isDefault: false,
    },
  ];
}

function hashPin(pin?: string): string | null {
  if (!pin || pin.trim().length === 0) return null;
  try {
    // Salted prototype hash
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
      return Array.isArray(parsed) && parsed.length > 0 ? (parsed as Profile[]) : generateDefaultProfiles(accountId);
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

  getMaxProfilesForPlan(_planId?: string): number {
    return 3;
  },

  createProfile(accountId: string, input: ProfileCreationInput, planId?: string): Profile {
    const current = this.getProfiles(accountId);
    const maxAllowed = this.getMaxProfilesForPlan(planId);
    if (current.length >= maxAllowed) {
      throw new Error('Maximum profile limit reached for your subscription plan.');
    }

    const now = Date.now();
    const newId = `prof-${Math.random().toString(36).substring(2, 9)}`;
    const newProfile: Profile = {
      id: newId,
      accountId,
      name: input.name.trim() || 'New Profile',
      avatarUrl: input.avatarUrl || DEFAULT_AVATARS[0],
      accentColor: input.accentColor || 'yellow',
      profileType: input.profileType || 'adult',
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
    };

    const next = [...current, newProfile];
    this.saveProfiles(accountId, next);
    return newProfile;
  },

  updateProfile(accountId: string, input: ProfileUpdateInput): Profile[] {
    const current = this.getProfiles(accountId);
    const updated = current.map((p) => {
      if (p.id !== input.id) return p;
      return {
        ...p,
        name: input.name !== undefined ? input.name.trim() : p.name,
        avatarUrl: input.avatarUrl !== undefined ? input.avatarUrl : p.avatarUrl,
        accentColor: input.accentColor !== undefined ? input.accentColor : p.accentColor,
        profileType: input.profileType !== undefined ? input.profileType : p.profileType,
        isKids: input.isKids !== undefined ? input.isKids : input.profileType === 'kids' ? true : p.isKids,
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
    if (current.length <= 1) {
      throw new Error('You must keep at least one profile on the account.');
    }
    const next = current.filter((p) => p.id !== profileId);
    // If deleted was default, make first default
    if (!next.some((p) => p.isDefault) && next.length > 0) {
      next[0].isDefault = true;
    }
    this.saveProfiles(accountId, next);

    // Clean up profile scoped localStorage keys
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
