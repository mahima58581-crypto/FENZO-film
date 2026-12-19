import React, { useEffect, useState } from 'react';
import { AppIcon } from '../../../components/icons';
import { Language } from '../../../types/streaming';
import { Profile, ProfileAccentColor, ProfileType } from '../models/profileModel';
import { PROFILES_COPY } from '../utils/profileCopy';
import { PROFILE_AVATAR_GALLERY } from '../services/profileService';
import { MediaImage } from '../../../components/MediaImage';
import { MagneticButton } from '../../../components/ui/MagneticButton';

interface ProfileEditModalProps {
  language: Language;
  editingProfile?: Profile | null;
  onClose: () => void;
  onSave: (input: {
    name: string;
    avatarUrl: string;
    accentColor: ProfileAccentColor;
    profileType: ProfileType;
    isKids: boolean;
    language: Language;
    pinCode?: string;
  }) => void;
}

export const ProfileEditModal: React.FC<ProfileEditModalProps> = ({
  language,
  editingProfile = null,
  onClose,
  onSave,
}) => {
  const copy = PROFILES_COPY[language] || PROFILES_COPY.en;
  const [name, setName] = useState(editingProfile?.name || '');
  const [avatarUrl, setAvatarUrl] = useState(editingProfile?.avatarUrl || PROFILE_AVATAR_GALLERY[0]);
  const [accentColor, setAccentColor] = useState<ProfileAccentColor>(editingProfile?.accentColor || 'yellow');
  const [profileType, setProfileType] = useState<ProfileType>(editingProfile?.profileType || 'adult');
  const [isKids, setIsKids] = useState(editingProfile?.isKids || false);
  const [profLang, setProfLang] = useState<Language>(editingProfile?.language || language);
  const [pinCode, setPinCode] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError(
        language === 'fa'
          ? 'لطفاً نام پروفایل را وارد کنید.'
          : language === 'ar'
          ? 'يرجى إدخال اسم الملف الشخصي.'
          : 'Please enter a profile name.'
      );
      return;
    }
    onSave({
      name: name.trim(),
      avatarUrl,
      accentColor,
      profileType,
      isKids: profileType === 'kids' || isKids,
      language: profLang,
      pinCode: pinCode.trim() ? pinCode.trim() : undefined,
    });
    onClose();
  };

  const accentOptions: { id: ProfileAccentColor; bgClass: string; label: string; darkCheck?: boolean }[] = [
    { id: 'yellow', bgClass: 'bg-[#70E000]', label: 'Neon Lime', darkCheck: true },
    { id: 'blue', bgClass: 'bg-[#3E414A]', label: 'Titanium Steel' },
    { id: 'purple', bgClass: 'bg-white dark:bg-[#191A1F]', label: 'Graphite Gray' },
    { id: 'emerald', bgClass: 'bg-[#9D9FA8]', label: 'Ash Silver', darkCheck: true },
    { id: 'rose', bgClass: 'bg-[#F5F5F7]', label: 'Platinum White', darkCheck: true },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fenzo-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="fenzo-modal-panel relative w-full max-w-lg rounded-3xl p-6 sm:p-8 space-y-6"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#9D9FA8]/65 to-transparent"
        />

        <div className="flex items-start justify-between gap-4 border-b border-[#9D9FA8]/25 dark:border-[#9D9FA8]/20 pb-4">
          <div>
            <h2 className="text-xl font-bold text-[#101114] dark:text-[#F5F5F7]">
              {editingProfile ? copy.editProfileTitle : copy.createProfileTitle}
            </h2>
          </div>
          <MagneticButton
            variant="custom"
            magneticStrength="subtle"
            onClick={onClose}
            aria-label={copy.cancel}
            className="fenzo-btn fenzo-btn-icon h-9 w-9"
          >
            <AppIcon name="ui.close" size="xs" />
          </MagneticButton>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 max-h-[70vh] overflow-y-auto no-scrollbar pe-1">
          <div>
            <label className="block text-xs font-semibold text-[#101114] dark:text-[#F5F5F7] mb-1.5">
              {profileType === 'kids' ? copy.kidsType : profileType === 'teen' ? copy.teenType : copy.adultType} Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError(null);
              }}
              placeholder={copy.profileNamePlaceholder}
              maxLength={32}
              className="fenzo-input w-full h-12 px-4 rounded-xl text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#101114] dark:text-[#F5F5F7] mb-2">
              {copy.avatarGalleryTitle}
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
              {PROFILE_AVATAR_GALLERY.map((url, idx) => {
                const selected = avatarUrl === url;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setAvatarUrl(url)}
                    className={`relative h-16 w-16 rounded-2xl overflow-hidden ring-2 transition-all cursor-pointer ${
                      selected ? 'ring-[#9D9FA8] dark:ring-[#70E000] scale-105 shadow-md' : 'ring-[#9D9FA8]/25 dark:ring-[#9D9FA8]/25 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <MediaImage src={url} alt={`Avatar ${idx}`} className="h-full w-full" />
                    {selected && (
                      <div className="absolute inset-0 bg-[#141815]/55 dark:bg-[#3E414A]/45 flex items-center justify-center text-white dark:text-[#F5F5F7]">
                        <AppIcon name="ui.check" size="md" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#101114] dark:text-[#F5F5F7] mb-1.5">
                Profile Type
              </label>
              <select
                value={profileType}
                onChange={(e) => {
                  const t = e.target.value as ProfileType;
                  setProfileType(t);
                  setIsKids(t === 'kids');
                }}
                className="fenzo-input w-full h-11 px-3 rounded-xl text-xs font-semibold"
              >
                <option value="adult">{copy.adultType}</option>
                <option value="teen">{copy.teenType}</option>
                <option value="kids">{copy.kidsType}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#101114] dark:text-[#F5F5F7] mb-1.5">
                Preferred Language
              </label>
              <select
                value={profLang}
                onChange={(e) => setProfLang(e.target.value as Language)}
                className="fenzo-input w-full h-11 px-3 rounded-xl text-xs font-semibold"
              >
                <option value="en">English (EN)</option>
                <option value="ar">العربية (AR)</option>
                <option value="fa">فارسی (FA)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#101114] dark:text-[#F5F5F7] mb-2">
              {copy.accentColorLabel}
            </label>
            <div className="flex items-center gap-3">
              {accentOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setAccentColor(opt.id)}
                  aria-label={opt.label}
                  className={`h-9 w-9 rounded-xl ${opt.bgClass} ring-2 transition-all cursor-pointer flex items-center justify-center ${
                    accentColor === opt.id ? 'ring-[#9D9FA8] dark:ring-[#70E000] scale-110 shadow-md' : 'ring-[#9D9FA8]/30'
                  }`}
                >
                  {accentColor === opt.id && (
                    <AppIcon name="ui.check" size="xs" className={opt.darkCheck ? 'text-[#101114]' : 'text-[#141815] dark:text-[#F5F5F7]'} />
                  )}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#101114] dark:text-[#F5F5F7] mb-1.5">
              Profile PIN (Optional)
            </label>
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              value={pinCode}
              onChange={(e) => setPinCode(e.target.value)}
              placeholder="4-digit PIN code"
              className="fenzo-input w-full h-11 px-4 rounded-xl text-sm font-mono tracking-widest"
            />
          </div>

          {error && <p className="text-xs font-semibold text-[#3E414A] dark:text-[#70E000]">{error}</p>}

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#9D9FA8]/25 dark:border-[#9D9FA8]/20">
            <MagneticButton
              variant="custom"
              magneticStrength="medium"
              onClick={onClose}
              className="fenzo-btn fenzo-btn-secondary min-h-[42px] px-5 text-xs"
            >
              {copy.cancel}
            </MagneticButton>
            <MagneticButton
              type="submit"
              variant="custom"
              magneticStrength="strong"
              className="fenzo-btn fenzo-btn-primary min-h-[42px] px-6 text-xs"
            >
              {copy.save}
            </MagneticButton>
          </div>
        </form>
      </div>
    </div>
  );
};
