import { Language } from '../../../types/streaming';

export interface PlayerCopy {
  back: string;
  close: string;
  testPreviewLabel: string;
  trailerLabel: string;
  play: string;
  pause: string;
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
  fullscreen: string;
  exitFullscreen: string;
  nextEpisode: string;
  loadingStream: string;
  bufferingStream: string;
  resumedNotice: string;
  subtitleSizeLabel: string;
  subtitleSizeSmall: string;
  subtitleSizeMedium: string;
  subtitleSizeLarge: string;
  subtitleBgLabel: string;
  subtitleBgTransparent: string;
  subtitleBgSoft: string;
  subtitleBgCinema: string;
  singleQualityNote: string;
  singleAudioNote: string;
  unavailableOption: string;
  shortcutsHintTitle: string;
  shortcuts: { key: string; label: string }[];
  errors: {
    missing_source: string;
    unsupported_format: string;
    network_error: string;
    playback_failed: string;
    fullscreen_error: string;
    retry: string;
    returnToPage: string;
  };
}

export const PLAYER_COPY: Record<Language, PlayerCopy> = {
  en: {
    back: 'Back',
    close: 'Close player',
    testPreviewLabel: 'Test Cinema Stream',
    trailerLabel: 'Official Preview',
    play: 'Play',
    pause: 'Pause',
    rewind10: 'Rewind 10s',
    forward10: 'Forward 10s',
    mute: 'Mute',
    unmute: 'Unmute',
    volume: 'Volume',
    timelineLabel: 'Playback timeline',
    subtitles: 'Subtitles',
    audio: 'Audio',
    settings: 'Settings',
    speed: 'Playback Speed',
    quality: 'Video Quality',
    standardMode: 'Standard',
    theaterMode: 'Theater Mode',
    exitTheaterMode: 'Exit Theater',
    fullscreen: 'Fullscreen',
    exitFullscreen: 'Exit Fullscreen',
    nextEpisode: 'Next Episode',
    loadingStream: 'Preparing cinema stream...',
    bufferingStream: 'Buffering...',
    resumedNotice: 'Resumed from',
    subtitleSizeLabel: 'Text size',
    subtitleSizeSmall: 'Small',
    subtitleSizeMedium: 'Medium',
    subtitleSizeLarge: 'Large',
    subtitleBgLabel: 'Backdrop',
    subtitleBgTransparent: 'Clear',
    subtitleBgSoft: 'Soft',
    subtitleBgCinema: 'Cinema',
    singleQualityNote: 'Only 720p HD is available on this test source.',
    singleAudioNote: 'Single audio track provided by this video source.',
    unavailableOption: 'Unavailable',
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
      missing_source: 'No video source is configured for this playback session.',
      unsupported_format: 'This video format is not supported by your browser.',
      network_error: 'Unable to load the video stream due to a network interruption.',
      playback_failed: 'Playback could not start right now. Please try again.',
      fullscreen_error: 'Fullscreen mode was blocked by the browser. Expanded view remains active.',
      retry: 'Retry Playback',
      returnToPage: 'Return',
    },
  },
  ar: {
    back: 'رجوع',
    close: 'إغلاق المشغّل',
    testPreviewLabel: 'بث سينمائي تجريبي',
    trailerLabel: 'العرض التشويقي',
    play: 'تشغيل',
    pause: 'إيقاف مؤقت',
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
    quality: 'جودة الفيديو',
    standardMode: 'الوضع القياسي',
    theaterMode: 'وضع المسرح',
    exitTheaterMode: 'الخروج من وضع المسرح',
    fullscreen: 'ملء الشاشة',
    exitFullscreen: 'تصغير الشاشة',
    nextEpisode: 'الحلقة التالية',
    loadingStream: 'جارٍ تجهيز البث السينمائي...',
    bufferingStream: 'جارٍ التحميل المؤقت...',
    resumedNotice: 'تمت المتابعة من',
    subtitleSizeLabel: 'حجم النص',
    subtitleSizeSmall: 'صغير',
    subtitleSizeMedium: 'متوسط',
    subtitleSizeLarge: 'كبير',
    subtitleBgLabel: 'الخلفية',
    subtitleBgTransparent: 'شفافة',
    subtitleBgSoft: 'ناعمة',
    subtitleBgCinema: 'سينمائية',
    singleQualityNote: 'تتوفر دقة 720p HD فقط في هذا المصدر التجريبي.',
    singleAudioNote: 'يتوفر مسار صوتي واحد فقط في مصدر الفيديو الحالي.',
    unavailableOption: 'غير متاح',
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
      missing_source: 'لا يوجد مصدر فيديو متاح لجلسة التشغيل الحالية.',
      unsupported_format: 'صيغة الفيديو غير مدعومة في هذا المتصفح.',
      network_error: 'تعذّر تحميل بث الفيديو بسبب انقطاع الاتصال.',
      playback_failed: 'تعذّر بدء التشغيل حالياً. يرجى المحاولة مجدداً.',
      fullscreen_error: 'حظر المتصفح وضع ملء الشاشة؛ تم تفعيل العرض الموسّع.',
      retry: 'إعادة المحاولة',
      returnToPage: 'العودة',
    },
  },
  fa: {
    back: 'بازگشت',
    close: 'بستن پخش‌کننده',
    testPreviewLabel: 'پخش آزمایشی سینمایی',
    trailerLabel: 'پیش‌نمایش رسمی',
    play: 'پخش',
    pause: 'توقف',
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
    quality: 'کیفیت تصویر',
    standardMode: 'نمای استاندارد',
    theaterMode: 'حالت تئاتر',
    exitTheaterMode: 'خروج از حالت تئاتر',
    fullscreen: 'تمام‌صفحه',
    exitFullscreen: 'خروج از تمام‌صفحه',
    nextEpisode: 'قسمت بعدی',
    loadingStream: 'در حال آماده‌سازی پخش سینمایی...',
    bufferingStream: 'در حال بافر...',
    resumedNotice: 'ادامه از زمان',
    subtitleSizeLabel: 'اندازه زیرنویس',
    subtitleSizeSmall: 'کوچک',
    subtitleSizeMedium: 'متوسط',
    subtitleSizeLarge: 'بزرگ',
    subtitleBgLabel: 'پس‌زمینه',
    subtitleBgTransparent: 'شفاف',
    subtitleBgSoft: 'ملایم',
    subtitleBgCinema: 'سینمایی',
    singleQualityNote: 'در این فایل آزمایشی تنها کیفیت 720p HD موجود است.',
    singleAudioNote: 'این فایل ویدئویی تنها یک کانال صوتی دارد.',
    unavailableOption: 'در دسترس نیست',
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
      missing_source: 'منبع ویدئویی معتبری برای این عنوان تنظیم نشده است.',
      unsupported_format: 'فرمت این ویدئو توسط مرورگر پشتیبانی نمی‌شود.',
      network_error: 'بارگذاری ویدئو به دلیل خطای شبکه متوقف شد.',
      playback_failed: 'در حال حاضر امکان شروع پخش وجود ندارد. دوباره تلاش کنید.',
      fullscreen_error: 'مرورگر اجازه تمام‌صفحه نداد؛ نمای گسترده فعال است.',
      retry: 'تلاش مجدد',
      returnToPage: 'بازگشت',
    },
  },
};
