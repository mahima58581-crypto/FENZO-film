import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { PREMIUM_BENEFITS } from '../../data/subscription';
import { Language, tText } from '../../types/streaming';
import { UI_COPY } from '../../i18n/translations';
import { MediaImage } from '../MediaImage';

interface PremiumBenefitsProps {
  language: Language;
}

export const PremiumBenefits: React.FC<PremiumBenefitsProps> = ({ language }) => {
  const copy = UI_COPY[language].premiumPage;
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="premium-benefits"
      aria-labelledby="premium-benefits-heading"
      className="py-14 sm:py-20 bg-white/55 dark:bg-[#191A1F]/55 scroll-mt-24"
    >
      <div className="fenzo-shell">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#2D6200] dark:text-[#70E000]">
            {copy.benefitsKicker}
          </p>
          <h2
            id="premium-benefits-heading"
            className="mt-2 text-2xl sm:text-4xl font-extrabold tracking-tight text-[#141815] dark:text-[#F5F5F7]"
          >
            {copy.benefitsTitle}
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#555E58] dark:text-[#9D9FA8] leading-relaxed">
            {copy.benefitsSubtitle}
          </p>
        </div>

        {/* Asymmetric Editorial Bento Grid (2 featured + 3 supporting cards) */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-6 gap-5 lg:gap-6">
          {PREMIUM_BENEFITS.map((benefit, idx) => {
            const isLarge = idx < 2;
            return (
              <motion.article
                key={benefit.id}
                whileHover={prefersReducedMotion ? undefined : { y: -3 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className={`group relative overflow-hidden rounded-3xl bg-[#F4F6F5] dark:bg-[#101114] ring-1 ring-[#9D9FA8]/20 hover:ring-[#9D9FA8]/75 transition-colors flex flex-col justify-end ${
                  isLarge
                    ? 'md:col-span-3 min-h-[280px] sm:min-h-[320px]'
                    : 'md:col-span-2 min-h-[250px] sm:min-h-[270px]'
                }`}
              >
                <MediaImage
                  src={benefit.artwork}
                  alt={tText(benefit.title, language)}
                  className="absolute inset-0 h-full w-full opacity-45 transition-transform duration-500 ease-out group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#101114] via-[#191A1F]/82 to-[#191A1F]/35"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#9D9FA8]/45 to-transparent"
                />

                <div className="relative p-6 sm:p-7">
                  <div className="flex items-center gap-2.5 text-xs font-semibold text-[#555E58] dark:text-[#9D9FA8]">
                    <span className="font-mono-tabular text-[#2D6200] dark:text-[#70E000]">{benefit.indexLabel}.</span>
                    <span aria-hidden="true" className="text-[#555E58]/50 dark:text-[#9D9FA8]/50">
                      /
                    </span>
                    <span className="text-[#141815] dark:text-[#F5F5F7]">{tText(benefit.accentSpec, language)}</span>
                  </div>

                  <h3 className="mt-2.5 text-lg sm:text-xl font-bold tracking-tight text-[#141815] dark:text-[#F5F5F7]">
                    {tText(benefit.title, language)}
                  </h3>

                  <p className="mt-2 text-xs sm:text-sm text-[#555E58] dark:text-[#9D9FA8] leading-relaxed">
                    {tText(benefit.description, language)}
                  </p>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
