import React, { useState } from 'react';
import { CheckCircle2, Clock, Download, FileText, Receipt } from 'lucide-react';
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
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0B0D0E] border border-white/[0.08] overflow-x-auto no-scrollbar">
              {filterButtons.map((btn) => (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => setFilter(btn.id)}
                  className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    filter === btn.id
                      ? 'bg-[#202527] text-[#70E000] border border-[#70E000]/35'
                      : 'text-[#92999A] hover:text-[#F5F7F5]'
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
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0B0D0E] border border-[#70E000]/30 text-[#70E000]">
              <Receipt className="h-6 w-6" aria-hidden="true" />
            </div>
            <h4 className="text-base font-bold text-[#F5F7F5]">{copy.noHistoryTitle}</h4>
            <p className="text-xs sm:text-sm text-[#92999A] max-w-sm mx-auto">
              {copy.noHistoryDesc}
            </p>
          </div>
        ) : (
          <div className="fenzo-mc-surface-elevated overflow-hidden rounded-[22px]">
            <div className="overflow-x-auto">
              <table className="w-full text-start text-xs sm:text-sm">
                <thead className="bg-[#0B0D0E]/90 text-[11px] font-semibold uppercase tracking-wider text-[#92999A] border-b border-white/[0.08]">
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
                <tbody className="divide-y divide-white/[0.06]">
                  {filteredItems.map((item) => {
                    const isCurrent = Date.parse(item.expiresAt) > Date.now();
                    const isCompleted = item.paymentStatus === 'completed';

                    return (
                      <tr
                        key={item.id}
                        className="hover:bg-[#202527]/45 transition-colors"
                      >
                        <td className="px-5 py-4 font-mono-tabular font-bold text-[#F5F7F5] whitespace-nowrap">
                          <div className="flex items-center gap-2.5">
                            <FileText className="h-4 w-4 text-[#70E000] shrink-0" aria-hidden="true" />
                            <span dir="ltr">{item.invoiceNumber}</span>
                          </div>
                        </td>

                        <td className="px-5 py-4 whitespace-nowrap">
                          <div className="font-semibold text-[#F5F7F5]">{item.planName}</div>
                          <div className="text-[11px] text-[#92999A] mt-0.5">{item.paymentMethod}</div>
                        </td>

                        <td className="px-5 py-4 text-[#92999A] whitespace-nowrap font-mono-tabular">
                          {formatMembershipDate(item.purchaseDate, language)}
                        </td>

                        <td className="px-5 py-4 text-[#92999A] whitespace-nowrap font-mono-tabular text-xs">
                          <span>{formatMembershipDate(item.startsAt, language)}</span>
                          <span className="mx-1.5 text-[#92999A]/60 rtl:rotate-180 inline-block">→</span>
                          <span className={isCurrent ? 'text-[#70E000] font-semibold' : ''}>
                            {formatMembershipDate(item.expiresAt, language)}
                          </span>
                        </td>

                        <td className="px-5 py-4 font-mono-tabular font-bold text-[#F5F7F5] whitespace-nowrap">
                          <span dir="ltr">
                            ${item.amount.toFixed(2)} {item.currency}
                          </span>
                        </td>

                        <td className="px-5 py-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                              isCompleted ? 'text-[#70E000]' : 'text-[#92999A]'
                            }`}
                          >
                            {isCompleted ? (
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            <span className="capitalize">{item.paymentStatus}</span>
                          </span>
                        </td>

                        <td className="px-5 py-4 text-end whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => onDownloadReceipt?.(item)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B0D0E] border border-white/[0.1] px-3 py-1.5 text-xs font-medium text-[#F5F7F5] hover:border-[#70E000]/55 hover:text-[#70E000] transition-colors cursor-pointer"
                          >
                            <Download className="h-3.5 w-3.5" aria-hidden="true" />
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
