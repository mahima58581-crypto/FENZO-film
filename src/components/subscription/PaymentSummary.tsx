import React from 'react';
import { AppIcon } from '../icons';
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
    <aside className="fenzo-surface rounded-2xl p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#9D9FA8]/20">
        <h3 className="text-sm font-bold tracking-wide text-[#141815] dark:text-[#F5F5F7]">
          {checkoutCopy.summaryTitle}
        </h3>
        <AppIcon name="sub.shield" size="xs" className="text-[#3D4540] dark:text-[#C4C8D0] shrink-0" />
      </div>

      <dl className="mt-4 space-y-3 text-xs sm:text-sm">
        <div className="flex items-center justify-between gap-4">
          <dt className="text-[#555E58] dark:text-[#9D9FA8]">{checkoutCopy.planLabel}</dt>
          <dd className="font-semibold text-[#141815] dark:text-[#F5F5F7]">{tText(plan.title, language)}</dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="text-[#555E58] dark:text-[#9D9FA8]">{checkoutCopy.durationLabel}</dt>
          <dd className="text-[#141815] dark:text-[#F5F5F7]">{tText(plan.cadenceLabel, language)}</dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="text-[#555E58] dark:text-[#9D9FA8]">{checkoutCopy.qualityLabel}</dt>
          <dd className="text-[#2D6200] dark:text-[#70E000] font-medium">{plan.maxQuality}</dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="text-[#555E58] dark:text-[#9D9FA8]">{checkoutCopy.screensLabel}</dt>
          <dd className="inline-flex items-center gap-1.5 text-[#141815] dark:text-[#F5F5F7]">
            <AppIcon name="sub.device" size={14} className="text-[#3D4540] dark:text-[#C4C8D0]" />
            <span className="font-mono-tabular">{plan.maxStreams}</span>
          </dd>
        </div>
        {promoCode.trim() && (
          <div className="flex items-center justify-between gap-4">
            <dt className="text-[#555E58] dark:text-[#9D9FA8]">{checkoutCopy.promoLabel}</dt>
            <dd className="font-mono-tabular text-[#2D6200] dark:text-[#70E000]">{promoCode.trim().toUpperCase()}</dd>
          </div>
        )}
      </dl>

      <div className="mt-5 pt-4 border-t border-[#9D9FA8]/20 flex items-baseline justify-between gap-3">
        <span className="text-xs font-medium text-[#555E58] dark:text-[#9D9FA8]">
          {checkoutCopy.configuredTotalLabel}
        </span>
        <span className="text-2xl font-bold text-[#2D6200] dark:text-[#70E000] font-mono-tabular">
          {formattedTotal}
        </span>
      </div>

      <p className="mt-3 text-[11px] text-[#555E58] dark:text-[#9D9FA8] leading-relaxed">
        {tText(plan.billingNote, language)}
      </p>
    </aside>
  );
};
