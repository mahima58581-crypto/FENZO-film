import React from 'react';
import { AppIcon } from '../../../components/icons';
import { Language } from '../../../types/streaming';
import { TimingBreakdown, UserSubscriptionRecord } from '../models/membershipModel';
import { MEMBERSHIP_COPY } from '../utils/membershipCopy';
import { getTierStyle } from '../utils/membershipTierStyles';
import { AnimatedCounter } from './shared/AnimatedCounter';
import { MembershipSectionHeader, MembershipSectionReveal } from './shared/MembershipSectionReveal';

interface MembershipAnalyticsProps {
  subscription: UserSubscriptionRecord;
  timing: TimingBreakdown;
  language: Language;
}

const ANALYTICS_LOCAL_COPY: Record<
  Language,
  {
    eyebrow: string;
    sincePrefix: string;
    completedCyclesNote: string;
    qualityStandard: string;
    quality4k: string;
  }
> = {
  en: {
    eyebrow: 'USAGE & METRICS',
    sincePrefix: 'Member since',
    completedCyclesNote: 'Completed billing cycles',
    qualityStandard: '1080p HD · 2 Screens',
    quality4k: '4K Dolby Vision · 4 Screens',
  },
  fa: {
    eyebrow: 'آمار و کارکرد عضویت',
    sincePrefix: 'عضو از سال',
    completedCyclesNote: 'دوره‌های پرداخت تکمیل‌شده',
    qualityStandard: '1080p HD · ۲ دستگاه',
    quality4k: '4K Dolby Vision · ۴ دستگاه',
  },
  ar: {
    eyebrow: 'إحصائيات العضوية',
    sincePrefix: 'عضو منذ عام',
    completedCyclesNote: 'دورات الدفع المكتملة',
    qualityStandard: '1080p HD · شاشتان',
    quality4k: '4K Dolby Vision · ٤ شاشات',
  },
};

