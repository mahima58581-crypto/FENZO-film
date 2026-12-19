import React from 'react';
import { Language } from '../../../types/streaming';
import { MembershipTier, TimingBreakdown } from '../models/membershipModel';
import { MEMBERSHIP_COPY } from '../utils/membershipCopy';

interface SubscriptionProgressProps {
  timing: TimingBreakdown;
  tier: MembershipTier;
  language: Language;
}

export const SubscriptionProgress: React.FC<SubscriptionProgressProps> = ({
  timing,
  tier,
  language,
}) => {
  const copy = MEMBERSHIP_COPY[language];
  const consumedPct = Math.min(100, Math.max(0, timing.percentageConsumed));
  const playheadPct = Math.min(98, Math.max(2, consumedPct));

  const trackColor =
    tier === 'black'
      ? 'from-[#3D5B30] via-[#70E000] to-[#F5F7F5]'
      : tier === 'gold'
      ? 'from-[#2F4E24] via-[#70E000] to-[#9BE94B]'
      : 'from-[#3E414A] via-[#92999A] to-[#70E000]';

  return (
    <div className="space-y-4 pt-3">
      {/* Top Timeline Telemetry Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-mono-tabular font-bold text-[#141815] dark:text-[#F5F7F5]">
            {timing.percentageConsumed}% {copy.percentConsumed}
          </span>
          <span className="text-[#555E58] dark:text-[#92999A] font-mono-tabular">
            ({timing.elapsedDays} / {timing.totalDurationDays} {copy.daysUnit})
          </span>
        </div>

        <div className="flex items-center gap-2 text-end">
          <span className="font-mono-tabular font-bold text-[#2D6200] dark:text-[#70E000]">
            {timing.percentageRemaining}% {copy.percentRemaining}
          </span>
          <span className="text-[#555E58] dark:text-[#92999A] font-mono-tabular">
            ({timing.remainingDays} {copy.daysUnit})
          </span>
        </div>
      </div>

      {/* Custom Cinematic Calibrated Timeline */}
      <div
        role="progressbar"
        aria-valuenow={timing.percentageConsumed}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={copy.countdownHeading}
        className="relative py-2"
      >
        {/* Subtle Calibration Tick Marks */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-between px-0.5"
        >
          {[0, 25, 50, 75, 100].map((mark) => (
            <span
              key={mark}
              className="h-3 w-px bg-white/[0.12]"
            />
          ))}
        </div>

        {/* Timeline Rail */}
        <div className="relative h-2.5 w-full rounded-full bg-[#F4F6F5] dark:bg-[#0B0D0E] border border-[#111412]/[0.09] dark:border-white/[0.09] overflow-hidden">
          <div
            className={`h-full rounded-full bg-gradient-to-r ${trackColor} transition-all duration-700 ease-out`}
            style={{ width: `${Math.max(2, consumedPct)}%` }}
          />
        </div>

        {/* Start Node */}
        <span
          aria-hidden="true"
          className="absolute start-0 top-1/2 -translate-y-1/2 h-3.5 w-3.5 rounded-full bg-white dark:bg-[#181C1E] border-2 border-[#92999A]"
        />

        {/* Active Playhead Beacon */}
        {!timing.isExpired && (
          <div
            aria-hidden="true"
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 rtl:translate-x-1/2 transition-all duration-700 ease-out"
            style={{ insetInlineStart: `${playheadPct}%` }}
          >
            <span className="fenzo-mc-playhead-pulse flex h-4.5 w-4.5 items-center justify-center rounded-full bg-[#F4F6F5] dark:bg-[#0B0D0E] border-2 border-[#70E000] shadow-[0_0_16px_rgba(112,224,0,0.7)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#70E000]" />
            </span>
          </div>
        )}

        {/* End Node */}
        <span
          aria-hidden="true"
          className={`absolute end-0 top-1/2 -translate-y-1/2 h-3.5 w-3.5 rounded-full border-2 ${
            timing.isExpired
              ? 'bg-[#ECEFED] dark:bg-[#202527] border-[#92999A]'
              : 'bg-[#F4F6F5] dark:bg-[#0B0D0E] border-[#70E000]/55'
          }`}
        />
      </div>

      {/* Milestone Dates Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#555E58] dark:text-[#92999A]">
        <span>
          {copy.startDateLabel}:{' '}
          <strong className="font-mono-tabular text-[#141815]/90 dark:text-[#F5F7F5]/90">
            {timing.formattedStartDate}
          </strong>
        </span>
        <span>
          {copy.totalDurationLabel}:{' '}
          <strong className="font-mono-tabular text-[#141815]/90 dark:text-[#F5F7F5]/90">
            {timing.totalDurationDays} {copy.daysUnit}
          </strong>
        </span>
        <span>
          {copy.expirationDateLabel}:{' '}
          <strong className="font-mono-tabular text-[#2D6200] dark:text-[#70E000]">
            {timing.formattedExpirationDate}
          </strong>
        </span>
      </div>
    </div>
  );
};
