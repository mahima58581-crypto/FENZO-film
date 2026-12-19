import React, { useState } from 'react';
import { AppIcon } from '../../../components/icons';
import {
  AccountPlanId,
  SUBSCRIPTION_PLANS,
  SubscriptionPlanConfig,
} from '../../../data/subscription';
import { Language, UserAccount } from '../../../types/streaming';
import { SubscriptionSkeleton, useDelayedLoading } from '../../../components/Skeleton';
import { CheckoutModal } from '../../../components/subscription/CheckoutModal';
import { useMembership } from '../hooks/useMembership';
import { MembershipHero } from '../components/MembershipHero';
import { MembershipStatusBanner } from '../components/MembershipStatusBanner';
import { MembershipCountdown } from '../components/MembershipCountdown';
import { MembershipBenefits } from '../components/MembershipBenefits';
import { RenewalPanel } from '../components/RenewalPanel';
import { SubscriptionHistory } from '../components/SubscriptionHistory';
import { SmartExpirationNotifications } from '../components/SmartExpirationNotifications';
import { MembershipAnalytics } from '../components/MembershipAnalytics';
import { MembershipSimulator } from '../components/MembershipSimulator';
import { SmartMembershipSuggestions } from '../components/SmartMembershipSuggestions';
import { SubscriptionHistoryItem } from '../models/membershipModel';
import { MEMBERSHIP_COPY } from '../utils/membershipCopy';

interface MembershipPageProps {
  language: Language;
  account: UserAccount;
  onApplyPlan: (planId: AccountPlanId, planTitle?: string) => void;
  onNavigateToPlans: () => void;
  showToast?: (message: string) => void;
}

