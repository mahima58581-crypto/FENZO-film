import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, Check, Crown, Monitor, Sparkles } from 'lucide-react';
import { formatConfiguredPrice, SubscriptionPlanConfig } from '../../data/subscription';
import { isRtlLanguage, Language, tText } from '../../types/streaming';
import { UI_COPY } from '../../i18n/translations';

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
  const DirectionalArrow = isRtl ? ArrowLeft : ArrowRight;

  const isAnnual = plan.tierVariant === 'annual';
  const isFeatured = plan.tierVariant === 'featured';

  const formattedPrice = formatConfiguredPrice(plan.configuredPrice, plan.currency, language);

  return (
    <motion.article
      whileHover={prefersReducedMotion ? undefined : { y: -4 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className={`relative flex flex-col justify-between rounded-3xl p-6 sm:p-7 transition-all overflow-hidden ${
        isAnnual
          ? 'bg-gradient-to-b from-[#12366A] via-[#081A38] to-[#050B16] ring-2 ring-[#FFD000] shadow-[0_24px_60px_-16px_rgba(255,208,0,0.34)]'
          : isFeatured
          ? 'bg-gradient-to-b from-[#12366A]/75 via-[#081A38] to-[#050B16] ring-1 ring-[#FFD000]/55 shadow-[0_20px_50px_-18px_rgba(5,11,22,0.95)]'
          : 'bg-[#081A38]/85 ring-1 ring-[#12366A] hover:ring-[#FFD000]/45 shadow-[0_18px_44px_-20px_rgba(5,11,22,0.9)]'
      } ${isSelected ? 'outline-2 outline-offset-2 outline-[#FFEB38]/60' : ''}`}
    >
      {/* Top Specular Edge */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent ${
          isAnnual ? 'via-[#FFEB38]' : 'via-[#FFD000]/45'
        } to-transparent`}
      />

      {/* Animated Golden Light Sweep Exclusively for Yearly Premium Tier */}
      {isAnnual && !prefersReducedMotion && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <motion.div
            initial={{ x: '-140%', opacity: 0 }}
            animate={{ x: '170%', opacity: [0, 0.24, 0] }}
            transition={{ duration: 2.6, repeat: Infinity, repeatDelay: 4, ease: 'easeInOut' }}
            className="h-full w-1/3 skew-x-[-18deg] bg-gradient-to-r from-transparent via-[#FFEB38]/28 to-transparent"
          />
        </div>
      )}

      <div className="relative">
        {/* Quiet Editorial Header Line (Zero Pill Clutter) */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            {isAnnual ? (
              <Crown className="h-4 w-4 text-[#FFD000] shrink-0" aria-hidden="true" />
            ) : isFeatured ? (
              <Sparkles className="h-4 w-4 text-[#FFEB38] shrink-0" aria-hidden="true" />
            ) : null}
            <span className="text-xs font-semibold tracking-[0.14em] uppercase text-[#FFD000] truncate">
              {isAnnual
                ? copy.bestValueLabel
                : isFeatured
                ? copy.popularLabel
                : plan.maxQuality}
            </span>
          </div>

          {isCurrentActive && (
            <span className="text-xs font-semibold text-[#FFEB38] whitespace-nowrap shrink-0">
              {copy.currentActiveLabel}
            </span>
          )}
        </div>

        <h3 className="mt-3 text-xl sm:text-2xl font-bold tracking-tight text-[#F8FAFC]">
          {tText(plan.title, language)}
        </h3>

        <p className="mt-2 text-xs sm:text-sm text-[#A9B6CA] leading-relaxed min-h-[2.75rem]">
          {tText(plan.subtitle, language)}
        </p>

        {/* Price Block */}
        <div className="mt-6 pt-5 border-t border-[#12366A]/85">
          <div className="flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-bold text-[#F8FAFC] font-mono-tabular tracking-tight">
              {formattedPrice}
            </span>
            <span className="text-xs sm:text-sm text-[#A9B6CA]">
              / {tText(plan.cadenceLabel, language)}
            </span>
          </div>
          <p className="mt-1.5 text-[11px] sm:text-xs text-[#A9B6CA]/85">
            {tText(plan.billingNote, language)}
          </p>
        </div>

        {/* Technical Specs Strip */}
        <div className="mt-5 flex items-center gap-3 text-xs font-medium text-[#F8FAFC]">
          <span className="inline-flex items-center gap-1.5">
            <Monitor className="h-3.5 w-3.5 text-[#FFD000]" aria-hidden="true" />
            <span>
              {plan.maxStreams}{' '}
              {language === 'ar'
                ? 'شاشات'
                : language === 'fa'
                ? 'دستگاه'
                : 'Screens'}
            </span>
          </span>
          <span aria-hidden="true" className="text-[#FFD000]/50">
            ·
          </span>
          <span className="text-[#FFEB38]">{plan.maxQuality}</span>
        </div>

        {/* Plan Highlights */}
        <ul className="mt-5 space-y-2.5">
          {plan.highlights.map((highlight) => (
            <li
              key={highlight.en}
              className="flex items-start gap-2.5 text-xs sm:text-sm text-[#F8FAFC]/92"
            >
              <Check
                className="mt-0.5 h-4 w-4 shrink-0 text-[#FFD000]"
                aria-hidden="true"
              />
              <span className="leading-snug">{tText(highlight, language)}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Primary Action Button */}
      <div className="relative mt-8">
        <button
          type="button"
          onClick={() => onSelect(plan)}
          className={`group w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl text-sm font-bold transition-all whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8FAFC] ${
            isAnnual
              ? 'bg-gradient-to-r from-[#FFD000] via-[#FFEB38] to-[#FFD000] text-[#081A38] shadow-[0_12px_30px_-8px_rgba(255,208,0,0.55)] hover:brightness-105 active:scale-[0.98]'
              : isFeatured
              ? 'bg-[#FFD000] hover:bg-[#FFEB38] text-[#081A38] shadow-[0_10px_26px_-10px_rgba(255,208,0,0.45)] active:scale-[0.98]'
              : 'bg-[#12366A] hover:bg-[#FFD000] text-[#F8FAFC] hover:text-[#081A38] ring-1 ring-[#FFD000]/30 active:scale-[0.98]'
          }`}
        >
          <span>{copy.selectPlanCta}</span>
          <DirectionalArrow className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
        </button>
      </div>
    </motion.article>
  );
};
