import React from 'react';
import { AppIcon, FenzoIconName } from '../../../components/icons';
import { Language } from '../../../types/streaming';
import { UserSubscriptionRecord } from '../models/membershipModel';
import { MEMBERSHIP_COPY } from '../utils/membershipCopy';
import { MagneticButton } from '../../../components/ui/MagneticButton';

interface MembershipStatusBannerProps {
  subscription: UserSubscriptionRecord;
  language: Language;
  onRenewClick?: () => void;
  onBrowsePlans?: () => void;
}

export const MembershipStatusBanner: React.FC<MembershipStatusBannerProps> = ({
  subscription,
  language,
  onRenewClick,
  onBrowsePlans,
}) => {
  const copy = MEMBERSHIP_COPY[language];
  const status = subscription.status;
  const statusInfo = copy.statuses[status] || copy.statuses.active;

  if (status === 'active') {
    return null;
  }

  const renderLeadingIndicator = () => {
    if (status === 'pending') {
      return (
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4F6F5] dark:bg-[#0B0D0E] border border-[#70E000]/40 px-2">
          <div className="h-[2.5px] w-full overflow-hidden rounded-full bg-[#ECEFED] dark:bg-[#202527]">
            <div className="fenzo-mc-pending-beam h-full w-1/2 rounded-full bg-[#70E000]" />
          </div>
        </div>
      );
    }

    const iconName: FenzoIconName =
      status === 'expiring_soon'
        ? 'ui.warning'
        : status === 'expired'
        ? 'ui.error'
        : status === 'cancelled'
        ? 'media.duration'
        : 'ui.ai';

    return (
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4F6F5] dark:bg-[#0B0D0E] border border-[#70E000]/35 text-[#2D6200] dark:text-[#70E000]">
        <AppIcon name={iconName} size="md" />
      </div>
    );
  };

  return (
    <div
      role="alert"
      className="relative overflow-hidden rounded-2xl border border-[#70E000]/30 bg-gradient-to-r from-white dark:from-[#181C1E] via-[#14181A] to-[#F4F6F5] dark:to-[#111416] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_18px_46px_-22px_rgba(0,0,0,0.9)]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#70E000]/55 to-transparent"
      />

      <div className="flex items-start gap-3.5">
        {renderLeadingIndicator()}
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h4 className="text-sm sm:text-base font-bold text-[#141815] dark:text-[#F5F7F5]">
              {statusInfo.title}
            </h4>
            <span className="text-[11px] font-semibold text-[#2D6200] dark:text-[#70E000]">
              · {statusInfo.badge}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#555E58] dark:text-[#92999A] leading-relaxed max-w-2xl">
            {statusInfo.description}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
        {(status === 'expiring_soon' || status === 'expired') && onRenewClick && (
          <MagneticButton
            variant="custom"
            magneticStrength="strong"
            onClick={onRenewClick}
            className="min-h-[42px] rounded-xl px-5 py-2 text-xs font-bold bg-[#70E000] text-[#0B0D0E] hover:brightness-105 cursor-pointer transition-all"
          >
            {copy.renewCurrentPlanCta}
          </MagneticButton>
        )}

        {status === 'cancelled' && onRenewClick && (
          <MagneticButton
            variant="custom"
            magneticStrength="medium"
            onClick={onRenewClick}
            className="min-h-[42px] rounded-xl px-5 py-2 text-xs font-semibold bg-[#ECEFED] dark:bg-[#202527] text-[#141815] dark:text-[#F5F7F5] border border-[#70E000]/45 hover:border-[#70E000] cursor-pointer transition-all"
          >
            {copy.reactivateMembershipCta}
          </MagneticButton>
        )}

        {status === 'none' && onBrowsePlans && (
          <MagneticButton
            variant="custom"
            magneticStrength="strong"
            onClick={onBrowsePlans}
            className="min-h-[42px] rounded-xl px-5 py-2 text-xs font-bold bg-[#70E000] text-[#0B0D0E] hover:brightness-105 cursor-pointer transition-all"
          >
            {copy.compareAllPlansCta}
          </MagneticButton>
        )}
      </div>
    </div>
  );
};
