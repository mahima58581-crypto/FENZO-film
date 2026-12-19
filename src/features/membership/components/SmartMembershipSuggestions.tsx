import React from 'react';
import { AppIcon, FenzoIconName } from '../../../components/icons';
import { SUBSCRIPTION_PLANS, SubscriptionPlanConfig } from '../../../data/subscription';
import { isRtlLanguage, Language, tText } from '../../../types/streaming';
import { TimingBreakdown, UserSubscriptionRecord } from '../models/membershipModel';
import { MembershipSectionHeader, MembershipSectionReveal } from './shared/MembershipSectionReveal';
import { MagneticButton } from '../../../components/ui/MagneticButton';

interface SmartMembershipSuggestionsProps {
  subscription: UserSubscriptionRecord;
  timing: TimingBreakdown;
  language: Language;
  onSelectPlanToCheckout: (plan: SubscriptionPlanConfig) => void;
  onEnableAutoRenew: () => Promise<unknown>;
  onExploreBenefits: () => void;
}

const SUGGESTION_COPY: Record<
  Language,
  {
    eyebrow: string;
    heading: string;
    subtitle: string;
    upgradeToPlusTitle: string;
    upgradeToPlusDesc: string;
    upgradeToEliteTitle: string;
    upgradeToEliteDesc: string;
    renewUrgentTitle: string;
    renewUrgentDesc: string;
    eliteActiveAutoOffTitle: string;
    eliteActiveAutoOffDesc: string;
    eliteActiveOptimalTitle: string;
    eliteActiveOptimalDesc: string;
    enableAutoRenewCta: string;
    exploreBenefitsCta: string;
    selectSuggestedCta: string;
  }
