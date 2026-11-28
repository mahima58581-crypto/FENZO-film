import React from 'react';
import { Monitor, ShieldCheck } from 'lucide-react';
import { formatConfiguredPrice, SubscriptionPlanConfig } from '../../data/subscription';
import { Language, tText } from '../../types/streaming';
import { UI_COPY } from '../../i18n/translations';

interface PaymentSummaryProps {
  plan: SubscriptionPlanConfig;
  language: Language;
  promoCode: string;
}

export const PaymentSummary: React.FC<PaymentSummaryProps> = ({
  plan,
  language,
  promoCode,
}) => {
  const checkoutCopy = UI_COPY[language].premiumPage.checkout;
  const formattedTotal = formatConfiguredPrice(plan.configuredPrice, plan.currency, language);

  return (
    <aside className="rounded-2xl bg-[#050B16]/90 p-5 sm:p-6 ring-1 ring-[#12366A]">
      <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#12366A]">
        <h3 className="text-sm font-bold tracking-wide text-[#F8FAFC]">
          {checkoutCopy.summaryTitle}
        </h3>
        <ShieldCheck className="h-4 w-4 text-[#FFD000] shrink-0" aria-hidden="true" />
      </div>

      <dl className="mt-4 space-y-3 text-xs sm:text-sm">
        <div className="flex items-center justify-between gap-4">
          <dt className="text-[#A9B6CA]">{checkoutCopy.planLabel}</dt>
          <dd className="font-semibold text-[#F8FAFC]">{tText(plan.title, language)}</dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="text-[#A9B6CA]">{checkoutCopy.durationLabel}</dt>
          <dd className="text-[#F8FAFC]">{tText(plan.cadenceLabel, language)}</dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="text-[#A9B6CA]">{checkoutCopy.qualityLabel}</dt>
          <dd className="text-[#FFEB38] font-medium">{plan.maxQuality}</dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="text-[#A9B6CA]">{checkoutCopy.screensLabel}</dt>
          <dd className="inline-flex items-center gap-1.5 text-[#F8FAFC]">
            <Monitor className="h-3.5 w-3.5 text-[#FFD000]" aria-hidden="true" />
            <span className="font-mono-tabular">{plan.maxStreams}</span>
          </dd>
        </div>
        {promoCode.trim() && (
          <div className="flex items-center justify-between gap-4">
            <dt className="text-[#A9B6CA]">{checkoutCopy.promoLabel}</dt>
            <dd className="font-mono-tabular text-[#FFD000]">{promoCode.trim().toUpperCase()}</dd>
          </div>
        )}
      </dl>

      <div className="mt-5 pt-4 border-t border-[#12366A] flex items-baseline justify-between gap-3">
        <span className="text-xs font-medium text-[#A9B6CA]">
          {checkoutCopy.configuredTotalLabel}
        </span>
        <span className="text-2xl font-bold text-[#FFD000] font-mono-tabular">
          {formattedTotal}
        </span>
      </div>

      <p className="mt-3 text-[11px] text-[#A9B6CA] leading-relaxed">
        {tText(plan.billingNote, language)}
      </p>
    </aside>
  );
};
