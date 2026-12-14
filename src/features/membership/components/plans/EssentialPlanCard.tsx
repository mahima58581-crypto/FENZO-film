import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Check, Monitor } from 'lucide-react';
import { SubscriptionPlanConfig } from '../../../../data/subscription';
import { isRtlLanguage, Language, tText } from '../../../../types/streaming';
import { MagneticButton } from '../../../../components/ui/MagneticButton';
import { useInteractivePlanCard } from './useInteractivePlanCard';

export interface SubscriptionTierCardProps {
  plan: SubscriptionPlanConfig;
  language: Language;
  isCurrentPlan: boolean;
  isSelected?: boolean;
  currentPlanLabel: string;
  renewActionLabel: string;
  onSelect: (plan: SubscriptionPlanConfig) => void;
}

const ESSENTIAL_COPY: Record<
  Language,
  {
    edition: string;
    durationBadge: string;
    screensUnit: string;
    selectCta: string;
    activeTag: string;
  }
> = {
  en: {
    edition: 'FENZO ESSENTIAL',
    durationBadge: '1 Month',
    screensUnit: 'Screens',
    selectCta: 'Select Essential',
    activeTag: 'Active Plan',
  },
  fa: {
    edition: 'FENZO ESSENTIAL',
    durationBadge: '۱ ماهه',
    screensUnit: 'دستگاه هم‌زمان',
    selectCta: 'انتخاب اشتراک ماهانه',
    activeTag: 'طرح فعلی',
  },
  ar: {
    edition: 'FENZO ESSENTIAL',
    durationBadge: 'شهر واحد',
    screensUnit: 'شاشات متزامنة',
    selectCta: 'اختيار الباقة الشهرية',
    activeTag: 'باقتك الحالية',
  },
};

