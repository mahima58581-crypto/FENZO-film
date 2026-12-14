import { AccountPlanId } from '../../../data/subscription';
import {
  MembershipStatus,
  MembershipTier,
  SubscriptionHistoryItem,
  UserSubscriptionRecord,
} from '../models/membershipModel';

const STORAGE_KEY_PREFIX = 'fenzo_membership_';

function getStorageKey(userId: string): string {
  const sanitized = (userId || 'layla@fenzocinema.com').replace(/[^a-zA-Z0-9_-]/g, '_');
  return `${STORAGE_KEY_PREFIX}${sanitized}`;
}

export function generateDefaultSubscription(userId: string): UserSubscriptionRecord {
  const now = Date.now();
  const DAY_MS = 86400000;
  // Started 60 days ago, total 180 days (6 months), ends in 120 days
  const startsAt = new Date(now - 60 * DAY_MS).toISOString();
  const expiresAt = new Date(now + 120 * DAY_MS).toISOString();
  const nextBillingDate = new Date(now + 120 * DAY_MS).toISOString();
  const memberSince = new Date(now - 240 * DAY_MS).toISOString();

  const history: SubscriptionHistoryItem[] = [
    {
      id: 'hist-2026-03',
      invoiceNumber: 'INV-2026-8492',
      planId: 'cinema',
      planName: 'Six Months VIP Cinema',
      tier: 'gold',
      amount: 69.0,
      currency: 'USD',
      purchaseDate: new Date(now - 60 * DAY_MS).toISOString(),
      startsAt: startsAt,
      expiresAt: expiresAt,
      durationDays: 180,
      paymentStatus: 'completed',
      paymentMethod: 'Credit Card (Mastercard ···· 4820)',
      autoRenew: true,
    },
    {
      id: 'hist-2025-09',
      invoiceNumber: 'INV-2025-4108',
      planId: 'cinema',
      planName: 'Six Months VIP Cinema',
      tier: 'gold',
      amount: 69.0,
      currency: 'USD',
      purchaseDate: new Date(now - 240 * DAY_MS).toISOString(),
      startsAt: new Date(now - 240 * DAY_MS).toISOString(),
      expiresAt: new Date(now - 60 * DAY_MS).toISOString(),
      durationDays: 180,
      paymentStatus: 'completed',
      paymentMethod: 'Credit Card (Mastercard ···· 4820)',
      autoRenew: true,
    },
  ];

  return {
    id: 'sub-active-layla',
    userId: userId || 'layla@fenzocinema.com',
    membershipId: 'FNZ-8492-GLD',
    planId: 'cinema',
    tier: 'gold',
    planName: 'FENZO GOLD VIP',
    status: 'active',
    startsAt,
    expiresAt,
    durationDays: 180,
    autoRenew: true,
    nextBillingDate,
    paymentStatus: 'completed',
    memberSince,
    totalActiveDaysAccumulated: 240,
    renewalsCount: 2,
    history,
    notificationPrefs: {
      emailAlerts: true,
      inAppReminders: true,
      billingReceipts: true,
    },
  };
}

export class MembershipService {
  async getSubscription(userId: string): Promise<UserSubscriptionRecord> {
    try {
      const raw = localStorage.getItem(getStorageKey(userId));
      if (raw) {
        const parsed = JSON.parse(raw) as UserSubscriptionRecord;
        // Check dynamic status expiration
        const expiresMs = Date.parse(parsed.expiresAt);
        if (expiresMs && Date.now() >= expiresMs && parsed.status === 'active') {
          parsed.status = 'expired';
          await this.saveSubscription(parsed);
        }
        return parsed;
      }
    } catch (err) {
      console.warn('Could not read membership storage:', err);
    }
    const def = generateDefaultSubscription(userId);
    await this.saveSubscription(def);
    return def;
  }

  async saveSubscription(record: UserSubscriptionRecord): Promise<void> {
    try {
      localStorage.setItem(getStorageKey(record.userId), JSON.stringify(record));
    } catch (err) {
      console.warn('Could not write membership storage:', err);
    }
  }

