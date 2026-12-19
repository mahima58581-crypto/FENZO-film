import React from 'react';
import { AppIcon, FenzoIconName } from '../icons';
import { TRUST_POLICIES } from '../../data/subscription';
import { isRtlLanguage, Language, tText } from '../../types/streaming';
import { UI_COPY } from '../../i18n/translations';
import { FenzoWordmark } from '../FenzoWordmark';
import { MagneticButton } from '../ui/MagneticButton';

interface SubscriptionFooterProps {
  language: Language;
  onGetPremium: () => void;
}

const TRUST_ICONS: FenzoIconName[] = ['sub.renewal', 'ui.slash', 'sub.wallet', 'sub.shield'];

export const SubscriptionFooter: React.FC<SubscriptionFooterProps> = ({
  language,
  onGetPremium,
}) => {
  const copy = UI_COPY[language].premiumPage;
  const isRtl = isRtlLanguage(language);

  return (
    <>
      {/* 09 — Trust & Transparency Section */}
      <section
        aria-labelledby="trust-transparency-heading"
        className="py-14 sm:py-20 bg-[#F4F6F5] dark:bg-[#101114] border-t border-[#9D9FA8]/20"
      >
        <div className="fenzo-shell">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#2D6200] dark:text-[#70E000]">
              {copy.trustKicker}
            </p>
            <h2
              id="trust-transparency-heading"
              className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#141815] dark:text-[#F5F5F7]"
            >
              {copy.trustTitle}
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-[#555E58] dark:text-[#9D9FA8] leading-relaxed">
              {copy.trustSubtitle}
            </p>
          </div>

          <div className="mt-9 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {TRUST_POLICIES.map((policy, idx) => {
              const iconName = TRUST_ICONS[idx % TRUST_ICONS.length];
              return (
                <article
                  key={policy.id}
                  className="fenzo-surface rounded-2xl p-5 sm:p-6"
                >
                  <AppIcon name={iconName} size="md" className="text-[#3D4540] dark:text-[#C4C8D0]" />
                  <h3 className="mt-4 text-sm sm:text-base font-bold text-[#141815] dark:text-[#F5F5F7]">
                    {tText(policy.title, language)}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-[#555E58] dark:text-[#9D9FA8] leading-relaxed">
                    {tText(policy.description, language)}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 11 — Final Cinematic CTA Section */}
      <section className="py-14 sm:py-20 bg-white/55 dark:bg-[#191A1F]/55 border-t border-[#9D9FA8]/20">
        <div className="fenzo-shell">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#3E414A]/24 via-white dark:via-[#191A1F] to-[#F4F6F5] dark:to-[#101114] px-6 py-12 sm:px-12 sm:py-16 text-center ring-1 ring-[#9D9FA8]/40 shadow-[0_28px_72px_-20px_rgba(16,17,20,0.95)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 inset-x-0 mx-auto h-64 w-96 rounded-full bg-[#3E414A]/24 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-[#70E000]/65 to-transparent"
            />

            <div className="relative mx-auto max-w-2xl">
              <div className="flex justify-center">
                <FenzoWordmark variant="mark" size="md" />
              </div>

              <h2
                className="mt-5 text-2xl sm:text-4xl font-extrabold tracking-tight text-[#141815] dark:text-[#F5F5F7]"
              >
                {copy.finalHeadline}
              </h2>

              <p className="mt-3 text-sm sm:text-base text-[#555E58] dark:text-[#9D9FA8] leading-relaxed">
                {copy.finalSubtitle}
              </p>

              <div className="mt-8 flex justify-center">
                <MagneticButton
                  variant="custom"
                  magneticStrength="strong"
                  onClick={onGetPremium}
                  className="fenzo-btn fenzo-btn-primary min-h-[52px] px-6 py-3 gap-2.5 text-sm sm:text-base rounded-[12px]"
                >
                  <AppIcon name="sub.premium" size="xs" className="shrink-0" />
                  <span>{copy.finalCta}</span>
                  <AppIcon name={isRtl ? 'ui.back' : 'ui.forward'} size="xs" className="fenzo-btn-arrow shrink-0" />
                </MagneticButton>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
