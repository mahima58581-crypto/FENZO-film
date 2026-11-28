import React from 'react';
import { Info } from 'lucide-react';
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
      className="relative py-14 sm:py-20 bg-[#081A38] scroll-mt-24"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#FFD000]">
            {copy.plansKicker}
          </p>
          <h2
            id="premium-plans-heading"
            className="mt-2 text-2xl sm:text-4xl font-bold tracking-tight text-[#F8FAFC]"
            style={{ textWrap: 'balance' }}
          >
            {copy.plansTitle}
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#A9B6CA] leading-relaxed">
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
        <div className="mt-6 flex items-start gap-2.5 text-xs text-[#A9B6CA]">
          <Info className="mt-0.5 h-4 w-4 text-[#FFD000] shrink-0" aria-hidden="true" />
          <p>{copy.plansPricingNotice}</p>
        </div>
      </div>
    </section>
  );
};
