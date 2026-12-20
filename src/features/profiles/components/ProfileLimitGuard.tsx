import React from 'react';
import { isRtlLanguage, Language } from '../../../types/streaming';
import { ProfileLimitSnapshot } from '../services/SubscriptionAccessService';

export interface ProfileLimitGuardRenderContext {
  allowed: boolean;
  isAtLimit: boolean;
  shouldPromptUpgrade: boolean;
  snapshot: ProfileLimitSnapshot;
  trigger: () => void;
  rejectionMessage: string;
}

export interface ProfileLimitGuardProps {
  snapshot: ProfileLimitSnapshot;
  language: Language;
  isLoading?: boolean;
  error?: string | null;
  onAllowed: () => void;
  onLimitReached?: (snapshot: ProfileLimitSnapshot) => void;
  children: (ctx: ProfileLimitGuardRenderContext) => React.ReactNode;
}

/**
 * Presentation-decoupled guard enforcing FREE (5) and PREMIUM (10) profile limits.
 * Never silently discards existing profiles; routes FREE limit hits to the upgrade flow.
 */
export const ProfileLimitGuard: React.FC<ProfileLimitGuardProps> = ({
  snapshot,
  language,
  isLoading = false,
  error = null,
  onAllowed,
  onLimitReached,
  children,
}) => {
  const rtl = isRtlLanguage(language);
  const allowed = !isLoading && !snapshot.isAtLimit;

  const rejectionMessage = snapshot.isFreePlan
    ? language === 'en'
      ? 'You have reached the maximum of 5 profiles on the Free plan. Upgrade to Premium for up to 10 profiles.'
      : language === 'fa'
      ? 'به حداکثر ۵ پروفایل در پلن رایگان رسیده‌اید. برای ساخت تا ۱۰ پروفایل به Premium ارتقا دهید.'
      : 'وصلت إلى الحد الأقصى للملفات الشخصية (5/5). قم بالترقية إلى Premium للحصول على 10 ملفات شخصية.'
    : language === 'en'
    ? 'You have reached the maximum of 10 profiles on the Premium plan.'
    : language === 'fa'
    ? 'به حداکثر ۱۰ پروفایل مجاز در پلن Premium رسیده‌اید.'
    : 'وصلت إلى الحد الأقصى للملفات الشخصية (10/10) في خطة Premium.';

  const trigger = () => {
    if (isLoading) return;
    if (snapshot.isAtLimit) {
      onLimitReached?.(snapshot);
      return;
    }
    onAllowed();
  };

  return (
    <>
      {children({
        allowed,
        isAtLimit: snapshot.isAtLimit,
        shouldPromptUpgrade: snapshot.shouldPromptUpgrade,
        snapshot,
        trigger,
        rejectionMessage,
      })}

      {error && (
        <p
          dir={rtl ? 'rtl' : 'ltr'}
          role="alert"
          className="mt-3 rounded-xl border border-[#70E000]/35 bg-[#111713] px-4 py-2.5 text-xs font-medium text-[#F5F7F4]"
        >
          {error}
        </p>
      )}
    </>
  );
};
