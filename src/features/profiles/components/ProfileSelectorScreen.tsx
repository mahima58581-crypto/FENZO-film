import React, { useEffect, useRef, useState } from 'react';
import { AppIcon } from '../../../components/icons';
import { isRtlLanguage, Language } from '../../../types/streaming';
import { Profile } from '../models/profileModel';
import { PROFILES_COPY } from '../utils/profileCopy';
import { FenzoWordmark } from '../../../components/FenzoWordmark';
import { FenzoShieldLoader } from '../../../components/loading';
import { FenzoServerError } from '../../../components/errors';
import { isServerError } from '../../../utils/serverError';
import { ProfileCard } from './ProfileCard';
import { AddProfileCard } from './AddProfileCard';
import { ProfileLimitIndicator } from './ProfileLimitIndicator';
import { ProfileLimitGuard } from './ProfileLimitGuard';
import {
  ProfileLimitSnapshot,
  SubscriptionAccessService,
} from '../services/SubscriptionAccessService';

interface ProfileSelectorScreenProps {
  profiles: Profile[];
  activeProfileId?: string | null;
  language: Language;
  limitSnapshot?: ProfileLimitSnapshot;
  isLoading?: boolean;
  error?: string | null;
  serverError?: string | null;
  serverErrorStatus?: number | null;
  onRetry?: () => void;
  onBackToHome?: () => void;
  onSelectProfile: (profileId: string, pin?: string) => boolean;
  onOpenManageProfiles: () => void;
  onOpenCreateProfile: () => void;
  onLimitReached?: (snapshot: ProfileLimitSnapshot) => void;
  onOpenEditProfile?: (profile: Profile) => void;
  onClose?: () => void;
}

/**
 * FENZO Luxury Cinematic Profile Selection Screen.
 * Enforces Free (5) / Premium (10) subscription limits via ProfileLimitIndicator & ProfileLimitGuard.
 */
