import { useCallback, useEffect, useState } from 'react';
import { AccountPlanId } from '../../../data/subscription';
import { Language } from '../../../types/streaming';
import { TimingBreakdown, UserSubscriptionRecord } from '../models/membershipModel';
import {
  generateDefaultSubscription,
  membershipService,
} from '../services/membershipService';
import { calculateSubscriptionTiming } from '../utils/membershipTiming';
import { extractErrorStatusCode } from '../../../utils/serverError';

interface UseMembershipOptions {
  userId: string;
  accountPlanId?: AccountPlanId;
  language: Language;
}

export function useMembership({
  userId,
  accountPlanId,
  language,
}: UseMembershipOptions) {
  const [subscription, setSubscription] = useState<UserSubscriptionRecord>(() =>
    generateDefaultSubscription(userId)
  );
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [errorStatus, setErrorStatus] = useState<number | null>(null);
  const [timing, setTiming] = useState<TimingBreakdown>(() =>
    calculateSubscriptionTiming(
      subscription.startsAt,
      subscription.expiresAt,
      Date.now(),
      subscription.nextBillingDate,
      language
    )
  );

  const reload = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      setErrorStatus(null);
      const sub = await membershipService.getSubscription(userId);

      // If accountPlanId differs from stored plan (e.g. user just checked out a new tier in preview)
      if (accountPlanId && accountPlanId !== sub.planId && sub.status === 'active') {
        const tier =
          accountPlanId === 'standard'
            ? 'standard'
            : accountPlanId === 'signature'
            ? 'black'
            : 'gold';
        const planName =
          accountPlanId === 'standard'
            ? 'FENZO STANDARD'
            : accountPlanId === 'signature'
            ? 'FENZO BLACK SIGNATURE'
            : 'FENZO GOLD VIP';
        sub.planId = accountPlanId;
        sub.tier = tier;
        sub.planName = planName;
        await membershipService.saveSubscription(sub);
      }

      setSubscription(sub);
      setTiming(
        calculateSubscriptionTiming(
          sub.startsAt,
          sub.expiresAt,
          Date.now(),
          sub.nextBillingDate,
          language
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load membership record.');
      setErrorStatus(extractErrorStatusCode(err));
    } finally {
      setLoading(false);
    }
  }, [userId, accountPlanId, language]);

  useEffect(() => {
    void reload();
  }, [reload]);

  // Real-time ticking interval for precision countdown
  useEffect(() => {
    if (!subscription.startsAt || !subscription.expiresAt) return;

    const tick = () => {
      const nextTiming = calculateSubscriptionTiming(
        subscription.startsAt,
        subscription.expiresAt,
        Date.now(),
        subscription.nextBillingDate,
        language
      );
      setTiming(nextTiming);

      // Transition to expired if time has elapsed
      if (nextTiming.isExpired && subscription.status === 'active') {
        setSubscription((prev) => ({ ...prev, status: 'expired' }));
      }
    };

    tick();
    const intervalId = window.setInterval(tick, 1000);
    return () => window.clearInterval(intervalId);
  }, [subscription.startsAt, subscription.expiresAt, subscription.nextBillingDate, subscription.status, language]);

  const toggleAutoRenew = useCallback(async () => {
    const nextVal = await membershipService.toggleAutoRenew(userId);
    setSubscription((prev) => ({
      ...prev,
      autoRenew: nextVal,
      nextBillingDate: nextVal ? prev.expiresAt : null,
      status: nextVal && prev.status === 'cancelled' ? 'active' : prev.status,
    }));
    return nextVal;
  }, [userId]);

  const cancelSubscription = useCallback(async () => {
    const updated = await membershipService.cancelSubscription(userId);
    setSubscription(updated);
    return updated;
  }, [userId]);

  const reactivateSubscription = useCallback(async () => {
    const updated = await membershipService.reactivateSubscription(userId);
    setSubscription(updated);
    return updated;
  }, [userId]);

  const renewSubscription = useCallback(
    async (durationMonths: 1 | 6 | 12, targetPlanId: AccountPlanId) => {
      const updated = await membershipService.renewSubscription(
        userId,
        durationMonths,
        targetPlanId
      );
      setSubscription(updated);
      setTiming(
        calculateSubscriptionTiming(
          updated.startsAt,
          updated.expiresAt,
          Date.now(),
          updated.nextBillingDate,
          language
        )
      );
      return updated;
    },
    [userId, language]
  );

  const simulateScenario = useCallback(
    async (
      scenario:
        | 'active_gold'
        | 'expiring_soon'
        | 'expired'
        | 'cancelled'
        | 'pending'
        | 'none'
        | 'standard'
        | 'black'
    ) => {
      const updated = await membershipService.simulateScenario(userId, scenario);
      setSubscription(updated);
      setTiming(
        calculateSubscriptionTiming(
          updated.startsAt,
          updated.expiresAt,
          Date.now(),
          updated.nextBillingDate,
          language
        )
      );
      return updated;
    },
    [userId, language]
  );

  const resetToDefault = useCallback(async () => {
    const def = await membershipService.resetToDefault(userId);
    setSubscription(def);
    setTiming(
      calculateSubscriptionTiming(
        def.startsAt,
        def.expiresAt,
        Date.now(),
        def.nextBillingDate,
        language
      )
    );
    return def;
  }, [userId, language]);

  const updateNotificationPrefs = useCallback(
    async (patch: Partial<UserSubscriptionRecord['notificationPrefs']>) => {
      await membershipService.updateNotificationPrefs(userId, patch);
      setSubscription((prev) => ({
        ...prev,
        notificationPrefs: {
          ...prev.notificationPrefs,
          ...patch,
        },
      }));
    },
    [userId]
  );

  return {
    subscription,
    timing,
    loading,
    error,
    errorStatus,
    reload,
    toggleAutoRenew,
    cancelSubscription,
    reactivateSubscription,
    renewSubscription,
    simulateScenario,
    resetToDefault,
    updateNotificationPrefs,
  };
}