  async toggleAutoRenew(userId: string): Promise<boolean> {
    const sub = await this.getSubscription(userId);
    sub.autoRenew = !sub.autoRenew;
    if (!sub.autoRenew) {
      sub.nextBillingDate = null;
      if (sub.status === 'active') {
        // Keeps access active until end date, but flags schedule
      }
    } else {
      sub.nextBillingDate = sub.expiresAt;
      if (sub.status === 'cancelled') {
        sub.status = 'active';
      }
    }
    await this.saveSubscription(sub);
    return sub.autoRenew;
  }

  async cancelSubscription(userId: string): Promise<UserSubscriptionRecord> {
    const sub = await this.getSubscription(userId);
    sub.autoRenew = false;
    sub.status = 'cancelled';
    sub.nextBillingDate = null;
    await this.saveSubscription(sub);
    return sub;
  }

  async reactivateSubscription(userId: string): Promise<UserSubscriptionRecord> {
    const sub = await this.getSubscription(userId);
    sub.autoRenew = true;
    sub.status = 'active';
    sub.nextBillingDate = sub.expiresAt;
    await this.saveSubscription(sub);
    return sub;
  }

  async renewSubscription(
    userId: string,
    durationMonths: 1 | 6 | 12,
    targetPlanId: AccountPlanId
  ): Promise<UserSubscriptionRecord> {
    const sub = await this.getSubscription(userId);
    const now = Date.now();
    const DAY_MS = 86400000;
    const durationDays = durationMonths === 1 ? 30 : durationMonths === 6 ? 180 : 365;

    // If currently active and unexpired, append onto existing expiration; else start now
    const currentExpiresMs = Date.parse(sub.expiresAt) || 0;
    const effectiveStartMs = currentExpiresMs > now ? currentExpiresMs : now;
    const newExpiresMs = effectiveStartMs + durationDays * DAY_MS;

    const tierMap: Record<AccountPlanId, MembershipTier> = {
      standard: 'standard',
      cinema: 'gold',
      signature: 'black',
    };
    const tier = tierMap[targetPlanId] || 'gold';
    const planNameMap: Record<AccountPlanId, string> = {
      standard: 'FENZO STANDARD',
      cinema: 'FENZO GOLD VIP',
      signature: 'FENZO BLACK SIGNATURE',
    };
    const planName = planNameMap[targetPlanId] || 'FENZO GOLD VIP';
    const priceMap: Record<AccountPlanId, number> = {
      standard: 9.99,
      cinema: 69.0,
      signature: 129.0,
    };
    const price = priceMap[targetPlanId] || 69.0;

    const newInvoiceNumber = `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const newHistoryItem: SubscriptionHistoryItem = {
      id: `hist-${Date.now()}`,
      invoiceNumber: newInvoiceNumber,
      planId: targetPlanId,
      planName,
      tier,
      amount: price,
      currency: 'USD',
      purchaseDate: new Date(now).toISOString(),
      startsAt: new Date(effectiveStartMs).toISOString(),
      expiresAt: new Date(newExpiresMs).toISOString(),
      durationDays,
      paymentStatus: 'completed',
      paymentMethod: 'Credit Card (Mastercard ···· 4820)',
      autoRenew: true,
    };

    sub.planId = targetPlanId;
    sub.tier = tier;
    sub.planName = planName;
    sub.status = 'active';
    sub.startsAt = new Date(now).toISOString();
    sub.expiresAt = new Date(newExpiresMs).toISOString();
    sub.durationDays = durationDays;
    sub.autoRenew = true;
    sub.nextBillingDate = new Date(newExpiresMs).toISOString();
    sub.renewalsCount += 1;
    sub.totalActiveDaysAccumulated += durationDays;
    sub.history = [newHistoryItem, ...sub.history];

    await this.saveSubscription(sub);
    return sub;
  }

  async updateNotificationPrefs(
    userId: string,
    patch: Partial<UserSubscriptionRecord['notificationPrefs']>
  ): Promise<void> {
    const sub = await this.getSubscription(userId);
    sub.notificationPrefs = {
      ...sub.notificationPrefs,
      ...patch,
    };
    await this.saveSubscription(sub);
  }

  async simulateScenario(
    userId: string,
    scenario:
      | 'active_gold'
      | 'expiring_soon'
      | 'expired'
      | 'cancelled'
      | 'pending'
      | 'none'
      | 'standard'
      | 'black'
  ): Promise<UserSubscriptionRecord> {
    const now = Date.now();
    const DAY_MS = 86400000;
    const base = await this.getSubscription(userId);

    switch (scenario) {
      case 'active_gold':
        base.tier = 'gold';
        base.planId = 'cinema';
        base.planName = 'FENZO GOLD VIP';
        base.membershipId = 'FNZ-8492-GLD';
        base.status = 'active';
        base.startsAt = new Date(now - 60 * DAY_MS).toISOString();
        base.expiresAt = new Date(now + 120 * DAY_MS).toISOString();
        base.durationDays = 180;
        base.autoRenew = true;
        base.nextBillingDate = new Date(now + 120 * DAY_MS).toISOString();
        base.paymentStatus = 'completed';
        break;

      case 'expiring_soon':
        base.tier = 'gold';
        base.planId = 'cinema';
        base.planName = 'FENZO GOLD VIP';
        base.status = 'expiring_soon';
        base.startsAt = new Date(now - 177 * DAY_MS).toISOString();
        base.expiresAt = new Date(now + 3 * DAY_MS).toISOString();
        base.durationDays = 180;
        base.autoRenew = false;
        base.nextBillingDate = null;
        base.paymentStatus = 'completed';
        break;

      case 'expired':
        base.tier = 'gold';
        base.planId = 'cinema';
        base.status = 'expired';
        base.startsAt = new Date(now - 185 * DAY_MS).toISOString();
        base.expiresAt = new Date(now - 5 * DAY_MS).toISOString();
        base.durationDays = 180;
        base.autoRenew = false;
        base.nextBillingDate = null;
        base.paymentStatus = 'completed';
        break;

      case 'cancelled':
        base.tier = 'gold';
        base.planId = 'cinema';
        base.status = 'cancelled';
        base.startsAt = new Date(now - 140 * DAY_MS).toISOString();
        base.expiresAt = new Date(now + 40 * DAY_MS).toISOString();
        base.durationDays = 180;
        base.autoRenew = false;
        base.nextBillingDate = null;
        base.paymentStatus = 'completed';
        break;

      case 'pending':
        base.tier = 'gold';
        base.planId = 'cinema';
        base.status = 'pending';
        base.startsAt = new Date(now).toISOString();
        base.expiresAt = new Date(now + 180 * DAY_MS).toISOString();
        base.durationDays = 180;
        base.autoRenew = true;
        base.nextBillingDate = new Date(now + 180 * DAY_MS).toISOString();
        base.paymentStatus = 'pending';
        break;

      case 'none':
        base.tier = 'standard';
        base.planId = 'standard';
        base.membershipId = 'FNZ-GUEST';
        base.status = 'none';
        base.startsAt = new Date(now).toISOString();
        base.expiresAt = new Date(now).toISOString();
        base.durationDays = 0;
        base.autoRenew = false;
        base.nextBillingDate = null;
        base.paymentStatus = 'pending';
        break;

      case 'standard':
        base.tier = 'standard';
        base.planId = 'standard';
        base.planName = 'FENZO STANDARD';
        base.membershipId = 'FNZ-2309-STD';
        base.status = 'active';
        base.startsAt = new Date(now - 10 * DAY_MS).toISOString();
        base.expiresAt = new Date(now + 20 * DAY_MS).toISOString();
        base.durationDays = 30;
        base.autoRenew = true;
        base.nextBillingDate = new Date(now + 20 * DAY_MS).toISOString();
        base.paymentStatus = 'completed';
        break;

      case 'black':
        base.tier = 'black';
        base.planId = 'signature';
        base.planName = 'FENZO BLACK SIGNATURE';
        base.membershipId = 'FNZ-0001-BLK';
        base.status = 'active';
        base.startsAt = new Date(now - 45 * DAY_MS).toISOString();
        base.expiresAt = new Date(now + 320 * DAY_MS).toISOString();
        base.durationDays = 365;
        base.autoRenew = true;
        base.nextBillingDate = new Date(now + 320 * DAY_MS).toISOString();
        base.paymentStatus = 'completed';
        break;
    }

    await this.saveSubscription(base);
    return base;
  }

  async resetToDefault(userId: string): Promise<UserSubscriptionRecord> {
    const def = generateDefaultSubscription(userId);
    await this.saveSubscription(def);
    return def;
  }
}

export const membershipService = new MembershipService();
