import React, { useState } from 'react';
import { AppIcon } from './icons';
import { AccountPlanId, SUBSCRIPTION_PLANS, SubscriptionPlanConfig } from '../data/subscription';
import { Language, UserAccount } from '../types/streaming';
import { SubscriptionSkeleton, useDelayedLoading } from './Skeleton';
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
  onRetry?: () => void;
  onApplyPlan: (planId: AccountPlanId, planTitle?: string) => void;
  onNavigateToMembership?: () => void;
}

export const SubscriptionPage: React.FC<SubscriptionPageProps> = ({
  language,
  account,
  isLoading = false,
  error = null,
  onRetry,
  onApplyPlan,
  onNavigateToMembership,
}) => {
  const [checkoutPlan, setCheckoutPlan] = useState<SubscriptionPlanConfig | null>(null);
  const showSkeleton = useDelayedLoading(Boolean(isLoading), 100);

  if (showSkeleton) {
    return <SubscriptionSkeleton />;
  }

  if (isLoading) {
    return <div className="min-h-screen bg-[#F4F6F5] dark:bg-[#101114]" aria-busy="true" />;
  }

  if (error) {
    const errorTitle =
      language === 'fa'
        ? 'خطا در بارگذاری طرح‌های اشتراک'
        : language === 'ar'
        ? 'تعذر تحميل باقات الاشتراك'
        : 'Unable to load subscription plans';
    const retryLabel =
      language === 'fa' ? 'تلاش مجدد' : language === 'ar' ? 'إعادة المحاولة' : 'Try Again';

    return (
      <div className="min-h-screen bg-[#F4F6F5] dark:bg-[#101114] px-4 sm:px-6 lg:px-10 py-20">
        <div className="fenzo-surface mx-auto max-w-lg rounded-3xl p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#ECEFED] dark:bg-[#202329] text-[#2D6200] dark:text-[#70E000] ring-1 ring-[#111412]/10 dark:ring-white/10">
            <AppIcon name="ui.error" size="xl" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-[#141815] dark:text-[#F5F5F7]">{errorTitle}</h2>
          <p className="mt-2 text-sm text-[#555E58] dark:text-[#9D9FA8]">{error}</p>
          {onRetry && (
            <MagneticButton
              variant="custom"
              magneticStrength="strong"
              onClick={onRetry}
              className="fenzo-btn fenzo-btn-primary mt-6 min-h-[42px] px-5 text-xs sm:text-sm"
            >
              <AppIcon name="ui.reset" size="xs" />
              <span>{retryLabel}</span>
            </MagneticButton>
          )}
        </div>
      </div>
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
