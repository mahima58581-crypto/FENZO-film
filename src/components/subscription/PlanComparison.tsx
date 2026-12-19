import React from 'react';
import { AppIcon } from '../icons';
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
      className="py-14 sm:py-20 bg-[#F4F6F5] dark:bg-[#101114] border-y border-[#9D9FA8]/20"
    >
      <div className="fenzo-shell">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#2D6200] dark:text-[#70E000]">
            {copy.comparisonKicker}
          </p>
          <h2
            id="plan-comparison-heading"
            className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#141815] dark:text-[#F5F5F7]"
          >
            {copy.comparisonTitle}
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-[#555E58] dark:text-[#9D9FA8] leading-relaxed">
            {copy.comparisonSubtitle}
          </p>
        </div>

        {/* Desktop & Tablet Comparison Table */}
        <div className="mt-9 hidden md:block overflow-hidden rounded-3xl bg-white/88 dark:bg-[#191A1F]/88 ring-1 ring-[#9D9FA8]/20 shadow-[0_24px_60px_-24px_rgba(16,17,20,0.95)]">
          <table className="w-full text-start border-collapse">
            <thead>
              <tr className="border-b border-[#9D9FA8]/20">
                <th
                  scope="col"
                  className="py-5 px-6 text-start text-xs font-semibold uppercase tracking-[0.14em] text-[#555E58] dark:text-[#9D9FA8] w-[34%]"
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
                        isAnnual ? 'bg-[#3E414A]/20' : ''
                      }`}
                    >
                      <div className="flex flex-col gap-1">
                        <span className={`text-xs font-semibold uppercase tracking-[0.12em] ${isAnnual ? 'text-[#2D6200] dark:text-[#70E000]' : 'text-[#3D4540] dark:text-[#C4C8D0]'}`}>
                          {tText(plan.title, language)}
                        </span>
                        <span className="text-lg font-bold text-[#141815] dark:text-[#F5F5F7] font-mono-tabular">
                          {formatConfiguredPrice(plan.configuredPrice, plan.currency, language)}
                        </span>
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#9D9FA8]/16">
              {COMPARISON_FEATURES.map((row) => (
                <tr key={row.id} className="hover:bg-[#3E414A]/12 transition-colors">
                  <th
                    scope="row"
                    className="py-4 px-6 text-start text-sm font-medium text-[#141815] dark:text-[#F5F5F7]"
                  >
                    {tText(row.label, language)}
                  </th>
                  {SUBSCRIPTION_PLANS.map((plan) => {
                    const val = row.values[plan.id];
                    const isAnnual = plan.tierVariant === 'annual';
                    return (
                      <td
                        key={`${row.id}-${plan.id}`}
                        className={`py-4 px-6 text-sm text-[#555E58] dark:text-[#9D9FA8] font-mono-tabular ${
                          isAnnual ? 'bg-[#3E414A]/14 text-[#141815] dark:text-[#F5F5F7]' : ''
                        }`}
                      >
                        {typeof val === 'boolean' ? (
                          <span className="inline-flex items-center gap-2 text-[#2D6200] dark:text-[#70E000] font-sans font-medium">
                            <AppIcon name="ui.check" size="xs" className="shrink-0" />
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
                      className={`py-5 px-6 ${isAnnual ? 'bg-[#3E414A]/14' : ''}`}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectPlan(plan)}
                        className={`fenzo-btn min-h-[42px] px-4 py-2 text-xs ${
                          isAnnual
                            ? 'fenzo-btn-primary'
                            : 'fenzo-btn-secondary fenzo-btn-on-dark'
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
                  ? 'bg-white dark:bg-[#191A1F] ring-[#70E000]/80'
                  : 'bg-white/85 dark:bg-[#191A1F]/85 ring-[#9D9FA8]/20'
              }`}
            >
              <div className="flex items-baseline justify-between gap-3 pb-3 border-b border-[#9D9FA8]/20">
                <h3 className="text-base font-bold text-[#141815] dark:text-[#F5F5F7]">{tText(plan.title, language)}</h3>
                <span className={`text-base font-bold font-mono-tabular ${plan.tierVariant === 'annual' ? 'text-[#2D6200] dark:text-[#70E000]' : 'text-[#3D4540] dark:text-[#C4C8D0]'}`}>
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
                      <dt className="text-[#555E58] dark:text-[#9D9FA8]">{tText(row.label, language)}</dt>
                      <dd className="text-[#141815] dark:text-[#F5F5F7] font-medium text-end">
                        {typeof val === 'boolean' ? (
                          <span className="inline-flex items-center gap-1 text-[#2D6200] dark:text-[#70E000]">
                            <AppIcon name="ui.check" size={14} />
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
