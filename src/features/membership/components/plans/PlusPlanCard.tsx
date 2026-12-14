import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Check, Layers, Monitor } from 'lucide-react';
import { isRtlLanguage, Language, tText } from '../../../../types/streaming';
import { MagneticButton } from '../../../../components/ui/MagneticButton';
import { SubscriptionTierCardProps } from './EssentialPlanCard';
import { useInteractivePlanCard } from './useInteractivePlanCard';

const PLUS_COPY: Record<
  Language,
  {
    edition: string;
    durationBadge: string;
    tierCaption: string;
    screensUnit: string;
    selectCta: string;
    activeTag: string;
  }
> = {
  en: {
    edition: 'FENZO PLUS',
    durationBadge: '6 Months',
    tierCaption: '4K Signature Tier',
    screensUnit: 'Screens',
    selectCta: 'Select Plus Plan',
    activeTag: 'Active Plan',
  },
  fa: {
    edition: 'FENZO PLUS',
    durationBadge: '۶ ماهه',
    tierCaption: 'ارتقا به پخش 4K سینمایی',
    screensUnit: 'دستگاه هم‌زمان',
    selectCta: 'انتخاب اشتراک شش‌ماهه',
    activeTag: 'طرح فعلی',
  },
  ar: {
    edition: 'FENZO PLUS',
    durationBadge: '٦ أشهر',
    tierCaption: 'ترقية البث السينمائي 4K',
    screensUnit: 'شاشات متزامنة',
    selectCta: 'اختيار باقة ٦ أشهر',
    activeTag: 'باقتك الحالية',
  },
};

