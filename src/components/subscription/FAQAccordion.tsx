import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AppIcon } from '../icons';
import { SUBSCRIPTION_FAQS } from '../../data/subscription';
import { Language, tText } from '../../types/streaming';
import { UI_COPY } from '../../i18n/translations';

interface FAQAccordionProps {
  language: Language;
}

export const FAQAccordion: React.FC<FAQAccordionProps> = ({ language }) => {
  const copy = UI_COPY[language].premiumPage;
  const prefersReducedMotion = useReducedMotion();
  const [openId, setOpenId] = useState<string | null>(SUBSCRIPTION_FAQS[0]?.id ?? null);

  return (
    <section
      aria-labelledby="subscription-faq-heading"
      className="py-14 sm:py-20 bg-white/55 dark:bg-[#191A1F]/55"
    >
      <div className="mx-auto max-w-[1040px] px-4 sm:px-6 lg:px-10">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#2D6200] dark:text-[#70E000]">
            {copy.faqKicker}
          </p>
          <h2
            id="subscription-faq-heading"
            className="mt-2 text-2xl sm:text-4xl font-extrabold tracking-tight text-[#141815] dark:text-[#F5F5F7]"
          >
            {copy.faqTitle}
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#555E58] dark:text-[#9D9FA8] leading-relaxed">
            {copy.faqSubtitle}
          </p>
        </div>

        <div className="mt-10 divide-y divide-[#9D9FA8]/20 rounded-3xl bg-[#F4F6F5]/92 dark:bg-[#101114]/92 ring-1 ring-[#9D9FA8]/20 overflow-hidden">
          {SUBSCRIPTION_FAQS.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div key={faq.id} className="transition-colors">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${faq.id}`}
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                  className="w-full flex items-center justify-between gap-4 px-5 sm:px-7 py-5 text-start hover:bg-white/60 dark:hover:bg-[#191A1F]/60 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#9D9FA8]"
                >
                  <span
                    className={`text-sm sm:text-base font-semibold transition-colors ${
                      isOpen ? 'text-[#2D6200] dark:text-[#70E000]' : 'text-[#141815] dark:text-[#F5F5F7]'
                    }`}
                  >
                    {tText(faq.question, language)}
                  </span>
                  <AppIcon
                    name="ui.chevronDown"
                    size="md"
                    className={`shrink-0 text-[#555E58] dark:text-[#9D9FA8] transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#3D4540] dark:text-[#C4C8D0]' : ''
                    }`}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`faq-panel-${faq.id}`}
                      initial={prefersReducedMotion ? false : { opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                      className="px-5 sm:px-7 pb-5 text-xs sm:text-sm text-[#555E58] dark:text-[#9D9FA8] leading-relaxed"
                    >
                      {tText(faq.answer, language)}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
