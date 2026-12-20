import { Language } from '../../../types/streaming';

export interface PlayerCopy {
  back: string;
  close: string;
  info: string;
  testPreviewLabel: string;
  trailerLabel: string;
  play: string;
  pause: string;
  replay: string;
  rewind10: string;
  forward10: string;
  mute: string;
  unmute: string;
  volume: string;
  timelineLabel: string;
  subtitles: string;
  audio: string;
  settings: string;
  speed: string;
  quality: string;
  standardMode: string;
  theaterMode: string;
  exitTheaterMode: string;
  immersiveMode: string;
  exitImmersiveMode: string;
  fullscreen: string;
  exitFullscreen: string;
  pip: string;
  exitPip: string;
  ambientLight: string;
  on: string;
  off: string;
  previousEpisode: string;
  nextEpisode: string;
  upNext: string;
  playingIn: string;
  playNow: string;
  cancelAutoplay: string;
  skipIntro: string;
  skipRecap: string;
  loadingStream: string;
  bufferingStream: string;
  resumedNotice: string;
  noSubtitlesNote: string;
  subtitleSizeLabel: string;
  subtitleSizeSmall: string;
  subtitleSizeMedium: string;
  subtitleSizeLarge: string;
  subtitlePositionLabel: string;
  subtitlePosBottom: string;
  subtitlePosRaised: string;
  subtitlePosHigh: string;
  subtitleBgLabel: string;
  subtitleBgTransparent: string;
  subtitleBgSoft: string;
  subtitleBgCinema: string;
  singleQualityNote: string;
  singleAudioNote: string;
  unavailableOption: string;
  infoTitle: string;
  infoDirector: string;
  infoYear: string;
  infoRating: string;
  infoQuality: string;
  infoRuntime: string;
  minutesUnit: string;
  shortcutsHintTitle: string;
  shortcuts: { key: string; label: string }[];
  errors: {
    missing_source: string;
    unsupported_format: string;
    network_error: string;
    playback_failed: string;
    access_denied: string;
    subscription_expired: string;
    fullscreen_error: string;
    retry: string;
    returnToPage: string;
    offlineTitle: string;
    accessDeniedTitle: string;
    expiredTitle: string;
    sourceMissingTitle: string;
    errorTitle: string;
  };
}

