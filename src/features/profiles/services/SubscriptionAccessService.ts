import { UserAccount } from '../../../types/streaming';
import { Profile, ProfileTier } from '../models/profileModel';

export type SubscriptionPlan = 'free' | 'premium';

export const PROFILE_LIMITS: Record<SubscriptionPlan, 5 | 10> = {
  free: 5,
  premium: 10,
};

export interface SubscriptionAccountRecord {
  accountId: string;
  subscriptionPlan: SubscriptionPlan;
  maxProfiles: 5 | 10;
  profiles: Profile[];
}

export interface ProfileLimitSnapshot {
  subscriptionPlan: SubscriptionPlan;
  maxProfiles: 5 | 10;
  currentCount: number;
  remainingCount: number;
  isAtLimit: boolean;
  isFreePlan: boolean;
  shouldPromptUpgrade: boolean;
  usageRatio: number;
  usageLabel: string;
}

export type ProfileGuardRejectionReason =
  | 'limit_reached'
  | 'duplicate_name'
  | 'invalid_name';

export interface ProfileGuardMessage {
  ar: string;
  en: string;
  fa: string;
}

export interface ProfileCreationGuardResult {
  allowed: boolean;
  reason?: ProfileGuardRejectionReason;
  message?: ProfileGuardMessage;
  snapshot: ProfileLimitSnapshot;
}

/**
 * Future NestJS backend contract — swap mock implementation with HTTP client
 * calling GET /api/accounts/:accountId/profile-limits when backend is ready.
 */
export interface SubscriptionAccessClient {
  fetchAccountRecord(account: UserAccount, profiles: Profile[]): Promise<SubscriptionAccountRecord>;
  checkCanCreate(
    account: UserAccount,
    profiles: Profile[],
    candidateName?: string
  ): Promise<ProfileCreationGuardResult>;
}

/**
 * Centralized, presentation-independent Subscription Access Service.
 * Determines maxProfiles strictly from the account's subscription plan (never UI input).
 */