export const EssentialPlanCard: React.FC<SubscriptionTierCardProps> = ({
  plan,
  language,
  isCurrentPlan,
  isSelected = false,
  currentPlanLabel,
  renewActionLabel,
  onSelect,
}) => {
  const isRtl = isRtlLanguage(language);
  const DirectionalArrow = isRtl ? ArrowLeft : ArrowRight;
  const labels = ESSENTIAL_COPY[language];

  const {
    cardRef,
    prefersReducedMotion,
    canHoverDesktop,
    isHovered,
    glareX,
    glareY,
    rotateX,
    rotateY,
    bind,
  } = useInteractivePlanCard({ tiltStrength: 3.4, parallaxStrength: 4 });

  const planTitle = tText(plan.title, language);
  const planSubtitle = tText(plan.subtitle, language);
  const planCadence = tText(plan.cadenceLabel, language);
  const billingNote = tText(plan.billingNote, language);

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
      className="h-full perspective-1000"
    >
      <article
        ref={cardRef}
        {...bind}
        style={{
          transform: canHoverDesktop
            ? `rotateX(${rotateX}deg) rotateY(${rotateY}deg) translate3d(0, ${isHovered ? '-4px' : '0px'}, 0)`
            : undefined,
          transition: isHovered
            ? 'transform 120ms ease-out, border-color 240ms ease, box-shadow 260ms ease'
            : 'transform 420ms cubic-bezier(0.16, 1, 0.3, 1), border-color 240ms ease, box-shadow 260ms ease',
        }}
        className={`group relative h-full flex flex-col justify-between rounded-2xl p-6 sm:p-7 fenzo-essential-metal border overflow-hidden active:scale-[0.99] sm:active:scale-100 ${
          isCurrentPlan
            ? 'border-[#70E000]/60 shadow-[0_18px_46px_-18px_rgba(112,224,0,0.25)]'
            : 'border-white/[0.11] hover:border-[#70E000]/45 shadow-[0_18px_46px_-22px_rgba(0,0,0,0.92)]'
        } ${isSelected ? 'ring-1 ring-[#70E000]/75' : ''}`}
      >
        {/* Precision Brushed-Metal Corner Brackets */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-3.5 start-3.5 h-3 w-3 border-t border-s border-[#F5F7F5]/20 transition-colors duration-300 group-hover:border-[#70E000]/60"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-3.5 end-3.5 h-3 w-3 border-t border-e border-[#F5F7F5]/20 transition-colors duration-300 group-hover:border-[#70E000]/60"
        />

        {/* Minimalist Top Center Neon Accent Hairline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 inset-x-0 flex justify-center"
        >
          <span className="h-[2px] w-12 rounded-b-full bg-[#70E000]/75 transition-all duration-300 group-hover:w-20 group-hover:bg-[#70E000]" />
        </div>

        {/* Soft Cursor-Following Green Metallic Specular Light (Desktop Only) */}
        {canHoverDesktop && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              opacity: isHovered ? 1 : 0,
              background: `radial-gradient(280px circle at ${glareX}% ${glareY}%, rgba(112, 224, 0, 0.095), rgba(245, 247, 245, 0.04) 42%, transparent 72%)`,
            }}
          />
        )}

        {/* Top Section */}
        <div className="relative z-10 flex flex-col gap-5">
          {/* Header: Minimal Symbol + Edition Label + Duration */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {/* Minimal Architectural Concentric Emblem */}
              <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#101213] border border-white/10 transition-colors duration-300 group-hover:border-[#70E000]/45">
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5 text-[#F5F7F5] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:rotate-45 group-hover:scale-105"
                  fill="none"
                  aria-hidden="true"
                >
                  <rect
                    x="4.5"
                    y="4.5"
                    width="15"
                    height="15"
                    rx="3"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    className="opacity-70"
                  />
                  <circle cx="12" cy="12" r="2.6" fill="#70E000" />
                </svg>
              </div>

              <div className="min-w-0">
                <span
                  dir="ltr"
                  className="block text-[11px] font-semibold tracking-[0.16em] text-[#92999A] truncate"
                >
                  {labels.edition}
                </span>
                <h4 className="text-lg sm:text-xl font-bold tracking-tight text-[#F5F7F5] truncate">
                  {planTitle}
                </h4>
              </div>
            </div>

            <div className="text-end shrink-0">
              <span className="inline-block text-xs font-semibold text-[#F5F7F5] border-b border-[#70E000]/55 pb-0.5">
                {labels.durationBadge}
              </span>
              {isCurrentPlan && (
                <span className="mt-1 block text-[11px] font-semibold text-[#70E000]">
                  {currentPlanLabel || labels.activeTag}
                </span>
              )}
            </div>
          </div>

          <p className="text-xs sm:text-sm text-[#92999A] leading-relaxed min-h-[2.75rem]">
            {planSubtitle}
          </p>

          {/* Price Block — Clean Typographic Readability */}
          <div className="pt-4 pb-4 border-y border-white/[0.08]">
            <div className="flex items-baseline gap-2.5 flex-wrap">
              <span
                dir="ltr"
                className="text-3xl sm:text-4xl font-black font-mono-tabular tracking-tight text-[#F5F7F5]"
              >
                ${plan.configuredPrice.toFixed(2)}
              </span>
              <span className="text-xs sm:text-sm text-[#92999A]">/ {planCadence}</span>
            </div>

            <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-[#92999A]">
              <span className="inline-flex items-center gap-1.5 text-[#F5F7F5]/90 font-medium">
                <Monitor className="h-3.5 w-3.5 text-[#70E000]/85" aria-hidden="true" />
                <span>
                  {plan.maxStreams} {labels.screensUnit}
                </span>
              </span>
              <span aria-hidden="true">·</span>
              <span dir="ltr" className="text-[#F5F7F5]/80 font-medium">
                {plan.maxQuality}
              </span>
            </div>
            <p className="mt-1.5 text-[11px] text-[#92999A]/85">{billingNote}</p>
          </div>

          {/* Clean Benefits List */}
          <ul className="space-y-2.5">
            {plan.highlights.map((highlight) => (
              <li
                key={highlight.en}
                className="flex items-start gap-2.5 text-xs sm:text-[13px] text-[#F5F7F5]/88 leading-relaxed"
              >
                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border border-white/15 bg-[#101213] text-[#70E000] transition-colors duration-200 group-hover:border-[#70E000]/50">
                  <Check className="h-2.5 w-2.5" aria-hidden="true" />
                </span>
                <span>{tText(highlight, language)}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Purchase Button — Minimal Dark with Refined Neon-Green Hover */}
        <div className="relative z-10 pt-7">
          <MagneticButton
            variant="custom"
            magneticStrength="medium"
            onClick={() => onSelect(plan)}
            className={`w-full min-h-[46px] rounded-xl px-5 py-2.5 text-xs sm:text-sm font-semibold flex items-center justify-between gap-3 border transition-all duration-200 cursor-pointer ${
              isCurrentPlan
                ? 'bg-[#192414] border-[#70E000]/65 text-[#70E000] hover:bg-[#70E000] hover:text-[#101213]'
                : 'bg-[#101213] border-white/15 text-[#F5F7F5] hover:border-[#70E000] hover:text-[#70E000] hover:bg-[#141A13]'
            }`}
          >
            <span className="truncate">
              {isCurrentPlan ? renewActionLabel : labels.selectCta}
            </span>
            <DirectionalArrow
              className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
              aria-hidden="true"
            />
          </MagneticButton>
        </div>
      </article>
    </motion.div>
  );
};
