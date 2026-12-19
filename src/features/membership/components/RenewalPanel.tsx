import React, { useEffect, useState } from 'react';
import { AppIcon } from '../../../components/icons';
import {
  SUBSCRIPTION_PLANS,
  SubscriptionPlanConfig,
  SubscriptionPlanTier,
} from '../../../data/subscription';
import { Language } from '../../../types/streaming';
import { TimingBreakdown, UserSubscriptionRecord } from '../models/membershipModel';
import { MEMBERSHIP_COPY } from '../utils/membershipCopy';
import { formatMembershipDate } from '../utils/membershipTiming';
import { MagneticButton } from '../../../components/ui/MagneticButton';
import { ElitePlanCard, EssentialPlanCard, PlusPlanCard } from './plans';
import { MembershipSectionHeader, MembershipSectionReveal } from './shared/MembershipSectionReveal';

interface RenewalPanelProps {
  subscription: UserSubscriptionRecord;
  timing: TimingBreakdown;
  language: Language;
  selectedPlanId?: SubscriptionPlanTier | null;
  onSelectPlanToCheckout: (plan: SubscriptionPlanConfig) => void;
  onToggleAutoRenew: () => Promise<boolean>;
  onCancelSubscription: () => Promise<UserSubscriptionRecord>;
  onReactivateSubscription: () => Promise<UserSubscriptionRecord>;
}

const FINANCIAL_COPY: Record<
  Language,
  {
    eyebrow: string;
    paymentMethodLabel: string;
    lastTransactionLabel: string;
    nextRenewalLabel: string;
    paymentStatusLabel: string;
    plansSubheading: string;
    keepMembershipCta: string;
    confirmCancelCta: string;
    autoBillingNote: string;
    statusNames: Record<UserSubscriptionRecord['paymentStatus'], string>;
  }
> = {
  en: {
    eyebrow: 'BILLING & PLANS',
    paymentMethodLabel: 'Current Payment Method',
    lastTransactionLabel: 'Last Transaction',
    nextRenewalLabel: 'Next Renewal Date',
    paymentStatusLabel: 'Payment Status',
    plansSubheading: 'Choose from three distinct FENZO membership editions.',
    keepMembershipCta: 'Keep Membership',
    confirmCancelCta: 'Confirm Cancellation',
    autoBillingNote: 'Automatic renewal is scheduled at the end of your current cycle.',
    statusNames: {
      completed: 'Completed',
      pending: 'Pending',
      failed: 'Failed',
      refunded: 'Refunded',
    },
  },
  fa: {
    eyebrow: 'تمدید، پرداخت و طرح‌ها',
    paymentMethodLabel: 'روش پرداخت فعلی',
    lastTransactionLabel: 'آخرین تراکنش',
    nextRenewalLabel: 'تاریخ تمدید بعدی',
    paymentStatusLabel: 'وضعیت پرداخت',
    plansSubheading: 'انتخاب از میان سه نسخه متمایز اشتراک سینمایی FENZO',
    keepMembershipCta: 'حفظ اشتراک فعلی',
    confirmCancelCta: 'تایید لغو تمدید',
    autoBillingNote: 'تمدید خودکار در پایان دوره فعال به‌صورت منظم انجام خواهد شد.',
    statusNames: {
      completed: 'تکمیل‌شده',
      pending: 'در انتظار تایید',
      failed: 'ناموفق',
      refunded: 'بازگشت‌خورده',
    },
  },
  ar: {
    eyebrow: 'التجديد والدفع والباقات',
    paymentMethodLabel: 'وسيلة الدفع الحالية',
    lastTransactionLabel: 'آخر معاملة',
    nextRenewalLabel: 'موعد التجديد القادم',
    paymentStatusLabel: 'حالة الدفع',
    plansSubheading: 'اختر من بين ثلاث باقات سينمائية متميزة من FENZO',
    keepMembershipCta: 'الإبقاء على الاشتراك',
    confirmCancelCta: 'تأكيد الإلغاء',
    autoBillingNote: 'يتم التجديد تلقائياً في نهاية الدورة الحالية دون انقطاع.',
    statusNames: {
      completed: 'مكتمل',
      pending: 'قيد المعالجة',
      failed: 'فشل',
      refunded: 'مسترد',
    },
  },
};

