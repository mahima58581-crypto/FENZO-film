import React from 'react';
import { Check } from 'lucide-react';
import {
  COMPARISON_FEATURES,
  formatConfiguredPrice,
  SUBSCRIPTION_PLANS,
  SubscriptionPlanConfig,
} from '../../data/subscription';
import { Language, tText } from '../../types/streaming';
import { UI_COPY } from '../../i18n/translations';

interface PlanComparisonProps {
  language: Language;
  onSelectPlan: (plan: SubscriptionPlanConfig) => void;
}

export const PlanComparison: React.FC<PlanComparisonProps> = ({ language, onSelectPlan }) => {
  const copy = UI_COPY[language].premiumPage;

  return (
    <section
      aria-labelledby="plan-comparison-heading"
      className="py-14 sm:py-20 bg-[#050B16] border-y border-[#12366A]/70"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#FFD000]">
            {copy.comparisonKicker}
          </p>
          <h2
            id="plan-comparison-heading"
            className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#F8FAFC]"
            style={{ textWrap: 'balance' }}
          >
            {copy.comparisonTitle}
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-[#A9B6CA] leading-relaxed">
            {copy.comparisonSubtitle}
          </p>
        </div>

        {/* Desktop & Tablet Comparison Table */}
        <div className="mt-9 hidden md:block overflow-hidden rounded-3xl bg-[#081A38]/80 ring-1 ring-[#12366A] shadow-[0_24px_60px_-24px_rgba(5,11,22,0.95)]">
          <table className="w-full text-start border-collapse">
            <thead>
              <tr className="border-b border-[#12366A]">
                <th
                  scope="col"
                  className="py-5 px-6 text-start text-xs font-semibold uppercase tracking-[0.14em] text-[#A9B6CA] w-[34%]"
                >
                  {copy.comparisonFeatureHeader}
                </th>
                {SUBSCRIPTION_PLANS.map((plan) => {
                  const isAnnual = plan.tierVariant === 'annual';
                  return (
                    <th
                      key={plan.id}
                      scope="col"
                      className={`py-5 px-6 text-start ${
                        isAnnual ? 'bg-[#12366A]/45' : ''
                      }`}
                    >
                      <div className="flex flex-col gap-1">
                        <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#FFD000]">
                          {tText(plan.title, language)}
                        </span>
                        <span className="text-lg font-bold text-[#F8FAFC] font-mono-tabular">
                          {formatConfiguredPrice(plan.configuredPrice, plan.currency, language)}
                        </span>
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#12366A]/65">
              {COMPARISON_FEATURES.map((row) => (
                <tr key={row.id} className="hover:bg-[#12366A]/20 transition-colors">
                  <th
                    scope="row"
                    className="py-4 px-6 text-start text-sm font-medium text-[#F8FAFC]"
                  >
                    {tText(row.label, language)}
                  </th>
                  {SUBSCRIPTION_PLANS.map((plan) => {
                    const val = row.values[plan.id];
                    const isAnnual = plan.tierVariant === 'annual';
                    return (
                      <td
                        key={`${row.id}-${plan.id}`}
                        className={`py-4 px-6 text-sm text-[#A9B6CA] font-mono-tabular ${
                          isAnnual ? 'bg-[#12366A]/30 text-[#F8FAFC]' : ''
                        }`}
                      >
                        {typeof val === 'boolean' ? (
                          <span className="inline-flex items-center gap-2 text-[#FFD000] font-sans font-medium">
                            <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>{copy.includedText}</span>
                          </span>
                        ) : (
                          <span className="font-sans">{tText(val, language)}</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
              <tr>
                <td className="py-5 px-6" />
                {SUBSCRIPTION_PLANS.map((plan) => {
                  const isAnnual = plan.tierVariant === 'annual';
                  return (
                    <td
                      key={`cta-${plan.id}`}
                      className={`py-5 px-6 ${isAnnual ? 'bg-[#12366A]/30' : ''}`}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectPlan(plan)}
                        className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                          isAnnual
                            ? 'bg-[#FFD000] hover:bg-[#FFEB38] text-[#081A38]'
                            : 'bg-[#12366A] hover:bg-[#FFD000] text-[#F8FAFC] hover:text-[#081A38] ring-1 ring-[#FFD000]/30'
                        }`}
                      >
                        {copy.selectPlanCta}
                      </button>
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>

        {/* Mobile Stacked Comparison Cards */}
        <div className="mt-8 grid grid-cols-1 gap-4 md:hidden">
          {SUBSCRIPTION_PLANS.map((plan) => (
            <div
              key={plan.id}
              className={`rounded-2xl p-5 ring-1 ${
                plan.tierVariant === 'annual'
                  ? 'bg-[#12366A]/45 ring-[#FFD000]/75'
                  : 'bg-[#081A38]/85 ring-[#12366A]'
              }`}
            >
              <div className="flex items-baseline justify-between gap-3 pb-3 border-b border-[#12366A]">
                <h3 className="text-base font-bold text-[#F8FAFC]">{tText(plan.title, language)}</h3>
                <span className="text-base font-bold text-[#FFD000] font-mono-tabular">
                  {formatConfiguredPrice(plan.configuredPrice, plan.currency, language)}
                </span>
              </div>
              <dl className="mt-3 space-y-2.5">
                {COMPARISON_FEATURES.map((row) => {
                  const val = row.values[plan.id];
                  return (
                    <div
                      key={`${plan.id}-${row.id}`}
                      className="flex items-center justify-between gap-4 text-xs"
                    >
                      <dt className="text-[#A9B6CA]">{tText(row.label, language)}</dt>
                      <dd className="text-[#F8FAFC] font-medium text-end">
                        {typeof val === 'boolean' ? (
                          <span className="inline-flex items-center gap-1 text-[#FFD000]">
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{copy.includedText}</span>
                          </span>
                        ) : (
                          tText(val, language)
                        )}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
