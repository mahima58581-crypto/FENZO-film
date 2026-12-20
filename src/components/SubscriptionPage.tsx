import React, { useState } from 'react';
import { AppIcon } from './icons';
import { AccountPlanId, SUBSCRIPTION_PLANS, SubscriptionPlanConfig } from '../data/subscription';
import { Language, UserAccount } from '../types/streaming';
import { SubscriptionSkeleton, useDelayedLoading } from './Skeleton';
import { FenzoShieldLoader } from './loading';
import { FenzoServerErrorPage } from './errors';
import { MagneticButton } from './ui/MagneticButton';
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
  isLoading?: boolean;
  error?: string | null;
  errorStatus?: number | null;
  onRetry?: () => void;
  onBackToHome?: () => void;
  onApplyPlan: (planId: AccountPlanId, planTitle?: string) => void;
  onNavigateToMembership?: () => void;
}

export const SubscriptionPage: React.FC<SubscriptionPageProps> = ({
  language,
  account,
  isLoading = false,
  error = null,
  errorStatus = null,
  onRetry,
  onBackToHome,
  onApplyPlan,
  onNavigateToMembership,
}) => {
  const [checkoutPlan, setCheckoutPlan] = useState<SubscriptionPlanConfig | null>(null);
  const showSkeleton = useDelayedLoading(Boolean(isLoading), 100);

  if (showSkeleton) {
    return <SubscriptionSkeleton />;
  }

  if (isLoading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center bg-[#080B09]"
        aria-busy="true"
      >
        <FenzoShieldLoader size="lg" language={language} showLabel showDots />
      </div>
    );
  }

  if (error) {
    return (
      <FenzoServerErrorPage
        language={language}
        error={error}
        statusCode={errorStatus}
        onRetry={onRetry}
        onBackToHome={onBackToHome}
      />
    );
  }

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
    <div className="bg-[#F4F6F5] dark:bg-[#101114] pb-16 md:pb-0 fenzo-loaded-reveal">
      {account.isSignedIn && account.planId && onNavigateToMembership && (
        <div className="bg-gradient-to-r from-[#3E414A]/22 to-[#191A1F] border-b border-[#9D9FA8]/25 py-2.5 px-4 text-center text-xs sm:text-sm">
          <div className="w-full mx-auto flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            <span className="text-[#2D6200] dark:text-[#70E000] font-semibold">
              {language === 'fa'
                ? 'اشتراک فعال شما برقرار است.'
                : language === 'ar'
                ? 'عضويتك السينمائية نشطة حالياً.'
                : 'Your FENZO Membership is active.'}
            </span>
            <MagneticButton
              variant="custom"
              magneticStrength="subtle"
              onClick={onNavigateToMembership}
              className="fenzo-btn fenzo-btn-ghost fenzo-btn-on-dark min-h-[32px] px-2.5 py-1 text-xs sm:text-sm"
            >
              <span>
                {language === 'fa'
                  ? 'مشاهده داشبورد عضویت'
                  : language === 'ar'
                  ? 'عرض مركز العضوية'
                  : 'Open Membership Center'}
              </span>
              <AppIcon name="ui.forward" size={14} className="fenzo-btn-arrow rtl:rotate-180" />
            </MagneticButton>
          </div>
        </div>
      )}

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
