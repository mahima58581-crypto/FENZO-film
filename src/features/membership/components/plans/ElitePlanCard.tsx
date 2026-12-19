import React from 'react';
import { motion } from 'motion/react';
import { AppIcon, FenzoIconName } from '../../../../components/icons';
import { isRtlLanguage, Language, tText } from '../../../../types/streaming';
import { MagneticButton } from '../../../../components/ui/MagneticButton';
import { SubscriptionTierCardProps } from './EssentialPlanCard';
import { useInteractivePlanCard } from './useInteractivePlanCard';

const ELITE_COPY: Record<
  Language,
  {
    edition: string;
    flagshipIndicator: string;
    durationBadge: string;
    cycleNote: string;
    screensUnit: string;
    selectCta: string;
    activeTag: string;
  }
> = {
  en: {
    edition: 'FENZO ELITE',
    flagshipIndicator: 'Flagship Edition',
    durationBadge: '12 Months',
    cycleNote: 'Single Annual Cycle',
    screensUnit: 'Screens',
    selectCta: 'Choose Annual Elite',
    activeTag: 'Active Plan',
  },
  fa: {
    edition: 'FENZO ELITE',
    flagshipIndicator: 'نسخه پرچم‌دار',
    durationBadge: '۱۲ ماهه',
    cycleNote: 'یک سال کامل بدون وقفه',
    screensUnit: 'دستگاه هم‌زمان',
    selectCta: 'انتخاب اشتراک سالانه ELITE',
    activeTag: 'طرح فعلی',
  },
  ar: {
    edition: 'FENZO ELITE',
    flagshipIndicator: 'الإصدار الرائد',
    durationBadge: '١٢ شهراً',
    cycleNote: 'دورة سنوية متكاملة',
    screensUnit: 'شاشات متزامنة',
    selectCta: 'اختيار الباقة السنوية ELITE',
    activeTag: 'باقتك الحالية',
  },
};

