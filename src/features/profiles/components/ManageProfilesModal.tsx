import React, { useEffect, useState } from 'react';
import { AppIcon } from '../../../components/icons';
import { Language } from '../../../types/streaming';
import { Profile } from '../models/profileModel';
import { PROFILES_COPY } from '../utils/profileCopy';
import { MediaImage } from '../../../components/MediaImage';
import { MagneticButton } from '../../../components/ui/MagneticButton';

interface ManageProfilesModalProps {
  profiles: Profile[];
  language: Language;
  onClose: () => void;
  onOpenCreate: () => void;
  onOpenEdit: (profile: Profile) => void;
  onDeleteProfile: (profileId: string) => void;
  onSetDefault: (profileId: string) => void;
}

export const ManageProfilesModal: React.FC<ManageProfilesModalProps> = ({
  profiles,
  language,
  onClose,
  onOpenCreate,
  onOpenEdit,
  onDeleteProfile,
  onSetDefault,
}) => {
  const copy = PROFILES_COPY[language] || PROFILES_COPY.en;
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

  const handleDeleteClick = (profile: Profile) => {
    if (profiles.length <= 1) {
      setWarningNotice(
        language === 'fa'
          ? 'حفظ حداقل یک پروفایل الزامی است.'
          : language === 'ar'
          ? 'يجب الإبقاء على ملف شخصي واحد على الأقل.'
          : 'You must keep at least one profile.'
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
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fenzo-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="fenzo-modal-panel relative w-full max-w-2xl rounded-3xl p-6 sm:p-8 space-y-6"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#9D9FA8]/65 to-transparent"
        />

        <div className="flex items-start justify-between gap-4 border-b border-[#9D9FA8]/25 dark:border-[#9D9FA8]/20 pb-5">
          <div>
            <h2 className="text-xl font-bold text-[#101114] dark:text-[#F5F5F7]">
              {copy.manageProfilesTitle}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#555E58] dark:text-[#9D9FA8]">
              {copy.manageProfilesSubtitle}
            </p>
          </div>
          <MagneticButton
            variant="custom"
            magneticStrength="subtle"
            onClick={onClose}
            aria-label={copy.done}
            className="fenzo-btn fenzo-btn-icon h-9 w-9"
          >
            <AppIcon name="ui.close" size="xs" />
          </MagneticButton>
        </div>

        {warningNotice && (
          <p
            role="status"
            className="rounded-xl bg-[#3E414A]/10 dark:bg-[#191A1F] border border-[#9D9FA8]/45 px-4 py-2.5 text-xs font-semibold text-[#3E414A] dark:text-[#70E000]"
          >
            {warningNotice}
          </p>
        )}

        <div className="space-y-3.5 max-h-[60vh] overflow-y-auto no-scrollbar pe-1">
          {profiles.map((profile) => (
            <div
              key={profile.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl bg-[#F5F5F7] dark:bg-[#101114]/80 p-4 border border-[#9D9FA8]/25 dark:border-[#9D9FA8]/20"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="relative h-14 w-14 rounded-xl overflow-hidden ring-2 ring-[#9D9FA8]/65 dark:ring-[#70E000]/55 shrink-0 bg-white dark:bg-[#191A1F]">
                  <MediaImage src={profile.avatarUrl} alt={profile.name} className="h-full w-full" />
                  {profile.isKids && (
                    <span className="absolute bottom-1 inset-x-1 text-center rounded bg-[#141815] text-white dark:bg-[#3E414A] dark:text-[#F5F5F7] text-[9px] font-bold">
                      {copy.kidsBadge}
                    </span>
                  )}
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-[#101114] dark:text-[#F5F5F7] truncate">
                      {profile.name}
                    </h3>
                    {profile.isDefault && (
                      <span className="rounded-md bg-[#70E000]/16 text-[#2D6200] dark:bg-[#70E000]/20 dark:text-[#70E000] px-2 py-0.5 text-[10px] font-bold">
                        {copy.defaultProfileBadge}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#555E58] dark:text-[#9D9FA8] capitalize">
                    {profile.isKids ? copy.kidsType : profile.profileType === 'teen' ? copy.teenType : copy.adultType}
                    {profile.pinCodeHash ? ` · ${copy.pinProtected}` : ''}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {!profile.isDefault && (
                  <MagneticButton
                    variant="custom"
                    magneticStrength="subtle"
                    onClick={() => onSetDefault(profile.id)}
                    className="fenzo-btn fenzo-btn-secondary min-h-[36px] px-3 py-1.5 text-xs"
                  >
                    {copy.setAsDefault}
                  </MagneticButton>
                )}

                <MagneticButton
                  variant="custom"
                  magneticStrength="subtle"
                  onClick={() => {
                    onClose();
                    onOpenEdit(profile);
                  }}
                  aria-label={copy.editProfile}
                  className="fenzo-btn fenzo-btn-icon h-9 w-9"
                >
                  <AppIcon name="profile.edit" size="xs" />
                </MagneticButton>

                {profiles.length > 1 && (
                  <MagneticButton
                    variant="custom"
                    magneticStrength="subtle"
                    onClick={() => handleDeleteClick(profile)}
                    aria-label={copy.delete}
                    className="fenzo-btn fenzo-btn-destructive h-9 w-9 p-0"
                  >
                    <AppIcon name="ui.trash" size="xs" />
                  </MagneticButton>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className={`flex flex-wrap items-center ${profiles.length < 3 ? 'justify-between' : 'justify-end'} gap-4 pt-4 border-t border-[#9D9FA8]/25 dark:border-[#9D9FA8]/20`}>
          {profiles.length < 3 && (
            <MagneticButton
              variant="custom"
              magneticStrength="medium"
              onClick={() => {
                onClose();
                onOpenCreate();
              }}
              className="fenzo-btn fenzo-btn-secondary min-h-[44px] px-5 py-2.5 text-xs sm:text-sm"
            >
              <AppIcon name="profile.addProfile" size="xs" />
              <span>{copy.addProfile}</span>
            </MagneticButton>
          )}

          <MagneticButton
            variant="custom"
            magneticStrength="strong"
            onClick={onClose}
            className="fenzo-btn fenzo-btn-primary min-h-[44px] px-6 py-2.5 text-xs sm:text-sm"
          >
            {copy.done}
          </MagneticButton>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deletingId && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setDeletingId(null)}
          className="fenzo-modal-backdrop fixed inset-0 z-60 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="fenzo-modal-panel w-full max-w-md rounded-3xl p-7 text-center border-[#9D9FA8]/40 space-y-4"
          >
            <h3 className="text-lg font-bold text-[#101114] dark:text-[#F5F5F7]">{copy.delete}</h3>
            <p className="text-xs sm:text-sm text-[#555E58] dark:text-[#9D9FA8] leading-relaxed">
              {copy.deleteProfileConfirm}
            </p>
            <div className="flex items-center justify-center gap-3 pt-3">
              <MagneticButton
                variant="custom"
                magneticStrength="medium"
                onClick={() => setDeletingId(null)}
                className="fenzo-btn fenzo-btn-secondary min-h-[42px] px-5 text-xs"
              >
                {copy.cancel}
              </MagneticButton>
              <MagneticButton
                variant="custom"
                magneticStrength="medium"
                onClick={() => confirmDelete(deletingId)}
                className="fenzo-btn fenzo-btn-destructive min-h-[42px] px-5 text-xs"
              >
                {copy.delete}
              </MagneticButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
