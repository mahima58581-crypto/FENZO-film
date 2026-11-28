import React from 'react';
import { ArrowLeft, ArrowRight, RefreshCw, ShieldCheck, Slash, WalletCards } from 'lucide-react';
import { TRUST_POLICIES } from '../../data/subscription';
import { isRtlLanguage, Language, tText } from '../../types/streaming';
import { UI_COPY } from '../../i18n/translations';
import { FenzoWordmark } from '../FenzoWordmark';

interface SubscriptionFooterProps {
  language: Language;
  onGetPremium: () => void;
}

const TRUST_ICONS = [RefreshCw, Slash, WalletCards, ShieldCheck];

export const SubscriptionFooter: React.FC<SubscriptionFooterProps> = ({
  language,
  onGetPremium,
}) => {
  const copy = UI_COPY[language].premiumPage;
  const isRtl = isRtlLanguage(language);
  const DirectionalArrow = isRtl ? ArrowLeft : ArrowRight;

  return (
    <>
      {/* 09 — Trust & Transparency Section */}
      <section
        aria-labelledby="trust-transparency-heading"
        className="py-14 sm:py-20 bg-[#050B16] border-t border-[#12366A]/75"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#FFD000]">
              {copy.trustKicker}
            </p>
            <h2
              id="trust-transparency-heading"
              className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#F8FAFC]"
              style={{ textWrap: 'balance' }}
            >
              {copy.trustTitle}
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-[#A9B6CA] leading-relaxed">
              {copy.trustSubtitle}
            </p>
          </div>

          <div className="mt-9 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {TRUST_POLICIES.map((policy, idx) => {
              const Icon = TRUST_ICONS[idx % TRUST_ICONS.length];
              return (
                <article
                  key={policy.id}
                  className="rounded-2xl bg-[#081A38]/80 p-5 sm:p-6 ring-1 ring-[#12366A]"
                >
                  <Icon className="h-5 w-5 text-[#FFD000]" aria-hidden="true" />
                  <h3 className="mt-4 text-sm sm:text-base font-bold text-[#F8FAFC]">
                    {tText(policy.title, language)}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-[#A9B6CA] leading-relaxed">
                    {tText(policy.description, language)}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 11 — Final Cinematic CTA Section */}
      <section className="py-14 sm:py-20 bg-[#081A38] border-t border-[#12366A]/70">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#12366A] via-[#081A38] to-[#050B16] px-6 py-12 sm:px-12 sm:py-16 text-center ring-1 ring-[#FFD000]/35 shadow-[0_28px_72px_-20px_rgba(5,11,22,0.95)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 start-1/2 -translate-x-1/2 h-64 w-96 rounded-full bg-[#FFD000]/16 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-[#FFEB38]/70 to-transparent"
            />

            <div className="relative mx-auto max-w-2xl">
              <div className="flex justify-center">
                <FenzoWordmark variant="mark" size="md" />
              </div>

              <h2
                className="mt-5 text-2xl sm:text-4xl font-bold tracking-tight text-[#F8FAFC]"
                style={{ textWrap: 'balance' }}
              >
                {copy.finalHeadline}
              </h2>

              <p className="mt-3 text-sm sm:text-base text-[#A9B6CA] leading-relaxed">
                {copy.finalSubtitle}
              </p>

              <div className="mt-8 flex justify-center">
                <button
                  type="button"
                  onClick={onGetPremium}
                  className="group inline-flex items-center justify-center gap-2.5 min-h-[50px] px-8 py-3 rounded-xl bg-gradient-to-r from-[#FFD000] via-[#FFEB38] to-[#FFD000] hover:brightness-105 active:scale-[0.98] text-sm sm:text-base font-bold text-[#081A38] shadow-[0_14px_34px_-8px_rgba(255,208,0,0.58)] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8FAFC]"
                >
                  <span>{copy.finalCta}</span>
                  <DirectionalArrow className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
