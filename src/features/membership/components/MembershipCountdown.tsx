import React from 'react';
import { AppIcon } from '../../../components/icons';
import { Language } from '../../../types/streaming';
import { TimingBreakdown, UserSubscriptionRecord } from '../models/membershipModel';
import { MEMBERSHIP_COPY } from '../utils/membershipCopy';
import { SubscriptionProgress } from './SubscriptionProgress';
import { MembershipSectionHeader, MembershipSectionReveal } from './shared/MembershipSectionReveal';
import { MagneticButton } from '../../../components/ui/MagneticButton';

interface MembershipCountdownProps {
  timing: TimingBreakdown;
  subscription: UserSubscriptionRecord;
  language: Language;
  onRenewClick?: () => void;
}

export const MembershipCountdown: React.FC<MembershipCountdownProps> = ({
  timing,
  subscription,
  language,
  onRenewClick,
}) => {
  const copy = MEMBERSHIP_COPY[language];
  const statusInfo = copy.statuses[subscription.status] || copy.statuses.active;

  const isExpired = timing.isExpired || subscription.status === 'expired';
  const isNone = subscription.status === 'none';

  // Circular SVG Ring Geometry
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const remainingPct = isNone || isExpired ? 0 : Math.min(100, Math.max(0, timing.percentageRemaining));
  const strokeDashoffset = circumference - (remainingPct / 100) * circumference;

  const ringStroke = isExpired || isNone
    ? '#4A5054'
    : timing.isExpiringSoon
    ? '#A3E635'
    : '#70E000';

  return (
    <MembershipSectionReveal>
      <section
        aria-labelledby="membership-countdown-heading"
        className="fenzo-mc-surface-elevated relative rounded-[26px] p-6 sm:p-8 overflow-hidden space-y-7"
      >
        {/* Subtle Radial Ambient Accent */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -end-24 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(112,224,0,0.12)_0%,transparent_70%)] blur-2xl"
        />

        {/* Editorial Section Header */}
        <MembershipSectionHeader
          id="membership-countdown-heading"
          eyebrow={copy.statusLabel}
          title={copy.countdownHeading}
          subtitle={copy.countdownSubheading}
          action={
            <div className="flex flex-wrap items-center gap-3 text-xs">
              {timing.isExpiringSoon && !isExpired && !isNone && (
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#2D6200] dark:text-[#70E000]">
                  <AppIcon name="sub.alert" size="xs" className="shrink-0" />
                  <span>{copy.statuses.expiring_soon.badge}</span>
                </span>
              )}
              {!isExpired && !isNone && (
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#F4F6F5] dark:bg-[#0B0D0E] border border-[#111412]/[0.08] dark:border-white/[0.08] px-3 py-1.5 text-[#141815]/90 dark:text-[#F5F7F5]/90">
                  <AppIcon name="sub.renewal" size={14} tone="active" />
                  <span>
                    {subscription.autoRenew ? copy.autoRenewActive : copy.autoRenewDisabled}
                  </span>
                </span>
              )}
            </div>
          }
        />

        {isNone ? (
          <div className="py-10 text-center space-y-3">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F4F6F5] dark:bg-[#0B0D0E] border border-[#111412]/[0.1] dark:border-white/[0.1] text-[#2D6200] dark:text-[#70E000]">
              <AppIcon name="ui.hourglass" size="xl" />
            </div>
            <p className="text-base font-bold text-[#141815] dark:text-[#F5F7F5]">{copy.statuses.none.title}</p>
            <p className="text-xs sm:text-sm text-[#555E58] dark:text-[#92999A] max-w-md mx-auto leading-relaxed">
              {copy.statuses.none.description}
            </p>
          </div>
        ) : isExpired ? (
          <div className="py-8 text-center space-y-4">
            <div className="mx-auto inline-flex items-center justify-center p-4 rounded-2xl bg-[#F4F6F5] dark:bg-[#0B0D0E] text-[#555E58] dark:text-[#92999A] border border-[#111412]/[0.1] dark:border-white/[0.1]">
              <AppIcon name="media.duration" size={30} />
            </div>
            <div className="space-y-1.5">
              <p className="text-xl sm:text-2xl font-bold text-[#141815] dark:text-[#F5F7F5]">
                {copy.statuses.expired.title}
              </p>
              <p className="text-xs sm:text-sm text-[#555E58] dark:text-[#92999A] max-w-md mx-auto">
                {copy.statuses.expired.description}
              </p>
            </div>
            {onRenewClick && (
              <MagneticButton
                variant="custom"
                magneticStrength="strong"
                onClick={onRenewClick}
                className="min-h-[46px] rounded-xl px-6 py-2.5 text-sm font-bold bg-[#70E000] text-[#0B0D0E] hover:brightness-105 cursor-pointer transition-all"
              >
                {copy.renewCurrentPlanCta}
              </MagneticButton>
            )}
          </div>
        ) : (
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            {/* Circular Progress Horizon Composition */}
            <div className="lg:col-span-4 flex flex-col items-center justify-center rounded-2xl bg-[#F4F6F5]/90 dark:bg-[#0B0D0E]/90 border border-[#111412]/[0.08] dark:border-white/[0.08] p-6 text-center">
              <div className="relative h-36 w-36 flex items-center justify-center">
                <svg className="h-full w-full -rotate-90" viewBox="0 0 128 128" aria-hidden="true">
                  <circle
                    cx="64"
                    cy="64"
                    r={radius}
                    fill="none"
                    stroke="rgba(245,247,245,0.08)"
                    strokeWidth="8"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r={radius}
                    fill="none"
                    stroke={ringStroke}
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-[stroke-dashoffset] duration-700 ease-out drop-shadow-[0_0_10px_rgba(112,224,0,0.45)]"
                  />
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-mono-tabular text-2xl sm:text-3xl font-black text-[#141815] dark:text-[#F5F7F5]">
                    {remainingPct}%
                  </span>
                  <span className="text-[11px] font-medium text-[#555E58] dark:text-[#92999A]">
                    {copy.percentRemaining}
                  </span>
                </div>
              </div>

              <div className="mt-4 space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2D6200] dark:text-[#70E000]">
                  <AppIcon name="sub.shield" size={14} />
                  <span>{statusInfo.badge}</span>
                </div>
                <p className="text-xs text-[#555E58] dark:text-[#92999A]">
                  {timing.formattedNextBillingDate
                    ? `${copy.nextBillingDateLabel}: ${timing.formattedNextBillingDate}`
                    : `${copy.expirationDateLabel}: ${timing.formattedExpirationDate}`}
                </p>
              </div>
            </div>

            {/* Live 4-Unit Countdown Matrix + Calibrated Timeline */}
            <div className="lg:col-span-8 space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-2xl bg-[#F4F6F5]/90 dark:bg-[#0B0D0E]/90 border border-[#70E000]/30 p-4 text-center">
                  <span className="font-mono-tabular text-3xl sm:text-4xl font-black tracking-tight text-[#2D6200] dark:text-[#70E000] block">
                    {timing.remainingDays}
                  </span>
                  <span className="mt-1.5 text-[11px] font-semibold tracking-wider text-[#555E58] dark:text-[#92999A] uppercase block">
                    {copy.daysUnit}
                  </span>
                </div>

                <div className="rounded-2xl bg-[#F4F6F5]/90 dark:bg-[#0B0D0E]/90 border border-[#111412]/[0.08] dark:border-white/[0.08] p-4 text-center">
                  <span className="font-mono-tabular text-3xl sm:text-4xl font-black tracking-tight text-[#141815] dark:text-[#F5F7F5] block">
                    {String(timing.remainingHours).padStart(2, '0')}
                  </span>
                  <span className="mt-1.5 text-[11px] font-semibold tracking-wider text-[#555E58] dark:text-[#92999A] uppercase block">
                    {copy.hoursUnit}
                  </span>
                </div>

                <div className="rounded-2xl bg-[#F4F6F5]/90 dark:bg-[#0B0D0E]/90 border border-[#111412]/[0.08] dark:border-white/[0.08] p-4 text-center">
                  <span className="font-mono-tabular text-3xl sm:text-4xl font-black tracking-tight text-[#141815] dark:text-[#F5F7F5] block">
                    {String(timing.remainingMinutes).padStart(2, '0')}
                  </span>
                  <span className="mt-1.5 text-[11px] font-semibold tracking-wider text-[#555E58] dark:text-[#92999A] uppercase block">
                    {copy.minutesUnit}
                  </span>
                </div>

                <div className="rounded-2xl bg-[#F4F6F5]/90 dark:bg-[#0B0D0E]/90 border border-[#111412]/[0.08] dark:border-white/[0.08] p-4 text-center">
                  <span className="font-mono-tabular text-3xl sm:text-4xl font-black tracking-tight text-[#555E58] dark:text-[#92999A] block">
                    {String(timing.remainingSeconds).padStart(2, '0')}
                  </span>
                  <span className="mt-1.5 text-[11px] font-semibold tracking-wider text-[#555E58] dark:text-[#92999A] uppercase block">
                    {copy.secondsUnit}
                  </span>
                </div>
              </div>

              {/* Date Highlights */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="flex items-center gap-3 rounded-xl bg-[#F4F6F5]/85 dark:bg-[#0B0D0E]/85 px-4 py-3 border border-[#111412]/[0.08] dark:border-white/[0.08]">
                  <AppIcon name="media.releaseDate" size="xs" tone="active" className="shrink-0" />
                  <div className="min-w-0">
                    <span className="text-[#555E58] dark:text-[#92999A] block">{copy.startDateLabel}</span>
                    <span className="font-semibold text-[#141815] dark:text-[#F5F7F5] truncate block">
                      {timing.formattedStartDate}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-xl bg-[#F4F6F5]/85 dark:bg-[#0B0D0E]/85 px-4 py-3 border border-[#111412]/[0.08] dark:border-white/[0.08]">
                  <AppIcon name="media.releaseDate" size="xs" tone="active" className="shrink-0" />
                  <div className="min-w-0">
                    <span className="text-[#555E58] dark:text-[#92999A] block">{copy.expirationDateLabel}</span>
                    <span className="font-semibold text-[#2D6200] dark:text-[#70E000] truncate block">
                      {timing.formattedExpirationDate}
                    </span>
                  </div>
                </div>
              </div>

              {/* Calibrated Timeline Component */}
              <SubscriptionProgress
                timing={timing}
                tier={subscription.tier}
                language={language}
              />
            </div>
          </div>
        )}
      </section>
    </MembershipSectionReveal>
  );
};
