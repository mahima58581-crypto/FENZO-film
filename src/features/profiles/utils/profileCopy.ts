import { Language } from '../../../types/streaming';

export interface ProfileCopyDictionary {
  whoIsWatching: string;
  chooseProfileSubtitle: string;
  manageProfiles: string;
  editModeLabel: string;
  finishEditing: string;
  addProfile: string;
  addProfileHint: string;
  kidsBadge: string;
  premiumLabel: string;
  standardLabel: string;
  activeLabel: string;
  tierFieldLabel: string;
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
  closeSelector: string;
  enterCinema: string;
}

export const PROFILES_COPY: Record<Language, ProfileCopyDictionary> = {
  en: {
    whoIsWatching: 'Who is watching tonight?',
    chooseProfileSubtitle: 'Select your personal edition to continue into your cinema library.',
    manageProfiles: 'Manage Profiles',
    editModeLabel: 'Edit Profiles',
    finishEditing: 'Done Editing',
    addProfile: 'Add Profile',
    addProfileHint: 'Create a new viewing card',
    kidsBadge: 'Kids',
    premiumLabel: 'Premium',
    standardLabel: 'Standard',
    activeLabel: 'Active',
    tierFieldLabel: 'Card Edition',
    adultType: 'Adult',
    teenType: 'Teen',
    kidsType: 'Kids',
    enterPinTitle: 'Profile Locked',
    enterPinPrompt: 'Enter the 4-digit PIN to unlock this profile.',
    incorrectPin: 'Incorrect PIN. Please try again.',
    cancel: 'Cancel',
    confirm: 'Unlock',
    save: 'Save Changes',
    delete: 'Delete Profile',
    editProfile: 'Edit',
    deleteProfileConfirm:
      'Are you sure you want to delete this profile? Its personal watchlist and watch history will be removed.',
    maxProfilesReached: 'Maximum profile limit reached for your plan.',
    defaultProfileBadge: 'Default',
    setAsDefault: 'Set as Default',
    pinProtected: 'PIN Locked',
    avatarGalleryTitle: 'Choose Cinematic Portrait',
    accentColorLabel: 'Accent Tone',
    profileNamePlaceholder: 'Enter profile name...',
    createProfileTitle: 'New Profile Card',
    editProfileTitle: 'Edit Profile Card',
    manageProfilesTitle: 'Manage Profiles',
    manageProfilesSubtitle: 'Customize profile editions, viewing access, and PIN locks.',
    done: 'Done',
    backToProfiles: 'Switch Profile',
    closeSelector: 'Close',
    enterCinema: 'Enter',
  },
  ar: {
    whoIsWatching: 'من يشاهد الليلة؟',
    chooseProfileSubtitle: 'اختر ملفك الشخصي للدخول إلى مكتبتك السينمائية الخاصة.',
    manageProfiles: 'إدارة الملفات',
    editModeLabel: 'تعديل الملفات',
    finishEditing: 'إنهاء التعديل',
    addProfile: 'إضافة ملف',
    addProfileHint: 'إنشاء بطاقة مشاهدة جديدة',
    kidsBadge: 'أطفال',
    premiumLabel: 'بريميوم',
    standardLabel: 'قياسي',
    activeLabel: 'نشط',
    tierFieldLabel: 'فئة البطاقة',
    adultType: 'كبار',
    teenType: 'يافعين',
    kidsType: 'أطفال',
    enterPinTitle: 'ملف مقفل',
    enterPinPrompt: 'أدخل رمز PIN المكون من 4 أرقام لفتح هذا الملف.',
    incorrectPin: 'رمز PIN غير صحيح. حاول مرة أخرى.',
    cancel: 'إلغاء',
    confirm: 'فتح الملف',
    save: 'حفظ التغييرات',
    delete: 'حذف الملف',
    editProfile: 'تعديل',
    deleteProfileConfirm:
      'هل أنت متأكد من حذف هذا الملف الشخصي؟ سيتم حذف قائمة المشاهدة والسجل الخاصين به.',
    maxProfilesReached: 'تم بلوغ الحد الأقصى للملفات في باقتك.',
    defaultProfileBadge: 'افتراضي',
    setAsDefault: 'تعيين كافتراضي',
    pinProtected: 'محمي برمز',
    avatarGalleryTitle: 'اختر البورتريه السينمائي',
    accentColorLabel: 'درجة التمييز',
    profileNamePlaceholder: 'أدخل اسم الملف...',
    createProfileTitle: 'بطاقة ملف جديدة',
    editProfileTitle: 'تعديل بطاقة الملف',
    manageProfilesTitle: 'إدارة الملفات',
    manageProfilesSubtitle: 'خصّص فئات البطاقات وصلاحيات المشاهدة ورموز الحماية.',
    done: 'تم',
    backToProfiles: 'تبديل الملف',
    closeSelector: 'إغلاق',
    enterCinema: 'دخول',
  },
  fa: {
    whoIsWatching: 'امشب چه کسی تماشا می‌کند؟',
    chooseProfileSubtitle: 'پروفایل اختصاصی خود را انتخاب کنید و وارد سینمای شخصی‌تان شوید.',
    manageProfiles: 'مدیریت پروفایل‌ها',
    editModeLabel: 'ویرایش پروفایل‌ها',
    finishEditing: 'پایان ویرایش',
    addProfile: 'افزودن پروفایل',
    addProfileHint: 'ساخت کارت تماشای جدید',
    kidsBadge: 'کودک',
    premiumLabel: 'پرمیوم',
    standardLabel: 'استاندارد',
    activeLabel: 'فعال',
    tierFieldLabel: 'سطح کارت',
    adultType: 'بزرگسال',
    teenType: 'نوجوان',
    kidsType: 'کودک',
    enterPinTitle: 'پروفایل قفل‌شده',
    enterPinPrompt: 'برای ورود به این پروفایل، رمز ۴ رقمی را وارد کنید.',
    incorrectPin: 'رمز عبور نادرست است. دوباره تلاش کنید.',
    cancel: 'انصراف',
    confirm: 'ورود به پروفایل',
    save: 'ذخیره تغییرات',
    delete: 'حذف پروفایل',
    editProfile: 'ویرایش',
    deleteProfileConfirm:
      'آیا از حذف این پروفایل مطمئن هستید؟ لیست تماشا و تاریخچه این پروفایل پاک خواهد شد.',
    maxProfilesReached: 'به سقف تعداد پروفایل‌های مجاز رسیده‌اید.',
    defaultProfileBadge: 'پیش‌فرض',
    setAsDefault: 'تنظیم به عنوان پیش‌فرض',
    pinProtected: 'دارای رمز',
    avatarGalleryTitle: 'انتخاب پرتره سینمایی',
    accentColorLabel: 'طیف رنگ جزئیات',
    profileNamePlaceholder: 'نام پروفایل را وارد کنید...',
    createProfileTitle: 'کارت پروفایل جدید',
    editProfileTitle: 'ویرایش کارت پروفایل',
    manageProfilesTitle: 'مدیریت پروفایل‌ها',
    manageProfilesSubtitle: 'سطح کارت‌ها، نوع نمایش و رمز محافظتی را شخصی‌سازی کنید.',
    done: 'تکمیل',
    backToProfiles: 'تغییر پروفایل',
    closeSelector: 'بستن',
    enterCinema: 'ورود',
  },
};