export const MembershipAnalytics: React.FC<MembershipAnalyticsProps> = ({
  subscription,
  timing,
  language,
}) => {
  const copy = MEMBERSHIP_COPY[language];
  const local = ANALYTICS_LOCAL_COPY[language];
  const style = getTierStyle(subscription.tier);
  const statusInfo = copy.statuses[subscription.status] || copy.statuses.active;

  const remainingDaysVal = subscription.status === 'none' ? 0 : timing.remainingDays;
  const remainingRatio = Math.min(100, Math.max(0, timing.percentageRemaining));
  const sparkHeights = [35, 52, 48, 68, 62, 82, 74, 96];

  // Mini circular arc for card 2
  const miniR = 14;
  const miniC = 2 * Math.PI * miniR;
  const miniOffset = miniC - (remainingRatio / 100) * miniC;

  return (
    <MembershipSectionReveal>
      <section aria-labelledby="membership-analytics-heading" className="space-y-5">
        <MembershipSectionHeader
          id="membership-analytics-heading"
          eyebrow={local.eyebrow}
          title={copy.analyticsHeading}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Stat 1: Active Member Days with Tenure Bar Visualization */}
          <div className="group fenzo-mc-surface relative rounded-2xl p-5 flex flex-col justify-between gap-4 overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:border-[#70E000]/40">
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-medium text-[#555E58] dark:text-[#92999A]">
                {copy.activeDaysMetric}
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#F4F6F5] dark:bg-[#0B0D0E] border border-[#111412]/[0.08] dark:border-white/[0.08] text-[#2D6200] dark:text-[#70E000]">
                <AppIcon name="media.releaseDate" size="xs" />
              </span>
            </div>

            <div className="flex items-end justify-between gap-3">
              <div>
                <AnimatedCounter
                  value={subscription.totalActiveDaysAccumulated}
                  className="text-3xl sm:text-4xl font-black text-[#141815] dark:text-[#F5F7F5]"
                />
                <p className="mt-1 text-[11px] text-[#555E58] dark:text-[#92999A]">
                  {local.sincePrefix} {new Date(subscription.memberSince).getFullYear()}
                </p>
              </div>

              {/* Subtle Vertical Cadence Bars */}
              <div className="flex items-end gap-1 h-9" aria-hidden="true">
                {sparkHeights.map((h, i) => (
                  <span
                    key={i}
                    className={`w-1 rounded-full transition-all duration-300 ${
                      i >= sparkHeights.length - 2
                        ? 'bg-[#70E000]'
                        : 'bg-[#F5F7F5]/20 group-hover:bg-[#70E000]/55'
                    }`}
                    style={{ height: `${h}%` }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Stat 2: Remaining Days with Mini Radial Ring */}
          <div className="group fenzo-mc-surface relative rounded-2xl p-5 flex flex-col justify-between gap-4 overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:border-[#70E000]/40">
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-medium text-[#555E58] dark:text-[#92999A]">
                {copy.remainingDaysMetric}
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#F4F6F5] dark:bg-[#0B0D0E] border border-[#111412]/[0.08] dark:border-white/[0.08] text-[#2D6200] dark:text-[#70E000]">
                <AppIcon name="media.duration" size="xs" />
              </span>
            </div>

            <div className="flex items-end justify-between gap-3">
              <div>
                <AnimatedCounter
                  value={remainingDaysVal}
                  className="text-3xl sm:text-4xl font-black text-[#2D6200] dark:text-[#70E000]"
                />
                <p className="mt-1 text-[11px] text-[#555E58] dark:text-[#92999A]">
                  {timing.percentageRemaining}% {copy.percentRemaining}
                </p>
              </div>

              <svg className="h-10 w-10 -rotate-90 shrink-0" viewBox="0 0 36 36" aria-hidden="true">
                <circle
                  cx="18"
                  cy="18"
                  r={miniR}
                  fill="none"
                  stroke="rgba(245,247,245,0.1)"
                  strokeWidth="3"
                />
                <circle
                  cx="18"
                  cy="18"
                  r={miniR}
                  fill="none"
                  stroke="#70E000"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray={miniC}
                  strokeDashoffset={miniOffset}
                />
              </svg>
            </div>
          </div>

          {/* Stat 3: Completed Renewals with Stepped Nodes */}
          <div className="group fenzo-mc-surface relative rounded-2xl p-5 flex flex-col justify-between gap-4 overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:border-[#70E000]/40">
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-medium text-[#555E58] dark:text-[#92999A]">
                {copy.renewalsMetric}
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#F4F6F5] dark:bg-[#0B0D0E] border border-[#111412]/[0.08] dark:border-white/[0.08] text-[#2D6200] dark:text-[#70E000]">
                <AppIcon name="ui.zap" size="xs" />
              </span>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-baseline justify-between gap-2">
                <AnimatedCounter
                  value={subscription.renewalsCount}
                  className="text-3xl sm:text-4xl font-black text-[#141815] dark:text-[#F5F7F5]"
                />
                <div className="flex items-center gap-1" aria-hidden="true">
                  {Array.from({ length: Math.min(6, Math.max(3, subscription.renewalsCount)) }).map(
                    (_, idx) => (
                      <span
                        key={idx}
                        className={`h-2 w-2 rounded-full ${
                          idx < subscription.renewalsCount
                            ? 'bg-[#70E000]'
                            : 'bg-white/[0.12]'
                        }`}
                      />
                    )
                  )}
                </div>
              </div>
              <p className="text-[11px] text-[#555E58] dark:text-[#92999A]">{local.completedCyclesNote}</p>
            </div>
          </div>

          {/* Stat 4: Tier Rank & Access Profile */}
          <div className="group relative rounded-2xl p-5 bg-gradient-to-br from-[#F8FAF8] dark:from-[#202527] via-white dark:via-[#181C1E] to-[#F4F6F5] dark:to-[#111416] border border-[#70E000]/30 flex flex-col justify-between gap-4 overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:border-[#70E000]/60">
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-medium text-[#555E58] dark:text-[#92999A]">
                {copy.tierRankMetric}
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#70E000]/15 border border-[#70E000]/45 text-[#2D6200] dark:text-[#70E000]">
                <AppIcon name="academy.award" size="xs" />
              </span>
            </div>

            <div className="space-y-1.5">
              <p className="text-base sm:text-lg font-extrabold text-[#141815] dark:text-[#F5F7F5] truncate">
                {style.badgeName[language]}
              </p>
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="font-semibold text-[#2D6200] dark:text-[#70E000] truncate">{statusInfo.badge}</span>
                <span className="text-[#555E58] dark:text-[#92999A] truncate">
                  {subscription.tier === 'standard' ? local.qualityStandard : local.quality4k}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </MembershipSectionReveal>
  );
};