> = {
  en: {
    eyebrow: 'SMART RECOMMENDATION',
    heading: 'Tailored Membership Guidance',
    subtitle: 'Contextual suggestions matched to your current plan and active viewing tier.',
    upgradeToPlusTitle: 'Step up to 4K Dolby Vision with FENZO PLUS',
    upgradeToPlusDesc:
      'Moving from Essential to the 6-month Plus tier unlocks 4K Dolby Vision mastering, 4 concurrent screens, and offline downloads.',
    upgradeToEliteTitle: 'Save $9/year vs two 6-month cycles with FENZO ELITE',
    upgradeToEliteDesc:
      'Switch to the flagship Annual Elite cycle ($129.00 vs $138.00 for two 6-month cycles) for uninterrupted year-round 4K access and studio subtitle profiles.',
    renewUrgentTitle: 'Keep your cinema pass uninterrupted',
    renewUrgentDesc:
      'Extend your active membership cycle now so your 4K access, Watchlist, and viewing history continue seamlessly.',
    eliteActiveAutoOffTitle: 'You hold FENZO’s flagship Elite pass',
    eliteActiveAutoOffDesc:
      'Auto-renewal is currently off. Turn it on to maintain uninterrupted access after your current annual cycle.',
    eliteActiveOptimalTitle: 'Flagship Elite Membership Active',
    eliteActiveOptimalDesc:
      'You already have FENZO’s highest viewing tier unlocked—including 4K Dolby Vision, 4 simultaneous screens, and unlimited offline downloads.',
    enableAutoRenewCta: 'Enable Auto-Renewal',
    exploreBenefitsCta: 'View Unlocked Benefits',
    selectSuggestedCta: 'Review Recommended Plan',
  },
  fa: {
    eyebrow: 'پیشنهاد هوشمند عضویت',
    heading: 'راهنمای شخصی‌سازی‌شده اشتراک شما',
    subtitle: 'پیشنهاد دقیق بر اساس طرح فعلی، کیفیت پخش و وضعیت تمدید حساب کاربری شما.',
    upgradeToPlusTitle: 'ارتقا به کیفیت 4K Dolby Vision با FENZO PLUS',
    upgradeToPlusDesc:
      'با ارتقا از اشتراک ماهانه به طرح شش‌ماهه PLUS، پخش 4K Dolby Vision، تماشای هم‌زمان روی ۴ دستگاه و دانلود آفلاین برای شما فعال می‌شود.',
    upgradeToEliteTitle: 'صرفه‌جویی ۹ دلاری نسبت به دو دوره شش‌ماهه با FENZO ELITE',
    upgradeToEliteDesc:
      'با انتخاب اشتراک سالانه ELITE (۱۲۹ دلار به‌جای ۱۳۸ دلار در دو دوره شش‌ماهه)، یک سال کامل بدون وقفه به بالاترین کیفیت 4K و پروفایل‌های استودیویی زیرنویس دسترسی دارید.',
    renewUrgentTitle: 'تداوم بدون وقفه دسترسی سینمایی شما',
    renewUrgentDesc:
      'برای جلوگیری از قطع دسترسی 4K و حفظ لیست تماشای خود، اشتراک فعلی را همین حالا تمدید کنید.',
    eliteActiveAutoOffTitle: 'شما دارای بالاترین رده اشتراک FENZO ELITE هستید',
    eliteActiveAutoOffDesc:
      'تمدید خودکار غیرفعال است. برای جلوگیری از وقفه در پایان دوره یک‌ساله می‌توانید تمدید خودکار را فعال کنید.',
    eliteActiveOptimalTitle: 'نسخه پرچم‌دار FENZO ELITE فعال است',
    eliteActiveOptimalDesc:
      'تمام امکانات حرفه‌ای شامل کیفیت 4K Dolby Vision، ۴ دستگاه هم‌زمان و دانلود نامحدود آفلاین هم‌اکنون در حساب شما فعال هستند.',
    enableAutoRenewCta: 'فعال‌سازی تمدید خودکار',
    exploreBenefitsCta: 'مشاهده مزایای فعال',
    selectSuggestedCta: 'بررسی و انتخاب طرح پیشنهادی',
  },
  ar: {
    eyebrow: 'توصية العضوية الذكية',
    heading: 'إرشادات مخصصة لاشتراكك',
    subtitle: 'اقتراحات مبنية مباشرة على باقتك الحالية وجودة البث وحالة التجديد.',
    upgradeToPlusTitle: 'ارتقِ إلى جودة 4K Dolby Vision مع FENZO PLUS',
    upgradeToPlusDesc:
      'الانتقال من الباقة الشهرية إلى باقة ٦ أشهر يمنحك جودة 4K Dolby Vision ومشاهدة متزامنة على ٤ شاشات وإمكانية التحميل.',
    upgradeToEliteTitle: 'وفّر ٩ دولارات سنوياً مقارنة بدورتي ٦ أشهر مع FENZO ELITE',
    upgradeToEliteDesc:
      'اختر الباقة السنوية الرائدة ($129 بدلاً من $138 لدورتين نصف سنويتين) لعام كامل من البث بدقة 4K.',
    renewUrgentTitle: 'حافظ على استمرارية اشتراكك السينمائي',
    renewUrgentDesc:
      'جدد دورتك الآن لضمان استمرار المشاهدة بجودة 4K دون أي انقطاع.',
    eliteActiveAutoOffTitle: 'أنت مشترك في أعلى فئة من FENZO ELITE',
    eliteActiveAutoOffDesc:
      'التجديد التلقائي معطل حالياً. يمكنك تفعيله لضمان استمرارية الوصول بعد نهاية دورتك السنوية.',
    eliteActiveOptimalTitle: 'الباقة السنوية الرائدة FENZO ELITE نشطة',
    eliteActiveOptimalDesc:
      'جميع المزايا القصوى متاحة في حسابك الآن بما في ذلك 4K Dolby Vision و٤ شاشات متزامنة.',
    enableAutoRenewCta: 'تفعيل التجديد التلقائي',
    exploreBenefitsCta: 'استعراض المزايا المفعلة',
    selectSuggestedCta: 'معاينة الباقة المقترحة',
  },
};

