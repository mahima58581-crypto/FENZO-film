import React, { useEffect, useRef, useState } from 'react';
import { AppIcon } from './icons';
import {
  GenreId,
  Language,
  MediaItem,
  tText,
  UserAccount,
  UserPreferences,
  WatchProgress,
} from '../types/streaming';
import { USER_AVATAR_URL } from '../data/catalog';
import { UI_COPY } from '../i18n/translations';
import { MediaImage } from './MediaImage';
import { FenzoShieldLoader } from './loading';
import { FenzoServerErrorPage } from './errors';
import { PosterCard } from './PosterCard';
import { ProfileSkeleton, useDelayedLoading } from './Skeleton';
import { EpisodeNotification } from '../features/notifications/models/notificationModel';
import { formatRelativeNotificationTime } from '../features/notifications/services/notificationService';
import { RatingSystemId } from '../features/content-rating/models/contentRatingModel';
import { UserTasteProfileModel } from '../features/recommendations/models/recommendationModel';
import { UserTasteProfileCard } from '../features/recommendations/components/UserTasteProfileCard';
import { RECOMMENDATIONS_COPY } from '../features/recommendations/utils/recommendationsCopy';
import { MagneticButton } from './ui/MagneticButton';
import { Profile } from '../features/profiles/models/profileModel';
import { ProfileCard } from '../features/profiles/components/ProfileCard';
import { AddProfileCard } from '../features/profiles/components/AddProfileCard';
import { ProfileLimitIndicator } from '../features/profiles/components/ProfileLimitIndicator';
import { ProfileLimitGuard } from '../features/profiles/components/ProfileLimitGuard';
import {
  ProfileLimitSnapshot,
  SubscriptionAccessService,
} from '../features/profiles/services/SubscriptionAccessService';
import { PROFILES_COPY } from '../features/profiles/utils/profileCopy';