export const MembershipPage: React.FC<MembershipPageProps> = ({
  language,
  account,
  onApplyPlan,
  onNavigateToPlans,
  showToast,
}) => {
  const copy = MEMBERSHIP_COPY[language];
  const userId = account.isSignedIn ? account.email || 'layla@fenzocinema.com' : 'guest-user';

  const {
    subscription,
    timing,
    loading,
    error,
    reload,
    toggleAutoRenew,
    cancelSubscription,
    reactivateSubscription,
    renewSubscription,
    simulateScenario,
    resetToDefault,
    updateNotificationPrefs,
  } = useMembership({
    userId,
    accountPlanId: account.planId,
    language,
  });

  const [checkoutPlan, setCheckoutPlan] = useState<SubscriptionPlanConfig | null>(null);

  const handleOpenCurrentRenewal = () => {
    const match =
      SUBSCRIPTION_PLANS.find((p) => p.accountPlanId === subscription.planId) ||
      SUBSCRIPTION_PLANS[1];
    setCheckoutPlan(match);
  };

  const handleApplyPreviewPlan = async (planId: AccountPlanId, planTitle: string) => {
    const months = planId === 'standard' ? 1 : planId === 'signature' ? 12 : 6;
    await renewSubscription(months, planId);
    onApplyPlan(planId, planTitle);
    showToast?.(`Membership renewed: ${planTitle}`);
  };

  const handleDownloadReceipt = (item: SubscriptionHistoryItem) => {
    const invoiceContent = `FENZO CINEMA MEMBERSHIP INVOICE\n---------------------------------\nInvoice Number: ${item.invoiceNumber}\nDate: ${item.purchaseDate}\nCustomer: ${account.name} (${account.email})\nPlan: ${item.planName}\nCoverage: ${item.startsAt} to ${item.expiresAt}\nAmount Paid: $${item.amount.toFixed(2)} ${item.currency}\nPayment Method: ${item.paymentMethod}\nStatus: ${item.paymentStatus.toUpperCase()}\n\nThank you for choosing FENZO Cinema Streaming.\nhttps://fenzo.stream`;

    const blob = new Blob([invoiceContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${item.invoiceNumber}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast?.(`${copy.receiptDownloadedToast} · ${item.invoiceNumber}`);
  };

  const handleToggleAutoRenewWithToast = async () => {
    const nextVal = await toggleAutoRenew();
    showToast?.(
      nextVal
        ? 'Auto-renewal enabled for next cycle'
        : 'Auto-renewal turned off. Access remains active until expiration.'
    );
    return nextVal;
  };

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const showMembershipSkeleton = useDelayedLoading(loading, 100);

  if (loading) {
    return showMembershipSkeleton ? (
      <div className="fenzo-membership-canvas min-h-screen">
        <SubscriptionSkeleton />
      </div>
    ) : (
      <div aria-busy="true" className="fenzo-membership-canvas min-h-screen" />
    );
  }

  if (error) {
    return (
      <div className="fenzo-membership-canvas min-h-[75vh] flex items-center justify-center px-4 py-16">
        <div className="fenzo-mc-surface-elevated max-w-md w-full rounded-3xl p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F4F6F5] dark:bg-[#0B0D0E] text-[#2D6200] dark:text-[#70E000] border border-[#70E000]/35">
            <AppIcon name="ui.error" size="xl" />
          </div>
          <p className="mt-4 text-sm text-[#555E58] dark:text-[#92999A]">{error}</p>
          <button
            type="button"
            onClick={() => void reload()}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#70E000] px-5 py-2.5 text-xs font-bold text-[#0B0D0E] hover:brightness-105 cursor-pointer"
          >
            <AppIcon name="ui.reset" size="xs" />
            <span>{language === 'fa' ? 'تلاش مجدد' : language === 'ar' ? 'إعادة المحاولة' : 'Retry'}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fenzo-membership-canvas relative min-h-screen text-[#141815] dark:text-[#F5F7F5] pb-24 md:pb-20 selection:bg-[#70E000] selection:text-[#0B0D0E] overflow-hidden">
      {/* Fine Architectural Grid Texture Layer */}
      <div
        aria-hidden="true"
        className="fenzo-membership-grid-texture pointer-events-none absolute inset-0"
      />

      <div className="relative z-10 fenzo-shell pt-6 sm:pt-8 space-y-12">
        {/* Scenario Simulator Toolbar */}
        <MembershipSimulator
          language={language}
          onSimulateScenario={simulateScenario}
          onResetDefault={resetToDefault}
        />

        {/* Status Callout Banner */}
        <MembershipStatusBanner
          subscription={subscription}
          language={language}
          onRenewClick={handleOpenCurrentRenewal}
          onBrowsePlans={onNavigateToPlans}
        />

        {/* 1. Cinematic Hero with Redesigned 3D Digital Membership Credential */}
        <MembershipHero
          subscription={subscription}
          timing={timing}
          account={account}
          language={language}
          onRenewClick={handleOpenCurrentRenewal}
          onExploreBenefits={() => scrollToSection('exclusive-benefits')}
        />

        {/* 2. Subscription Status & Remaining Time (Circular + Calibrated Timeline) */}
        <MembershipCountdown
          timing={timing}
          subscription={subscription}
          language={language}
          onRenewClick={handleOpenCurrentRenewal}
        />

        {/* 3. Membership Statistics */}
        <MembershipAnalytics
          subscription={subscription}
          timing={timing}
          language={language}
        />

        {/* 4. Membership Benefits */}
        <div id="exclusive-benefits" className="scroll-mt-24">
          <MembershipBenefits
            tier={subscription.tier}
            language={language}
            onComparePlans={onNavigateToPlans}
          />
        </div>

        {/* 5. Renewal, Financial Telemetry & Three Unique Subscription Plans */}
        <RenewalPanel
          subscription={subscription}
          timing={timing}
          language={language}
          selectedPlanId={checkoutPlan?.id ?? null}
          onSelectPlanToCheckout={(plan) => setCheckoutPlan(plan)}
          onToggleAutoRenew={handleToggleAutoRenewWithToast}
          onCancelSubscription={cancelSubscription}
          onReactivateSubscription={reactivateSubscription}
        />

        {/* 6. Smart Expiration Alerts */}
        <SmartExpirationNotifications
          subscription={subscription}
          timing={timing}
          language={language}
          onUpdatePrefs={updateNotificationPrefs}
        />

        {/* 7. Transaction & Invoice History */}
        <SubscriptionHistory
          history={subscription.history}
          language={language}
          onDownloadReceipt={handleDownloadReceipt}
        />

        {/* 8. Smart Membership Suggestions */}
        <SmartMembershipSuggestions
          subscription={subscription}
          timing={timing}
          language={language}
          onSelectPlanToCheckout={(plan) => setCheckoutPlan(plan)}
          onEnableAutoRenew={handleToggleAutoRenewWithToast}
          onExploreBenefits={() => scrollToSection('exclusive-benefits')}
        />
      </div>

      {/* Reusable CheckoutModal from existing checkout flow */}
      <CheckoutModal
        plan={checkoutPlan}
        language={language}
        account={account}
        onClose={() => setCheckoutPlan(null)}
        onApplyPreviewPlan={handleApplyPreviewPlan}
      />
    </div>
  );
};
