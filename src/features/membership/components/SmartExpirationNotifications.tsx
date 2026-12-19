import React from 'react';
import { AppIcon, FenzoIconName } from '../../../components/icons';
import { Language } from '../../../types/streaming';
import { TimingBreakdown, UserSubscriptionRecord } from '../models/membershipModel';
import { MEMBERSHIP_COPY } from '../utils/membershipCopy';
import { MembershipSectionHeader, MembershipSectionReveal } from './shared/MembershipSectionReveal';

interface SmartExpirationNotificationsProps {
  subscription: UserSubscriptionRecord;
  timing: TimingBreakdown;
  language: Language;
  onUpdatePrefs: (patch: Partial<UserSubscriptionRecord['notificationPrefs']>) => Promise<void>;
}

const NOTIFS_EYEBROW: Record<Language, string> = {
  en: 'PROTECTION & ALERTS',
  fa: 'هشدارها و پیوستگی دسترسی',
  ar: 'التنبيهات الذكية',
};

export const SmartExpirationNotifications: React.FC<SmartExpirationNotificationsProps> = ({
  subscription,
  timing,
  language,
  onUpdatePrefs,
}) => {
  const copy = MEMBERSHIP_COPY[language];
  const prefs = subscription.notificationPrefs;

  const toggleItems: {
    id: string;
    icon: FenzoIconName;
    label: string;
    desc: string;
    checked: boolean;
    onToggle: () => void;
  }[] = [
    {
      id: 'email',
      icon: 'profile.email',
      label: copy.emailAlertsLabel,
      desc: copy.emailAlertsDesc,
      checked: prefs.emailAlerts,
      onToggle: () => void onUpdatePrefs({ emailAlerts: !prefs.emailAlerts }),
    },
    {
      id: 'inapp',
      icon: 'nav.notifications',
      label: copy.inAppRemindersLabel,
      desc: copy.inAppRemindersDesc,
      checked: prefs.inAppReminders,
      onToggle: () => void onUpdatePrefs({ inAppReminders: !prefs.inAppReminders }),
    },
    {
      id: 'receipts',
      icon: 'sub.invoiceCheck',
      label: copy.billingReceiptsLabel,
      desc: copy.billingReceiptsDesc,
      checked: prefs.billingReceipts,
      onToggle: () => void onUpdatePrefs({ billingReceipts: !prefs.billingReceipts }),
    },
  ];

  return (
    <MembershipSectionReveal>
      <section aria-labelledby="smart-notifications-heading" className="space-y-6">
        <MembershipSectionHeader
          id="smart-notifications-heading"
          eyebrow={NOTIFS_EYEBROW[language]}
          title={copy.notifsHeading}
          subtitle={copy.notifsSubtitle}
        />

        {timing.isExpiringUrgent ? (
          <div className="rounded-2xl p-4 bg-white dark:bg-[#181C1E] border border-[#70E000]/45 text-[#141815] dark:text-[#F5F7F5] flex items-center gap-3.5">
            <AppIcon name="sub.alert" size="md" tone="active" className="shrink-0" />
            <div className="text-xs sm:text-sm">
              <span className="font-bold">{copy.urgentExpiryWarning}</span>
              <span className="block text-[#555E58] dark:text-[#92999A] mt-0.5">
                {timing.remainingHours}h {timing.remainingMinutes}m
              </span>
            </div>
          </div>
        ) : timing.isExpiringSoon ? (
          <div className="rounded-2xl p-4 bg-white dark:bg-[#181C1E] border border-[#70E000]/35 text-[#141815] dark:text-[#F5F7F5] flex items-center gap-3.5">
            <AppIcon name="sub.alert" size="md" tone="active" className="shrink-0" />
            <div className="text-xs sm:text-sm">
              <span className="font-bold">{copy.soonExpiryWarning}</span>
              <span className="block text-[#555E58] dark:text-[#92999A] mt-0.5">
                {timing.remainingDays} {copy.daysUnit}
              </span>
            </div>
          </div>
        ) : null}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {toggleItems.map((item) => {
            return (
              <div
                key={item.id}
                className="fenzo-mc-surface rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-[#70E000]/35 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F4F6F5] dark:bg-[#0B0D0E] border border-[#111412]/[0.08] dark:border-white/[0.08] text-[#2D6200] dark:text-[#70E000]">
                      <AppIcon name={item.icon} size="xs" />
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={item.checked}
                      aria-label={item.label}
                      onClick={item.onToggle}
                      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-all duration-200 cursor-pointer ${
                        item.checked
                          ? 'bg-[#70E000]/22 dark:bg-[#192613] border-[#4FAD00] dark:border-[#70E000] shadow-[0_0_12px_rgba(112,224,0,0.3)]'
                          : 'bg-[#E2E7E4] dark:bg-[#0B0D0E] border-[#111412]/[0.14] dark:border-white/[0.14]'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 rounded-full transition-transform duration-200 ${
                          item.checked
                            ? 'translate-x-6 rtl:-translate-x-6 bg-[#70E000]'
                            : 'translate-x-1 rtl:-translate-x-1 bg-[#92999A]'
                        }`}
                      />
                    </button>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-[#141815] dark:text-[#F5F7F5]">{item.label}</h4>
                    <p className="mt-1 text-xs text-[#555E58] dark:text-[#92999A] leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </MembershipSectionReveal>
  );
};
