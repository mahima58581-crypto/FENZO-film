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
      className="py-14 sm:py-20 bg-[#081A38] scroll-mt-24"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#FFD000]">
            {copy.benefitsKicker}
          </p>
          <h2
            id="premium-benefits-heading"
            className="mt-2 text-2xl sm:text-4xl font-bold tracking-tight text-[#F8FAFC]"
            style={{ textWrap: 'balance' }}
          >
            {copy.benefitsTitle}
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#A9B6CA] leading-relaxed">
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
                className={`group relative overflow-hidden rounded-3xl bg-[#050B16] ring-1 ring-[#12366A] hover:ring-[#FFD000]/55 transition-colors flex flex-col justify-end ${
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
                  className="absolute inset-0 bg-gradient-to-t from-[#050B16] via-[#081A38]/82 to-[#081A38]/35"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#FFD000]/35 to-transparent"
                />

                <div className="relative p-6 sm:p-7">
                  <div className="flex items-center gap-2.5 text-xs font-semibold text-[#FFD000]">
                    <span className="font-mono-tabular">{benefit.indexLabel}.</span>
                    <span aria-hidden="true" className="text-[#FFD000]/45">
                      /
                    </span>
                    <span className="text-[#FFEB38]">{tText(benefit.accentSpec, language)}</span>
                  </div>

                  <h3 className="mt-2.5 text-lg sm:text-xl font-bold tracking-tight text-[#F8FAFC]">
                    {tText(benefit.title, language)}
                  </h3>

                  <p className="mt-2 text-xs sm:text-sm text-[#A9B6CA] leading-relaxed">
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
