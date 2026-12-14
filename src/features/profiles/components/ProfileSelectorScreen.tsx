import React, { useState } from 'react';
import { Plus, Settings, ShieldCheck, User, Lock } from 'lucide-react';
import { Language } from '../../../types/streaming';
import { Profile } from '../models/profileModel';
import { PROFILES_COPY } from '../utils/profileCopy';
import { FenzoWordmark } from '../../../components/FenzoWordmark';
import { MediaImage } from '../../../components/MediaImage';
import { MagneticButton } from '../../../components/ui/MagneticButton';

interface ProfileSelectorScreenProps {
  profiles: Profile[];
  language: Language;
  onSelectProfile: (profileId: string, pin?: string) => boolean;
  onOpenManageProfiles: () => void;
  onOpenCreateProfile: () => void;
}

export const ProfileSelectorScreen: React.FC<ProfileSelectorScreenProps> = ({
  profiles,
  language,
  onSelectProfile,
  onOpenManageProfiles,
  onOpenCreateProfile,
}) => {
  const copy = PROFILES_COPY[language] || PROFILES_COPY.en;
  const [selectedForPin, setSelectedForPin] = useState<Profile | null>(null);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);

  const handleCardClick = (profile: Profile) => {
    if (profile.pinCodeHash) {
      setSelectedForPin(profile);
      setPinInput('');
      setPinError(false);
    } else {
      onSelectProfile(profile.id);
    }
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedForPin) return;
    const success = onSelectProfile(selectedForPin.id, pinInput);
    if (!success) {
      setPinError(true);
      setPinInput('');
    } else {
      setSelectedForPin(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#101114] px-4 py-12 overflow-y-auto">
      {/* Cinematic Background Gradient Mesh */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(157,159,168,0.28),transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_80%_80%,rgba(112,224,0,0.12),transparent_60%)]"
      />

      <div className="relative z-10 w-full max-w-5xl mx-auto text-center space-y-10">
        {/* FENZO Logo Wordmark */}
        <div className="flex justify-center">
          <FenzoWordmark variant="mark" size="lg" className="scale-110" />
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#F5F5F7]">
            {copy.whoIsWatching}
          </h1>
          <p className="text-sm sm:text-base text-[#9D9FA8] max-w-md mx-auto">
            {copy.chooseProfileSubtitle}
          </p>
        </div>

        {/* Profile Cards Grid */}
        <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-8 pt-4">
          {profiles.map((profile) => {
            return (
              <button
                key={profile.id}
                type="button"
                onClick={() => handleCardClick(profile)}
                className="group relative flex flex-col items-center gap-3.5 p-3 rounded-3xl transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#70E000]"
              >
                <div
                  className={`relative h-28 w-28 sm:h-36 sm:w-36 rounded-2xl overflow-hidden ring-2 transition-all duration-300 group-hover:ring-4 group-hover:shadow-[0_20px_40px_-10px_rgba(157,159,168,0.4)] bg-[#191A1F] ${
                    profile.accentColor === 'blue'
                      ? 'ring-[#9D9FA8]'
                      : profile.accentColor === 'purple'
                      ? 'ring-[#70E000]'
                      : profile.accentColor === 'emerald'
                      ? 'ring-[#9D9FA8]'
                      : profile.accentColor === 'rose'
                      ? 'ring-[#F5F5F7]'
                      : 'ring-[#70E000]'
                  }`}
                >
                  <MediaImage
                    src={profile.avatarUrl}
                    alt={profile.name}
                    loading="eager"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  {profile.pinCodeHash && (
                    <div className="absolute top-2.5 end-2.5 flex h-7 w-7 items-center justify-center rounded-xl bg-[#101114]/85 backdrop-blur-md text-[#70E000] ring-1 ring-[#70E000]/45 shadow-md">
                      <Lock className="h-3.5 w-3.5" />
                    </div>
                  )}
                  {profile.isKids && (
                    <div className="absolute bottom-2.5 inset-x-2 flex justify-center">
                      <span className="rounded-full bg-[#3E414A] text-[#F5F5F7] px-2.5 py-0.5 text-[10px] font-bold tracking-wider shadow-sm">
                        {copy.kidsBadge}
                      </span>
                    </div>
                  )}
                </div>

                <div className="text-center">
                  <h3 className="text-base sm:text-lg font-semibold text-[#F5F5F7] group-hover:text-[#70E000] transition-colors truncate max-w-[140px]">
                    {profile.name}
                  </h3>
                  <p className="text-xs text-[#9D9FA8] capitalize">
                    {profile.isKids ? copy.kidsType : profile.profileType === 'teen' ? copy.teenType : copy.adultType}
                  </p>
                </div>
              </button>
            );
          })}

          {/* Add Profile Card - hidden when 3 profiles reached */}
          {profiles.length < 3 && (
            <button
              type="button"
              onClick={onOpenCreateProfile}
              className="group relative flex flex-col items-center gap-3.5 p-3 rounded-3xl transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#70E000]"
            >
              <div className="flex h-28 w-28 sm:h-36 sm:w-36 items-center justify-center rounded-2xl bg-[#191A1F]/75 hover:bg-[#191A1F] ring-2 ring-dashed ring-[#9D9FA8]/35 group-hover:ring-[#9D9FA8] text-[#9D9FA8] group-hover:text-[#F5F5F7] transition-all duration-300 shadow-lg">
                <Plus className="h-10 w-10 transition-transform duration-300 group-hover:scale-110" />
              </div>
              <span className="text-base sm:text-lg font-semibold text-[#9D9FA8] group-hover:text-[#F5F5F7] transition-colors">
                {copy.addProfile}
              </span>
            </button>
          )}
        </div>

        {/* Manage Profiles Button */}
        <div className="pt-6 flex justify-center">
          <MagneticButton
            variant="custom"
            magneticStrength="medium"
            onClick={onOpenManageProfiles}
            className="fenzo-btn fenzo-btn-secondary fenzo-btn-on-dark min-h-[46px] px-6 py-2.5 text-sm"
          >
            <Settings className="h-4 w-4 text-[#70E000]" />
            <span>{copy.manageProfiles}</span>
          </MagneticButton>
        </div>
      </div>

      {/* PIN Verification Modal */}
      {selectedForPin && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedForPin(null)}
          className="fixed inset-0 z-60 flex items-center justify-center bg-[#101114]/88 backdrop-blur-md p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-3xl bg-[#191A1F] p-7 text-center shadow-2xl ring-1 ring-[#9D9FA8]/25"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#70E000]/15 text-[#70E000] ring-1 ring-[#70E000]/40 mb-4 shadow-inner">
              <Lock className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-bold text-[#F5F5F7]">{copy.enterPinTitle}</h3>
            <p className="mt-1.5 text-xs text-[#9D9FA8] leading-relaxed">
              {copy.enterPinPrompt} ({selectedForPin.name})
            </p>

            <form onSubmit={handlePinSubmit} className="mt-6 space-y-4">
              <input
                type="password"
                inputMode="numeric"
                maxLength={6}
                autoFocus
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value);
                  setPinError(false);
                }}
                placeholder="••••"
                className="h-14 w-40 mx-auto text-center text-2xl tracking-widest rounded-2xl bg-[#101114] text-[#F5F5F7] ring-1 ring-[#9D9FA8]/30 focus:outline-none focus:ring-2 focus:ring-[#9D9FA8]"
              />

              {pinError && (
                <p className="text-xs font-semibold text-[#70E000]">{copy.incorrectPin}</p>
              )}

              <div className="flex items-center justify-center gap-3 pt-2">
                <MagneticButton
                  variant="custom"
                  magneticStrength="medium"
                  onClick={() => setSelectedForPin(null)}
                  className="fenzo-btn fenzo-btn-secondary fenzo-btn-on-dark min-h-[42px] px-4 text-xs"
                >
                  {copy.cancel}
                </MagneticButton>
                <MagneticButton
                  type="submit"
                  variant="custom"
                  magneticStrength="strong"
                  className="fenzo-btn fenzo-btn-primary min-h-[42px] px-6 text-xs"
                >
                  {copy.confirm}
                </MagneticButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