export const SubscriptionAccessService = {
  /**
   * Resolves canonical plan ('free' | 'premium') from account metadata.
   * Existing planIds: 'cinema' & 'signature' -> 'premium' (10); 'standard' / guest -> 'free' (5).
   */
  resolvePlan(
    accountOrPlan?: Pick<UserAccount, 'subscriptionPlan' | 'planId' | 'isSignedIn'> | SubscriptionPlan | 'standard' | 'cinema' | 'signature' | null
  ): SubscriptionPlan {
    if (!accountOrPlan) return 'free';

    if (typeof accountOrPlan === 'string') {
      if (accountOrPlan === 'premium' || accountOrPlan === 'cinema' || accountOrPlan === 'signature') {
        return 'premium';
      }
      return 'free';
    }

    if (accountOrPlan.subscriptionPlan === 'premium' || accountOrPlan.subscriptionPlan === 'free') {
      return accountOrPlan.subscriptionPlan;
    }

    if (!accountOrPlan.isSignedIn) {
      return 'free';
    }

    if (accountOrPlan.planId === 'cinema' || accountOrPlan.planId === 'signature') {
      return 'premium';
    }

    return 'free';
  },

  /**
   * Strictly computes max allowed profiles from the resolved subscription plan.
   */
  getMaxProfiles(
    accountOrPlan?: Pick<UserAccount, 'subscriptionPlan' | 'planId' | 'isSignedIn'> | SubscriptionPlan | 'standard' | 'cinema' | 'signature' | null
  ): 5 | 10 {
    const plan = this.resolvePlan(accountOrPlan);
    return PROFILE_LIMITS[plan];
  },

  /**
   * Returns a normalized account record matching the target backend DTO shape.
   */
  getAccountRecord(account: UserAccount, profiles: Profile[]): SubscriptionAccountRecord {
    const subscriptionPlan = this.resolvePlan(account);
    return {
      accountId: account.id || account.email || 'default-account',
      subscriptionPlan,
      maxProfiles: PROFILE_LIMITS[subscriptionPlan],
      profiles,
    };
  },

  /**
   * Produces a live usage snapshot for UI indicators, guards, and upgrade dialogs.
   */
  getLimitSnapshot(
    accountOrPlan: Pick<UserAccount, 'subscriptionPlan' | 'planId' | 'isSignedIn'> | SubscriptionPlan | 'standard' | 'cinema' | 'signature' | null | undefined,
    profiles: Profile[]
  ): ProfileLimitSnapshot {
    const subscriptionPlan = this.resolvePlan(accountOrPlan);
    const maxProfiles = PROFILE_LIMITS[subscriptionPlan];
    const currentCount = Array.isArray(profiles) ? profiles.length : 0;
    const remainingCount = Math.max(0, maxProfiles - currentCount);
    const isAtLimit = currentCount >= maxProfiles;
    const isFreePlan = subscriptionPlan === 'free';
    const usageRatio = maxProfiles > 0 ? Math.min(1, currentCount / maxProfiles) : 1;

    return {
      subscriptionPlan,
      maxProfiles,
      currentCount,
      remainingCount,
      isAtLimit,
      isFreePlan,
      shouldPromptUpgrade: isAtLimit && isFreePlan,
      usageRatio,
      usageLabel: `${currentCount}/${maxProfiles}`,
    };
  },

  /**
   * Validates whether a new profile may be created under the current plan and existing profiles.
   * Prevents exceeding plan limits and rejects duplicate names (case-insensitive).
   */
  canCreateProfile(
    accountOrPlan: Pick<UserAccount, 'subscriptionPlan' | 'planId' | 'isSignedIn'> | SubscriptionPlan | 'standard' | 'cinema' | 'signature' | null | undefined,
    profiles: Profile[],
    candidateName?: string
  ): ProfileCreationGuardResult {
    const snapshot = this.getLimitSnapshot(accountOrPlan, profiles);

    if (snapshot.isAtLimit) {
      return {
        allowed: false,
        reason: 'limit_reached',
        message: snapshot.isFreePlan
          ? {
              ar: 'وصلت إلى الحد الأقصى للملفات الشخصية (5/5). قم بالترقية إلى Premium للحصول على 10 ملفات شخصية.',
              en: 'You have reached the maximum of 5 profiles on the Free plan. Upgrade to Premium for up to 10 profiles.',
              fa: 'به حداکثر ۵ پروفایل در پلن رایگان رسیده‌اید. برای ساخت تا ۱۰ پروفایل به Premium ارتقا دهید.',
            }
          : {
              ar: 'وصلت إلى الحد الأقصى للملفات الشخصية (10/10) في خطة Premium.',
              en: 'You have reached the maximum of 10 profiles on the Premium plan.',
              fa: 'به حداکثر ۱۰ پروفایل مجاز در پلن Premium رسیده‌اید.',
            },
        snapshot,
      };
    }

    if (candidateName !== undefined) {
      const normalized = candidateName.trim();
      if (!normalized) {
        return {
          allowed: false,
          reason: 'invalid_name',
          message: {
            ar: 'يرجى إدخال اسم صالح للملف الشخصي.',
            en: 'Please enter a valid profile name.',
            fa: 'لطفاً یک نام معتبر برای پروفایل وارد کنید.',
          },
          snapshot,
        };
      }

      const duplicate = profiles.some(
        (p) => p.name.trim().toLowerCase() === normalized.toLowerCase()
      );
      if (duplicate) {
        return {
          allowed: false,
          reason: 'duplicate_name',
          message: {
            ar: 'يوجد ملف شخصي بهذا الاسم بالفعل. يرجى اختيار اسم آخر.',
            en: 'A profile with this name already exists. Please choose another name.',
            fa: 'پروفایلی با این نام وجود دارد. لطفاً نام دیگری انتخاب کنید.',
          },
          snapshot,
        };
      }
    }

    return { allowed: true, snapshot };
  },

  /**
   * Protects the primary account-owner profile from deletion.
   */
  isPrimaryOwnerProfile(profile: Profile, profiles: Profile[]): boolean {
    if (profile.isOwner) return true;
    // Fallback if legacy stored profiles don't carry isOwner yet
    const hasExplicitOwner = profiles.some((p) => p.isOwner);
    if (!hasExplicitOwner) {
      if (profile.isDefault) return true;
      return profiles[0]?.id === profile.id;
    }
    return false;
  },

  canDeleteProfile(profile: Profile, profiles: Profile[]): boolean {
    if (profiles.length <= 1) return false;
    return !this.isPrimaryOwnerProfile(profile, profiles);
  },

  /**
   * Helper to validate requested profile edition tier against plan access if needed.
   */
  getRecommendedProfileTier(
    accountOrPlan?: Pick<UserAccount, 'subscriptionPlan' | 'planId' | 'isSignedIn'> | SubscriptionPlan | 'standard' | 'cinema' | 'signature' | null
  ): ProfileTier {
    return this.resolvePlan(accountOrPlan) === 'premium' ? 'premium' : 'standard';
  },

  /**
   * Mock async client adapter ready to be replaced with a NestJS API implementation.
   */
  mockClient: {
    async fetchAccountRecord(
      account: UserAccount,
      profiles: Profile[]
    ): Promise<SubscriptionAccountRecord> {
      return SubscriptionAccessService.getAccountRecord(account, profiles);
    },
    async checkCanCreate(
      account: UserAccount,
      profiles: Profile[],
      candidateName?: string
    ): Promise<ProfileCreationGuardResult> {
      return SubscriptionAccessService.canCreateProfile(account, profiles, candidateName);
    },
  } satisfies SubscriptionAccessClient,
};
