import React from 'react';
import { AppIcon } from '../icons';
import { SUBSCRIPTION_PLANS, SubscriptionPlanConfig } from '../../data/subscription';
import { Language } from '../../types/streaming';
import { UI_COPY } from '../../i18n/translations';
import { SubscriptionCard } from './SubscriptionCard';

interface SubscriptionPlansProps {
  language: Language;
  activeAccountPlanId?: 'standard' | 'cinema' | 'signature';
  selectedPlanId: string | null;
  onSelectPlan: (plan: SubscriptionPlanConfig) => void;
}

export const SubscriptionPlans: React.FC<SubscriptionPlansProps> = ({
  language,
  activeAccountPlanId,
  selectedPlanId,
  onSelectPlan,
}) => {
  const copy = UI_COPY[language].premiumPage;

  return (
    <section
      id="premium-plans"
      aria-labelledby="premium-plans-heading"
      className="relative py-14 sm:py-20 bg-white/55 dark:bg-[#191A1F]/55 scroll-mt-24"
    >
      <div className="fenzo-shell">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#2D6200] dark:text-[#70E000]">
            {copy.plansKicker}
          </p>
          <h2
            id="premium-plans-heading"
            className="mt-2 text-2xl sm:text-4xl font-extrabold tracking-tight text-[#141815] dark:text-[#F5F5F7]"
          >
            {copy.plansTitle}
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#555E58] dark:text-[#9D9FA8] leading-relaxed">
            {copy.plansSubtitle}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-7 items-stretch">
          {SUBSCRIPTION_PLANS.map((plan) => (
            <SubscriptionCard
              key={plan.id}
              plan={plan}
              language={language}
              isCurrentActive={activeAccountPlanId === plan.accountPlanId}
              isSelected={selectedPlanId === plan.id}
              onSelect={onSelectPlan}
            />
          ))}
        </div>

        {/* Transparent Configurable Pricing Note */}
        <div className="mt-6 flex items-start gap-2.5 text-xs text-[#555E58] dark:text-[#9D9FA8]">
          <AppIcon name="ui.info" size="xs" className="mt-0.5 text-[#3D4540] dark:text-[#C4C8D0] shrink-0" />
          <p>{copy.plansPricingNotice}</p>
        </div>
      </div>
    </section>
  );
};
