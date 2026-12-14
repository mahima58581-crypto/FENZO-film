import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, ShieldCheck } from 'lucide-react';
import { isRtlLanguage, Language, UserAccount } from '../../../types/streaming';
import { TimingBreakdown, UserSubscriptionRecord } from '../models/membershipModel';
import { MEMBERSHIP_COPY } from '../utils/membershipCopy';
import { getTierStyle } from '../utils/membershipTierStyles';
import { MembershipCard } from './MembershipCard';
import { MagneticButton } from '../../../components/ui/MagneticButton';

interface MembershipHeroProps {
  subscription: UserSubscriptionRecord;
  timing: TimingBreakdown;
  account: UserAccount;
  language: Language;
  onRenewClick?: () => void;
  onExploreBenefits?: () => void;
}

export const MembershipHero: React.FC<MembershipHeroProps> = ({
  subscription,
  timing,
  account,
  language,
  onRenewClick,
  onExploreBenefits,
}) => {
  const copy = MEMBERSHIP_COPY[language];
  const style = getTierStyle(subscription.tier);
  const statusInfo = copy.statuses[subscription.status] || copy.statuses.active;
  const isRtl = isRtlLanguage(language);
  const DirectionalArrow = isRtl ? ArrowLeft : ArrowRight;
  const prefersReducedMotion = useReducedMotion();

  const displayName = account.isSignedIn ? account.name : 'Guest Member';

  const heroHeadingLabel =
    language === 'fa'
      ? 'FENZO MEMBERSHIP'
      : language === 'ar'
      ? 'FENZO MEMBERSHIP'
      : 'FENZO MEMBERSHIP';

  return (
    <motion.section
      initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
      className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#181C1E] via-[#111416] to-[#0B0D0E] p-6 sm:p-9 lg:p-11 border border-white/[0.09] shadow-[0_32px_90px_-32px_rgba(0,0,0,0.98)]"
    >
      {/* Top Specular Hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#70E000]/55 to-transparent"
      />

      {/* Subtle Layered Atmospheric Lighting */}
      <div
        aria-hidden="true"
        className="fenzo-mc-hero-aura pointer-events-none absolute -top-36 start-1/4 h-[360px] w-[360px] rounded-full bg-[radial-gradient(circle,rgba(112,224,0,0.14)_0%,rgba(112,224,0,0.03)_48%,transparent_72%)] blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -end-20 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(245,247,245,0.06)_0%,transparent_70%)] blur-2xl"
      />

      {/* Architectural Diagonal Light Beam */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-1/2 end-1/4 h-[180%] w-40 rotate-[24deg] bg-gradient-to-b from-white/[0.03] via-[#70E000]/[0.035] to-transparent blur-xl"
      />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Start Column: Editorial Identity & Key Access Credentials */}
        <div className="lg:col-span-7 space-y-6">
          {/* Unboxed Editorial Kicker & Status Line */}
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span
              dir="ltr"
              className="inline-flex items-center gap-2 font-bold tracking-[0.2em] uppercase text-[#70E000]"
            >
              <span className="h-[2px] w-4 bg-[#70E000]" aria-hidden="true" />
              <span>{heroHeadingLabel}</span>
            </span>

            <span aria-hidden="true" className="text-[#92999A]/45">
              /
            </span>

            <span className="inline-flex items-center gap-1.5 font-medium text-[#F5F7F5]/90">
              <ShieldCheck className="h-3.5 w-3.5 text-[#70E000]" aria-hidden="true" />
              <span>{statusInfo.badge}</span>
            </span>
          </div>

          {/* Large Display Heading & Description */}
          <div className="space-y-3">
            <h1 className="text-3xl sm:text-4xl lg:text-[2.85rem] font-black tracking-tight leading-[1.12] text-[#F5F7F5] text-balance">
              {style.displayName[language]}
            </h1>
            <p className="text-sm sm:text-base text-[#92999A] leading-relaxed max-w-xl">
              <span className="font-semibold text-[#F5F7F5]">
                {copy.welcomeBack} {displayName}.
              </span>{' '}
              {copy.manageSubtitle}
            </p>
          </div>

          {/* Architectural 3-Slot Key Credentials Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
            <div className="rounded-2xl bg-[#0B0D0E]/85 border border-white/[0.08] p-4 space-y-1.5">
              <span className="text-[11px] font-medium text-[#92999A] block">
                {copy.membershipIdLabel}
              </span>
              <span
                dir="ltr"
                className="font-mono-tabular text-xs sm:text-sm font-bold tracking-wider text-[#F5F7F5] truncate block"
              >
                {subscription.membershipId || 'FNZ-8492-GLD'}
              </span>
            </div>

            <div className="rounded-2xl bg-[#0B0D0E]/85 border border-white/[0.08] p-4 space-y-1.5">
              <span className="text-[11px] font-medium text-[#92999A] block">
                {copy.timeRemainingLabel}
              </span>
              <span className="font-mono-tabular text-xs sm:text-sm font-bold text-[#70E000] truncate block">
                {subscription.status === 'none'
                  ? `0 ${copy.daysUnit}`
                  : `${timing.remainingDays} ${copy.daysUnit}`}
              </span>
            </div>

            <div className="col-span-2 sm:col-span-1 rounded-2xl bg-[#0B0D0E]/85 border border-white/[0.08] p-4 space-y-1.5">
              <span className="text-[11px] font-medium text-[#92999A] block">
                {copy.expirationDateLabel}
              </span>
              <span className="font-mono-tabular text-xs sm:text-sm font-semibold text-[#F5F7F5] truncate block">
                {subscription.status === 'none' ? '—' : timing.formattedExpirationDate}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            {onRenewClick && (
              <MagneticButton
                variant="custom"
                magneticStrength="strong"
                onClick={onRenewClick}
                className="min-h-[48px] rounded-xl px-6 py-2.5 text-sm font-bold bg-[#70E000] text-[#0B0D0E] hover:brightness-105 shadow-[0_12px_32px_-10px_rgba(112,224,0,0.5)] inline-flex items-center gap-2.5 cursor-pointer transition-all"
              >
                <span>{copy.renewCurrentPlanCta}</span>
                <DirectionalArrow className="h-4 w-4 shrink-0" aria-hidden="true" />
              </MagneticButton>
            )}

            {onExploreBenefits && (
              <MagneticButton
                variant="custom"
                magneticStrength="medium"
                onClick={onExploreBenefits}
                className="min-h-[48px] rounded-xl px-5 py-2.5 text-sm font-semibold bg-[#181C1E] text-[#F5F7F5] border border-white/[0.12] hover:border-[#70E000]/55 hover:text-[#70E000] inline-flex items-center gap-2 cursor-pointer transition-all"
              >
                <span>{copy.benefitsHeading}</span>
              </MagneticButton>
            )}
          </div>
        </div>

        {/* End Column: Exclusive Digital Membership Credential */}
        <div className="lg:col-span-5 flex justify-center">
          <MembershipCard
            subscription={subscription}
            memberName={displayName}
            language={language}
          />
        </div>
      </div>
    </motion.section>
  );
};
