import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowDown, ArrowLeft, ArrowRight, Crown, ShieldCheck } from 'lucide-react';
import { isRtlLanguage, Language } from '../../types/streaming';
import { UI_COPY } from '../../i18n/translations';
import { FenzoWordmark } from '../FenzoWordmark';
import { MediaImage } from '../MediaImage';
import { MagneticButton } from '../ui/MagneticButton';

interface PremiumHeroProps {
  language: Language;
  onExplorePlans: () => void;
  onDiscoverBenefits: () => void;
}

export const PremiumHero: React.FC<PremiumHeroProps> = ({
  language,
  onExplorePlans,
  onDiscoverBenefits,
}) => {
  const copy = UI_COPY[language].premiumPage;
  const isRtl = isRtlLanguage(language);
  const prefersReducedMotion = useReducedMotion();
  const DirectionalArrow = isRtl ? ArrowLeft : ArrowRight;

  return (
    <section
      aria-labelledby="fenzo-premium-hero-heading"
      className="relative overflow-hidden border-b border-[#9D9FA8]/20 bg-[#101114]"
    >
      {/* Curated Cinema Backdrop with Measured Electric Noir Scrims */}
      <div aria-hidden="true" className="absolute inset-0">
        <MediaImage
          src="/images/movies/interstellar-backdrop.jpg"
          alt=""
          loading="eager"
          className="h-full w-full opacity-35 scale-[1.03]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#101114]/82 via-[#191A1F]/88 to-[#101114]" />
        <div
          className={`absolute inset-0 ${
            isRtl
              ? 'bg-gradient-to-l from-[#101114] via-[#191A1F]/85 to-transparent'
              : 'bg-gradient-to-r from-[#101114] via-[#191A1F]/85 to-transparent'
          }`}
        />

        {/* Subtle Architectural Electric Blue & Neon Lime Glow */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none absolute -top-28 end-[8%] h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(112,224,0,0.14)_0%,rgba(157,159,168,0.22)_48%,transparent_72%)] blur-2xl"
        />
        <div className="pointer-events-none absolute -bottom-36 start-[6%] h-[360px] w-[360px] rounded-full bg-[radial-gradient(circle,rgba(157,159,168,0.28)_0%,transparent_70%)] blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 pt-10 pb-14 sm:pt-14 sm:pb-20 lg:pt-20 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Primary Editorial Column */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            {/* Brand Lockup + Tagline (Unboxed Editorial Hierarchy) */}
            <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm font-medium text-[#9D9FA8]">
              <FenzoWordmark variant="mark" size="md" />
              <span aria-hidden="true" className="text-[#C4C8D0]">
                /
              </span>
              <span className="font-semibold tracking-[0.18em] uppercase text-[#70E000]">
                {copy.brandName}
              </span>
              <span aria-hidden="true" className="text-[#9D9FA8]/50">
                ·
              </span>
              <span className="text-[#F5F5F7]/80">{copy.tagline}</span>
            </div>

            <h1
              id="fenzo-premium-hero-heading"
              className="mt-6 text-3xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight leading-[1.08] text-[#F5F5F7]"
            >
              {copy.heroHeadline}
            </h1>

            <p className="mt-5 max-w-2xl text-base sm:text-lg text-[#9D9FA8] leading-relaxed">
              {copy.heroSubtitle}
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <MagneticButton
                variant="custom"
                magneticStrength="strong"
                onClick={onExplorePlans}
                className="fenzo-btn fenzo-btn-primary min-h-[52px] px-6 py-3 gap-2.5 text-sm sm:text-base rounded-[14px]"
              >
                <Crown className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{copy.explorePlansCta}</span>
                <DirectionalArrow className="fenzo-btn-arrow h-4 w-4 shrink-0" aria-hidden="true" />
              </MagneticButton>

              <MagneticButton
                variant="custom"
                magneticStrength="medium"
                onClick={onDiscoverBenefits}
                className="fenzo-btn fenzo-btn-secondary fenzo-btn-on-dark min-h-[52px] px-5 py-3 text-sm sm:text-base rounded-[14px]"
              >
                <span>{copy.discoverBenefitsCta}</span>
                <ArrowDown className="h-4 w-4 shrink-0" aria-hidden="true" />
              </MagneticButton>
            </div>

            {/* Quiet Unboxed Cinema Capabilities Row */}
            <div className="mt-9 pt-6 border-t border-[#9D9FA8]/20 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-[#9D9FA8]">
              <span className="font-medium text-[#F5F5F7]">4K Dolby Vision & HDR</span>
              <span aria-hidden="true" className="text-[#C4C8D0]">
                ·
              </span>
              <span>EN / AR / FA Subtitles</span>
              <span aria-hidden="true" className="text-[#C4C8D0]">
                ·
              </span>
              <span>Up to 4 Concurrent Screens</span>
            </div>
          </motion.div>

          {/* Luxury Membership Pass Emblem */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <div className="relative mx-auto max-w-md rounded-3xl bg-gradient-to-br from-[#3E414A]/24 via-[#191A1F] to-[#101114] p-6 sm:p-8 ring-1 ring-[#9D9FA8]/40 shadow-[0_28px_72px_-20px_rgba(16,17,20,0.96),0_0_44px_-16px_rgba(157,159,168,0.34)] overflow-hidden">
              {/* Top Specular Edge */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#70E000]/75 to-transparent"
              />
              {/* Subtle Neon Lime Light Sweep */}
              {!prefersReducedMotion && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 overflow-hidden"
                >
                  <motion.div
                    initial={{ x: '-130%', opacity: 0 }}
                    animate={{ x: '160%', opacity: [0, 0.24, 0] }}
                    transition={{
                      duration: 2.8,
                      repeat: Infinity,
                      repeatDelay: 4.5,
                      ease: 'easeInOut',
                    }}
                    className="h-full w-1/3 skew-x-[-20deg] bg-gradient-to-r from-transparent via-[#70E000]/20 to-transparent"
                  />
                </div>
              )}

              <div className="relative flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#101114]/90 ring-1 ring-[#9D9FA8]/55 shadow-[0_8px_24px_-8px_rgba(157,159,168,0.45)]">
                    <FenzoWordmark variant="icon" size="md" />
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#70E000]">
                      {copy.heroKicker}
                    </p>
                    <p className="mt-0.5 text-lg font-bold text-[#F5F5F7]">{copy.brandName}</p>
                  </div>
                </div>
                <Crown className="h-6 w-6 text-[#70E000] shrink-0" aria-hidden="true" />
              </div>

              <div className="relative mt-7 aspect-[16/9] overflow-hidden rounded-2xl bg-[#101114] ring-1 ring-[#9D9FA8]/25">
                <MediaImage
                  src="/images/movies/dune-part-two-backdrop.jpg"
                  alt="FENZO Cinema Showcase"
                  className="h-full w-full"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#101114]/95 via-[#101114]/25 to-transparent" />
                <div className="absolute inset-x-4 bottom-3.5 flex items-end justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-[#70E000]">{copy.tagline}</p>
                    <p className="mt-0.5 text-sm font-bold text-[#F5F5F7]">
                      4K Dolby Vision · HDR10+
                    </p>
                  </div>
                  <ShieldCheck className="h-5 w-5 text-[#C4C8D0] shrink-0" aria-hidden="true" />
                </div>
              </div>

              <div className="relative mt-5 flex items-center justify-between text-xs text-[#9D9FA8]">
                <span>Monthly · Six Months · Yearly</span>
                <span className="font-semibold text-[#70E000]">FENZO Pass</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
