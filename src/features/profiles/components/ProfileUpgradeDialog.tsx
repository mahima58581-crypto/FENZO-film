import React, { useEffect } from 'react';
import { AppIcon } from '../../../components/icons';
import { Language } from '../../../types/streaming';
import { ProfileLimitSnapshot } from '../services/SubscriptionAccessService';
import { ProfileLimitIndicator } from './ProfileLimitIndicator';

export interface ProfileUpgradeDialogProps {
  open: boolean;
  snapshot: ProfileLimitSnapshot;
  language: Language;
  onClose: () => void;
  onUpgrade: () => void;
  onManageProfiles: () => void;
}

/**
 * Luxury Cinematic Upgrade Dialog triggered when a Free account reaches 5/5 profiles.
 * Connects to FENZO's existing subscription flow without simulating a real purchase.
 */
export const ProfileUpgradeDialog: React.FC<ProfileUpgradeDialogProps> = ({
  open,
  snapshot,
  language,
  onClose,
  onUpgrade,
  onManageProfiles,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const isArabic = language === 'ar';
  const isPersian = language === 'fa';
  const isRtl = isArabic || isPersian;

  const title = isArabic
    ? 'وصلت إلى الحد الأقصى للملفات الشخصية'
    : isPersian
    ? 'به حداکثر تعداد پروفایل‌ها رسیده‌اید'
    : 'وصلت إلى الحد الأقصى للملفات الشخصية';

  const description = isArabic
    ? 'يمكنك إنشاء ما يصل إلى 5 ملفات شخصية في الخطة المجانية. قم بالترقية إلى Premium للحصول على 10 ملفات شخصية.'
    : isPersian
    ? 'در پلن رایگان می‌توانید تا ۵ پروفایل بسازید. برای ساخت تا ۱۰ پروفایل به Premium ارتقا دهید.'
    : 'يمكنك إنشاء ما يصل إلى 5 ملفات شخصية في الخطة المجانية. قم بالترقية إلى Premium للحصول على 10 ملفات شخصية.';

  const benefits = isArabic
    ? [
        'إنشاء ما يصل إلى 10 ملفات شخصية لعائلتك وأصدقائك',
        'بطاقات Premium بتصميم سينمائي حصري',
        'قوائم مشاهدة وتوصيات مستقلة لكل ملف شخصي',
        'حماية كاملة برمز PIN وملفات مخصصة للأطفال',
      ]
    : isPersian
    ? [
        'ساخت تا ۱۰ پروفایل اختصاصی برای خانواده و دوستان',
        'کارت‌های Premium با قاب سینمایی ویژه',
        'لیست تماشا و پیشنهادهای مستقل برای هر پروفایل',
        'قفل امنیتی PIN و پروفایل اختصاصی کودک',
      ]
    : [
        'Up to 10 personal profiles for your household',
        'Exclusive cinematic Premium profile card editions',
        'Independent watchlists and tailored recommendations',
        'PIN-protected access and dedicated Kids profiles',
      ];

  const upgradeLabel = isArabic
    ? 'الترقية إلى Premium'
    : isPersian
    ? 'ارتقا به Premium'
    : 'Upgrade to Premium';

  const manageLabel = isArabic
    ? 'إدارة الملفات الحالية'
    : isPersian
    ? 'مدیریت پروفایل‌های فعلی'
    : 'Manage Existing Profiles';

  const closeLabel = isArabic ? 'إغلاق' : isPersian ? 'بستن' : 'Close';
  const benefitsHeading = isArabic
    ? 'مزايا خطة Premium'
    : isPersian
    ? 'مزایای اشتراک Premium'
    : 'Premium Benefits';

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      role="dialog"
      aria-modal="true"
      aria-labelledby="fenzo-upgrade-dialog-title"
      onClick={onClose}
      className="fixed inset-0 z-70 flex items-center justify-center bg-[#080B09]/86 backdrop-blur-md p-4 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg rounded-2xl border border-white/12 bg-[#111713] p-6 sm:p-8 space-y-6 shadow-[0_36px_90px_-20px_rgba(0,0,0,0.96),0_0_48px_-24px_rgba(112,224,0,0.28)]"
      >
        {/* Subtle Luminous Top Hairline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#70E000]/65 to-transparent"
        />

        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#70E000]/35 bg-[#080B09] text-[#70E000]">
            <svg
              aria-hidden="true"
              width="18"
              height="18"
              viewBox="0 0 12 12"
              fill="none"
            >
              <path d="M6 0.6L11.4 6L6 11.4L0.6 6L6 0.6Z" stroke="currentColor" strokeWidth="1.2" />
              <path d="M6 3.4L8.6 6L6 8.6L3.4 6L6 3.4Z" fill="currentColor" />
            </svg>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/12 bg-[#080B09] text-[#A0AAA2] hover:text-[#F5F7F4] hover:border-[#70E000]/55 transition-colors cursor-pointer"
          >
            <AppIcon name="ui.close" size="xs" />
          </button>
        </div>

        {/* Exact Arabic Title & Description */}
        <div className="space-y-2.5">
          <h2
            id="fenzo-upgrade-dialog-title"
            className="text-xl sm:text-2xl font-semibold tracking-tight text-[#F5F7F4] leading-snug"
          >
            {title}
          </h2>
          <p className="text-sm text-[#A0AAA2] leading-relaxed">
            {description}
          </p>
        </div>

        {/* Current Usage Indicator */}
        <ProfileLimitIndicator snapshot={snapshot} language={language} compact />

        {/* Premium Benefits List */}
        <div className="space-y-2.5 border-t border-white/10 pt-5">
          <p className="text-xs font-medium text-[#F5F7F4]">{benefitsHeading}</p>
          <ul className="space-y-2.5">
            {benefits.map((benefit, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#A0AAA2]">
                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#70E000]/14 text-[#70E000]">
                  <AppIcon name="ui.check" size={10} />
                </span>
                <span className="leading-relaxed">{benefit}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Actions */}
        <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => {
              onClose();
              onManageProfiles();
            }}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-white/14 bg-transparent px-5 py-2.5 text-xs sm:text-sm font-medium text-[#F5F7F4] hover:border-white/30 hover:bg-white/[0.04] transition-colors cursor-pointer whitespace-nowrap"
          >
            <AppIcon name="nav.settings" size={14} className="text-[#A0AAA2]" />
            <span>{manageLabel}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onUpgrade();
            }}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#70E000] px-6 py-2.5 text-xs sm:text-sm font-semibold text-[#080B09] hover:bg-[#82F014] transition-colors cursor-pointer whitespace-nowrap shadow-[0_12px_30px_-10px_rgba(112,224,0,0.42)]"
          >
            <span>{upgradeLabel}</span>
            <svg
              aria-hidden="true"
              width="14"
              height="14"
              viewBox="0 0 16 16"
              fill="none"
              className="rtl:rotate-180"
            >
              <path
                d="M3 8H13M13 8L9 4M13 8L9 12"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};