export const SmartMembershipSuggestions: React.FC<SmartMembershipSuggestionsProps> = ({
  subscription,
  timing,
  language,
  onSelectPlanToCheckout,
  onEnableAutoRenew,
  onExploreBenefits,
}) => {
  const copy = SUGGESTION_COPY[language];
  const isRtl = isRtlLanguage(language);
  const directionalArrow: FenzoIconName = isRtl ? 'ui.back' : 'ui.forward';

  const monthlyPlan = SUBSCRIPTION_PLANS[0];
  const plusPlan = SUBSCRIPTION_PLANS[1];
  const elitePlan = SUBSCRIPTION_PLANS[2];

  const isExpiredOrSoon =
    subscription.status === 'expired' ||
    subscription.status === 'expiring_soon' ||
    timing.isExpired;

  let recommendedPlan: SubscriptionPlanConfig | null = null;
  let title = copy.upgradeToEliteTitle;
  let description = copy.upgradeToEliteDesc;
  let icon = <AppIcon name="sub.premium" size="xl" tone="active" />;
  let actionButton: React.ReactNode;

  if (isExpiredOrSoon || subscription.status === 'none') {
    recommendedPlan =
      subscription.planId === 'standard'
        ? monthlyPlan
        : subscription.planId === 'signature'
        ? elitePlan
        : plusPlan;
    title = copy.renewUrgentTitle;
    description = copy.renewUrgentDesc;
    icon = <AppIcon name="sub.renewal" size="xl" tone="active" />;
  } else if (subscription.tier === 'standard') {
    recommendedPlan = plusPlan;
    title = copy.upgradeToPlusTitle;
    description = copy.upgradeToPlusDesc;
    icon = <AppIcon name="sub.plan" size="xl" tone="active" />;
  } else if (subscription.tier === 'gold') {
    recommendedPlan = elitePlan;
    title = copy.upgradeToEliteTitle;
    description = copy.upgradeToEliteDesc;
    icon = <AppIcon name="sub.premium" size="xl" tone="active" />;
  } else if (!subscription.autoRenew) {
    title = copy.eliteActiveAutoOffTitle;
    description = copy.eliteActiveAutoOffDesc;
  } else {
    title = copy.eliteActiveOptimalTitle;
    description = copy.eliteActiveOptimalDesc;
  }

  if (recommendedPlan) {
    const target = recommendedPlan;
    actionButton = (
      <MagneticButton
        variant="custom"
        magneticStrength="strong"
        onClick={() => onSelectPlanToCheckout(target)}
        className="min-h-[46px] rounded-xl px-5 py-2.5 text-xs sm:text-sm font-bold bg-[#70E000] text-[#0B0D0E] hover:brightness-105 inline-flex items-center gap-2.5 cursor-pointer transition-all shrink-0"
      >
        <span>
          {copy.selectSuggestedCta} · {tText(target.title, language)} ($
          {target.configuredPrice.toFixed(2)})
        </span>
        <AppIcon name={directionalArrow} size="xs" className="shrink-0" />
      </MagneticButton>
    );
  } else if (!subscription.autoRenew) {
    actionButton = (
      <MagneticButton
        variant="custom"
        magneticStrength="medium"
        onClick={() => void onEnableAutoRenew()}
        className="min-h-[46px] rounded-xl px-5 py-2.5 text-xs sm:text-sm font-bold bg-[#70E000] text-[#0B0D0E] hover:brightness-105 inline-flex items-center gap-2 cursor-pointer transition-all shrink-0"
      >
        <AppIcon name="sub.renewal" size="xs" className="shrink-0" />
        <span>{copy.enableAutoRenewCta}</span>
      </MagneticButton>
    );
  } else {
    actionButton = (
      <MagneticButton
        variant="custom"
        magneticStrength="medium"
        onClick={onExploreBenefits}
        className="min-h-[46px] rounded-xl px-5 py-2.5 text-xs sm:text-sm font-semibold bg-white dark:bg-[#181C1E] text-[#141815] dark:text-[#F5F7F5] border border-[#70E000]/45 hover:border-[#70E000] inline-flex items-center gap-2 cursor-pointer transition-all shrink-0"
      >
        <span>{copy.exploreBenefitsCta}</span>
        <AppIcon name={directionalArrow} size="xs" className="shrink-0" />
      </MagneticButton>
    );
  }

  return (
    <MembershipSectionReveal>
      <section aria-labelledby="smart-suggestions-heading" className="space-y-5">
        <MembershipSectionHeader
          id="smart-suggestions-heading"
          eyebrow={copy.eyebrow}
          title={copy.heading}
          subtitle={copy.subtitle}
        />

        <div className="relative overflow-hidden rounded-[24px] p-6 sm:p-8 bg-gradient-to-br from-[#1B221B] via-[#14181A] to-[#F4F6F5] dark:to-[#0B0D0E] border border-[#70E000]/30 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.96)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -end-20 h-60 w-60 rounded-full bg-[radial-gradient(circle,rgba(112,224,0,0.16)_0%,transparent_70%)] blur-2xl"
          />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-start gap-4 max-w-2xl">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#F4F6F5] dark:bg-[#0B0D0E] border border-[#70E000]/40 shadow-[0_0_20px_-6px_rgba(112,224,0,0.45)]">
                {icon}
              </div>

              <div className="space-y-1.5">
                <h4 className="text-base sm:text-lg font-extrabold text-[#141815] dark:text-[#F5F7F5] leading-snug">
                  {title}
                </h4>
                <p className="text-xs sm:text-sm text-[#555E58] dark:text-[#92999A] leading-relaxed">
                  {description}
                </p>
              </div>
            </div>

            {actionButton}
          </div>
        </div>
      </section>
    </MembershipSectionReveal>
  );
};
