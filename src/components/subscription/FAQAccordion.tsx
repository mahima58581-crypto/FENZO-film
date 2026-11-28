import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronDown } from 'lucide-react';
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
      className="py-14 sm:py-20 bg-[#081A38]"
    >
      <div className="mx-auto max-w-[1040px] px-4 sm:px-6 lg:px-10">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#FFD000]">
            {copy.faqKicker}
          </p>
          <h2
            id="subscription-faq-heading"
            className="mt-2 text-2xl sm:text-4xl font-bold tracking-tight text-[#F8FAFC]"
            style={{ textWrap: 'balance' }}
          >
            {copy.faqTitle}
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#A9B6CA] leading-relaxed">
            {copy.faqSubtitle}
          </p>
        </div>

        <div className="mt-10 divide-y divide-[#12366A] rounded-3xl bg-[#050B16]/85 ring-1 ring-[#12366A] overflow-hidden">
          {SUBSCRIPTION_FAQS.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div key={faq.id} className="transition-colors">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${faq.id}`}
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                  className="w-full flex items-center justify-between gap-4 px-5 sm:px-7 py-5 text-start hover:bg-[#12366A]/25 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FFD000]"
                >
                  <span
                    className={`text-sm sm:text-base font-semibold transition-colors ${
                      isOpen ? 'text-[#FFD000]' : 'text-[#F8FAFC]'
                    }`}
                  >
                    {tText(faq.question, language)}
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-[#FFD000] transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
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
                      className="px-5 sm:px-7 pb-5 text-xs sm:text-sm text-[#A9B6CA] leading-relaxed"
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
