import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { AppIcon } from '../icons';
import { formatConfiguredPrice, SubscriptionPlanConfig } from '../../data/subscription';
import { isRtlLanguage, Language, tText } from '../../types/streaming';
import { UI_COPY } from '../../i18n/translations';
import { MagneticButton } from '../ui/MagneticButton';

interface SubscriptionCardProps {
  plan: SubscriptionPlanConfig;
  language: Language;
  isCurrentActive: boolean;
  isSelected: boolean;
  onSelect: (plan: SubscriptionPlanConfig) => void;
}

export const SubscriptionCard: React.FC<SubscriptionCardProps> = ({
  plan,
  language,
  isCurrentActive,
  isSelected,
  onSelect,
}) => {
  const copy = UI_COPY[language].premiumPage;
  const isRtl = isRtlLanguage(language);
  const prefersReducedMotion = useReducedMotion();

  const isAnnual = plan.tierVariant === 'annual';
  const isFeatured = plan.tierVariant === 'featured';

  const formattedPrice = formatConfiguredPrice(plan.configuredPrice, plan.currency, language);

  return (
    <motion.article
      whileHover={prefersReducedMotion ? undefined : { y: -4 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className={`relative flex flex-col justify-between rounded-3xl p-6 sm:p-7 transition-all overflow-hidden ${
        isAnnual
          ? 'bg-gradient-to-b from-[#3E414A]/28 via-white dark:via-[#191A1F] to-[#F4F6F5] dark:to-[#101114] ring-2 ring-[#70E000] shadow-[0_24px_60px_-16px_rgba(112,224,0,0.22)]'
          : isFeatured
          ? 'bg-gradient-to-b from-[#3E414A]/20 via-white dark:via-[#191A1F] to-[#F4F6F5] dark:to-[#101114] ring-1 ring-[#9D9FA8]/70 shadow-[0_20px_50px_-18px_rgba(16,17,20,0.95)]'
          : 'bg-white/85 dark:bg-[#191A1F]/85 ring-1 ring-[#9D9FA8]/20 hover:ring-[#9D9FA8]/60 shadow-[0_18px_44px_-20px_rgba(16,17,20,0.9)]'
      } ${isSelected ? 'outline-2 outline-offset-2 outline-[#3E414A]/85' : ''}`}
    >
      {/* Top Specular Edge */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent ${
          isAnnual ? 'via-[#70E000]' : 'via-[#9D9FA8]/55'
        } to-transparent`}
      />

      {/* Animated Neon Lime Light Sweep Exclusively for Yearly Premium Tier */}
      {isAnnual && !prefersReducedMotion && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <motion.div
            initial={{ x: '-140%', opacity: 0 }}
            animate={{ x: '170%', opacity: [0, 0.22, 0] }}
            transition={{ duration: 2.6, repeat: Infinity, repeatDelay: 4, ease: 'easeInOut' }}
            className="h-full w-1/3 skew-x-[-18deg] bg-gradient-to-r from-transparent via-[#70E000]/22 to-transparent"
          />
        </div>
      )}

      <div className="relative">
        {/* Quiet Editorial Header Line (Zero Pill Clutter) */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            {isAnnual ? (
              <AppIcon name="sub.premium" size="xs" className="text-[#2D6200] dark:text-[#70E000] shrink-0" />
            ) : isFeatured ? (
              <AppIcon name="ui.ai" size="xs" className="text-[#3D4540] dark:text-[#C4C8D0] shrink-0" />
            ) : null}
            <span className={`text-xs font-semibold tracking-[0.14em] uppercase truncate ${
              isAnnual ? 'text-[#2D6200] dark:text-[#70E000]' : 'text-[#3D4540] dark:text-[#C4C8D0]'
            }`}>
              {isAnnual
                ? copy.bestValueLabel
                : isFeatured
                ? copy.popularLabel
                : plan.maxQuality}
            </span>
          </div>

          {isCurrentActive && (
            <span className="text-xs font-semibold text-[#2D6200] dark:text-[#70E000] whitespace-nowrap shrink-0">
              {copy.currentActiveLabel}
            </span>
          )}
        </div>

        <h3 className="mt-3 text-xl sm:text-2xl font-bold tracking-tight text-[#141815] dark:text-[#F5F5F7]">
          {tText(plan.title, language)}
        </h3>

        <p className="mt-2 text-xs sm:text-sm text-[#555E58] dark:text-[#9D9FA8] leading-relaxed min-h-[2.75rem]">
          {tText(plan.subtitle, language)}
        </p>

        {/* Price Block */}
        <div className="mt-6 pt-5 border-t border-[#9D9FA8]/20">
          <div className="flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-bold text-[#141815] dark:text-[#F5F5F7] font-mono-tabular tracking-tight">
              {formattedPrice}
            </span>
            <span className="text-xs sm:text-sm text-[#555E58] dark:text-[#9D9FA8]">
              / {tText(plan.cadenceLabel, language)}
            </span>
          </div>
          <p className="mt-1.5 text-[11px] sm:text-xs text-[#555E58] dark:text-[#9D9FA8]">
            {tText(plan.billingNote, language)}
          </p>
        </div>

        {/* Technical Specs Strip */}
        <div className="mt-5 flex items-center gap-3 text-xs font-medium text-[#141815] dark:text-[#F5F5F7]">
          <span className="inline-flex items-center gap-1.5">
            <AppIcon name="sub.device" size={14} className="text-[#3D4540] dark:text-[#C4C8D0]" />
            <span>
              {plan.maxStreams}{' '}
              {language === 'ar'
                ? 'شاشات'
                : language === 'fa'
                ? 'دستگاه'
                : 'Screens'}
            </span>
          </span>
          <span aria-hidden="true" className="text-[#555E58]/60 dark:text-[#9D9FA8]/60">
            ·
          </span>
          <span className="text-[#2D6200] dark:text-[#70E000]">{plan.maxQuality}</span>
        </div>

        {/* Plan Highlights */}
        <ul className="mt-5 space-y-2.5">
          {plan.highlights.map((highlight) => (
            <li
              key={highlight.en}
              className="flex items-start gap-2.5 text-xs sm:text-sm text-[#141815]/92 dark:text-[#F5F5F7]/92"
            >
              <AppIcon
                name="ui.check"
                size="xs"
                className={`mt-0.5 shrink-0 ${isAnnual ? 'text-[#2D6200] dark:text-[#70E000]' : 'text-[#3D4540] dark:text-[#C4C8D0]'}`}
              />
              <span className="leading-snug">{tText(highlight, language)}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Primary Action Button */}
      <div className="relative mt-8">
        <MagneticButton
          variant="custom"
          magneticStrength={isAnnual || isFeatured ? 'strong' : 'medium'}
          onClick={() => onSelect(plan)}
          className={`fenzo-btn w-full min-h-[48px] px-5 py-2.5 gap-2.5 text-sm justify-between rounded-[12px] ${
            isAnnual || isFeatured
              ? 'fenzo-btn-primary'
              : 'fenzo-btn-secondary fenzo-btn-on-dark'
          }`}
        >
          <span className="flex items-center gap-2 min-w-0">
            {(isAnnual || isFeatured) && (
              <AppIcon name="sub.premium" size="xs" className="shrink-0" />
            )}
            <span className="truncate">{copy.selectPlanCta}</span>
          </span>
          <AppIcon name={isRtl ? 'ui.back' : 'ui.forward'} size="xs" className="fenzo-btn-arrow shrink-0" />
        </MagneticButton>
      </div>
    </motion.article>
  );
};
