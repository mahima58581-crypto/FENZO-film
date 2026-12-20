import React from 'react';
import { isRtlLanguage, Language } from '../../../types/streaming';
import { SkeletonBase } from '../../../components/Skeleton';
import { ProfileLimitSnapshot } from '../services/SubscriptionAccessService';

export interface ProfileLimitIndicatorProps {
  snapshot: ProfileLimitSnapshot;
  language: Language;
  compact?: boolean;
  isLoading?: boolean;
  className?: string;
}

/**
 * Minimal, luxury dark-emerald profile usage meter.
 * Shows current usage (e.g., 3/5 or 7/10), subscription tier, and subtle lime progress rail.
 */
export const ProfileLimitIndicator: React.FC<ProfileLimitIndicatorProps> = React.memo(
  ({ snapshot, language, compact = false, isLoading = false, className = '' }) => {
    const rtl = isRtlLanguage(language);

    if (isLoading) {
      return (
        <div
          aria-busy="true"
          className={`w-full rounded-xl border border-white/[0.08] bg-[#111713] ${
            compact ? 'p-3' : 'px-4 py-3.5'
          } ${className}`}
        >
          <div className="flex items-center justify-between gap-3">
            <SkeletonBase tone="on-dark" rounded="xs" className="h-3 w-28" />
            <SkeletonBase tone="on-dark" rounded="xs" className="h-3.5 w-10" />
          </div>
          <SkeletonBase tone="on-dark" rounded="full" className="mt-2.5 h-[3px] w-full" />
        </div>
      );
    }

    const planLabel =
      snapshot.subscriptionPlan === 'premium'
        ? language === 'ar'
          ? 'خطة Premium'
          : language === 'fa'
          ? 'پلن Premium'
          : 'Premium Plan'
        : language === 'ar'
        ? 'الخطة المجانية'
        : language === 'fa'
        ? 'پلن رایگان'
        : 'Free Plan';

    const usageTitle =
      language === 'ar'
        ? 'الملفات المستخدمة'
        : language === 'fa'
        ? 'ظرفیت پروفایل‌ها'
        : 'Profiles Used';

    const remainingText = snapshot.isAtLimit
      ? language === 'ar'
        ? 'تم الوصول للحد الأقصى'
        : language === 'fa'
        ? 'تکمیل ظرفیت'
        : 'Limit reached'
      : language === 'ar'
      ? `متبقٍ ${snapshot.remainingCount}`
      : language === 'fa'
      ? `${snapshot.remainingCount} جای خالی`
      : `${snapshot.remainingCount} remaining`;

    return (
      <div
        dir={rtl ? 'rtl' : 'ltr'}
        aria-label={`${usageTitle}: ${snapshot.usageLabel}`}
        className={`rounded-xl border transition-colors duration-200 ${
          snapshot.isAtLimit
            ? 'border-[#70E000]/38 bg-[#111713]'
            : 'border-white/[0.09] bg-[#111713]/90'
        } ${compact ? 'px-3.5 py-2.5' : 'px-4 py-3.5'} ${className}`}
      >
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 min-w-0 text-[11px] sm:text-xs text-[#A0AAA2]">
            <span className="font-medium text-[#F5F7F4] whitespace-nowrap">{planLabel}</span>
            <span aria-hidden="true">·</span>
            <span className={`truncate ${snapshot.isAtLimit ? 'text-[#70E000]' : ''}`}>
              {remainingText}
            </span>
          </div>

          <span className="tabular-nums text-xs sm:text-sm font-semibold tracking-tight text-[#F5F7F4] shrink-0">
            <span className={snapshot.isAtLimit ? 'text-[#70E000]' : 'text-[#F5F7F4]'}>
              {snapshot.currentCount}
            </span>
            <span className="text-[#A0AAA2]/80">/{snapshot.maxProfiles}</span>
          </span>
        </div>

        {/* Subtle 3px Compositor-Only Progress Rail */}
        <div className="mt-2.5 h-[3px] w-full overflow-hidden rounded-full bg-[#080B09]">
          <div
            style={{
              transform: `scaleX(${snapshot.usageRatio})`,
              transformOrigin: rtl ? 'right center' : 'left center',
            }}
            className={`h-full w-full rounded-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              snapshot.isAtLimit ? 'bg-[#70E000]' : 'bg-[#70E000]/80'
            }`}
          />
        </div>
      </div>
    );
  }
);

ProfileLimitIndicator.displayName = 'ProfileLimitIndicator';
