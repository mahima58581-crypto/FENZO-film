import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { isRtlLanguage, Language, UserAccount } from '../../../types/streaming';
import { AppIcon } from '../../../components/icons';
import { FenzoWordmark } from '../../../components/FenzoWordmark';
import { MediaImage } from '../../../components/MediaImage';
import { DISCOVERY_COPY } from '../data/copy';
import { MagneticButton } from '../../../components/ui/MagneticButton';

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

  const greeting = account.isSignedIn
    ? `${copy.greetingSignedIn} ${account.name}`
    : copy.greetingGuest;

  return (
    <section
      aria-labelledby="smart-discovery-hero-heading"
      className="relative overflow-hidden border-b border-[#9D9FA8]/22 bg-[#F4F6F5] dark:bg-[#101114]"
    >
      {/* Atmospheric Backdrop */}
      <div aria-hidden="true" className="absolute inset-0">
        <MediaImage
          src="/images/movies/severance-backdrop.jpg"
          alt=""
          loading="eager"
          className="h-full w-full opacity-30 scale-[1.03]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#101114]/85 via-white/88 dark:via-[#191A1F]/88 to-[#F4F6F5] dark:to-[#101114]" />
        <div
          className={`absolute inset-0 ${
            isRtl
              ? 'bg-gradient-to-l from-[#101114] via-[#191A1F]/80 to-transparent'
              : 'bg-gradient-to-r from-[#101114] via-[#191A1F]/80 to-transparent'
          }`}
        />

        {/* Subtle Animated Electric Blue & Neon Lime Illumination */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none absolute -top-28 end-[6%] h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(112,224,0,0.12)_0%,rgba(157,159,168,0.24)_48%,transparent_72%)] blur-2xl"
        />

        {/* Precision Accent Sweep */}
        {!prefersReducedMotion && (
          <motion.div
            initial={{ opacity: 0, x: '-20%' }}
            animate={{ opacity: [0.18, 0.45, 0.18], x: ['-10%', '10%', '-10%'] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#9D9FA8]/85 to-transparent"
          />
        )}
      </div>

      <div className="relative fenzo-shell pt-10 pb-12 sm:pt-14 sm:pb-16 lg:pt-18 lg:pb-20">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl"
        >
          {/* Brand Identity + Personalized Greeting */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs sm:text-sm">
            <FenzoWordmark variant="mark" size="sm" />
            <span aria-hidden="true" className="text-[#555E58] dark:text-[#9D9FA8]">
              /
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold tracking-[0.16em] uppercase text-[#2D6200] dark:text-[#70E000]">
              <AppIcon name="ui.ai" size={14} className="text-[#2D6200] dark:text-[#70E000]" />
              <span>{copy.brandLabel}</span>
            </span>
            <span aria-hidden="true" className="text-[#555E58] dark:text-[#9D9FA8]">
              ·
            </span>
            <span className="text-[#141815] dark:text-[#F5F5F7] font-medium">{greeting}</span>
          </div>

          <h1
            id="smart-discovery-hero-heading"
            className="mt-5 text-3xl sm:text-5xl lg:text-[3.4rem] font-bold tracking-tight leading-[1.08] text-[#141815] dark:text-[#F5F5F7]"
          >
            {copy.headline}
          </h1>

          <p className="mt-4 max-w-2xl text-base sm:text-lg text-[#555E58] dark:text-[#9D9FA8] leading-relaxed">
            {copy.subtitle}
          </p>

          {/* Discovery Actions */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <MagneticButton
              type="button"
              variant="custom"
              magneticStrength="strong"
              onClick={onExplorePicks}
              className="fenzo-btn fenzo-btn-primary min-h-[48px] px-6 py-3 text-sm"
            >
              <span>{copy.primaryCta}</span>
              <AppIcon name={isRtl ? 'ui.back' : 'ui.forward'} size="xs" className="fenzo-btn-arrow" />
            </MagneticButton>

            <MagneticButton
              type="button"
              variant="custom"
              magneticStrength="medium"
              onClick={onOpenMoods}
              className="fenzo-btn fenzo-btn-secondary fenzo-btn-on-dark min-h-[48px] px-5 py-3 text-sm"
            >
              <span>{copy.secondaryCta}</span>
              <AppIcon name="ui.arrowDown" size="xs" />
            </MagneticButton>

            <MagneticButton
              type="button"
              variant="custom"
              magneticStrength="medium"
              onClick={onOpenTasteSetup}
              className="fenzo-btn fenzo-btn-outline fenzo-btn-on-dark min-h-[48px] px-4 py-3 text-sm font-medium whitespace-nowrap shrink-0"
            >
              <AppIcon name="ui.filter" size="xs" className="text-[#2D6200] dark:text-[#70E000]" />
              <span>{copy.tasteSetupCta}</span>
            </MagneticButton>
          </div>

          <p className="mt-6 text-xs text-[#555E58] dark:text-[#9D9FA8] flex flex-wrap items-center gap-2">
            <span>{copy.prototypeNote}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular text-[#2D6200] dark:text-[#70E000]">{signalCount} signals active</span>
          </p>
        </motion.div>
      </div>
    </section>
  );
};
