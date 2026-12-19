import React from 'react';
import { Language } from '../../../types/streaming';
import { UserSubscriptionRecord } from '../models/membershipModel';
import { getTierStyle } from '../utils/membershipTierStyles';
import { MEMBERSHIP_COPY } from '../utils/membershipCopy';
import { formatMembershipDate } from '../utils/membershipTiming';
import { FenzoWordmark } from '../../../components/FenzoWordmark';
import { AppIcon } from '../../../components/icons';
import { useInteractivePlanCard } from './plans/useInteractivePlanCard';

interface MembershipCardProps {
  subscription: UserSubscriptionRecord;
  memberName: string;
  language: Language;
}

const CARD_HOLDER_LABELS: Record<Language, { holder: string; edition: string }> = {
  en: { holder: 'MEMBER HOLDER', edition: 'DIGITAL CREDENTIAL' },
  fa: { holder: 'دارنده عضویت', edition: 'اعتبارنامه دیجیتال' },
  ar: { holder: 'صاحب العضوية', edition: 'بطاقة العضوية الرقمية' },
};

export const MembershipCard: React.FC<MembershipCardProps> = ({
  subscription,
  memberName,
  language,
}) => {
  const copy = MEMBERSHIP_COPY[language];
  const style = getTierStyle(subscription.tier);
  const labels = CARD_HOLDER_LABELS[language];

  const {
    cardRef,
    prefersReducedMotion,
    canHoverDesktop,
    isHovered,
    glareX,
    glareY,
    rotateX,
    rotateY,
    parallaxX,
    parallaxY,
    bind,
  } = useInteractivePlanCard({ tiltStrength: 5.5, parallaxStrength: 6 });

  const statusCopy = copy.statuses[subscription.status] || copy.statuses.active;
  const isExpired = subscription.status === 'expired' || subscription.status === 'none';

  const isElite = subscription.tier === 'black';
  const isPlus = subscription.tier === 'gold';

  return (
    <div
      {...bind}
      className="perspective-1000 w-full max-w-[468px] mx-auto select-none py-2"
    >
      {/* Outer Metallic Bezel */}
      <div
        ref={cardRef}
        style={{
          transform: canHoverDesktop
            ? `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(${isHovered ? 1.02 : 1}, ${isHovered ? 1.02 : 1}, 1)`
            : undefined,
          transition: isHovered
            ? 'transform 110ms ease-out, box-shadow 260ms ease'
            : 'transform 460ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 260ms ease',
        }}
        className={`relative rounded-[26px] p-[1.5px] overflow-hidden shadow-[0_28px_70px_-20px_rgba(0,0,0,0.98)] ${
          isElite
            ? 'bg-gradient-to-br from-[#70E000]/80 via-[#2C3530] to-white/20'
            : isPlus
            ? 'bg-gradient-to-br from-[#70E000]/55 via-[#202527] to-white/15'
            : 'bg-gradient-to-br from-white/25 via-[#202527] to-white/10'
        } ${isExpired ? 'opacity-80 saturate-50' : ''}`}
      >
        {/* Inner Luxury Credential Chassis */}
        <div className="relative rounded-[24.5px] p-5 sm:p-6 bg-[radial-gradient(ellipse_95%_70%_at_18%_12%,#202527_0%,#14181A_52%,#0B0D0E_100%)] overflow-hidden">
          {/* Layered Architectural Orbital Rings (Parallax on Desktop) */}
          <div
            aria-hidden="true"
            style={{
              transform: canHoverDesktop
                ? `translate3d(${parallaxX}px, ${parallaxY}px, 0)`
                : undefined,
              transition: isHovered ? 'transform 160ms ease-out' : 'transform 460ms ease-out',
            }}
            className="pointer-events-none absolute -top-24 -end-20 h-64 w-64 rounded-full border border-[#70E000]/[0.14]"
          >
            <div className="absolute inset-6 rounded-full border border-[#111412]/[0.06] dark:border-white/[0.06]" />
            <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(112,224,0,0.14)_0%,transparent_66%)]" />
          </div>

          {/* Subtle Diagonal Animated Reflection */}
          {!prefersReducedMotion && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
              <div className="fenzo-mc-card-sheen absolute -top-10 left-0 h-[140%] w-24 bg-gradient-to-r from-transparent via-[#F5F7F5]/[0.07] to-transparent" />
            </div>
          )}

          {/* Cursor-Following Specular Highlight */}
          {canHoverDesktop && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-opacity duration-300"
              style={{
                opacity: isHovered ? 1 : 0,
                background: `radial-gradient(280px circle at ${glareX}% ${glareY}%, rgba(112, 224, 0, 0.14), rgba(245, 247, 245, 0.05) 42%, transparent 72%)`,
              }}
            />
          )}

          {/* Top Row: FENZO Identity + Exclusive Geometric Crest + Status */}
          <div className="relative z-10 flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <FenzoWordmark variant="mark" size="sm" className="shrink-0" />
              <div className="min-w-0">
                <span className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#2D6200] dark:text-[#70E000] truncate">
                  {style.badgeName[language]}
                </span>
                <span className="block text-xs sm:text-sm font-bold text-[#141815] dark:text-[#F5F7F5] truncate">
                  {style.displayName[language]}
                </span>
              </div>
            </div>

            {/* Exclusive Vector Emblem */}
            <div className="flex items-center gap-2 shrink-0">
              <span className="hidden sm:inline text-[10px] tracking-[0.14em] uppercase text-[#555E58] dark:text-[#92999A]">
                {labels.edition}
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F4F6F5]/90 dark:bg-[#0B0D0E]/90 border border-[#70E000]/35 text-[#2D6200] dark:text-[#70E000]">
                <AppIcon name="sub.premium" size={18} />
              </div>
            </div>
          </div>

          {/* Middle Stage: Metallic Chip + Membership ID + Live Status */}
          <div className="relative z-10 mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F4F6F5]/80 dark:bg-[#0B0D0E]/80 border border-[#111412]/[0.08] dark:border-white/[0.08] px-4 py-3">
            <div className="flex items-center gap-3 min-w-0">
              {/* Sleek Metallic EMV Seal */}
              <div
                aria-hidden="true"
                className="relative h-8 w-11 rounded-md border border-[#70E000]/35 bg-gradient-to-br from-[#F8FAF8] dark:from-[#202527] via-white dark:via-[#181C1E] to-[#F4F6F5] dark:to-[#0B0D0E] overflow-hidden shrink-0"
              >
                <div className="absolute inset-x-0 top-1/2 h-px bg-[#111412]/15 dark:bg-white/15" />
                <div className="absolute inset-y-0 left-1/3 w-px bg-[#111412]/15 dark:bg-white/15" />
                <div className="absolute inset-y-0 right-1/3 w-px bg-[#111412]/15 dark:bg-white/15" />
                <div className="absolute inset-2 rounded-[2px] border border-[#70E000]/45" />
              </div>

              <div className="min-w-0">
                <span className="block text-[10px] tracking-[0.14em] uppercase text-[#555E58] dark:text-[#92999A]">
                  {copy.membershipIdLabel}
                </span>
                <span
                  dir="ltr"
                  className="block font-mono-tabular text-sm sm:text-base font-bold tracking-[0.14em] text-[#141815] dark:text-[#F5F7F5] truncate"
                >
                  {subscription.membershipId || 'FNZ-8492-GLD'}
                </span>
              </div>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 text-[11px] font-semibold ${
                isExpired ? 'text-[#555E58] dark:text-[#92999A]' : 'text-[#2D6200] dark:text-[#70E000]'
              }`}
            >
              <AppIcon name="sub.shield" size={14} className="shrink-0" />
              <span>{statusCopy.badge}</span>
            </span>
          </div>

          {/* Bottom Credential Grid: Holder, Start Date, Expiration Date */}
          <div className="relative z-10 mt-5 pt-4 border-t border-[#111412]/[0.08] dark:border-white/[0.08] grid grid-cols-3 gap-3 text-start">
            <div className="min-w-0 col-span-3 sm:col-span-1">
              <span className="block text-[10px] uppercase tracking-wider text-[#555E58] dark:text-[#92999A]">
                {labels.holder}
              </span>
              <span className="mt-0.5 block text-xs sm:text-sm font-bold text-[#141815] dark:text-[#F5F7F5] truncate">
                {memberName || 'FENZO Member'}
              </span>
            </div>

            <div className="min-w-0">
              <span className="block text-[10px] uppercase tracking-wider text-[#555E58] dark:text-[#92999A]">
                {copy.startDateLabel}
              </span>
              <span className="mt-0.5 block font-mono-tabular text-xs font-semibold text-[#141815]/90 dark:text-[#F5F7F5]/90 truncate">
                {subscription.status === 'none'
                  ? '—'
                  : formatMembershipDate(subscription.startsAt, language)}
              </span>
            </div>

            <div className="min-w-0 text-end">
              <span className="block text-[10px] uppercase tracking-wider text-[#555E58] dark:text-[#92999A]">
                {copy.expirationDateLabel}
              </span>
              <span className="mt-0.5 block font-mono-tabular text-xs font-semibold text-[#2D6200] dark:text-[#70E000] truncate">
                {subscription.status === 'none'
                  ? '—'
                  : formatMembershipDate(subscription.expiresAt, language)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
