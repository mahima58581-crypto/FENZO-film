import React, { useState } from 'react';
import { AccountPlanId, SUBSCRIPTION_PLANS, SubscriptionPlanConfig } from '../data/subscription';
import { Language, UserAccount } from '../types/streaming';
import { PremiumHero } from './subscription/PremiumHero';
import { SubscriptionPlans } from './subscription/SubscriptionPlans';
import { PlanComparison } from './subscription/PlanComparison';
import { PremiumBenefits } from './subscription/PremiumBenefits';
import { FAQAccordion } from './subscription/FAQAccordion';
import { SubscriptionFooter } from './subscription/SubscriptionFooter';
import { CheckoutModal } from './subscription/CheckoutModal';

interface SubscriptionPageProps {
  language: Language;
  account: UserAccount;
  onApplyPlan: (planId: AccountPlanId, planTitle?: string) => void;
}

export const SubscriptionPage: React.FC<SubscriptionPageProps> = ({
  language,
  account,
  onApplyPlan,
}) => {
  const [checkoutPlan, setCheckoutPlan] = useState<SubscriptionPlanConfig | null>(null);

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleOpenYearlyOrPlans = () => {
    const plansEl = document.getElementById('premium-plans');
    if (plansEl) {
      plansEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      setCheckoutPlan(SUBSCRIPTION_PLANS[2]);
    }
  };

  return (
    <div className="bg-[#050B16] pb-16 md:pb-0">
      <PremiumHero
        language={language}
        onExplorePlans={() => scrollToSection('premium-plans')}
        onDiscoverBenefits={() => scrollToSection('premium-benefits')}
      />

      <SubscriptionPlans
        language={language}
        activeAccountPlanId={account.planId}
        selectedPlanId={checkoutPlan?.id ?? null}
        onSelectPlan={(plan) => setCheckoutPlan(plan)}
      />

      <PlanComparison language={language} onSelectPlan={(plan) => setCheckoutPlan(plan)} />

      <PremiumBenefits language={language} />

      <FAQAccordion language={language} />

      <SubscriptionFooter language={language} onGetPremium={handleOpenYearlyOrPlans} />

      <CheckoutModal
        plan={checkoutPlan}
        language={language}
        account={account}
        onClose={() => setCheckoutPlan(null)}
        onApplyPreviewPlan={(planId, title) => onApplyPlan(planId, title)}
      />
    </div>
  );
};