export const ElitePlanCard: React.FC<SubscriptionTierCardProps> = ({
  plan,
  language,
  isCurrentPlan,
  isSelected = false,
  currentPlanLabel,
  renewActionLabel,
  onSelect,
}) => {
  const isRtl = isRtlLanguage(language);
  const directionalArrow: FenzoIconName = isRtl ? 'ui.back' : 'ui.forward';
  const labels = ELITE_COPY[language];

  const {
    cardRef,
    prefersReducedMotion,
    canHoverDesktop,
    isHovered,
    glareX,
    glareY,
    rotateX,
    rotateY,
    parallaxX,
    parallaxY,
    bind,
  } = useInteractivePlanCard({ tiltStrength: 4.8, parallaxStrength: 9 });

  const planTitle = tText(plan.title, language);
  const planSubtitle = tText(plan.subtitle, language);
  const planCadence = tText(plan.cadenceLabel, language);
  const billingNote = tText(plan.billingNote, language);

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
      className="h-full perspective-1000"
    >
      {/* Outer Sovereign Frame */}
      <article
        ref={cardRef}
        {...bind}
        style={{
          transform: canHoverDesktop
            ? `rotateX(${rotateX}deg) rotateY(${rotateY}deg) translate3d(0, ${isHovered ? '-7px' : '0px'}, 0)`
            : undefined,
          transition: isHovered
            ? 'transform 110ms ease-out, border-color 260ms ease, box-shadow 300ms ease'
            : 'transform 460ms cubic-bezier(0.16, 1, 0.3, 1), border-color 260ms ease, box-shadow 300ms ease',
        }}
        className={`group relative h-full rounded-[24px] p-[1.5px] overflow-hidden active:scale-[0.99] sm:active:scale-100 ${
          isCurrentPlan
            ? 'bg-gradient-to-b from-[#70E000] via-[#70E000]/45 to-[#202426] shadow-[0_28px_72px_-18px_rgba(112,224,0,0.4)]'
            : 'bg-gradient-to-b from-[#70E000]/75 via-[#3B4B36]/45 to-white/[0.14] hover:from-[#70E000] hover:via-[#70E000]/45 shadow-[0_28px_70px_-20px_rgba(0,0,0,0.96),0_0_44px_-18px_rgba(112,224,0,0.28)]'
        } ${isSelected ? 'ring-2 ring-[#70E000]' : ''}`}
      >
        {/* Inner Obsidian Smoked-Glass Monolith */}
        <div className="relative h-full flex flex-col justify-between rounded-[22.5px] p-6 sm:p-7 bg-[radial-gradient(ellipse_90%_55%_at_50%_0%,rgba(112,224,0,0.12)_0%,#141817_48%,#101213_100%)] backdrop-blur-md overflow-hidden">
          {/* Moving Top & Bottom Emerald Glass Rim Reflections */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 inset-x-8 h-px overflow-hidden"
          >
            <div className="fenzo-elite-rim-glow h-full w-full bg-gradient-to-r from-transparent via-[#70E000] to-transparent" />
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 inset-x-12 h-px bg-gradient-to-r from-transparent via-[#70E000]/45 to-transparent"
          />

          {/* Subtle Moving Smoked-Glass Light Sweep */}
          {!prefersReducedMotion && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
              <div className="fenzo-elite-sweep absolute -top-10 left-0 h-[140%] w-24 bg-gradient-to-r from-transparent via-[#F5F7F5]/[0.07] to-transparent" />
            </div>
          )}

          {/* Cursor-Following Deep Emerald Glass Reflection (Desktop Only) */}
          {canHoverDesktop && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-opacity duration-300"
              style={{
                opacity: isHovered ? 1 : 0,
                background: `radial-gradient(320px circle at ${glareX}% ${glareY}%, rgba(112, 224, 0, 0.16), rgba(245, 247, 245, 0.05) 40%, transparent 72%)`,
              }}
            />
          )}

          {/* Parallax Deep Obsidian Architectural Arc */}
          <div
            aria-hidden="true"
            style={{
              transform: canHoverDesktop
                ? `translate3d(${parallaxX * 0.85}px, ${parallaxY * 0.85}px, 0)`
                : undefined,
              transition: isHovered ? 'transform 160ms ease-out' : 'transform 460ms ease-out',
            }}
            className="pointer-events-none absolute -top-24 -end-24 h-64 w-64 rounded-full border border-[#70E000]/15 bg-[radial-gradient(circle,rgba(112,224,0,0.08)_0%,transparent_70%)]"
          />

          {/* Content Container */}
          <div className="relative z-10 flex flex-col gap-5">
            {/* Subtle Flagship Indicator Row */}
            <div className="flex items-center justify-between gap-2 border-b border-[#111412]/[0.08] dark:border-white/[0.08] pb-3">
              <div className="flex items-center gap-2 min-w-0">
                <span className="h-1.5 w-4 rounded-full bg-[#70E000]" aria-hidden="true" />
                <span className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#2D6200] dark:text-[#70E000] truncate">
                  {labels.flagshipIndicator}
                </span>
              </div>

              <span className="text-[11px] font-semibold text-[#141815]/85 dark:text-[#F5F7F5]/85 whitespace-nowrap">
                {isCurrentPlan ? currentPlanLabel || labels.activeTag : labels.durationBadge}
              </span>
            </div>

            {/* Sovereign Animated ELITE Emblem + Title */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                {/* Animated Sovereign Orbital Emblem */}
                <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#F4F6F5] dark:bg-[#101213] border border-[#70E000]/45 shadow-[0_0_24px_-6px_rgba(112,224,0,0.55)]">
                  <svg
                    viewBox="0 0 36 36"
                    className="fenzo-elite-emblem-orbit absolute inset-0 h-full w-full p-1"
                    fill="none"
                    aria-hidden="true"
                  >
                    <circle
                      cx="18"
                      cy="18"
                      r="14"
                      stroke="rgba(112,224,0,0.4)"
                      strokeWidth="1"
                      strokeDasharray="16 8 4 8"
                    />
                  </svg>
                  <div className="fenzo-elite-core-pulse relative flex h-6 w-6 items-center justify-center rounded-lg bg-[#70E000]/15 text-[#2D6200] dark:text-[#70E000]">
                    <AppIcon name="sub.premium" size="xs" />
                  </div>
                </div>

                <div className="min-w-0">
                  <span
                    dir="ltr"
                    className="block text-[11px] font-extrabold tracking-[0.18em] text-[#2D6200] dark:text-[#70E000] truncate"
                  >
                    {labels.edition}
                  </span>
                  <h4 className="text-xl sm:text-2xl font-black tracking-tight text-[#141815] dark:text-[#F5F7F5] truncate">
                    {planTitle}
                  </h4>
                </div>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-[#555E58] dark:text-[#92999A] leading-relaxed min-h-[2.75rem]">
              {planSubtitle}
            </p>

            {/* Flagship Inset Glass Price Pedestal */}
            <div className="relative rounded-2xl bg-[#ECEFED]/65 dark:bg-[#202426]/65 border border-[#70E000]/28 p-4 backdrop-blur-sm">
              <div className="flex items-baseline justify-between gap-3 flex-wrap">
                <div className="flex items-baseline gap-2.5">
                  <span
                    dir="ltr"
                    className="text-3xl sm:text-4xl font-black font-mono-tabular tracking-tight text-[#141815] dark:text-[#F5F7F5]"
                  >
                    ${plan.configuredPrice.toFixed(2)}
                  </span>
                  <span className="text-xs sm:text-sm text-[#555E58] dark:text-[#92999A]">/ {planCadence}</span>
                </div>

                <span className="text-[11px] font-semibold text-[#2D6200] dark:text-[#70E000]">
                  {labels.cycleNote}
                </span>
              </div>

              <div className="mt-3 pt-2.5 border-t border-[#111412]/[0.08] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 text-[#141815] dark:text-[#F5F7F5] font-medium">
                  <AppIcon name="sub.device" size={14} tone="active" />
                  <span>
                    {plan.maxStreams} {labels.screensUnit}
                  </span>
                </span>
                <span dir="ltr" className="font-semibold text-[#2D6200] dark:text-[#70E000]">
                  {plan.maxQuality}
                </span>
              </div>
              <p className="mt-1.5 text-[11px] text-[#555E58] dark:text-[#92999A]">{billingNote}</p>
            </div>

            {/* Premium Glass Benefit Rows */}
            <ul className="space-y-2.5">
              {plan.highlights.map((highlight) => (
                <li
                  key={highlight.en}
                  className="flex items-start gap-2.5 text-xs sm:text-[13px] text-[#141815]/95 dark:text-[#F5F7F5]/95 leading-relaxed"
                >
                  <span className="mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-[#70E000]/18 border border-[#70E000]/55 text-[#2D6200] dark:text-[#70E000] transition-transform duration-200 group-hover:scale-105">
                    <AppIcon name="ui.check" size={10} />
                  </span>
                  <span>{tText(highlight, language)}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Distinctive Illuminated ELITE Flagship Purchase Button */}
          <div className="relative z-10 pt-7">
            <MagneticButton
              variant="custom"
              magneticStrength="strong"
              onClick={() => onSelect(plan)}
              className="fenzo-elite-cta w-full min-h-[48px] rounded-xl px-5 py-2.5 text-xs sm:text-sm font-bold text-[#101213] bg-[#70E000] hover:brightness-105 flex items-center justify-between gap-3 transition-all duration-200 cursor-pointer"
            >
              <span className="flex items-center gap-2 min-w-0">
                <AppIcon name="sub.premium" size="xs" className="shrink-0" />
                <span className="truncate">
                  {isCurrentPlan ? renewActionLabel : labels.selectCta}
                </span>
              </span>
              <AppIcon
                name={directionalArrow}
                size="xs"
                className="shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
              />
            </MagneticButton>
          </div>
        </div>
      </article>
    </motion.div>
  );
};