export const RenewalPanel: React.FC<RenewalPanelProps> = ({
  subscription,
  timing,
  language,
  selectedPlanId = null,
  onSelectPlanToCheckout,
  onToggleAutoRenew,
  onCancelSubscription,
  onReactivateSubscription,
}) => {
  const copy = MEMBERSHIP_COPY[language];
  const fin = FINANCIAL_COPY[language];

  const [togglingAutoRenew, setTogglingAutoRenew] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);

  const lastTransaction = subscription.history[0] ?? null;
  const currentPlanConfig =
    SUBSCRIPTION_PLANS.find((p) => p.accountPlanId === subscription.planId) || SUBSCRIPTION_PLANS[1];

  useEffect(() => {
    if (!cancelModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCancelModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cancelModalOpen]);

  const handleToggleAutoRenew = async () => {
    setTogglingAutoRenew(true);
    try {
      await onToggleAutoRenew();
    } finally {
      setTogglingAutoRenew(false);
    }
  };

  const handleConfirmCancel = async () => {
    setCancelling(true);
    try {
      await onCancelSubscription();
      setCancelModalOpen(false);
    } finally {
      setCancelling(false);
    }
  };

  const handleReactivate = async () => {
    setCancelling(true);
    try {
      await onReactivateSubscription();
    } finally {
      setCancelling(false);
    }
  };

  const paymentStatusLabel = fin.statusNames[subscription.paymentStatus] || subscription.paymentStatus;
  const isPaymentCompleted = subscription.paymentStatus === 'completed';

  return (
    <MembershipSectionReveal>
      <section aria-labelledby="renewal-panel-heading" className="space-y-7">
        <MembershipSectionHeader
          id="renewal-panel-heading"
          eyebrow={fin.eyebrow}
          title={copy.renewalHeading}
          subtitle={copy.renewalSubtitle}
          action={
            <MagneticButton
              variant="custom"
              magneticStrength="medium"
              onClick={() => onSelectPlanToCheckout(currentPlanConfig)}
              className="min-h-[42px] rounded-xl px-5 py-2 text-xs font-bold bg-[#70E000] text-[#0B0D0E] hover:brightness-105 cursor-pointer transition-all"
            >
              {copy.renewCurrentPlanCta}
            </MagneticButton>
          }
        />

        {/* Luxury Financial & Renewal Telemetry Panel */}
        <div className="fenzo-mc-surface-elevated rounded-[24px] p-5 sm:p-6 space-y-6">
          {/* 4-Column Real Financial Overview */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {/* Current Payment Method */}
            <div className="rounded-2xl bg-[#F4F6F5]/88 dark:bg-[#0B0D0E]/88 border border-[#111412]/[0.08] dark:border-white/[0.08] p-4 space-y-2">
              <div className="flex items-center justify-between text-xs text-[#555E58] dark:text-[#92999A]">
                <span>{fin.paymentMethodLabel}</span>
                <AppIcon name="sub.payment" size="xs" tone="active" />
              </div>
              <p className="text-xs sm:text-sm font-semibold text-[#141815] dark:text-[#F5F7F5] truncate">
                {lastTransaction?.paymentMethod || '—'}
              </p>
            </div>

            {/* Last Transaction */}
            <div className="rounded-2xl bg-[#F4F6F5]/88 dark:bg-[#0B0D0E]/88 border border-[#111412]/[0.08] dark:border-white/[0.08] p-4 space-y-2">
              <div className="flex items-center justify-between text-xs text-[#555E58] dark:text-[#92999A]">
                <span>{fin.lastTransactionLabel}</span>
                <AppIcon name="sub.history" size="xs" tone="active" />
              </div>
              {lastTransaction ? (
                <div>
                  <p dir="ltr" className="font-mono-tabular text-xs sm:text-sm font-bold text-[#141815] dark:text-[#F5F7F5] truncate">
                    ${lastTransaction.amount.toFixed(2)} {lastTransaction.currency} ·{' '}
                    {lastTransaction.invoiceNumber}
                  </p>
                  <p className="text-[11px] text-[#555E58] dark:text-[#92999A] mt-0.5">
                    {formatMembershipDate(lastTransaction.purchaseDate, language)}
                  </p>
                </div>
              ) : (
                <p className="text-xs sm:text-sm text-[#555E58] dark:text-[#92999A]">—</p>
              )}
            </div>

            {/* Next Renewal Date */}
            <div className="rounded-2xl bg-[#F4F6F5]/88 dark:bg-[#0B0D0E]/88 border border-[#111412]/[0.08] dark:border-white/[0.08] p-4 space-y-2">
              <div className="flex items-center justify-between text-xs text-[#555E58] dark:text-[#92999A]">
                <span>{fin.nextRenewalLabel}</span>
                <AppIcon name="media.releaseDate" size="xs" tone="active" />
              </div>
              <p className="font-mono-tabular text-xs sm:text-sm font-semibold text-[#141815] dark:text-[#F5F7F5] truncate">
                {subscription.status === 'none'
                  ? '—'
                  : timing.formattedNextBillingDate || timing.formattedExpirationDate}
              </p>
            </div>

            {/* Payment Status */}
            <div className="rounded-2xl bg-[#F4F6F5]/88 dark:bg-[#0B0D0E]/88 border border-[#111412]/[0.08] dark:border-white/[0.08] p-4 space-y-2">
              <div className="flex items-center justify-between text-xs text-[#555E58] dark:text-[#92999A]">
                <span>{fin.paymentStatusLabel}</span>
                {isPaymentCompleted ? (
                  <AppIcon name="sub.confirm" size="xs" tone="active" />
                ) : (
                  <AppIcon name="media.duration" size="xs" className="text-[#555E58] dark:text-[#92999A]" />
                )}
              </div>
              <p
                className={`text-xs sm:text-sm font-bold ${
                  isPaymentCompleted ? 'text-[#2D6200] dark:text-[#70E000]' : 'text-[#141815] dark:text-[#F5F7F5]'
                }`}
              >
                {paymentStatusLabel}
              </p>
            </div>
          </div>

          {/* Auto-Renewal Control Bar */}
          <div className="pt-5 border-t border-[#111412]/[0.08] dark:border-white/[0.08] flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F4F6F5] dark:bg-[#0B0D0E] border border-[#70E000]/35 text-[#2D6200] dark:text-[#70E000] shrink-0">
                <AppIcon name="sub.renewal" size="sm" />
              </div>

              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h4 className="text-sm sm:text-base font-bold text-[#141815] dark:text-[#F5F7F5]">
                    {copy.autoRenewLabel}
                  </h4>
                  <span
                    className={`text-xs font-semibold ${
                      subscription.autoRenew ? 'text-[#2D6200] dark:text-[#70E000]' : 'text-[#555E58] dark:text-[#92999A]'
                    }`}
                  >
                    · {subscription.autoRenew ? copy.autoRenewActive : copy.autoRenewDisabled}
                  </span>
                </div>

                <p className="text-xs text-[#555E58] dark:text-[#92999A] max-w-xl leading-relaxed">
                  {subscription.autoRenew ? fin.autoBillingNote : copy.cancelDisclaimer}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0 self-end md:self-center">
              <MagneticButton
                variant="custom"
                magneticStrength="medium"
                disabled={togglingAutoRenew}
                onClick={handleToggleAutoRenew}
                className={`min-h-[42px] rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold inline-flex items-center gap-2 border cursor-pointer transition-all ${
                  subscription.autoRenew
                    ? 'bg-[#F4F6F5] dark:bg-[#0B0D0E] border-[#111412]/[0.14] dark:border-white/[0.14] text-[#141815] dark:text-[#F5F7F5] hover:border-[#70E000]/55'
                    : 'bg-[#70E000] border-[#70E000] text-[#0B0D0E] font-bold hover:brightness-105'
                }`}
              >
                {subscription.autoRenew ? (
                  <AppIcon name="ui.toggleOn" size="xs" tone="active" />
                ) : (
                  <AppIcon name="ui.toggleOff" size="xs" />
                )}
                <span>{copy.autoRenewToggleCta}</span>
              </MagneticButton>
            </div>
          </div>
        </div>

        {/* Subscription Plans Header & Three Completely Different Card Editions */}
        <div className="space-y-5 pt-2">
          <p className="text-xs sm:text-sm font-medium text-[#555E58] dark:text-[#92999A]">
            {fin.plansSubheading}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7 items-stretch">
            {SUBSCRIPTION_PLANS.map((plan) => {
              const isCurrentPlan = subscription.planId === plan.accountPlanId;
              const isSelected = selectedPlanId === plan.id;
              const sharedProps = {
                plan,
                language,
                isCurrentPlan,
                isSelected,
                currentPlanLabel: copy.currentPlanTag,
                renewActionLabel: copy.renewCurrentPlanCta,
                onSelect: onSelectPlanToCheckout,
              };

              if (plan.id === 'monthly') {
                return <EssentialPlanCard key={plan.id} {...sharedProps} />;
              }

              if (plan.id === 'six_months') {
                return <PlusPlanCard key={plan.id} {...sharedProps} />;
              }

              return <ElitePlanCard key={plan.id} {...sharedProps} />;
            })}
          </div>
        </div>

        {/* Subscription Cancellation & Retention Controls */}
        <div className="pt-4 flex flex-wrap items-center justify-between gap-4 text-xs text-[#555E58] dark:text-[#92999A] border-t border-[#111412]/[0.08] dark:border-white/[0.08]">
          <p>{copy.cancelDisclaimer}</p>

          {subscription.status === 'cancelled' ? (
            <MagneticButton
              variant="custom"
              magneticStrength="subtle"
              disabled={cancelling}
              onClick={handleReactivate}
              className="rounded-xl bg-white dark:bg-[#181C1E] border border-[#70E000]/45 px-4 py-2 text-xs font-semibold text-[#2D6200] dark:text-[#70E000] hover:bg-[#70E000] hover:text-[#0B0D0E] transition-colors cursor-pointer"
            >
              {copy.reactivateMembershipCta}
            </MagneticButton>
          ) : (
            <MagneticButton
              variant="custom"
              magneticStrength="subtle"
              onClick={() => setCancelModalOpen(true)}
              className="rounded-xl bg-white dark:bg-[#181C1E] border border-[#111412]/[0.1] dark:border-white/[0.1] px-4 py-2 text-xs font-medium text-[#555E58] dark:text-[#92999A] hover:border-red-400/50 hover:text-red-300 transition-colors cursor-pointer"
            >
              {copy.cancelMembershipCta}
            </MagneticButton>
          )}
        </div>

        {/* Cancel Confirmation Dialog */}
        {cancelModalOpen && (
          <div
            role="dialog"
            aria-modal="true"
            className="fenzo-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4"
            onClick={() => setCancelModalOpen(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-3xl bg-white dark:bg-[#181C1E] border border-[#111412]/[0.12] dark:border-white/[0.12] p-6 space-y-4 shadow-[0_32px_90px_rgba(0,0,0,0.95)]"
            >
              <div className="flex items-center gap-3 text-[#2D6200] dark:text-[#70E000]">
                <AppIcon name="ui.error" size="xl" className="shrink-0" />
                <h4 className="text-base font-bold text-[#141815] dark:text-[#F5F7F5]">
                  {copy.cancelMembershipCta}
                </h4>
              </div>
              <p className="text-xs sm:text-sm text-[#555E58] dark:text-[#92999A] leading-relaxed">
                {copy.cancelDisclaimer}
              </p>
              <div className="flex items-center justify-end gap-3 pt-3">
                <MagneticButton
                  variant="custom"
                  magneticStrength="medium"
                  onClick={() => setCancelModalOpen(false)}
                  className="rounded-xl bg-[#F4F6F5] dark:bg-[#0B0D0E] border border-[#111412]/[0.12] dark:border-white/[0.12] px-4 py-2 text-xs font-semibold text-[#141815] dark:text-[#F5F7F5] hover:border-[#70E000]/50 cursor-pointer"
                >
                  {fin.keepMembershipCta}
                </MagneticButton>
                <MagneticButton
                  variant="custom"
                  magneticStrength="medium"
                  disabled={cancelling}
                  onClick={handleConfirmCancel}
                  className="rounded-xl bg-red-500/15 border border-red-400/50 px-4 py-2 text-xs font-semibold text-red-200 hover:bg-red-500/25 cursor-pointer"
                >
                  {fin.confirmCancelCta}
                </MagneticButton>
              </div>
            </div>
          </div>
        )}
      </section>
    </MembershipSectionReveal>
  );
};