export const ProfileSelectorScreen: React.FC<ProfileSelectorScreenProps> = ({
  profiles,
  activeProfileId = null,
  language,
  limitSnapshot,
  isLoading = false,
  error = null,
  serverError = null,
  serverErrorStatus = null,
  onRetry,
  onBackToHome,
  onSelectProfile,
  onOpenManageProfiles,
  onOpenCreateProfile,
  onLimitReached,
  onOpenEditProfile,
  onClose,
}) => {
  const copy = PROFILES_COPY[language] || PROFILES_COPY.en;
  const rtl = isRtlLanguage(language);

  const snapshot =
    limitSnapshot ?? SubscriptionAccessService.getLimitSnapshot('free', profiles);

  const [editMode, setEditMode] = useState(false);
  const [selectingId, setSelectingId] = useState<string | null>(null);
  const [exiting, setExiting] = useState(false);
  const [selectedForPin, setSelectedForPin] = useState<Profile | null>(null);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (selectedForPin) {
        setSelectedForPin(null);
      } else if (editMode) {
        setEditMode(false);
      } else if (onClose) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedForPin, editMode, onClose]);

  const commitSelectionWithTransition = (profileId: string, pin?: string): boolean => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      return onSelectProfile(profileId, pin);
    }

    if (pin !== undefined) {
      setSelectingId(profileId);
      setExiting(true);
      timerRef.current = window.setTimeout(() => {
        onSelectProfile(profileId, pin);
      }, 420);
      return true;
    }

    setSelectingId(profileId);
    timerRef.current = window.setTimeout(() => {
      setExiting(true);
      timerRef.current = window.setTimeout(() => {
        onSelectProfile(profileId);
      }, 260);
    }, 340);

    return true;
  };

  const handleCardSelect = (profile: Profile) => {
    if (selectingId) return;
    if (profile.pinCodeHash) {
      setSelectedForPin(profile);
      setPinInput('');
      setPinError(false);
      return;
    }
    commitSelectionWithTransition(profile.id);
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedForPin) return;
    const unlocked = onSelectProfile(selectedForPin.id, pinInput);
    if (!unlocked) {
      setPinError(true);
      setPinInput('');
      return;
    }
    setSelectedForPin(null);
  };

  const showAddSlot = !editMode && (snapshot.remainingCount > 0 || snapshot.shouldPromptUpgrade);
  const totalSlots = profiles.length + (showAddSlot ? 1 : 0);

  const gridWidthClass =
    totalSlots <= 3
      ? 'max-w-[780px] grid-cols-2 sm:grid-cols-3'
      : totalSlots === 4
      ? 'max-w-[1040px] grid-cols-2 sm:grid-cols-2 md:grid-cols-4'
      : 'max-w-[1260px] grid-cols-2 sm:grid-cols-3 lg:grid-cols-5';

  return (
    <div
      dir={rtl ? 'rtl' : 'ltr'}
      role="dialog"
      aria-modal="true"
      aria-label={copy.whoIsWatching}
      className={`fenzo-profile-stage fixed inset-0 z-50 flex flex-col justify-between px-4 sm:px-8 py-6 sm:py-10 overflow-y-auto ${
        exiting ? 'is-exiting' : ''
      }`}
    >
      {/* Top Bar — Unmodified FENZO Mark + Quiet Close Affordance */}
      <div className="relative z-10 w-full max-w-[1260px] mx-auto flex items-center justify-between gap-4">
        <FenzoWordmark variant="mark" size="md" />

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.closeSelector}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/12 bg-[#111713]/80 text-[#A0AAA2] hover:text-[#F5F7F4] hover:border-[#70E000]/55 transition-colors cursor-pointer"
          >
            <AppIcon name="ui.close" size="xs" />
          </button>
        )}
      </div>

      {/* Main Centered Stage */}
      <div className="relative z-10 w-full my-auto py-8 sm:py-12 flex flex-col items-center">
        {/* Minimal Cinematic Heading & Usage Indicator */}
        <div className="text-center max-w-xl mx-auto mb-8 sm:mb-10 space-y-2.5 w-full">
          <h1 className="text-[28px] sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-[#F5F7F4] leading-[1.15]">
            {copy.whoIsWatching}
          </h1>
          <p className="text-sm sm:text-[15px] text-[#A0AAA2] leading-relaxed">
            {copy.chooseProfileSubtitle}
          </p>

          <div className="pt-3 max-w-xs mx-auto w-full">
            <ProfileLimitIndicator
              snapshot={snapshot}
              language={language}
              isLoading={isLoading}
              compact
            />
          </div>
        </div>

        {/* Loading / Server Error / Empty State */}
        {isLoading && profiles.length === 0 ? (
          <div className="py-12 flex items-center justify-center" aria-busy="true">
            <FenzoShieldLoader size="md" language={language} showLabel showDots />
          </div>
        ) : (serverError || (error && profiles.length === 0 && isServerError(error, serverErrorStatus))) ? (
          <div className="w-full max-w-3xl">
            <FenzoServerError
              variant="section"
              language={language}
              error={serverError || error}
              statusCode={serverErrorStatus}
              onRetry={onRetry}
              onBackToHome={onBackToHome || onClose}
            />
          </div>
        ) : !isLoading && profiles.length === 0 ? (
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#111713] p-8 text-center space-y-4">
            <p className="text-sm text-[#A0AAA2]">
              {language === 'ar'
                ? 'لا توجد ملفات شخصية حالياً. أنشئ أول ملف للبدء.'
                : language === 'fa'
                ? 'هنوز پروفایلی ساخته نشده است. اولین پروفایل را بسازید.'
                : 'No profiles yet. Create your first profile to begin.'}
            </p>
            <button
              type="button"
              onClick={onOpenCreateProfile}
              className="inline-flex min-h-[42px] items-center justify-center rounded-lg bg-[#70E000] px-6 text-xs font-semibold text-[#080B09] hover:bg-[#82F014] transition-colors cursor-pointer"
            >
              {copy.addProfile}
            </button>
          </div>
        ) : (
          <div className={`w-full mx-auto grid gap-4 sm:gap-6 lg:gap-7 ${gridWidthClass}`}>
            {profiles.map((profile) => {
              const isSelecting = selectingId === profile.id;
              const isDimmed = Boolean(selectingId && selectingId !== profile.id);
              const isActive = activeProfileId === profile.id;

              return (
                <ProfileCard
                  key={profile.id}
                  profile={profile}
                  language={language}
                  isActive={isActive}
                  isSelecting={isSelecting}
                  isDimmed={isDimmed}
                  editMode={editMode}
                  onSelect={handleCardSelect}
                  onEdit={onOpenEditProfile}
                />
              );
            })}

            {showAddSlot && (
              <ProfileLimitGuard
                snapshot={snapshot}
                language={language}
                isLoading={isLoading}
                onAllowed={onOpenCreateProfile}
                onLimitReached={onLimitReached}
              >
                {({ trigger }) => (
                  <AddProfileCard
                    language={language}
                    isDimmed={Boolean(selectingId)}
                    onClick={trigger}
                  />
                )}
              </ProfileLimitGuard>
            )}
          </div>
        )}

        {/* Clear Arabic Limit / Validation Error Notice */}
        {(error || (snapshot.isAtLimit && !snapshot.isFreePlan)) && (
          <p
            role="status"
            className="mt-6 max-w-md text-center rounded-xl border border-[#70E000]/30 bg-[#111713] px-4 py-2.5 text-xs text-[#F5F7F4]"
          >
            {error ||
              (language === 'en'
                ? 'You have reached the maximum of 10 profiles on the Premium plan.'
                : language === 'fa'
                ? 'به حداکثر ۱۰ پروفایل در پلن Premium رسیده‌اید.'
                : 'وصلت إلى الحد الأقصى للملفات الشخصية (10/10) في خطة Premium.')}
          </p>
        )}

        {/* Bottom Action Bar — Refined Minimal Controls */}
        <div className="mt-9 sm:mt-11 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setEditMode((prev) => !prev)}
            className={`inline-flex items-center gap-2 min-h-[42px] px-5 py-2 rounded-lg text-xs sm:text-sm font-medium border transition-all duration-200 cursor-pointer whitespace-nowrap ${
              editMode
                ? 'bg-[#70E000] text-[#080B09] border-[#70E000] hover:bg-[#82F014]'
                : 'bg-[#111713] text-[#F5F7F4] border-white/14 hover:border-[#70E000]/55 hover:text-[#70E000]'
            }`}
          >
            <AppIcon name={editMode ? 'ui.check' : 'profile.edit'} size={14} />
            <span>{editMode ? copy.finishEditing : copy.editModeLabel}</span>
          </button>

          <button
            type="button"
            onClick={onOpenManageProfiles}
            className="inline-flex items-center gap-2 min-h-[42px] px-5 py-2 rounded-lg text-xs sm:text-sm font-medium border border-white/10 bg-transparent text-[#A0AAA2] hover:text-[#F5F7F4] hover:border-white/25 transition-colors cursor-pointer whitespace-nowrap"
          >
            <AppIcon name="nav.settings" size={14} />
            <span>{copy.manageProfiles}</span>
          </button>
        </div>
      </div>

      <div className="h-2 shrink-0" aria-hidden="true" />

      {/* PIN Verification Modal */}
      {selectedForPin && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedForPin(null)}
          className="fixed inset-0 z-60 flex items-center justify-center bg-[#080B09]/85 backdrop-blur-md p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl border border-white/12 bg-[#111713] p-7 text-center shadow-[0_32px_80px_-20px_rgba(0,0,0,0.95)]"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#70E000]/35 bg-[#080B09] text-[#70E000] mb-4">
              <AppIcon name="party.private" size={20} />
            </div>
            <h3 className="text-lg font-semibold text-[#F5F7F4]">{copy.enterPinTitle}</h3>
            <p className="mt-1.5 text-xs text-[#A0AAA2] leading-relaxed">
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
                className="h-13 w-44 mx-auto text-center text-2xl tracking-[0.35em] rounded-xl bg-[#080B09] text-[#F5F7F4] border border-white/15 focus:outline-none focus:border-[#70E000]"
              />

              {pinError && (
                <p className="text-xs font-medium text-[#70E000]">{copy.incorrectPin}</p>
              )}

              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedForPin(null)}
                  className="min-h-[42px] px-5 rounded-lg border border-white/12 bg-transparent text-xs font-medium text-[#A0AAA2] hover:text-[#F5F7F4] transition-colors cursor-pointer"
                >
                  {copy.cancel}
                </button>
                <button
                  type="submit"
                  className="min-h-[42px] px-6 rounded-lg bg-[#70E000] text-[#080B09] text-xs font-semibold hover:bg-[#82F014] transition-colors cursor-pointer"
                >
                  {copy.confirm}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
