import React, { useState } from 'react';
import { AppIcon } from '../../../components/icons';
import { Language } from '../../../types/streaming';
import { SubscriptionHistoryItem } from '../models/membershipModel';
import { MEMBERSHIP_COPY } from '../utils/membershipCopy';
import { formatMembershipDate } from '../utils/membershipTiming';
import { MembershipSectionHeader, MembershipSectionReveal } from './shared/MembershipSectionReveal';

interface SubscriptionHistoryProps {
  history: SubscriptionHistoryItem[];
  language: Language;
  onDownloadReceipt?: (item: SubscriptionHistoryItem) => void;
}

type HistoryFilter = 'all' | 'completed' | 'active' | 'renewed';

const HISTORY_EYEBROW: Record<Language, { eyebrow: string; actionCol: string }> = {
  en: { eyebrow: 'FINANCIAL LEDGER', actionCol: 'Receipt' },
  fa: { eyebrow: 'دفتر مالی و فاکتورها', actionCol: 'فاکتور' },
  ar: { eyebrow: 'السجل المالي والفواتير', actionCol: 'الإيصال' },
};

export const SubscriptionHistory: React.FC<SubscriptionHistoryProps> = ({
  history,
  language,
  onDownloadReceipt,
}) => {
  const copy = MEMBERSHIP_COPY[language];
  const local = HISTORY_EYEBROW[language];
  const [filter, setFilter] = useState<HistoryFilter>('all');

  const filteredItems = history.filter((item) => {
    if (filter === 'completed') return item.paymentStatus === 'completed';
    if (filter === 'active') {
      const expiresMs = Date.parse(item.expiresAt);
      return expiresMs > Date.now();
    }
    if (filter === 'renewed') return item.autoRenew;
    return true;
  });

  const filterButtons: { id: HistoryFilter; label: string }[] = [
    { id: 'all', label: copy.filterAll },
    { id: 'completed', label: copy.filterCompleted },
    { id: 'active', label: copy.filterActive },
    { id: 'renewed', label: copy.filterRenewed },
  ];

  return (
    <MembershipSectionReveal>
      <section aria-labelledby="subscription-history-heading" className="space-y-6">
        <MembershipSectionHeader
          id="subscription-history-heading"
          eyebrow={local.eyebrow}
          title={copy.historyHeading}
          subtitle={copy.historySubtitle}
          action={
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F4F6F5] dark:bg-[#0B0D0E] border border-[#111412]/[0.08] dark:border-white/[0.08] overflow-x-auto no-scrollbar">
              {filterButtons.map((btn) => (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => setFilter(btn.id)}
                  className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    filter === btn.id
                      ? 'bg-[#ECEFED] dark:bg-[#202527] text-[#2D6200] dark:text-[#70E000] border border-[#70E000]/35'
                      : 'text-[#555E58] dark:text-[#92999A] hover:text-[#141815] dark:hover:text-[#F5F7F5]'
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          }
        />

        {filteredItems.length === 0 ? (
          <div className="fenzo-mc-surface rounded-2xl p-12 text-center space-y-3">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F4F6F5] dark:bg-[#0B0D0E] border border-[#70E000]/30 text-[#2D6200] dark:text-[#70E000]">
              <AppIcon name="sub.history" size="xl" />
            </div>
            <h4 className="text-base font-bold text-[#141815] dark:text-[#F5F7F5]">{copy.noHistoryTitle}</h4>
            <p className="text-xs sm:text-sm text-[#555E58] dark:text-[#92999A] max-w-sm mx-auto">
              {copy.noHistoryDesc}
            </p>
          </div>
        ) : (
          <div className="fenzo-mc-surface-elevated overflow-hidden rounded-[22px]">
            <div className="overflow-x-auto">
              <table className="w-full text-start text-xs sm:text-sm">
                <thead className="bg-[#F4F6F5]/90 dark:bg-[#0B0D0E]/90 text-[11px] font-semibold uppercase tracking-wider text-[#555E58] dark:text-[#92999A] border-b border-[#111412]/[0.08] dark:border-white/[0.08]">
                  <tr>
                    <th scope="col" className="px-5 py-3.5 text-start font-semibold">
                      {copy.invoiceCol}
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-start font-semibold">
                      {copy.planCol}
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-start font-semibold">
                      {copy.dateCol}
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-start font-semibold">
                      {copy.periodCol}
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-start font-semibold">
                      {copy.amountCol}
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-start font-semibold">
                      {copy.statusCol}
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-end font-semibold">
                      {local.actionCol}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#111412]/[0.06] dark:divide-white/[0.06]">
                  {filteredItems.map((item) => {
                    const isCurrent = Date.parse(item.expiresAt) > Date.now();
                    const isCompleted = item.paymentStatus === 'completed';

                    return (
                      <tr
                        key={item.id}
                        className="hover:bg-[#ECEFED]/45 dark:hover:bg-[#202527]/45 transition-colors"
                      >
                        <td className="px-5 py-4 font-mono-tabular font-bold text-[#141815] dark:text-[#F5F7F5] whitespace-nowrap">
                          <div className="flex items-center gap-2.5">
                            <AppIcon name="ui.document" size="xs" tone="active" className="shrink-0" />
                            <span dir="ltr">{item.invoiceNumber}</span>
                          </div>
                        </td>

                        <td className="px-5 py-4 whitespace-nowrap">
                          <div className="font-semibold text-[#141815] dark:text-[#F5F7F5]">{item.planName}</div>
                          <div className="text-[11px] text-[#555E58] dark:text-[#92999A] mt-0.5">{item.paymentMethod}</div>
                        </td>

                        <td className="px-5 py-4 text-[#555E58] dark:text-[#92999A] whitespace-nowrap font-mono-tabular">
                          {formatMembershipDate(item.purchaseDate, language)}
                        </td>

                        <td className="px-5 py-4 text-[#555E58] dark:text-[#92999A] whitespace-nowrap font-mono-tabular text-xs">
                          <span>{formatMembershipDate(item.startsAt, language)}</span>
                          <AppIcon name="ui.forward" size={12} className="mx-1.5 text-[#555E58]/60 dark:text-[#92999A]/60 rtl:rotate-180 inline-block align-middle" />
                          <span className={isCurrent ? 'text-[#2D6200] dark:text-[#70E000] font-semibold' : ''}>
                            {formatMembershipDate(item.expiresAt, language)}
                          </span>
                        </td>

                        <td className="px-5 py-4 font-mono-tabular font-bold text-[#141815] dark:text-[#F5F7F5] whitespace-nowrap">
                          <span dir="ltr">
                            ${item.amount.toFixed(2)} {item.currency}
                          </span>
                        </td>

                        <td className="px-5 py-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                              isCompleted ? 'text-[#2D6200] dark:text-[#70E000]' : 'text-[#555E58] dark:text-[#92999A]'
                            }`}
                          >
                            {isCompleted ? (
                              <AppIcon name="sub.confirm" size={14} />
                            ) : (
                              <AppIcon name="media.duration" size={14} />
                            )}
                            <span className="capitalize">{item.paymentStatus}</span>
                          </span>
                        </td>

                        <td className="px-5 py-4 text-end whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => onDownloadReceipt?.(item)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#F4F6F5] dark:bg-[#0B0D0E] border border-[#111412]/[0.1] dark:border-white/[0.1] px-3 py-1.5 text-xs font-medium text-[#141815] dark:text-[#F5F7F5] hover:border-[#70E000]/55 hover:text-[#2D6200] dark:hover:text-[#70E000] transition-colors cursor-pointer"
                          >
                            <AppIcon name="ui.download" size={14} />
                            <span>{copy.downloadReceipt}</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </MembershipSectionReveal>
  );
};