interface ProfileScreenProps {
  catalog: MediaItem[];
  language: Language;
  account: UserAccount;
  preferences: UserPreferences;
  ratingSystem: RatingSystemId;
  watchlist: string[];
  watchHistoryIds: string[];
  progressMap: Record<string, WatchProgress>;
  notifications: EpisodeNotification[];
  tasteProfile?: UserTasteProfileModel | null;
  explicitFavoriteGenres?: GenreId[];
  isLoading?: boolean;
  error?: string | null;
  errorStatus?: number | null;
  onRetry?: () => void;
  onBackToHome?: () => void;
  onToggleFavoriteGenre?: (genreId: GenreId) => void;
  onToggleFavoriteMovie?: (movieId: string) => void;
  onRemoveMovieExclusion?: (movieId: string) => void;
  onOpenDetails: (item: MediaItem) => void;
  onPlay: (item: MediaItem) => void;
  onToggleWatchlist: (id: string) => void;
  onClearHistory: () => void;
  onOpenHistoryPage: () => void;
  onOpenSettings: () => void;
  onOpenAuth: (mode: 'signin' | 'register') => void;
  onSignOut: () => void;
  onMarkNotificationRead: (id: string) => void;
  onMarkAllNotificationsRead: () => void;
  onClearAllNotifications?: () => void;
  onToggleLanguage: (lang: Language) => void;
  onUpdateAccount?: (patch: Partial<UserAccount>) => void;
  onShowToast?: (msg: string) => void;
  onNavigateToMembership?: () => void;
  onOpenProfiles?: () => void;
  profiles?: Profile[];
  activeProfileId?: string | null;
  limitSnapshot?: ProfileLimitSnapshot;
  onSelectProfile?: (profileId: string, pin?: string) => boolean;
  onOpenCreateProfile?: () => void;
  onOpenEditProfile?: (profile: Profile) => void;
  onLimitReached?: (snapshot: ProfileLimitSnapshot) => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  catalog,
  language,
  account,
  preferences,
  ratingSystem,
  watchlist,
  watchHistoryIds,
  progressMap,
  notifications,
  tasteProfile = null,
  explicitFavoriteGenres = [],
  isLoading = false,
  error = null,
  errorStatus = null,
  onRetry,
  onBackToHome,
  onToggleFavoriteGenre,
  onToggleFavoriteMovie,
  onRemoveMovieExclusion,
  onOpenDetails,
  onPlay,
  onToggleWatchlist,
  onClearHistory,
  onOpenHistoryPage,
  onOpenSettings,
  onOpenAuth,
  onSignOut,
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  onClearAllNotifications,
  onToggleLanguage,
  onUpdateAccount,
  onShowToast,
  onNavigateToMembership,
  onOpenProfiles,
  profiles = [],
  activeProfileId = null,
  limitSnapshot,
  onSelectProfile,
  onOpenCreateProfile,
  onOpenEditProfile,
  onLimitReached,
}) => {
  const copy = UI_COPY[language].profile;
  const authCopy = UI_COPY[language].auth;
  const notifCopy = UI_COPY[language].notifications;
  const tasteCopy = RECOMMENDATIONS_COPY[language].profile;
  const profilesCopy = PROFILES_COPY[language] || PROFILES_COPY.en;
  const resolvedLimitSnapshot =
    limitSnapshot ?? SubscriptionAccessService.getLimitSnapshot(account, profiles);
  const showSkeleton = useDelayedLoading(Boolean(isLoading), 110);
  const [activeTab, setActiveTab] = useState<'profiles' | 'watchlist' | 'continue' | 'history' | 'taste' | 'notifications'>('watchlist');
  const DEFAULT_COVER_POS = { x: 50, y: 50, zoom: 1 };
  const activeCoverPos = account.coverPosition ?? DEFAULT_COVER_POS;

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [adjustCoverModalOpen, setAdjustCoverModalOpen] = useState(false);
  const [draftName, setDraftName] = useState(account.name);
  const [draftAvatar, setDraftAvatar] = useState<string | undefined>(account.avatarUrl);
  const [draftCover, setDraftCover] = useState<string | undefined>(account.coverUrl);
  const [draftCoverPos, setDraftCoverPos] = useState(activeCoverPos);
  const [isDraggingCover, setIsDraggingCover] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const modalCoverInputRef = useRef<HTMLInputElement | null>(null);
  const previewBoxRef = useRef<HTMLDivElement | null>(null);
  const dragOriginRef = useRef<{ pointerX: number; pointerY: number; startX: number; startY: number } | null>(null);

  useEffect(() => {
    if (!editModalOpen && !adjustCoverModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (adjustCoverModalOpen) {
        setAdjustCoverModalOpen(false);
      } else {
        setEditModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editModalOpen, adjustCoverModalOpen]);

  const watchlistItems = catalog.filter((item) => watchlist.includes(item.id));
  const continueItems = catalog.filter((item) => Boolean(progressMap[item.id]));
  const historyItems = watchHistoryIds
    .map((id) => catalog.find((item) => item.id === id))
    .filter((item): item is MediaItem => Boolean(item));
  const unreadCount = notifications.filter((n) => !n.read).length;

  const profileEditCopy =
    language === 'fa'
      ? {
          editProfile: 'ویرایش پروفایل',
          addCoverPhoto: 'تغییر تصویر کارت',
          adjustCoverPhoto: 'تنظیم تصویر',
          removeCoverPhoto: 'حذف تصویر کارت',
          coverLabel: 'تصویر پس‌زمینه کارت',
          adjustModalTitle: 'تنظیم کادر و موقعیت تصویر کارت',
          adjustModalSubtitle: 'تصویر را با ماوس یا لمس بکشید و با اسلایدرها زوم و موقعیت آن را تنظیم کنید.',
          dragHint: 'برای جابه‌جایی تصویر را بکشید',
          zoomLabel: 'بزرگ‌نمایی',
          posXLabel: 'موقعیت افقی',
          posYLabel: 'موقعیت عمودی',
          resetPosition: 'بازنشانی مرکز',
          savePosition: 'ذخیره کادر',
          positionSavedToast: 'تنظیمات کادر تصویر کارت ذخیره شد.',
          modalTitle: 'ویرایش پروفایل و تصویر',
          modalSubtitle: 'تصویر پروفایل، پس‌زمینه کارت و نام نمایشی خود را تغییر دهید.',
          uploadPhoto: 'انتخاب عکس',
          resetPhoto: 'بازگردانی پیش‌فرض',
          displayName: 'نام نمایشی',
          saveChanges: 'ذخیره تغییرات',
          cancel: 'انصراف',
          invalidFile: 'لطفاً یک فایل تصویر معتبر انتخاب کنید.',
          savedToast: 'پروفایل شما با موفقیت به‌روزرسانی شد.',
          coverSavedToast: 'تصویر کارت پروفایل به‌روزرسانی شد.',
        }
      : language === 'ar'
      ? {
          editProfile: 'تعديل الملف الشخصي',
          addCoverPhoto: 'تغيير صورة البطاقة',
          adjustCoverPhoto: 'ضبط الصورة',
          removeCoverPhoto: 'إزالة صورة البطاقة',
          coverLabel: 'صورة خلفية البطاقة',
          adjustModalTitle: 'ضبط موضع وحجم صورة البطاقة',
          adjustModalSubtitle: 'اسحب الصورة لضبط الكادر أو استخدم أشرطة التمرير للتكبير والمحاذاة.',
          dragHint: 'اسحب الصورة لتحريكها',
          zoomLabel: 'التكبير',
          posXLabel: 'الموضع الأفقي',
          posYLabel: 'الموضع العمودي',
          resetPosition: 'إعادة التوسيط',
          savePosition: 'حفظ الإطار',
          positionSavedToast: 'تم حفظ إعدادات صورة البطاقة.',
          modalTitle: 'تعديل الملف الشخصي والصورة',
          modalSubtitle: 'قم بتغيير صورة حسابك وصورة البطاقة والاسم المعروض.',
          uploadPhoto: 'اختيار صورة',
          resetPhoto: 'استعادة الافتراضية',
          displayName: 'الاسم المعروض',
          saveChanges: 'حفظ التغييرات',
          cancel: 'إلغاء',
          invalidFile: 'يرجى اختيار ملف صورة صالح.',
          savedToast: 'تم تحديث ملفك الشخصي بنجاح.',
          coverSavedToast: 'تم تحديث صورة بطاقة الملف الشخصي.',
        }
      : {
          editProfile: 'Edit Profile',
          addCoverPhoto: 'Card Photo',
          adjustCoverPhoto: 'Adjust Photo',
          removeCoverPhoto: 'Remove Cover',
          coverLabel: 'Card Background Photo',
          adjustModalTitle: 'Adjust Card Cover Photo',
          adjustModalSubtitle: 'Drag the image to frame it or use the sliders to zoom and align.',
          dragHint: 'Drag image to reposition',
          zoomLabel: 'Zoom',
          posXLabel: 'Horizontal',
          posYLabel: 'Vertical',
          resetPosition: 'Reset Center',
          savePosition: 'Save Framing',
          positionSavedToast: 'Card cover framing saved.',
          modalTitle: 'Edit Profile & Photo',
          modalSubtitle: 'Update your profile picture, card background, and display name.',
          uploadPhoto: 'Upload Photo',
          resetPhoto: 'Reset Default',
          displayName: 'Display Name',
          saveChanges: 'Save Changes',
          cancel: 'Cancel',
          invalidFile: 'Please select a valid image file.',
          savedToast: 'Profile updated successfully.',
          coverSavedToast: 'Profile card photo updated.',
        };

  const openEditModal = () => {
    setDraftName(account.name);
    setDraftAvatar(account.avatarUrl);
    setDraftCover(account.coverUrl);
    setDraftCoverPos(account.coverPosition ?? DEFAULT_COVER_POS);
    setAvatarError(null);
    setEditModalOpen(true);
  };

  const processImageFile = (
    file: File,
    maxSide: number,
    quality: number,
    onResult: (dataUrl: string) => void,
    onError: () => void
  ) => {
    if (!file.type.startsWith('image/')) {
      onError();
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const rawUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!rawUrl) {
        onError();
        return;
      }
      if (file.type === 'image/svg+xml') {
        onResult(rawUrl);
        return;
      }
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          onResult(rawUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        onResult(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = onError;
      img.src = rawUrl;
    };
    reader.onerror = onError;
    reader.readAsDataURL(file);
  };

  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setAvatarError(null);
    processImageFile(
      file,
      400,
      0.86,
      (dataUrl) => setDraftAvatar(dataUrl),
      () => setAvatarError(profileEditCopy.invalidFile)
    );
  };

  const handleModalCoverFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setAvatarError(null);
    processImageFile(
      file,
      1400,
      0.82,
      (dataUrl) => {
        setDraftCover(dataUrl);
        setDraftCoverPos(DEFAULT_COVER_POS);
      },
      () => setAvatarError(profileEditCopy.invalidFile)
    );
  };

  const handleCoverPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDraggingCover(true);
    dragOriginRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      startX: draftCoverPos.x,
      startY: draftCoverPos.y,
    };
  };

  const handleCoverPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragOriginRef.current || !previewBoxRef.current) return;
    const rect = previewBoxRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dx = e.clientX - dragOriginRef.current.pointerX;
    const dy = e.clientY - dragOriginRef.current.pointerY;
    const nextX = Math.max(0, Math.min(100, Math.round(dragOriginRef.current.startX - (dx / rect.width) * 100)));
    const nextY = Math.max(0, Math.min(100, Math.round(dragOriginRef.current.startY - (dy / rect.height) * 100)));
    setDraftCoverPos((prev) => ({ ...prev, x: nextX, y: nextY }));
  };

  const handleCoverPointerUp = () => {
    dragOriginRef.current = null;
    setIsDraggingCover(false);
  };

  const handleSaveCoverPosition = () => {
    setAdjustCoverModalOpen(false);
    if (!editModalOpen) {
      onUpdateAccount?.({ coverUrl: draftCover ?? account.coverUrl, coverPosition: draftCoverPos });
      onShowToast?.(profileEditCopy.positionSavedToast);
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const nextName = draftName.trim() || account.name;
    onUpdateAccount?.({
      name: nextName,
      avatarUrl: draftAvatar,
      coverUrl: draftCover,
      coverPosition: draftCover ? draftCoverPos : undefined,
    });
    setEditModalOpen(false);
    onShowToast?.(profileEditCopy.savedToast);
  };

  if (showSkeleton) {
    return <ProfileSkeleton />;
  }

  if (isLoading && !tasteProfile && watchlistItems.length === 0 && historyItems.length === 0) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center" aria-busy="true">
        <div className="rounded-2xl border border-[#70E000]/20 bg-[#080B09] px-8 py-6">
          <FenzoShieldLoader size="md" language={language} showLabel showDots />
        </div>
      </div>
    );
  }

  if (error && !tasteProfile && watchlistItems.length === 0 && historyItems.length === 0) {
    return (
      <FenzoServerErrorPage
        language={language}
        error={error}
        statusCode={errorStatus}
        onRetry={onRetry}
        onBackToHome={onBackToHome}
      />
    );
  }

  return (
    <div className="fenzo-shell pt-8 pb-28 md:pb-16 fenzo-loaded-reveal">
      <section className="fenzo-surface relative overflow-hidden flex flex-col lg:flex-row lg:items-center justify-between gap-6 rounded-3xl p-6 sm:p-8">
        {account.coverUrl && (
          <>
            <img
              src={account.coverUrl}
              alt=""
              aria-hidden="true"
              style={{
                objectPosition: `${activeCoverPos.x}% ${activeCoverPos.y}%`,
                transform: activeCoverPos.zoom > 1 ? `scale(${activeCoverPos.zoom})` : undefined,
                transformOrigin: `${activeCoverPos.x}% ${activeCoverPos.y}%`,
              }}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover transition-transform duration-200"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#101114]/90 via-white/78 dark:via-[#191A1F]/78 to-[#F4F6F5]/65 dark:to-[#101114]/65 rtl:bg-gradient-to-l"
            />
          </>
        )}

        <div className="relative z-10 flex items-center gap-5">
          <div className="relative shrink-0">
            <MediaImage
              src={account.avatarUrl || USER_AVATAR_URL}
              alt={account.name}
              loading="eager"
              className="h-20 w-20 sm:h-24 sm:w-24 rounded-2xl ring-2 ring-[#9D9FA8] shrink-0"
            />
            <MagneticButton
              variant="custom"
              magneticStrength="subtle"
              onClick={openEditModal}
              aria-label={profileEditCopy.uploadPhoto}
              title={profileEditCopy.uploadPhoto}
              className="fenzo-btn fenzo-btn-icon fenzo-btn-icon-gold !absolute -bottom-1.5 -end-1.5 h-8 w-8"
            >
              <AppIcon name="profile.avatarPhoto" size="xs" />
            </MagneticButton>
          </div>
          <div className="min-w-0">
            <h1
              className={`text-xl sm:text-2xl font-extrabold truncate ${
                account.coverUrl ? 'text-[#141815] dark:text-[#F5F5F7]' : 'text-[#101114] dark:text-[#F5F5F7]'
              }`}
            >
              {account.isSignedIn ? account.name : authCopy.guestLabel}
            </h1>
            <p
              className={`mt-1 text-xs sm:text-sm truncate ${
                account.coverUrl ? 'text-[#141815]/80 dark:text-[#F5F5F7]/80' : 'text-[#555E58] dark:text-[#9D9FA8]'
              }`}
            >
              {account.isSignedIn ? account.email : 'guest@fenzocinema.com'}
            </p>
            <div
              className={`mt-2 flex flex-wrap items-center gap-2 text-xs ${
                account.coverUrl ? 'text-[#141815]/80 dark:text-[#F5F5F7]/80' : 'text-[#555E58] dark:text-[#9D9FA8]'
              }`}
            >
              <span>{copy.memberSince}</span>
              {onNavigateToMembership && (
                <>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={onNavigateToMembership}
                    className={`inline-flex items-center gap-1 font-bold hover:underline cursor-pointer ${
                      account.coverUrl ? 'text-[#2D6200] dark:text-[#70E000]' : 'text-[#3E414A] dark:text-[#70E000]'
                    }`}
                  >
                    <AppIcon name="ui.ai" size={14} />
                    <span>
                      {language === 'fa'
                        ? 'مرکز عضویت'
                        : language === 'ar'
                        ? 'مركز العضوية'
                        : 'Membership Center'}
                    </span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="mt-10">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#9D9FA8]/25 dark:border-[#9D9FA8]/20 pb-3">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
            {(
              [
                { id: 'watchlist', label: `${copy.watchlistTab} (${watchlistItems.length})` },
                { id: 'continue', label: `${copy.continueTab} (${continueItems.length})` },
                { id: 'history', label: `${copy.historyTab} (${historyItems.length})` },
                { id: 'taste', label: tasteCopy.title },
                { id: 'notifications', label: `${notifCopy.title} (${notifications.length})` },
                ...(profiles.length > 0
                  ? [
                      {
                        id: 'profiles' as const,
                        label: `${
                          language === 'fa'
                            ? 'پروفایل‌ها'
                            : language === 'ar'
                            ? 'الملفات'
                            : 'Profiles'
                        } (${resolvedLimitSnapshot.currentCount}/${resolvedLimitSnapshot.maxProfiles})`,
                      },
                    ]
                  : []),
              ] as const
            ).map((tab) => (
              <MagneticButton
                key={tab.id}
                variant="custom"
                magneticStrength="subtle"
                onClick={() => setActiveTab(tab.id)}
                className={`fenzo-btn min-h-[42px] px-4 py-2 text-xs sm:text-sm ${
                  activeTab === tab.id
                    ? 'fenzo-btn-primary'
                    : 'fenzo-btn-secondary'
                }`}
              >
                {tab.label}
              </MagneticButton>
            ))}

            {onOpenProfiles && (
              <MagneticButton
                variant="custom"
                magneticStrength="medium"
                onClick={onOpenProfiles}
                className="fenzo-btn fenzo-btn-primary min-h-[42px] px-4 py-2 text-xs sm:text-sm"
              >
                <AppIcon name="profile.account" size="xs" />
                <span>{profilesCopy.backToProfiles}</span>
              </MagneticButton>
            )}

            <MagneticButton
              variant="custom"
              magneticStrength="medium"
              onClick={openEditModal}
              className="fenzo-btn fenzo-btn-secondary min-h-[42px] px-4 py-2 text-xs sm:text-sm"
            >
              <AppIcon name="profile.edit" size="xs" className="text-[#3E414A] dark:text-[#70E000]" />
              <span>{profileEditCopy.editProfile}</span>
            </MagneticButton>

            {account.isSignedIn ? (
              <MagneticButton
                variant="custom"
                magneticStrength="medium"
                onClick={() => onOpenAuth('signin')}
                className="fenzo-btn fenzo-btn-secondary min-h-[42px] px-4 py-2 text-xs sm:text-sm"
              >
                <AppIcon name="profile.account" size="xs" className="text-[#3E414A] dark:text-[#70E000]" />
                <span>{authCopy.switchAccount}</span>
              </MagneticButton>
            ) : (
              <MagneticButton
                variant="custom"
                magneticStrength="strong"
                onClick={() => onOpenAuth('signin')}
                className="fenzo-btn fenzo-btn-primary min-h-[42px] px-5 py-2 text-xs sm:text-sm"
              >
                <AppIcon name="profile.login" size="xs" />
                <span>{authCopy.signInButton}</span>
              </MagneticButton>
            )}
          </div>

          {activeTab === 'history' && (
            <div className="flex items-center gap-2">
              <MagneticButton
                variant="custom"
                magneticStrength="subtle"
                onClick={onOpenHistoryPage}
                className="fenzo-btn fenzo-btn-ghost min-h-[34px] px-3 text-xs"
              >
                <AppIcon name="profile.history" size="xs" className="text-[#3E414A] dark:text-[#70E000]" />
                <span>
                  {language === 'ar'
                    ? 'عرض السجل الكامل'
                    : language === 'fa'
                    ? 'مشاهده صفحه تاریخچه'
                    : 'Open Full History'}
                </span>
              </MagneticButton>
              {historyItems.length > 0 && (
                <MagneticButton
                  variant="custom"
                  magneticStrength="subtle"
                  onClick={onClearHistory}
                  className="fenzo-btn fenzo-btn-destructive min-h-[34px] px-3 text-xs"
                >
                  <AppIcon name="ui.trash" size="xs" />
                  <span>{copy.clearHistory}</span>
                </MagneticButton>
              )}
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <MagneticButton
                  variant="custom"
                  magneticStrength="subtle"
                  onClick={onMarkAllNotificationsRead}
                  className="fenzo-btn fenzo-btn-ghost min-h-[34px] px-3 text-xs"
                >
                  <AppIcon name="ui.check" size="xs" className="text-[#3E414A] dark:text-[#70E000]" />
                  <span>{notifCopy.markAllRead}</span>
                </MagneticButton>
              )}
              {notifications.length > 0 && onClearAllNotifications && (
                <MagneticButton
                  variant="custom"
                  magneticStrength="subtle"
                  onClick={onClearAllNotifications}
                  className="fenzo-btn fenzo-btn-destructive min-h-[34px] px-3 text-xs"
                >
                  <AppIcon name="ui.trash" size="xs" />
                  <span>
                    {language === 'ar' ? 'مسح الكل' : language === 'fa' ? 'پاک کردن همه' : 'Clear All'}
                  </span>
                </MagneticButton>
              )}
            </div>
          )}
        </div>

        <div className="mt-6">
          {activeTab === 'profiles' && profiles.length > 0 && (
            <div className="rounded-2xl bg-[#080B09] border border-white/[0.08] p-5 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#F5F7F4]">
                    {profilesCopy.whoIsWatching}
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-[#A0AAA2]">
                    {profilesCopy.chooseProfileSubtitle}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <ProfileLimitIndicator
                    snapshot={resolvedLimitSnapshot}
                    language={language}
                    compact
                  />
                  {onOpenProfiles && (
                    <button
                      type="button"
                      onClick={onOpenProfiles}
                      className="inline-flex items-center gap-2 min-h-[40px] px-4 rounded-lg border border-white/14 bg-[#111713] text-xs font-medium text-[#F5F7F4] hover:border-[#70E000]/60 hover:text-[#70E000] transition-colors cursor-pointer"
                    >
                      <span>{profilesCopy.manageProfiles}</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6">
                {profiles.map((prof) => (
                  <ProfileCard
                    key={prof.id}
                    profile={prof}
                    language={language}
                    isActive={activeProfileId === prof.id}
                    onSelect={(selected) => {
                      if (selected.pinCodeHash && onOpenProfiles) {
                        onOpenProfiles();
                        return;
                      }
                      onSelectProfile?.(selected.id);
                    }}
                    onEdit={onOpenEditProfile}
                  />
                ))}
                {onOpenCreateProfile && (
                  <ProfileLimitGuard
                    snapshot={resolvedLimitSnapshot}
                    language={language}
                    onAllowed={onOpenCreateProfile}
                    onLimitReached={onLimitReached}
                  >
                    {({ isAtLimit, shouldPromptUpgrade, trigger }) =>
                      !isAtLimit || shouldPromptUpgrade ? (
                        <AddProfileCard language={language} onClick={trigger} />
                      ) : null
                    }
                  </ProfileLimitGuard>
                )}
              </div>
            </div>
          )}

          {activeTab === 'watchlist' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
              {watchlistItems.map((item) => (
                <PosterCard
                  key={item.id}
                  item={item}
                  language={language}
                  ratingSystem={ratingSystem}
                  fluid
                  isInWatchlist={true}
                  onOpenDetails={onOpenDetails}
                  onPlay={onPlay}
                  onToggleWatchlist={onToggleWatchlist}
                />
              ))}
            </div>
          )}

          {activeTab === 'continue' &&
            (continueItems.length === 0 ? (
              <p className="py-12 text-center text-sm text-[#555E58] dark:text-[#9D9FA8]">{copy.emptyContinue}</p>
            ) : (
              <div className="flex gap-5 overflow-x-auto no-scrollbar pt-3 pb-6 -mt-3 -mb-4">
                {continueItems.map((item) => (
                  <PosterCard
                    key={item.id}
                    item={item}
                    language={language}
                    ratingSystem={ratingSystem}
                    variant="continue"
                    progress={progressMap[item.id]}
                    isInWatchlist={watchlist.includes(item.id)}
                    onOpenDetails={onOpenDetails}
                    onPlay={onPlay}
                    onToggleWatchlist={onToggleWatchlist}
                  />
                ))}
              </div>
            ))}

          {activeTab === 'history' &&
            (historyItems.length === 0 ? (
              <p className="py-12 text-center text-sm text-[#555E58] dark:text-[#9D9FA8]">{copy.emptyHistory}</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
                {historyItems.map((item) => (
                  <PosterCard
                    key={item.id}
                    item={item}
                    language={language}
                    ratingSystem={ratingSystem}
                    fluid
                    isInWatchlist={watchlist.includes(item.id)}
                    onOpenDetails={onOpenDetails}
                    onPlay={onPlay}
                    onToggleWatchlist={onToggleWatchlist}
                  />
                ))}
              </div>
            ))}

          {activeTab === 'taste' && tasteProfile && (
            <UserTasteProfileCard
              language={language}
              profile={tasteProfile}
              explicitFavoriteGenres={explicitFavoriteGenres}
              catalog={catalog}
              onToggleGenre={(genreId) => onToggleFavoriteGenre?.(genreId)}
              onToggleFavoriteMovie={(movieId) => onToggleFavoriteMovie?.(movieId)}
              onRemoveExclusion={(movieId) => onRemoveMovieExclusion?.(movieId)}
              onOpenDetails={onOpenDetails}
            />
          )}

          {activeTab === 'notifications' && (
            <div className="space-y-3">
              {notifications.length === 0 ? (
                <p className="py-12 text-center text-sm text-[#555E58] dark:text-[#9D9FA8]">{notifCopy.empty}</p>
              ) : (
                notifications.map((notif) => {
                  const media = catalog.find((m) => m.id === notif.mediaId);
                  return (
                    <div
                      key={notif.id}
                      className={`fenzo-surface flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl p-4 sm:p-5 transition-colors ${
                        notif.read
                          ? 'opacity-90'
                          : 'border-[#9D9FA8]/60 dark:border-[#70E000]/70'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs text-[#555E58] dark:text-[#9D9FA8]">
                          <span className="font-mono-tabular">
                            {notif.createdAt
                              ? formatRelativeNotificationTime(notif.createdAt, language)
                              : tText(notif.timeAgo, language)}
                          </span>
                          {!notif.read && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#3E414A] dark:text-[#70E000] font-semibold">{notifCopy.unreadLabel}</span>
                            </>
                          )}
                        </div>
                        <h3 className="mt-1 text-sm sm:text-base font-bold text-[#101114] dark:text-[#F5F5F7]">
                          {tText(notif.title, language)}
                        </h3>
                        <p className="mt-1 text-xs sm:text-sm text-[#555E58] dark:text-[#9D9FA8]">
                          {tText(notif.message, language)}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {media && (
                          <MagneticButton
                            variant="custom"
                            magneticStrength="strong"
                            onClick={() => {
                              onMarkNotificationRead(notif.id);
                              onOpenDetails(media);
                            }}
                            className="fenzo-btn fenzo-btn-primary min-h-[40px] px-4 py-2 text-xs"
                          >
                            {notifCopy.watchTitle}
                          </MagneticButton>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </section>

      {editModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setEditModalOpen(false)}
          className="fenzo-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="fenzo-modal-panel w-full max-w-md rounded-3xl p-6 sm:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-[#101114] dark:text-[#F5F5F7]">
                  {profileEditCopy.modalTitle}
                </h2>
                <p className="mt-1 text-xs text-[#555E58] dark:text-[#9D9FA8]">
                  {profileEditCopy.modalSubtitle}
                </p>
              </div>
              <MagneticButton
                variant="custom"
                magneticStrength="subtle"
                onClick={() => setEditModalOpen(false)}
                aria-label={profileEditCopy.cancel}
                className="fenzo-btn fenzo-btn-icon h-9 w-9"
              >
                <AppIcon name="ui.close" size="xs" />
              </MagneticButton>
            </div>

            <form onSubmit={handleSaveProfile} className="mt-6 space-y-5">
              <div className="flex flex-col items-center gap-3">
                <div className="relative">
                  <MediaImage
                    src={draftAvatar || USER_AVATAR_URL}
                    alt={draftName || account.name}
                    loading="eager"
                    className="h-24 w-24 rounded-2xl ring-2 ring-[#9D9FA8]"
                  />
                  <MagneticButton
                    variant="custom"
                    magneticStrength="subtle"
                    onClick={() => fileInputRef.current?.click()}
                    aria-label={profileEditCopy.uploadPhoto}
                    className="fenzo-btn fenzo-btn-icon fenzo-btn-icon-gold !absolute -bottom-1.5 -end-1.5 h-8 w-8"
                  >
                    <AppIcon name="profile.avatarPhoto" size="xs" />
                  </MagneticButton>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarFileChange}
                  className="hidden"
                />

                <div className="flex flex-wrap items-center justify-center gap-2">
                  <MagneticButton
                    variant="custom"
                    magneticStrength="medium"
                    onClick={() => fileInputRef.current?.click()}
                    className="fenzo-btn fenzo-btn-primary min-h-[38px] px-3.5 py-1.5 text-xs"
                  >
                    <AppIcon name="ui.upload" size="xs" />
                    <span>{profileEditCopy.uploadPhoto}</span>
                  </MagneticButton>

                  {draftAvatar && (
                    <MagneticButton
                      variant="custom"
                      magneticStrength="subtle"
                      onClick={() => setDraftAvatar(undefined)}
                      className="fenzo-btn fenzo-btn-secondary min-h-[38px] px-3.5 py-1.5 text-xs"
                    >
                      <AppIcon name="ui.reset" size="xs" />
                      <span>{profileEditCopy.resetPhoto}</span>
                    </MagneticButton>
                  )}
                </div>

                {avatarError && (
                  <p className="text-xs font-medium text-[#3E414A] dark:text-[#70E000]">{avatarError}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#101114] dark:text-[#F5F5F7] mb-1.5">
                  {profileEditCopy.coverLabel}
                </label>
                <input
                  ref={modalCoverInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleModalCoverFileChange}
                  className="hidden"
                />
                <div className="relative overflow-hidden rounded-2xl bg-[#111412]/10 dark:bg-[#191A1F] ring-1 ring-[#9D9FA8]/25 dark:ring-[#9D9FA8]/25 h-24 flex items-center justify-center gap-2">
                  {draftCover && (
                    <>
                      <img
                        src={draftCover}
                        alt=""
                        style={{
                          objectPosition: `${draftCoverPos.x}% ${draftCoverPos.y}%`,
                          transform: draftCoverPos.zoom > 1 ? `scale(${draftCoverPos.zoom})` : undefined,
                          transformOrigin: `${draftCoverPos.x}% ${draftCoverPos.y}%`,
                        }}
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                      <div aria-hidden="true" className="absolute inset-0 bg-[#F4F6F5]/60 dark:bg-[#101114]/60" />
                    </>
                  )}
                  <MagneticButton
                    variant="custom"
                    magneticStrength="medium"
                    onClick={() => modalCoverInputRef.current?.click()}
                    className="fenzo-btn fenzo-btn-primary relative z-10 min-h-[36px] px-3 py-1.5 text-xs"
                  >
                    <AppIcon name="profile.coverPhoto" size="xs" />
                    <span>{profileEditCopy.addCoverPhoto}</span>
                  </MagneticButton>
                  {draftCover && (
                    <>
                      <MagneticButton
                        variant="custom"
                        magneticStrength="subtle"
                        onClick={() => setAdjustCoverModalOpen(true)}
                        className="fenzo-btn fenzo-btn-secondary fenzo-btn-on-dark relative z-10 min-h-[36px] px-3 py-1.5 text-xs"
                      >
                        <AppIcon name="ui.filter" size="xs" />
                        <span>{profileEditCopy.adjustCoverPhoto}</span>
                      </MagneticButton>
                      <MagneticButton
                        variant="custom"
                        magneticStrength="subtle"
                        onClick={() => {
                          setDraftCover(undefined);
                          setDraftCoverPos(DEFAULT_COVER_POS);
                        }}
                        aria-label={profileEditCopy.removeCoverPhoto}
                        className="fenzo-btn fenzo-btn-destructive relative z-10 h-9 w-9 p-0"
                      >
                        <AppIcon name="ui.trash" size="xs" />
                      </MagneticButton>
                    </>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#101114] dark:text-[#F5F5F7] mb-1.5">
                  {profileEditCopy.displayName}
                </label>
                <input
                  type="text"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  maxLength={48}
                  className="fenzo-input w-full h-11 px-3.5 rounded-xl text-sm"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <MagneticButton
                  variant="custom"
                  magneticStrength="medium"
                  onClick={() => setEditModalOpen(false)}
                  className="fenzo-btn fenzo-btn-secondary min-h-[42px] px-4 py-2 text-xs sm:text-sm"
                >
                  {profileEditCopy.cancel}
                </MagneticButton>
                <MagneticButton
                  type="submit"
                  variant="custom"
                  magneticStrength="strong"
                  className="fenzo-btn fenzo-btn-primary min-h-[42px] px-5 py-2 text-xs sm:text-sm"
                >
                  {profileEditCopy.saveChanges}
                </MagneticButton>
              </div>
            </form>
          </div>
        </div>
      )}

      {adjustCoverModalOpen && (draftCover || account.coverUrl) && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setAdjustCoverModalOpen(false)}
          className="fenzo-modal-backdrop fixed inset-0 z-[60] flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="fenzo-modal-panel w-full max-w-2xl rounded-3xl p-6 sm:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-[#101114] dark:text-[#F5F5F7]">
                  {profileEditCopy.adjustModalTitle}
                </h2>
                <p className="mt-1 text-xs text-[#555E58] dark:text-[#9D9FA8]">
                  {profileEditCopy.adjustModalSubtitle}
                </p>
              </div>
              <MagneticButton
                variant="custom"
                magneticStrength="subtle"
                onClick={() => setAdjustCoverModalOpen(false)}
                aria-label={profileEditCopy.cancel}
                className="fenzo-btn fenzo-btn-icon h-9 w-9"
              >
                <AppIcon name="ui.close" size="xs" />
              </MagneticButton>
            </div>

            <div className="mt-5 space-y-5">
              {/* Interactive Draggable Card Preview */}
              <div
                ref={previewBoxRef}
                onPointerDown={handleCoverPointerDown}
                onPointerMove={handleCoverPointerMove}
                onPointerUp={handleCoverPointerUp}
                onPointerCancel={handleCoverPointerUp}
                className={`relative h-44 sm:h-52 w-full overflow-hidden rounded-3xl ring-2 ring-[#9D9FA8]/65 select-none touch-none ${
                  isDraggingCover ? 'cursor-grabbing' : 'cursor-grab'
                }`}
              >
                <img
                  src={draftCover || account.coverUrl}
                  alt=""
                  draggable={false}
                  style={{
                    objectPosition: `${draftCoverPos.x}% ${draftCoverPos.y}%`,
                    transform: draftCoverPos.zoom > 1 ? `scale(${draftCoverPos.zoom})` : undefined,
                    transformOrigin: `${draftCoverPos.x}% ${draftCoverPos.y}%`,
                  }}
                  className="pointer-events-none h-full w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#101114]/88 via-white/68 dark:via-[#191A1F]/68 to-[#F4F6F5]/55 dark:to-[#101114]/55 rtl:bg-gradient-to-l"
                />

                {/* Live Avatar & Name Preview Guide */}
                <div className="pointer-events-none absolute inset-0 flex items-center justify-between px-5 sm:px-6">
                  <div className="flex items-center gap-3.5">
                    <MediaImage
                      src={(editModalOpen ? draftAvatar : account.avatarUrl) || USER_AVATAR_URL}
                      alt={account.name}
                      loading="eager"
                      className="h-14 w-14 sm:h-16 sm:w-16 rounded-2xl ring-2 ring-[#9D9FA8] shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-sm sm:text-base font-bold text-[#141815] dark:text-[#F5F5F7] truncate">
                        {(editModalOpen ? draftName : account.name) || account.name}
                      </p>
                      <p className="text-[11px] text-[#555E58] dark:text-[#9D9FA8] truncate">{account.email}</p>
                    </div>
                  </div>
                </div>

                <span className="pointer-events-none absolute top-3 end-3 inline-flex items-center gap-1.5 rounded-full bg-[#F4F6F5]/85 dark:bg-[#101114]/85 backdrop-blur-md px-3 py-1 text-[11px] font-medium text-[#141815] dark:text-[#F5F5F7] ring-1 ring-[#9D9FA8]/45">
                  <AppIcon name="profile.reposition" size={14} className="text-[#2D6200] dark:text-[#70E000]" />
                  <span>{profileEditCopy.dragHint}</span>
                </span>
              </div>

              {/* Precision Sliders */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-2xl bg-[#F5F5F7] dark:bg-[#191A1F]/88 p-4 ring-1 ring-[#9D9FA8]/25 dark:ring-[#9D9FA8]/25">
                <div>
                  <div className="flex items-center justify-between text-xs font-semibold text-[#101114] dark:text-[#F5F5F7] mb-1.5">
                    <span className="inline-flex items-center gap-1.5">
                      <AppIcon name="profile.zoomIn" size="xs" className="text-[#3E414A] dark:text-[#70E000]" />
                      {profileEditCopy.zoomLabel}
                    </span>
                    <span className="font-mono-tabular text-[#3E414A] dark:text-[#70E000]">
                      {draftCoverPos.zoom.toFixed(2)}x
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={2.2}
                    step={0.05}
                    value={draftCoverPos.zoom}
                    onChange={(e) =>
                      setDraftCoverPos((prev) => ({ ...prev, zoom: Number.parseFloat(e.target.value) }))
                    }
                    className="w-full accent-[#3E414A] cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs font-semibold text-[#101114] dark:text-[#F5F5F7] mb-1.5">
                    <span>{profileEditCopy.posXLabel}</span>
                    <span className="font-mono-tabular text-[#3E414A] dark:text-[#70E000]">
                      {draftCoverPos.x}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={draftCoverPos.x}
                    onChange={(e) =>
                      setDraftCoverPos((prev) => ({ ...prev, x: Number.parseInt(e.target.value, 10) }))
                    }
                    className="w-full accent-[#3E414A] cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs font-semibold text-[#101114] dark:text-[#F5F5F7] mb-1.5">
                    <span>{profileEditCopy.posYLabel}</span>
                    <span className="font-mono-tabular text-[#3E414A] dark:text-[#70E000]">
                      {draftCoverPos.y}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={draftCoverPos.y}
                    onChange={(e) =>
                      setDraftCoverPos((prev) => ({ ...prev, y: Number.parseInt(e.target.value, 10) }))
                    }
                    className="w-full accent-[#3E414A] cursor-pointer"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap items-center gap-2">
                  <MagneticButton
                    variant="custom"
                    magneticStrength="subtle"
                    onClick={() => setDraftCoverPos(DEFAULT_COVER_POS)}
                    className="fenzo-btn fenzo-btn-secondary min-h-[40px] px-3.5 py-2 text-xs"
                  >
                    <AppIcon name="ui.reset" size="xs" />
                    <span>{profileEditCopy.resetPosition}</span>
                  </MagneticButton>
                  <MagneticButton
                    variant="custom"
                    magneticStrength="medium"
                    onClick={() => modalCoverInputRef.current?.click()}
                    className="fenzo-btn fenzo-btn-primary min-h-[40px] px-3.5 py-2 text-xs"
                  >
                    <AppIcon name="profile.coverPhoto" size="xs" />
                    <span>{profileEditCopy.addCoverPhoto}</span>
                  </MagneticButton>
                </div>

                <div className="flex items-center gap-2.5">
                  <MagneticButton
                    variant="custom"
                    magneticStrength="medium"
                    onClick={() => setAdjustCoverModalOpen(false)}
                    className="fenzo-btn fenzo-btn-secondary min-h-[42px] px-4 py-2 text-xs sm:text-sm"
                  >
                    {profileEditCopy.cancel}
                  </MagneticButton>
                  <MagneticButton
                    variant="custom"
                    magneticStrength="strong"
                    onClick={handleSaveCoverPosition}
                    className="fenzo-btn fenzo-btn-primary min-h-[42px] px-5 py-2 text-xs sm:text-sm"
                  >
                    {profileEditCopy.savePosition}
                  </MagneticButton>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
