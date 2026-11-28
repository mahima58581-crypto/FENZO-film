import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowDown, ArrowLeft, ArrowRight, Crown, ShieldCheck } from 'lucide-react';
import { isRtlLanguage, Language } from '../../types/streaming';
import { UI_COPY } from '../../i18n/translations';
import { FenzoWordmark } from '../FenzoWordmark';
import { MediaImage } from '../MediaImage';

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
      className="relative overflow-hidden border-b border-[#12366A]/80 bg-[#050B16]"
    >
      {/* Curated Cinema Backdrop with Measured Midnight Navy Scrims */}
      <div aria-hidden="true" className="absolute inset-0">
        <MediaImage
          src="/images/movies/interstellar-backdrop.jpg"
          alt=""
          loading="eager"
          className="h-full w-full opacity-35 scale-[1.03]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#050B16]/80 via-[#081A38]/88 to-[#050B16]" />
        <div
          className={`absolute inset-0 ${
            isRtl
              ? 'bg-gradient-to-l from-[#050B16] via-[#081A38]/85 to-transparent'
              : 'bg-gradient-to-r from-[#050B16] via-[#081A38]/85 to-transparent'
          }`}
        />

        {/* Subtle Architectural Electric-Yellow & Royal-Navy Lighting */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none absolute -top-28 end-[8%] h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(255,208,0,0.18)_0%,rgba(18,54,106,0.12)_48%,transparent_72%)] blur-2xl"
        />
        <div className="pointer-events-none absolute -bottom-36 start-[6%] h-[360px] w-[360px] rounded-full bg-[radial-gradient(circle,rgba(18,54,106,0.45)_0%,transparent_70%)] blur-3xl" />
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
            <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm font-medium text-[#A9B6CA]">
              <FenzoWordmark variant="mark" size="md" />
              <span aria-hidden="true" className="text-[#FFD000]/50">
                /
              </span>
              <span className="font-semibold tracking-[0.18em] uppercase text-[#FFD000]">
                {copy.brandName}
              </span>
              <span aria-hidden="true" className="text-[#A9B6CA]/40">
                ·
              </span>
              <span className="text-[#A9B6CA]">{copy.tagline}</span>
            </div>

            <h1
              id="fenzo-premium-hero-heading"
              className="mt-6 text-3xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight leading-[1.08] text-[#F8FAFC]"
              style={{ textWrap: 'balance' }}
            >
              {copy.heroHeadline}
            </h1>

            <p className="mt-5 max-w-2xl text-base sm:text-lg text-[#A9B6CA] leading-relaxed">
              {copy.heroSubtitle}
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={onExplorePlans}
                className="group relative inline-flex items-center justify-center gap-2.5 min-h-[50px] px-7 py-3 rounded-xl overflow-hidden bg-gradient-to-r from-[#FFD000] via-[#FFEB38] to-[#FFD000] hover:brightness-105 active:scale-[0.98] text-sm sm:text-base font-bold text-[#081A38] shadow-[0_14px_34px_-8px_rgba(255,208,0,0.55)] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8FAFC]"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-3 top-0 h-px bg-white/70"
                />
                <span>{copy.explorePlansCta}</span>
                <DirectionalArrow className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
              </button>

              <button
                type="button"
                onClick={onDiscoverBenefits}
                className="inline-flex items-center justify-center gap-2 min-h-[50px] px-6 py-3 rounded-xl bg-[#081A38]/85 hover:bg-[#12366A] text-sm sm:text-base font-semibold text-[#F8FAFC] ring-1 ring-[#12366A] hover:ring-[#FFD000]/55 backdrop-blur-md transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD000]"
              >
                <span>{copy.discoverBenefitsCta}</span>
                <ArrowDown className="h-4 w-4 text-[#FFD000]" />
              </button>
            </div>

            {/* Quiet Unboxed Cinema Capabilities Row */}
            <div className="mt-9 pt-6 border-t border-[#12366A]/70 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-[#A9B6CA]">
              <span className="font-medium text-[#F8FAFC]">4K Dolby Vision & HDR</span>
              <span aria-hidden="true" className="text-[#FFD000]/60">
                ·
              </span>
              <span>EN / AR / FA Subtitles</span>
              <span aria-hidden="true" className="text-[#FFD000]/60">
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
            <div className="relative mx-auto max-w-md rounded-3xl bg-gradient-to-br from-[#12366A]/90 via-[#081A38] to-[#050B16] p-6 sm:p-8 ring-1 ring-[#FFD000]/35 shadow-[0_28px_72px_-20px_rgba(5,11,22,0.96),0_0_40px_-18px_rgba(255,208,0,0.3)] overflow-hidden">
              {/* Top Specular Edge */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#FFEB38]/75 to-transparent"
              />
              {/* Subtle Gold Light Sweep */}
              {!prefersReducedMotion && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 overflow-hidden"
                >
                  <motion.div
                    initial={{ x: '-130%', opacity: 0 }}
                    animate={{ x: '160%', opacity: [0, 0.28, 0] }}
                    transition={{
                      duration: 2.8,
                      repeat: Infinity,
                      repeatDelay: 4.5,
                      ease: 'easeInOut',
                    }}
                    className="h-full w-1/3 skew-x-[-20deg] bg-gradient-to-r from-transparent via-[#FFEB38]/30 to-transparent"
                  />
                </div>
              )}

              <div className="relative flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#050B16]/90 ring-1 ring-[#FFD000]/45 shadow-[0_8px_24px_-8px_rgba(255,208,0,0.45)]">
                    <FenzoWordmark variant="icon" size="md" />
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#FFD000]">
                      {copy.heroKicker}
                    </p>
                    <p className="mt-0.5 text-lg font-bold text-[#F8FAFC]">{copy.brandName}</p>
                  </div>
                </div>
                <Crown className="h-6 w-6 text-[#FFD000] shrink-0" aria-hidden="true" />
              </div>

              <div className="relative mt-7 aspect-[16/9] overflow-hidden rounded-2xl bg-[#050B16] ring-1 ring-[#12366A]">
                <MediaImage
                  src="/images/movies/dune-part-two-backdrop.jpg"
                  alt="FENZO Cinema Showcase"
                  className="h-full w-full"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050B16]/95 via-[#050B16]/25 to-transparent" />
                <div className="absolute inset-x-4 bottom-3.5 flex items-end justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-[#FFD000]">{copy.tagline}</p>
                    <p className="mt-0.5 text-sm font-bold text-[#F8FAFC]">
                      4K Dolby Vision · HDR10+
                    </p>
                  </div>
                  <ShieldCheck className="h-5 w-5 text-[#FFD000] shrink-0" aria-hidden="true" />
                </div>
              </div>

              <div className="relative mt-5 flex items-center justify-between text-xs text-[#A9B6CA]">
                <span>Monthly · Six Months · Yearly</span>
                <span className="font-semibold text-[#FFEB38]">FENZO Pass</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