export const PLAYER_COPY: Record<Language, PlayerCopy> = {
  en: {
    back: 'Back',
    close: 'Close player',
    info: 'Title details',
    testPreviewLabel: 'Preview Stream',
    trailerLabel: 'Official Trailer',
    play: 'Play',
    pause: 'Pause',
    replay: 'Replay',
    rewind10: 'Back 10s',
    forward10: 'Forward 10s',
    mute: 'Mute',
    unmute: 'Unmute',
    volume: 'Volume',
    timelineLabel: 'Playback timeline',
    subtitles: 'Subtitles',
    audio: 'Audio',
    settings: 'Settings',
    speed: 'Playback Speed',
    quality: 'Quality',
    standardMode: 'Standard',
    theaterMode: 'Theater Mode',
    exitTheaterMode: 'Exit Theater',
    immersiveMode: 'Immersive Mode',
    exitImmersiveMode: 'Exit Immersive',
    fullscreen: 'Fullscreen',
    exitFullscreen: 'Exit Fullscreen',
    pip: 'Picture in Picture',
    exitPip: 'Exit Picture in Picture',
    ambientLight: 'Ambient Glow',
    on: 'On',
    off: 'Off',
    previousEpisode: 'Previous Episode',
    nextEpisode: 'Next Episode',
    upNext: 'Up Next',
    playingIn: 'Starting in',
    playNow: 'Play Now',
    cancelAutoplay: 'Stay Here',
    skipIntro: 'Skip Intro',
    skipRecap: 'Skip Recap',
    loadingStream: 'Preparing cinema stream...',
    bufferingStream: 'Buffering...',
    resumedNotice: 'Resumed from',
    noSubtitlesNote: 'No subtitle tracks are available for this source.',
    subtitleSizeLabel: 'Text size',
    subtitleSizeSmall: 'Small',
    subtitleSizeMedium: 'Medium',
    subtitleSizeLarge: 'Large',
    subtitlePositionLabel: 'Vertical position',
    subtitlePosBottom: 'Low',
    subtitlePosRaised: 'Mid',
    subtitlePosHigh: 'High',
    subtitleBgLabel: 'Background opacity',
    subtitleBgTransparent: 'Clear',
    subtitleBgSoft: 'Soft',
    subtitleBgCinema: 'Solid',
    singleQualityNote: 'Only resolutions provided by the current stream are listed.',
    singleAudioNote: 'Only audio tracks embedded in the current stream are listed.',
    unavailableOption: 'Unavailable',
    infoTitle: 'About this title',
    infoDirector: 'Director',
    infoYear: 'Year',
    infoRating: 'Rating',
    infoQuality: 'Format',
    infoRuntime: 'Runtime',
    minutesUnit: 'min',
    shortcutsHintTitle: 'Keyboard shortcuts',
    shortcuts: [
      { key: 'Space', label: 'Play / Pause' },
      { key: '← / →', label: 'Seek 10s' },
      { key: '↑ / ↓', label: 'Volume' },
      { key: 'M', label: 'Mute' },
      { key: 'T', label: 'Theater' },
      { key: 'F', label: 'Fullscreen' },
    ],
    errors: {
      missing_source: 'A playback source is not currently available for this title.',
      unsupported_format: 'This video format cannot be played in your current browser.',
      network_error: 'Your connection was interrupted while loading this stream.',
      playback_failed: 'We could not start playback right now. Please try again.',
      access_denied: 'You do not currently have access to play this title.',
      subscription_expired: 'Your subscription has expired. Renew your plan to continue watching.',
      fullscreen_error: 'Fullscreen was unavailable in this browser. Theater view is active.',
      retry: 'Try Again',
      returnToPage: 'Go Back',
      offlineTitle: 'Connection Lost',
      accessDeniedTitle: 'Access Restricted',
      expiredTitle: 'Subscription Expired',
      sourceMissingTitle: 'Source Unavailable',
      errorTitle: 'Playback Interrupted',
    },
  },
  ar: {
    back: 'رجوع',
    close: 'إغلاق المشغّل',
    info: 'معلومات العمل',
    testPreviewLabel: 'بث تجريبي',
    trailerLabel: 'العرض الرسمي',
    play: 'تشغيل',
    pause: 'إيقاف مؤقت',
    replay: 'إعادة التشغيل',
    rewind10: 'ترجيع ١٠ ثوانٍ',
    forward10: 'تقديم ١٠ ثوانٍ',
    mute: 'كتم الصوت',
    unmute: 'تشغيل الصوت',
    volume: 'مستوى الصوت',
    timelineLabel: 'شريط التقدم الزمني',
    subtitles: 'الترجمة',
    audio: 'الصوت',
    settings: 'الإعدادات',
    speed: 'سرعة التشغيل',
    quality: 'الجودة',
    standardMode: 'قياسي',
    theaterMode: 'وضع المسرح',
    exitTheaterMode: 'الخروج من وضع المسرح',
    immersiveMode: 'الوضع الغامر',
    exitImmersiveMode: 'الخروج من الوضع الغامر',
    fullscreen: 'ملء الشاشة',
    exitFullscreen: 'الخروج من ملء الشاشة',
    pip: 'صورة داخل صورة',
    exitPip: 'إغلاق صورة داخل صورة',
    ambientLight: 'الإضاءة المحيطية',
    on: 'مفعّل',
    off: 'متوقف',
    previousEpisode: 'الحلقة السابقة',
    nextEpisode: 'الحلقة التالية',
    upNext: 'الحلقة القادمة',
    playingIn: 'يبدأ خلال',
    playNow: 'شغّل الآن',
    cancelAutoplay: 'إلغاء',
    skipIntro: 'تخطي المقدمة',
    skipRecap: 'تخطي الملخص',
    loadingStream: 'جارٍ تجهيز البث السينمائي...',
    bufferingStream: 'جارٍ التحميل المؤقت...',
    resumedNotice: 'تمت المتابعة من',
    noSubtitlesNote: 'لا تتوفر ملفات ترجمة لهذا المصدر.',
    subtitleSizeLabel: 'حجم النص',
    subtitleSizeSmall: 'صغير',
    subtitleSizeMedium: 'متوسط',
    subtitleSizeLarge: 'كبير',
    subtitlePositionLabel: 'موضع الترجمة',
    subtitlePosBottom: 'أسفل',
    subtitlePosRaised: 'أوسط',
    subtitlePosHigh: 'أعلى',
    subtitleBgLabel: 'شفافية الخلفية',
    subtitleBgTransparent: 'شفافة',
    subtitleBgSoft: 'ناعمة',
    subtitleBgCinema: 'معتمة',
    singleQualityNote: 'تُعرض فقط الدقات المدعومة من المصدر الحالي.',
    singleAudioNote: 'تُعرض فقط المسارات الصوتية المتوفرة في المصدر الحالي.',
    unavailableOption: 'غير متاح',
    infoTitle: 'حول هذا العمل',
    infoDirector: 'الإخراج',
    infoYear: 'السنة',
    infoRating: 'التصنيف',
    infoQuality: 'الصيغة',
    infoRuntime: 'المدة',
    minutesUnit: 'دقيقة',
    shortcutsHintTitle: 'اختصارات لوحة المفاتيح',
    shortcuts: [
      { key: 'Space', label: 'تشغيل / إيقاف' },
      { key: '← / →', label: 'تقديم / ترجيع ١٠ث' },
      { key: '↑ / ↓', label: 'الصوت' },
      { key: 'M', label: 'كتم' },
      { key: 'T', label: 'وضع المسرح' },
      { key: 'F', label: 'ملء الشاشة' },
    ],
    errors: {
      missing_source: 'لا يتوفر مصدر تشغيل لهذا العمل حالياً.',
      unsupported_format: 'صيغة الفيديو غير مدعومة في هذا المتصفح.',
      network_error: 'انقطع الاتصال بالإنترنت أثناء تحميل البث.',
      playback_failed: 'تعذّر بدء التشغيل حالياً. يرجى المحاولة مرة أخرى.',
      access_denied: 'ليست لديك صلاحية مشاهدة هذا العمل حالياً.',
      subscription_expired: 'انتهت صلاحية اشتراكك. جدّد باقتك لمتابعة المشاهدة.',
      fullscreen_error: 'وضع ملء الشاشة غير متاح؛ تم تفعيل وضع المسرح.',
      retry: 'إعادة المحاولة',
      returnToPage: 'العودة',
      offlineTitle: 'انقطع الاتصال',
      accessDeniedTitle: 'الوصول مقيّد',
      expiredTitle: 'انتهى الاشتراك',
      sourceMissingTitle: 'المصدر غير متاح',
      errorTitle: 'تعذّر التشغيل',
    },
  },
  fa: {
    back: 'بازگشت',
    close: 'بستن پخش‌کننده',
    info: 'درباره عنوان',
    testPreviewLabel: 'پخش آزمایشی',
    trailerLabel: 'تریلر رسمی',
    play: 'پخش',
    pause: 'توقف',
    replay: 'پخش مجدد',
    rewind10: '۱۰ ثانیه عقب',
    forward10: '۱۰ ثانیه جلو',
    mute: 'بی‌صدا',
    unmute: 'صدادار',
    volume: 'میزان صدا',
    timelineLabel: 'خط زمان پخش',
    subtitles: 'زیرنویس',
    audio: 'صدا',
    settings: 'تنظیمات',
    speed: 'سرعت پخش',
    quality: 'کیفیت',
    standardMode: 'استاندارد',
    theaterMode: 'حالت تئاتر',
    exitTheaterMode: 'خروج از حالت تئاتر',
    immersiveMode: 'حالت غوطه‌ور',
    exitImmersiveMode: 'خروج از حالت غوطه‌ور',
    fullscreen: 'تمام‌صفحه',
    exitFullscreen: 'خروج از تمام‌صفحه',
    pip: 'تصویر در تصویر',
    exitPip: 'خروج از تصویر در تصویر',
    ambientLight: 'نورپردازی محیطی',
    on: 'روشن',
    off: 'خاموش',
    previousEpisode: 'قسمت قبلی',
    nextEpisode: 'قسمت بعدی',
    upNext: 'قسمت بعدی',
    playingIn: 'شروع در',
    playNow: 'پخش الآن',
    cancelAutoplay: 'انصراف',
    skipIntro: 'رد کردن تیتراژ',
    skipRecap: 'رد کردن خلاصه',
    loadingStream: 'در حال آماده‌سازی پخش سینمایی...',
    bufferingStream: 'در حال بارگذاری...',
    resumedNotice: 'ادامه از زمان',
    noSubtitlesNote: 'برای این منبع زیرنویسی در دسترس نیست.',
    subtitleSizeLabel: 'اندازه زیرنویس',
    subtitleSizeSmall: 'کوچک',
    subtitleSizeMedium: 'متوسط',
    subtitleSizeLarge: 'بزرگ',
    subtitlePositionLabel: 'موقعیت عمودی',
    subtitlePosBottom: 'پایین',
    subtitlePosRaised: 'میانی',
    subtitlePosHigh: 'بالا',
    subtitleBgLabel: 'شفافیت پس‌زمینه',
    subtitleBgTransparent: 'شفاف',
    subtitleBgSoft: 'ملایم',
    subtitleBgCinema: 'تیره',
    singleQualityNote: 'تنها کیفیت‌های واقعی پشتیبانی‌شده توسط منبع فعلی نمایش داده می‌شوند.',
    singleAudioNote: 'تنها ترک‌های صوتی موجود در منبع فعلی نمایش داده می‌شوند.',
    unavailableOption: 'در دسترس نیست',
    infoTitle: 'درباره این عنوان',
    infoDirector: 'کارگردان',
    infoYear: 'سال',
    infoRating: 'امتیاز',
    infoQuality: 'فرمت',
    infoRuntime: 'مدت',
    minutesUnit: 'دقیقه',
    shortcutsHintTitle: 'میانبرهای صفحه‌کلید',
    shortcuts: [
      { key: 'Space', label: 'پخش / توقف' },
      { key: '← / →', label: '۱۰ ثانیه جابه‌جایی' },
      { key: '↑ / ↓', label: 'تنظیم صدا' },
      { key: 'M', label: 'بی‌صدا' },
      { key: 'T', label: 'حالت تئاتر' },
      { key: 'F', label: 'تمام‌صفحه' },
    ],
    errors: {
      missing_source: 'در حال حاضر منبع ویدیویی برای این عنوان موجود نیست.',
      unsupported_format: 'فرمت این ویدیو توسط مرورگر شما پشتیبانی نمی‌شود.',
      network_error: 'ارتباط اینترنت هنگام بارگذاری پخش قطع شد.',
      playback_failed: 'در حال حاضر امکان شروع پخش وجود ندارد. دوباره تلاش کنید.',
      access_denied: 'در حال حاضر دسترسی به پخش این عنوان برای شما فعال نیست.',
      subscription_expired: 'اشتراک شما به پایان رسیده است. برای ادامه تماشا اشتراک خود را تمدید کنید.',
      fullscreen_error: 'حالت تمام‌صفحه در این مرورگر در دسترس نبود؛ حالت تئاتر فعال است.',
      retry: 'تلاش مجدد',
      returnToPage: 'بازگشت',
      offlineTitle: 'قطع اتصال اینترنت',
      accessDeniedTitle: 'دسترسی محدود',
      expiredTitle: 'پایان اشتراک',
      sourceMissingTitle: 'منبع ناموجود',
      errorTitle: 'اختلال در پخش',
    },
  },
};
