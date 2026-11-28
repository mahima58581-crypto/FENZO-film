import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowDown, ArrowLeft, ArrowRight, SlidersHorizontal, Sparkles } from 'lucide-react';
import { isRtlLanguage, Language, UserAccount } from '../../../types/streaming';
import { FenzoWordmark } from '../../../components/FenzoWordmark';
import { MediaImage } from '../../../components/MediaImage';
import { DISCOVERY_COPY } from '../data/copy';

interface SmartDiscoveryHeroProps {
  language: Language;
  account: UserAccount;
  signalCount: number;
  onExplorePicks: () => void;
  onOpenMoods: () => void;
  onOpenTasteSetup: () => void;
}

export const SmartDiscoveryHero: React.FC<SmartDiscoveryHeroProps> = ({
  language,
  account,
  signalCount,
  onExplorePicks,
  onOpenMoods,
  onOpenTasteSetup,
}) => {
  const copy = DISCOVERY_COPY[language].hero;
  const isRtl = isRtlLanguage(language);
  const prefersReducedMotion = useReducedMotion();
  const DirectionalArrow = isRtl ? ArrowLeft : ArrowRight;

  const greeting = account.isSignedIn
    ? `${copy.greetingSignedIn} ${account.name}`
    : copy.greetingGuest;

  return (
    <section
      aria-labelledby="smart-discovery-hero-heading"
      className="relative overflow-hidden border-b border-[#12366A]/80 bg-[#050B16]"
    >
      {/* Atmospheric Backdrop */}
      <div aria-hidden="true" className="absolute inset-0">
        <MediaImage
          src="/images/movies/severance-backdrop.jpg"
          alt=""
          loading="eager"
          className="h-full w-full opacity-30 scale-[1.03]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#050B16]/85 via-[#081A38]/88 to-[#050B16]" />
        <div
          className={`absolute inset-0 ${
            isRtl
              ? 'bg-gradient-to-l from-[#050B16] via-[#081A38]/80 to-transparent'
              : 'bg-gradient-to-r from-[#050B16] via-[#081A38]/80 to-transparent'
          }`}
        />

        {/* Subtle Animated Yellow & Royal Navy Illumination */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none absolute -top-28 end-[6%] h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(255,208,0,0.16)_0%,rgba(18,54,106,0.14)_48%,transparent_72%)] blur-2xl"
        />

        {/* Precision Accent Sweep */}
        {!prefersReducedMotion && (
          <motion.div
            initial={{ opacity: 0, x: '-20%' }}
            animate={{ opacity: [0.18, 0.45, 0.18], x: ['-10%', '10%', '-10%'] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#FFD000]/75 to-transparent"
          />
        )}
      </div>

      <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 pt-10 pb-12 sm:pt-14 sm:pb-16 lg:pt-18 lg:pb-20">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl"
        >
          {/* Brand Identity + Personalized Greeting */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs sm:text-sm">
            <FenzoWordmark variant="mark" size="sm" />
            <span aria-hidden="true" className="text-[#FFD000]/50">
              /
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold tracking-[0.16em] uppercase text-[#FFD000]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.brandLabel}</span>
            </span>
            <span aria-hidden="true" className="text-[#A9B6CA]/40">
              ·
            </span>
            <span className="text-[#FFEB38] font-medium">{greeting}</span>
          </div>

          <h1
            id="smart-discovery-hero-heading"
            className="mt-5 text-3xl sm:text-5xl lg:text-[3.4rem] font-bold tracking-tight leading-[1.08] text-[#F8FAFC]"
            style={{ textWrap: 'balance' }}
          >
            {copy.headline}
          </h1>

          <p className="mt-4 max-w-2xl text-base sm:text-lg text-[#A9B6CA] leading-relaxed">
            {copy.subtitle}
          </p>

          {/* Discovery Actions */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onExplorePicks}
              className="group relative inline-flex items-center justify-center gap-2.5 min-h-[48px] px-6 py-3 rounded-xl overflow-hidden bg-gradient-to-r from-[#FFD000] via-[#FFEB38] to-[#FFD000] hover:brightness-105 active:scale-[0.98] text-sm font-bold text-[#081A38] shadow-[0_14px_34px_-8px_rgba(255,208,0,0.52)] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8FAFC]"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-3 top-0 h-px bg-white/70"
              />
              <span>{copy.primaryCta}</span>
              <DirectionalArrow className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
            </button>

            <button
              type="button"
              onClick={onOpenMoods}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl bg-[#081A38]/90 hover:bg-[#12366A] text-sm font-semibold text-[#F8FAFC] ring-1 ring-[#12366A] hover:ring-[#FFD000]/55 backdrop-blur-md transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD000]"
            >
              <span>{copy.secondaryCta}</span>
              <ArrowDown className="h-4 w-4 text-[#FFD000]" />
            </button>

            <button
              type="button"
              onClick={onOpenTasteSetup}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-3 rounded-xl bg-[#050B16]/85 hover:bg-[#12366A]/70 text-sm font-medium text-[#A9B6CA] hover:text-[#FFD000] ring-1 ring-[#12366A] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD000]"
            >
              <SlidersHorizontal className="h-4 w-4 text-[#FFD000]" />
              <span>{copy.tasteSetupCta}</span>
            </button>
          </div>

          <p className="mt-6 text-xs text-[#A9B6CA]/85 flex flex-wrap items-center gap-2">
            <span>{copy.prototypeNote}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular text-[#FFEB38]">{signalCount} signals active</span>
          </p>
        </motion.div>
      </div>
    </section>
  );
};