export const PlusPlanCard: React.FC<SubscriptionTierCardProps> = ({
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
  const labels = PLUS_COPY[language];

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
  } = useInteractivePlanCard({ tiltStrength: 4.5, parallaxStrength: 8 });

  const planTitle = tText(plan.title, language);
  const planSubtitle = tText(plan.subtitle, language);
  const planCadence = tText(plan.cadenceLabel, language);
  const billingNote = tText(plan.billingNote, language);

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.44, delay: 0.07, ease: [0.16, 1, 0.3, 1] }}
      className="h-full perspective-1000"
    >
      <article
        ref={cardRef}
        {...bind}
        style={{
          transform: canHoverDesktop
            ? `rotateX(${rotateX}deg) rotateY(${rotateY}deg) translate3d(0, ${isHovered ? '-6px' : '0px'}, 0)`
            : undefined,
          transition: isHovered
            ? 'transform 110ms ease-out, border-color 260ms ease, box-shadow 300ms ease'
            : 'transform 450ms cubic-bezier(0.16, 1, 0.3, 1), border-color 260ms ease, box-shadow 300ms ease',
        }}
        className={`group relative h-full flex flex-col justify-between rounded-[22px] p-6 sm:p-7 bg-gradient-to-br from-[#1C231E] via-[#191D1F] to-[#111415] border overflow-hidden active:scale-[0.99] sm:active:scale-100 ${
          isCurrentPlan
            ? 'border-[#70E000]/75 shadow-[0_24px_60px_-18px_rgba(112,224,0,0.34)]'
            : 'border-[#70E000]/30 hover:border-[#70E000]/70 shadow-[0_22px_54px_-20px_rgba(0,0,0,0.95),0_0_32px_-18px_rgba(112,224,0,0.22)] hover:shadow-[0_26px_62px_-18px_rgba(0,0,0,0.96),0_0_40px_-14px_rgba(112,224,0,0.34)]'
        } ${isSelected ? 'ring-1 ring-[#70E000]' : ''}`}
      >
        {/* Layered Depth Layer 1: Geometric Faceted Lattice with Subtle Desktop Parallax */}
        <div
          aria-hidden="true"
          style={{
            transform: canHoverDesktop
              ? `translate3d(${parallaxX}px, ${parallaxY}px, 0) scale(1.06)`
              : undefined,
            transition: isHovered ? 'transform 160ms ease-out' : 'transform 450ms ease-out',
          }}
          className="pointer-events-none absolute inset-0 opacity-[0.075]"
        >
          <svg className="h-full w-full text-[#70E000]" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern
                id={`plus-prism-grid-${plan.id}`}
                width="44"
                height="44"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M22 0 L44 22 L22 44 L0 22 Z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="0.7"
                />
                <circle cx="22" cy="22" r="1.4" fill="currentColor" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill={`url(#plus-prism-grid-${plan.id})`} />
          </svg>
        </div>

        {/* Layered Depth Layer 2: Deep Emerald Ambient Radial Underglow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -end-20 h-60 w-60 rounded-full bg-[radial-gradient(circle,rgba(112,224,0,0.18)_0%,rgba(112,224,0,0.03)_52%,transparent_75%)] blur-2xl transition-opacity duration-500 group-hover:opacity-100 opacity-75"
        />

        {/* Animated Emerald Beam Passing Through the Card */}
        {!prefersReducedMotion && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="fenzo-plus-emerald-sweep absolute -top-1/2 left-0 h-[200%] w-28 bg-gradient-to-r from-transparent via-[#70E000]/20 to-transparent blur-[2px]" />
          </div>
        )}

        {/* Cursor-Following Emerald Spotlight */}
        {canHoverDesktop && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              opacity: isHovered ? 1 : 0,
              background: `radial-gradient(300px circle at ${glareX}% ${glareY}%, rgba(112, 224, 0, 0.14), rgba(245, 247, 245, 0.03) 45%, transparent 74%)`,
            }}
          />
        )}

        {/* Animated Top Architectural Emerald Accent Line */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 inset-x-0 h-[2px] overflow-hidden"
        >
          <div className="fenzo-plus-line-pulse h-full w-full bg-gradient-to-r from-transparent via-[#70E000]/80 to-transparent" />
        </div>

        {/* Top Header & Geometric Prism Crest */}
        <div className="relative z-10 flex flex-col gap-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {/* Layered Hexagonal Emerald Crest */}
              <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#202426] to-[#101213] border border-[#70E000]/45 shadow-[0_0_20px_-6px_rgba(112,224,0,0.5)] transition-transform duration-300 group-hover:scale-105">
                <svg viewBox="0 0 28 28" className="h-6 w-6" fill="none" aria-hidden="true">
                  <polygon
                    points="14,2 24,8 24,20 14,26 4,20 4,8"
                    stroke="#70E000"
                    strokeWidth="1.4"
                    fill="rgba(112,224,0,0.08)"
                  />
                  <polygon
                    points="14,7 19.5,14 14,21 8.5,14"
                    stroke="#F5F7F5"
                    strokeWidth="1.2"
                    className="opacity-85"
                  />
                </svg>
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    dir="ltr"
                    className="text-[11px] font-bold tracking-[0.16em] text-[#70E000] truncate"
                  >
                    {labels.edition}
                  </span>
                </div>
                <h4 className="text-lg sm:text-xl font-bold tracking-tight text-[#F5F7F5] truncate">
                  {planTitle}
                </h4>
              </div>
            </div>

            <div className="text-end shrink-0">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F5F7F5]">
                <Layers className="h-3.5 w-3.5 text-[#70E000]" aria-hidden="true" />
                <span>{labels.durationBadge}</span>
              </span>
              {isCurrentPlan ? (
                <span className="mt-1 block text-[11px] font-semibold text-[#70E000]">
                  {currentPlanLabel || labels.activeTag}
                </span>
              ) : (
                <span className="mt-1 block text-[11px] text-[#92999A]">
                  {labels.tierCaption}
                </span>
              )}
            </div>
          </div>

          <p className="text-xs sm:text-sm text-[#92999A] leading-relaxed min-h-[2.75rem]">
            {planSubtitle}
          </p>

          {/* Signature Edge-to-Edge Recessed Price Band (Distinct Visual Signature for PLUS) */}
          <div className="relative -mx-6 sm:-mx-7 px-6 sm:px-7 py-4 bg-[#101213]/82 border-y border-[#70E000]/28">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#70E000]/[0.06] via-transparent to-[#70E000]/[0.05]"
            />
            <div className="relative flex items-baseline justify-between gap-3 flex-wrap">
              <div className="flex items-baseline gap-2.5">
                <span
                  dir="ltr"
                  className="text-3xl sm:text-4xl font-black font-mono-tabular tracking-tight text-[#F5F7F5]"
                >
                  ${plan.configuredPrice.toFixed(2)}
                </span>
                <span className="text-xs sm:text-sm text-[#92999A]">/ {planCadence}</span>
              </div>

              <div className="flex items-center gap-2 text-xs font-semibold">
                <span className="inline-flex items-center gap-1.5 text-[#F5F7F5]">
                  <Monitor className="h-3.5 w-3.5 text-[#70E000]" aria-hidden="true" />
                  <span>
                    {plan.maxStreams} {labels.screensUnit}
                  </span>
                </span>
                <span aria-hidden="true" className="text-[#92999A]/60">
                  ·
                </span>
                <span dir="ltr" className="text-[#70E000]">
                  {plan.maxQuality}
                </span>
              </div>
            </div>
            <p className="relative mt-1.5 text-[11px] text-[#92999A]">{billingNote}</p>
          </div>

          {/* Benefits List with Dual-Tone Emerald Nodes */}
          <ul className="space-y-2.5">
            {plan.highlights.map((highlight) => (
              <li
                key={highlight.en}
                className="flex items-start gap-2.5 text-xs sm:text-[13px] text-[#F5F7F5]/92 leading-relaxed"
              >
                <span className="mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-md bg-[#70E000]/14 border border-[#70E000]/35 text-[#70E000] transition-transform duration-200 group-hover:scale-105">
                  <Check className="h-2.5 w-2.5" aria-hidden="true" />
                </span>
                <span>{tText(highlight, language)}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Purchase Button — Emerald-Accented with Light Sweep on Hover */}
        <div className="relative z-10 pt-7">
          <MagneticButton
            variant="custom"
            magneticStrength="medium"
            onClick={() => onSelect(plan)}
            className="fenzo-plus-cta relative w-full min-h-[46px] rounded-xl px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#F5F7F5] bg-gradient-to-r from-[#172215] via-[#202426] to-[#172215] border border-[#70E000]/55 hover:border-[#70E000] flex items-center justify-between gap-3 overflow-hidden transition-all duration-200 cursor-pointer shadow-[0_8px_24px_-12px_rgba(112,224,0,0.45)]"
          >
            <span
              aria-hidden="true"
              className="fenzo-plus-cta-glint pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 bg-gradient-to-r from-transparent via-[#70E000]/28 to-transparent"
            />
            <span className="relative truncate">
              {isCurrentPlan ? renewActionLabel : labels.selectCta}
            </span>
            <DirectionalArrow
              className="relative h-4 w-4 shrink-0 text-[#70E000] transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
              aria-hidden="true"
            />
          </MagneticButton>
        </div>
      </article>
    </motion.div>
  );
};
