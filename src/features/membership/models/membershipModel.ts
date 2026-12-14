import { AccountPlanId, SubscriptionPlanTier } from '../../../data/subscription';
import { LocalizedText } from '../../../types/streaming';

export type MembershipTier = 'standard' | 'gold' | 'black';

export type MembershipStatus =
  | 'active'
  | 'expiring_soon'
  | 'expired'
  | 'cancelled'
  | 'pending'
  | 'none';

export type PaymentStatus = 'completed' | 'pending' | 'failed' | 'refunded';

export interface SubscriptionHistoryItem {
  id: string;
  invoiceNumber: string;
  planId: AccountPlanId;
  planName: string;
  tier: MembershipTier;
  amount: number;
  currency: string;
  purchaseDate: string; // ISO string
  startsAt: string; // ISO string
  expiresAt: string; // ISO string
  durationDays: number;
  paymentStatus: PaymentStatus;
  paymentMethod: string;
  autoRenew: boolean;
}

export interface UserSubscriptionRecord {
  id: string;
  userId: string;
  membershipId: string; // e.g. FNZ-8492-GLD
  planId: AccountPlanId;
  tier: MembershipTier;
  planName: string;
  status: MembershipStatus;
  startsAt: string; // ISO string
  expiresAt: string; // ISO string
  durationDays: number;
  autoRenew: boolean;
  nextBillingDate: string | null; // ISO string or null
  paymentStatus: PaymentStatus;
  memberSince: string; // ISO string
  totalActiveDaysAccumulated: number;
  renewalsCount: number;
  history: SubscriptionHistoryItem[];
  notificationPrefs: {
    emailAlerts: boolean;
    inAppReminders: boolean;
    billingReceipts: boolean;
  };
}

export interface TimingBreakdown {
  nowMs: number;
  startMs: number;
  expiresMs: number;
  remainingMs: number;
  remainingDays: number;
  remainingHours: number;
  remainingMinutes: number;
  remainingSeconds: number;
  elapsedMs: number;
  elapsedDays: number;
  totalDurationDays: number;
  percentageConsumed: number;
  percentageRemaining: number;
  isExpired: boolean;
  isExpiringSoon: boolean; // <= 7 days
  isExpiringUrgent: boolean; // <= 24 hours
  formattedStartDate: string;
  formattedExpirationDate: string;
  formattedNextBillingDate: string | null;
}

export interface MembershipBenefitCategory {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  iconName:
    | 'tv'
    | 'sparkles'
    | 'volume2'
    | 'users'
    | 'download'
    | 'shield'
    | 'subtitles'
    | 'film';
  isIncluded: (tier: MembershipTier) => boolean;
  tierDetail: (tier: MembershipTier) => LocalizedText;
}

export interface RenewalOption {
  id: SubscriptionPlanTier;
  accountPlanId: AccountPlanId;
  tier: MembershipTier;
  durationMonths: 1 | 6 | 12;
  durationDays: number;
  price: number;
  currency: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  badge?: LocalizedText;
}
