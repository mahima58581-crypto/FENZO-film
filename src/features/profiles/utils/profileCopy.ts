import { Language, LocalizedText } from '../../../types/streaming';

export interface ProfileCopyDictionary {
  whoIsWatching: string;
  chooseProfileSubtitle: string;
  manageProfiles: string;
  addProfile: string;
  kidsBadge: string;
  adultType: string;
  teenType: string;
  kidsType: string;
  enterPinTitle: string;
  enterPinPrompt: string;
  incorrectPin: string;
  cancel: string;
  confirm: string;
  save: string;
  delete: string;
  editProfile: string;
  deleteProfileConfirm: string;
  maxProfilesReached: string;
  defaultProfileBadge: string;
  setAsDefault: string;
  pinProtected: string;
  avatarGalleryTitle: string;
  accentColorLabel: string;
  profileNamePlaceholder: string;
  createProfileTitle: string;
  editProfileTitle: string;
  manageProfilesTitle: string;
  manageProfilesSubtitle: string;
  done: string;
  backToProfiles: string;
}

export const PROFILES_COPY: Record<Language, ProfileCopyDictionary> = {
  en: {
    whoIsWatching: "WHO'S WATCHING?",
    chooseProfileSubtitle: 'Choose your profile and enter your cinematic world.',
    manageProfiles: 'Manage Profiles',
    addProfile: 'Add Profile',
    kidsBadge: 'KIDS',
    adultType: 'Adult Profile',
    teenType: 'Teen Profile',
    kidsType: 'Kids Profile',
    enterPinTitle: 'Profile Protected',
    enterPinPrompt: 'Enter the 4-digit PIN to access this profile.',
    incorrectPin: 'Incorrect PIN. Please try again.',
    cancel: 'Cancel',
    confirm: 'Confirm',
    save: 'Save Changes',
    delete: 'Delete Profile',
    editProfile: 'Edit Profile',
    deleteProfileConfirm: 'Are you sure you want to delete this profile? All personal watchlist and history records for this profile will be removed.',
    maxProfilesReached: 'Maximum profile limit reached for your subscription plan.',
    defaultProfileBadge: 'Default',
    setAsDefault: 'Set as Default Profile',
    pinProtected: 'PIN Protected',
    avatarGalleryTitle: 'Choose Avatar',
    accentColorLabel: 'Profile Accent Color',
    profileNamePlaceholder: 'Enter profile name...',
    createProfileTitle: 'Create Profile',
    editProfileTitle: 'Edit Profile Settings',
    manageProfilesTitle: 'MANAGE PROFILES',
    manageProfilesSubtitle: 'Create, edit, or customize family profiles and security settings.',
    done: 'Done',
    backToProfiles: 'Switch Profile',
  },
  ar: {
    whoIsWatching: 'من يشاهد؟',
    chooseProfileSubtitle: 'اختر ملفك الشخصي وادخل عالمك السينمائي.',
    manageProfiles: 'إدارة الملفات الشخصية',
    addProfile: 'إضافة ملف',
    kidsBadge: 'أطفال',
    adultType: 'ملف الكبار',
    teenType: 'ملف المراهقين',
    kidsType: 'ملف الأطفال',
    enterPinTitle: 'ملف محمي',
    enterPinPrompt: 'أدخل رمز PIN المكون من 4 أرقام للوصول إلى هذا الملف.',
    incorrectPin: 'رمز PIN غير صحيح. حاول مرة أخرى.',
    cancel: 'إلغاء',
    confirm: 'تأكيد',
    save: 'حفظ التغييرات',
    delete: 'حذف الملف',
    editProfile: 'تعديل الملف',
    deleteProfileConfirm: 'هل أنت متأكد من رغبتك في حذف هذا الملف الشخصي؟ سيتم حذف كافة سجلات المشاهدة وقائمة التفضيلات الخاصة به.',
    maxProfilesReached: 'تم بلوغ الحد الأقصى للملفات الشخصية المسموح به في باقتك.',
    defaultProfileBadge: 'افتراضي',
    setAsDefault: 'تعيين كملف افتراضي',
    pinProtected: 'محمي برمز PIN',
    avatarGalleryTitle: 'اختر الصورة الشخصية',
    accentColorLabel: 'لون الملف الشخصي',
    profileNamePlaceholder: 'أدخل اسم الملف...',
    createProfileTitle: 'إنشاء ملف شخصي',
    editProfileTitle: 'تعديل إعدادات الملف',
    manageProfilesTitle: 'إدارة الملفات الشخصية',
    manageProfilesSubtitle: 'إنشاء أو تعديل أو تخصيص الملفات العائلية وإعدادات الأمان.',
    done: 'تم',
    backToProfiles: 'تغيير الملف',
  },
  fa: {
    whoIsWatching: 'چه کسی تماشا می‌کند؟',
    chooseProfileSubtitle: 'پروفایل خود را انتخاب کنید و وارد دنیای سینمایی خود شوید.',
    manageProfiles: 'مدیریت پروفایل‌ها',
    addProfile: 'افزودن پروفایل',
    kidsBadge: 'کودک',
    adultType: 'پروفایل بزرگسال',
    teenType: 'پروفایل نوجوان',
    kidsType: 'پروفایل کودک',
    enterPinTitle: 'پروفایل محافظت‌شده',
    enterPinPrompt: 'برای ورود به این پروفایل، رمز عبور ۴ رقمی را وارد کنید.',
    incorrectPin: 'رمز عبور نادرست است. لطفاً دوباره تلاش کنید.',
    cancel: 'انصراف',
    confirm: 'تایید',
    save: 'ذخیره تغییرات',
    delete: 'حذف پروفایل',
    editProfile: 'ویرایش پروفایل',
    deleteProfileConfirm: 'آیا از حذف این پروفایل اطمینان دارید؟ تمامی سوابق تماشا و لیست علاقه‌مندی‌های این پروفایل پاک خواهد شد.',
    maxProfilesReached: 'به سقف تعداد پروفایل‌های مجاز در اشتراک خود رسیده‌اید.',
    defaultProfileBadge: 'پیش‌فرض',
    setAsDefault: 'تنظیم به عنوان پروفایل پیش‌فرض',
    pinProtected: 'محافظت‌شده با رمز',
    avatarGalleryTitle: 'انتخاب آواتار',
    accentColorLabel: 'رنگ اختصاصی پروفایل',
    profileNamePlaceholder: 'نام پروفایل را وارد کنید...',
    createProfileTitle: 'ساخت پروفایل جدید',
    editProfileTitle: 'ویرایش تنظیمات پروفایل',
    manageProfilesTitle: 'مدیریت پروفایل‌ها',
    manageProfilesSubtitle: 'ساخت، ویرایش یا شخصی‌سازی پروفایل‌های اعضای خانواده و امنیت.',
    done: 'تکمیل',
    backToProfiles: 'تغییر پروفایل',
  },
};
