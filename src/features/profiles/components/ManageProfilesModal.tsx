import React, { useEffect, useState } from 'react';
import { AppIcon } from '../../../components/icons';
import { isRtlLanguage, Language } from '../../../types/streaming';
import { Profile } from '../models/profileModel';
import { PROFILES_COPY } from '../utils/profileCopy';
import { ProfileLimitIndicator } from './ProfileLimitIndicator';
import { ProfileLimitGuard } from './ProfileLimitGuard';
import {
  ProfileLimitSnapshot,
  SubscriptionAccessService,
} from '../services/SubscriptionAccessService';

interface ManageProfilesModalProps {
  profiles: Profile[];
  language: Language;
  limitSnapshot?: ProfileLimitSnapshot;
  onClose: () => void;
  onOpenCreate: () => void;
  onLimitReached?: (snapshot: ProfileLimitSnapshot) => void;
  onOpenEdit: (profile: Profile) => void;
  onDeleteProfile: (profileId: string) => boolean | void;
  onSetDefault: (profileId: string) => void;
}

export const ManageProfilesModal: React.FC<ManageProfilesModalProps> = ({
  profiles,
  language,
  limitSnapshot,
  onClose,
  onOpenCreate,
  onLimitReached,
  onOpenEdit,
  onDeleteProfile,
  onSetDefault,
}) => {
  const copy = PROFILES_COPY[language] || PROFILES_COPY.en;
  const rtl = isRtlLanguage(language);
  const snapshot =
    limitSnapshot ?? SubscriptionAccessService.getLimitSnapshot('free', profiles);

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [warningNotice, setWarningNotice] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (deletingId) {
          setDeletingId(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [deletingId, onClose]);

  const ownerLabel =
    language === 'ar'
      ? 'المالك الأساسي'
      : language === 'fa'
      ? 'مالک اصلی'
      : 'Owner';

  const handleDeleteClick = (profile: Profile) => {
    if (!SubscriptionAccessService.canDeleteProfile(profile, profiles)) {
      setWarningNotice(
        language === 'fa'
          ? 'پروفایل اصلی مالک حساب قابل حذف نیست.'
          : language === 'ar'
          ? 'لا يمكن حذف الملف الشخصي الأساسي لمالك الحساب.'
          : 'The primary account-owner profile cannot be deleted.'
      );
      return;
    }
    setWarningNotice(null);
    setDeletingId(profile.id);
  };

  const confirmDelete = (profileId: string) => {
    onDeleteProfile(profileId);
    setDeletingId(null);
  };

  return (
    <div
      dir={rtl ? 'rtl' : 'ltr'}
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#080B09]/85 backdrop-blur-md p-4 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl rounded-2xl border border-white/12 bg-[#111713] p-6 sm:p-8 space-y-5 shadow-[0_32px_80px_-20px_rgba(0,0,0,0.96)]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#70E000]/45 to-transparent"
        />

        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <h2 className="text-xl font-semibold text-[#F5F7F4]">
              {copy.manageProfilesTitle}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#A0AAA2]">
              {copy.manageProfilesSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.done}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/12 bg-[#080B09] text-[#A0AAA2] hover:text-[#F5F7F4] hover:border-[#70E000]/55 transition-colors cursor-pointer"
          >
            <AppIcon name="ui.close" size="xs" />
          </button>
        </div>

        {/* Live Subscription Capacity Indicator */}
        <ProfileLimitIndicator snapshot={snapshot} language={language} compact />

        {warningNotice && (
          <p
            role="status"
            className="rounded-xl border border-[#70E000]/35 bg-[#080B09] px-4 py-2.5 text-xs font-medium text-[#70E000]"
          >
            {warningNotice}
          </p>
        )}

        <div className="space-y-3 max-h-[52vh] overflow-y-auto no-scrollbar pe-1">
          {profiles.map((profile) => {
            const isOwner = SubscriptionAccessService.isPrimaryOwnerProfile(profile, profiles);
            const deletable = SubscriptionAccessService.canDeleteProfile(profile, profiles);

            return (
              <div
                key={profile.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl bg-[#080B09]/85 p-3.5 sm:p-4 border border-white/[0.08]"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="relative h-14 w-11 rounded-lg overflow-hidden border border-white/15 shrink-0 bg-[#111713]">
                    <img
                      src={profile.avatarUrl}
                      alt={profile.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-top"
                    />
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm sm:text-base font-semibold text-[#F5F7F4] truncate">
                        {profile.name}
                      </h3>
                      {isOwner && (
                        <span className="text-[11px] font-medium text-[#70E000]">
                          {ownerLabel}
                        </span>
                      )}
                      {!isOwner && profile.isDefault && (
                        <span className="text-[11px] font-medium text-[#A0AAA2]">
                          {copy.defaultProfileBadge}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-[#A0AAA2]">
                      {profile.isKids
                        ? copy.kidsType
                        : profile.profileType === 'teen'
                        ? copy.teenType
                        : copy.adultType}
                      {` · ${profile.tier === 'premium' ? copy.premiumLabel : copy.standardLabel}`}
                      {profile.pinCodeHash ? ` · ${copy.pinProtected}` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {!profile.isDefault && (
                    <button
                      type="button"
                      onClick={() => onSetDefault(profile.id)}
                      className="min-h-[36px] px-3 rounded-lg border border-white/12 bg-[#111713] text-xs font-medium text-[#F5F7F4] hover:border-[#70E000]/55 hover:text-[#70E000] transition-colors cursor-pointer"
                    >
                      {copy.setAsDefault}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenEdit(profile);
                    }}
                    aria-label={copy.editProfile}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 bg-[#111713] text-[#F5F7F4]/85 hover:border-[#70E000]/55 hover:text-[#70E000] transition-colors cursor-pointer"
                  >
                    <AppIcon name="profile.edit" size={14} />
                  </button>

                  {deletable && (
                    <button
                      type="button"
                      onClick={() => handleDeleteClick(profile)}
                      aria-label={copy.delete}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 bg-[#111713] text-[#A0AAA2] hover:border-red-500/60 hover:text-red-400 transition-colors cursor-pointer"
                    >
                      <AppIcon name="ui.trash" size={14} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/10">
          <ProfileLimitGuard
            snapshot={snapshot}
            language={language}
            onAllowed={() => {
              onClose();
              onOpenCreate();
            }}
            onLimitReached={(snap) => {
              if (snap.shouldPromptUpgrade && onLimitReached) {
                onClose();
                onLimitReached(snap);
              } else {
                setWarningNotice(
                  language === 'en'
                    ? 'You have reached the maximum of 10 profiles on the Premium plan.'
                    : language === 'fa'
                    ? 'به حداکثر ۱۰ پروفایل در پلن Premium رسیده‌اید.'
                    : 'وصلت إلى الحد الأقصى للملفات الشخصية (10/10) في خطة Premium.'
                );
              }
            }}
          >
            {({ trigger, isAtLimit, shouldPromptUpgrade }) => (
              <button
                type="button"
                onClick={trigger}
                disabled={isAtLimit && !shouldPromptUpgrade}
                className={`inline-flex min-h-[42px] items-center gap-2 rounded-lg border px-5 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                  isAtLimit && !shouldPromptUpgrade
                    ? 'border-white/10 bg-[#080B09] text-[#A0AAA2]/50 cursor-not-allowed'
                    : shouldPromptUpgrade
                    ? 'border-[#70E000]/55 bg-[#70E000]/12 text-[#70E000] hover:bg-[#70E000]/20'
                    : 'border-white/14 bg-[#080B09] text-[#F5F7F4] hover:border-[#70E000]/60 hover:text-[#70E000]'
                }`}
              >
                <AppIcon name="profile.addProfile" size={14} />
                <span>
                  {shouldPromptUpgrade
                    ? language === 'ar'
                      ? 'الترقية إلى Premium'
                      : language === 'fa'
                      ? 'ارتقا به Premium'
                      : 'Upgrade to Premium'
                    : copy.addProfile}
                </span>
              </button>
            )}
          </ProfileLimitGuard>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] px-6 rounded-lg bg-[#70E000] text-[#080B09] text-xs sm:text-sm font-semibold hover:bg-[#82F014] transition-colors cursor-pointer"
          >
            {copy.done}
          </button>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deletingId && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setDeletingId(null)}
          className="fixed inset-0 z-60 flex items-center justify-center bg-[#080B09]/85 backdrop-blur-md p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-white/12 bg-[#111713] p-7 text-center space-y-4 shadow-[0_32px_80px_-20px_rgba(0,0,0,0.96)]"
          >
            <h3 className="text-lg font-semibold text-[#F5F7F4]">{copy.delete}</h3>
            <p className="text-xs sm:text-sm text-[#A0AAA2] leading-relaxed">
              {copy.deleteProfileConfirm}
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeletingId(null)}
                className="min-h-[42px] px-5 rounded-lg border border-white/14 bg-transparent text-xs font-medium text-[#A0AAA2] hover:text-[#F5F7F4] transition-colors cursor-pointer"
              >
                {copy.cancel}
              </button>
              <button
                type="button"
                onClick={() => confirmDelete(deletingId)}
                className="min-h-[42px] px-5 rounded-lg bg-red-600/90 text-white text-xs font-semibold hover:bg-red-500 transition-colors cursor-pointer"
              >
                {copy.delete}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
