import React, { useEffect, useState } from 'react';
import { AppIcon } from '../../../components/icons';
import { isRtlLanguage, Language, tText } from '../../../types/streaming';
import {
  Profile,
  ProfileAccentColor,
  ProfileTier,
  ProfileType,
} from '../models/profileModel';
import { PROFILES_COPY } from '../utils/profileCopy';
import { PROFILE_PORTRAIT_GALLERY } from '../data/profilePortraits';
import { MagneticButton } from '../../../components/ui/MagneticButton';

interface ProfileEditModalProps {
  language: Language;
  editingProfile?: Profile | null;
  onClose: () => void;
  onValidateName?: (name: string) => string | null;
  onSave: (input: {
    name: string;
    avatarUrl: string;
    accentColor: ProfileAccentColor;
    profileType: ProfileType;
    tier: ProfileTier;
    isKids: boolean;
    language: Language;
    pinCode?: string;
  }) => boolean | void;
}

export const ProfileEditModal: React.FC<ProfileEditModalProps> = ({
  language,
  editingProfile = null,
  onClose,
  onValidateName,
  onSave,
}) => {
  const copy = PROFILES_COPY[language] || PROFILES_COPY.en;
  const rtl = isRtlLanguage(language);

  const [name, setName] = useState(editingProfile?.name || '');
  const [avatarUrl, setAvatarUrl] = useState(
    editingProfile?.avatarUrl || PROFILE_PORTRAIT_GALLERY[0].url
  );
  const [accentColor, setAccentColor] = useState<ProfileAccentColor>(
    editingProfile?.accentColor || 'yellow'
  );
  const [profileType, setProfileType] = useState<ProfileType>(
    editingProfile?.profileType || 'adult'
  );
  const [tier, setTier] = useState<ProfileTier>(editingProfile?.tier || 'standard');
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
    const trimmed = name.trim();
    if (!trimmed) {
      setError(
        language === 'fa'
          ? 'لطفاً نام پروفایل را وارد کنید.'
          : language === 'ar'
          ? 'يرجى إدخال اسم الملف الشخصي.'
          : 'Please enter a profile name.'
      );
      return;
    }
    if (onValidateName) {
      const validationError = onValidateName(trimmed);
      if (validationError) {
        setError(validationError);
        return;
      }
    }
    const result = onSave({
      name: trimmed,
      avatarUrl,
      accentColor,
      profileType,
      tier,
      isKids: profileType === 'kids' || isKids,
      language: profLang,
      pinCode: pinCode.trim() ? pinCode.trim() : undefined,
    });
    if (result === false) return;
    onClose();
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
        className="relative w-full max-w-2xl rounded-2xl border border-white/12 bg-[#111713] p-6 sm:p-8 space-y-6 shadow-[0_32px_80px_-20px_rgba(0,0,0,0.96)]"
      >
        {/* Top Specular Hairline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#70E000]/45 to-transparent"
        />

        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <h2 className="text-xl font-semibold text-[#F5F7F4]">
            {editingProfile ? copy.editProfileTitle : copy.createProfileTitle}
          </h2>
          <MagneticButton
            variant="custom"
            magneticStrength="subtle"
            onClick={onClose}
            aria-label={copy.cancel}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-[#080B09] text-[#A0AAA2] hover:text-[#F5F7F4] hover:border-[#70E000]/55 transition-colors cursor-pointer"
          >
            <AppIcon name="ui.close" size="xs" />
          </MagneticButton>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 max-h-[72vh] overflow-y-auto no-scrollbar pe-1">
          {/* Name + Edition Selector */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#A0AAA2] mb-1.5">
                {profileType === 'kids'
                  ? copy.kidsType
                  : profileType === 'teen'
                  ? copy.teenType
                  : copy.adultType}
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
                className="w-full h-11 px-4 rounded-xl bg-[#080B09] text-sm text-[#F5F7F4] placeholder-[#A0AAA2]/60 border border-white/12 focus:outline-none focus:border-[#70E000]"
              />
            </div>

            <div>
              <span className="block text-xs font-medium text-[#A0AAA2] mb-1.5">
                {copy.tierFieldLabel}
              </span>
              <div className="grid grid-cols-2 gap-1.5 p-1 h-11 rounded-xl bg-[#080B09] border border-white/10">
                {(['standard', 'premium'] as const).map((option) => {
                  const active = tier === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setTier(option)}
                      className={`h-full rounded-lg text-xs font-medium transition-all duration-200 cursor-pointer flex items-center justify-center gap-1.5 ${
                        active
                          ? option === 'premium'
                            ? 'bg-[#70E000] text-[#080B09] font-semibold'
                            : 'bg-[#1D281F] text-[#F5F7F4]'
                          : 'text-[#A0AAA2] hover:text-[#F5F7F4]'
                      }`}
                    >
                      {option === 'premium' && (
                        <svg
                          aria-hidden="true"
                          width="9"
                          height="9"
                          viewBox="0 0 12 12"
                          fill="none"
                          className={active ? 'text-[#080B09]' : 'text-[#70E000]'}
                        >
                          <path d="M6 0.5L11.5 6L6 11.5L0.5 6L6 0.5Z" fill="currentColor" />
                        </svg>
                      )}
                      <span>{option === 'premium' ? copy.premiumLabel : copy.standardLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Curated 3:4 Cinematic Portrait Gallery */}
          <div>
            <label className="block text-xs font-medium text-[#A0AAA2] mb-2.5">
              {copy.avatarGalleryTitle}
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 sm:gap-3">
              {PROFILE_PORTRAIT_GALLERY.map((asset) => {
                const selected = avatarUrl === asset.url;
                return (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={() => {
                      setAvatarUrl(asset.url);
                      setTier(asset.tier);
                      setAccentColor(asset.tier === 'premium' ? 'yellow' : 'blue');
                    }}
                    title={tText(asset.label, language)}
                    className={`group relative aspect-[3/4] w-full rounded-xl overflow-hidden border transition-all duration-200 cursor-pointer ${
                      selected
                        ? 'border-[#70E000] ring-1 ring-[#70E000]/60 shadow-[0_0_20px_-8px_rgba(112,224,0,0.45)]'
                        : 'border-white/10 opacity-75 hover:opacity-100 hover:border-white/30'
                    }`}
                  >
                    <img
                      src={asset.url}
                      alt={tText(asset.label, language)}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#080B09]/85 via-transparent to-transparent"
                    />
                    {asset.tier === 'premium' && (
                      <span
                        aria-hidden="true"
                        className="absolute top-1.5 start-1.5 h-2 w-2 rotate-45 bg-[#70E000]"
                      />
                    )}
                    {selected && (
                      <div className="absolute bottom-1.5 end-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#70E000] text-[#080B09]">
                        <AppIcon name="ui.check" size={11} />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Profile Type, Language & PIN */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#A0AAA2] mb-1.5">
                {language === 'fa' ? 'نوع پروفایل' : language === 'ar' ? 'نوع الملف' : 'Profile Type'}
              </label>
              <select
                value={profileType}
                onChange={(e) => {
                  const t = e.target.value as ProfileType;
                  setProfileType(t);
                  setIsKids(t === 'kids');
                }}
                className="w-full h-11 px-3 rounded-xl bg-[#080B09] text-xs font-medium text-[#F5F7F4] border border-white/12 focus:outline-none focus:border-[#70E000]"
              >
                <option value="adult">{copy.adultType}</option>
                <option value="teen">{copy.teenType}</option>
                <option value="kids">{copy.kidsType}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#A0AAA2] mb-1.5">
                {language === 'fa' ? 'زبان نمایش' : language === 'ar' ? 'لغة العرض' : 'Language'}
              </label>
              <select
                value={profLang}
                onChange={(e) => setProfLang(e.target.value as Language)}
                className="w-full h-11 px-3 rounded-xl bg-[#080B09] text-xs font-medium text-[#F5F7F4] border border-white/12 focus:outline-none focus:border-[#70E000]"
              >
                <option value="en">English (EN)</option>
                <option value="ar">العربية (AR)</option>
                <option value="fa">فارسی (FA)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#A0AAA2] mb-1.5">
                {copy.pinProtected}
              </label>
              <input
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={pinCode}
                onChange={(e) => setPinCode(e.target.value)}
                placeholder="••••"
                className="w-full h-11 px-4 rounded-xl bg-[#080B09] text-sm font-mono tracking-widest text-[#F5F7F4] placeholder-[#A0AAA2]/50 border border-white/12 focus:outline-none focus:border-[#70E000]"
              />
            </div>
          </div>

          {error && <p className="text-xs font-medium text-[#70E000]">{error}</p>}

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] px-5 rounded-lg border border-white/12 bg-transparent text-xs font-medium text-[#A0AAA2] hover:text-[#F5F7F4] transition-colors cursor-pointer"
            >
              {copy.cancel}
            </button>
            <button
              type="submit"
              className="min-h-[42px] px-6 rounded-lg bg-[#70E000] text-[#080B09] text-xs font-semibold hover:bg-[#82F014] transition-colors cursor-pointer"
            >
              {copy.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
