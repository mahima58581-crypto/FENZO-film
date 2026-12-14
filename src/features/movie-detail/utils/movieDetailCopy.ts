import { Language } from '../../../types/streaming';

export interface MovieDetailCopySet {
  hero: {
    back: string;
    watchNow: string;
    resumeEpisode: string;
    watchEpisode: string;
    episodeShort: string;
    watchTrailer: string;
    watchTogether: string;
    trailerUnavailable: string;
    addWatchlist: string;
    inWatchlist: string;
    favorite: string;
    favorited: string;
    share: string;
    linkCopiedToast: string;
    shareFailedToast: string;
    seasonsLabel: string;
    minUnit: string;
    hourUnit: string;
    userScoreLabel: string;
    catalogScoreLabel: string;
  };
  info: {
    sectionTitle: string;
    originalTitle: string;
    releaseYear: string;
    runtime: string;
    episodeRuntime: string;
    seasons: string;
    genres: string;
    country: string;
    originalLanguage: string;
    productionCompany: string;
    ageRating: string;
    contentWarningsTitle: string;
    ratingStandardLabel: string;
    noWarningsRecorded: string;
    showWarnings: string;
    hideWarnings: string;
  };
  story: {
    sectionTitle: string;
    readMore: string;
    showLess: string;
    themesLabel: string;
    moodsLabel: string;
    trailerNoticeTitle: string;
    trailerNoticeUnavailable: string;
  };
  trailerModal: {
    titlePrefix: string;
    close: string;
    fullscreen: string;
    exitFullscreen: string;
    loading: string;
    errorTitle: string;
    errorDesc: string;
    retry: string;
    unavailableTitle: string;
    unavailableDesc: string;
  };
  technical: {
    sectionTitle: string;
    expand: string;
    collapse: string;
    sourceDisclosure: string;
    resolutions: string;
    hdrSupport: string;
    hdrYes: string;
    hdrNo: string;
    audioFormats: string;
    audioLanguages: string;
    subtitles: string;
    aspectRatio: string;
    noneAvailable: string;
  };
  states: {
    loadingTitle: string;
    errorTitle: string;
    errorDesc: string;
    retry: string;
    notFoundTitle: string;
    notFoundDesc: string;
    backToHome: string;
    searchCatalog: string;
  };
  episodes: {
    sectionTitle: string;
    season: string;
    episodePrefix: string;
  };
}

export const MOVIE_DETAIL_COPY: Record<Language, MovieDetailCopySet> = {
  en: {
    hero: {
      back: 'Back',
      watchNow: 'Watch Now',
      resumeEpisode: 'Resume',
      watchEpisode: 'Watch S1 · E1',
      episodeShort: 'E',
      watchTrailer: 'Watch Trailer',
      watchTogether: 'Watch Together',
      trailerUnavailable: 'Trailer unavailable',
      addWatchlist: 'Add to Watchlist',
      inWatchlist: 'In Watchlist',
      favorite: 'Favorite',
      favorited: 'Favorited',
      share: 'Share',
      linkCopiedToast: 'Direct link copied to clipboard',
      shareFailedToast: 'Copy link from the browser address bar to share',
      seasonsLabel: 'Seasons',
      minUnit: 'm',
      hourUnit: 'h',
      userScoreLabel: 'User Score',
      catalogScoreLabel: 'IMDb',
    },
    info: {
      sectionTitle: 'Film & Release Information',
      originalTitle: 'Original Title',
      releaseYear: 'Release Year',
      runtime: 'Runtime',
      episodeRuntime: 'Avg. Episode Runtime',
      seasons: 'Seasons',
      genres: 'Genres',
      country: 'Production Country',
      originalLanguage: 'Original Language',
      productionCompany: 'Production Company',
      ageRating: 'Age Rating',
      contentWarningsTitle: 'Content Warnings & Advisories',
      ratingStandardLabel: 'Rating System',
      noWarningsRecorded: 'No specific content warnings recorded.',
      showWarnings: 'Inspect Advisories',
      hideWarnings: 'Hide Advisories',
    },
    story: {
      sectionTitle: 'Story & Synopsis',
      readMore: 'Read Full Synopsis',
      showLess: 'Show Less',
      themesLabel: 'Story Characteristics',
      moodsLabel: 'Tone & Mood',
      trailerNoticeTitle: 'Official Trailer Status',
      trailerNoticeUnavailable:
        'An official movie-specific trailer URL has not been attached to this catalog record yet.',
    },
    trailerModal: {
      titlePrefix: 'Official Trailer',
      close: 'Close',
      fullscreen: 'Fullscreen',
      exitFullscreen: 'Exit Fullscreen',
      loading: 'Preparing cinema trailer...',
      errorTitle: 'Unable to load trailer stream',
      errorDesc: 'The trailer video source could not be loaded right now.',
      retry: 'Try Again',
      unavailableTitle: 'Trailer Unavailable',
      unavailableDesc: 'No verified trailer video URL exists for this title.',
    },
    technical: {
      sectionTitle: 'Technical & Playback Specifications',
      expand: 'Show Specifications',
      collapse: 'Hide Specifications',
      sourceDisclosure:
        'Specifications below reflect the actual confirmed playback source currently wired to the player.',
      resolutions: 'Video Resolution',
      hdrSupport: 'HDR Support',
      hdrYes: 'Confirmed',
      hdrNo: 'Standard Dynamic Range (SDR)',
      audioFormats: 'Audio Format',
      audioLanguages: 'Available Audio Tracks',
      subtitles: 'Available Subtitles',
      aspectRatio: 'Aspect Ratio',
      noneAvailable: 'Not confirmed',
    },
    states: {
      loadingTitle: 'Loading movie experience…',
      errorTitle: 'Could not load this title',
      errorDesc: 'An unexpected error occurred while reading movie details.',
      retry: 'Retry',
      notFoundTitle: 'Title Not Found in Catalog',
      notFoundDesc:
        'No verified movie or series matches this URL. It may have been removed or the slug may be misspelled.',
      backToHome: 'Return to Home',
      searchCatalog: 'Search Catalog',
    },
    episodes: {
      sectionTitle: 'Seasons & Episodes',
      season: 'Season',
      episodePrefix: 'E',
    },
  },
  ar: {
    hero: {
      back: 'رجوع',
      watchNow: 'شاهد الآن',
      resumeEpisode: 'متابعة',
      watchEpisode: 'مشاهدة م١ · ح١',
      episodeShort: 'ح',
      watchTrailer: 'مشاهدة الإعلان',
      watchTogether: 'شاهدوا معاً',
      trailerUnavailable: 'الإعلان غير متوفر',
      addWatchlist: 'أضف للقائمة',
      inWatchlist: 'في القائمة',
      favorite: 'تفضيل',
      favorited: 'مفضل',
      share: 'مشاركة',
      linkCopiedToast: 'تم نسخ الرابط المباشر للعمل',
      shareFailedToast: 'انسخ الرابط من شريط العنوان للمشاركة',
      seasonsLabel: 'مواسم',
      minUnit: 'د',
      hourUnit: 'س',
      userScoreLabel: 'تقييم الجمهور',
      catalogScoreLabel: 'IMDb',
    },
    info: {
      sectionTitle: 'معلومات العمل والإصدار',
      originalTitle: 'العنوان الأصلي',
      releaseYear: 'سنة الإصدار',
      runtime: 'المدة',
      episodeRuntime: 'متوسط مدة الحلقة',
      seasons: 'المواسم',
      genres: 'التصنيفات',
      country: 'بلد الإنتاج',
      originalLanguage: 'اللغة الأصلية',
      productionCompany: 'شركة الإنتاج',
      ageRating: 'التصنيف العمري',
      contentWarningsTitle: 'تنبيهات المحتوى والإرشادات',
      ratingStandardLabel: 'نظام التصنيف',
      noWarningsRecorded: 'لا توجد تنبيهات محتوى مسجلة.',
      showWarnings: 'عرض التنبيهات',
      hideWarnings: 'إخفاء التنبيهات',
    },
    story: {
      sectionTitle: 'القصة والملخص',
      readMore: 'قراءة الملخص كاملاً',
      showLess: 'عرض أقل',
      themesLabel: 'سمات السرد',
      moodsLabel: 'الأجواء والمزاج',
      trailerNoticeTitle: 'حالة الإعلان الرسمي',
      trailerNoticeUnavailable: 'لم يتم إرفاق رابط إعلان تشويقي رسمي خاص بهذا العمل في الدليل بعد.',
    },
    trailerModal: {
      titlePrefix: 'الإعلان الرسمي',
      close: 'إغلاق',
      fullscreen: 'ملء الشاشة',
      exitFullscreen: 'إنهاء ملء الشاشة',
      loading: 'جارٍ تجهيز الإعلان السينمائي...',
      errorTitle: 'تعذّر تحميل الإعلان',
      errorDesc: 'تعذّر تشغيل مصدر الفيديو الخاص بالإعلان حالياً.',
      retry: 'إعادة المحاولة',
      unavailableTitle: 'الإعلان غير متوفر',
      unavailableDesc: 'لا يوجد رابط إعلان رسمي موثق لهذا العمل حالياً.',
    },
    technical: {
      sectionTitle: 'المواصفات التقنية والتشغيل',
      expand: 'عرض المواصفات',
      collapse: 'إخفاء المواصفات',
      sourceDisclosure: 'تعكس المواصفات أدناه قدرات مصدر التشغيل الفعلي المتاح حالياً في المشغّل.',
      resolutions: 'دقة الفيديو',
      hdrSupport: 'دعم HDR',
      hdrYes: 'مؤكد',
      hdrNo: 'نطاق ديناميكي قياسي (SDR)',
      audioFormats: 'تنسيق الصوت',
      audioLanguages: 'مسارات الصوت المتاحة',
      subtitles: 'الترجمات المتاحة',
      aspectRatio: 'نسبة العرض',
      noneAvailable: 'غير مؤكد',
    },
    states: {
      loadingTitle: 'جارٍ تحميل تفاصيل العمل…',
      errorTitle: 'تعذّر تحميل هذا العمل',
      errorDesc: 'حدث خطأ غير متوقع أثناء قراءة بيانات الفيلم.',
      retry: 'إعادة المحاولة',
      notFoundTitle: 'العمل غير موجود في الدليل',
      notFoundDesc: 'لا يوجد فيلم أو مسلسل يطابق هذا الرابط في الدليل الحالي.',
      backToHome: 'العودة للرئيسية',
      searchCatalog: 'البحث في الدليل',
    },
    episodes: {
      sectionTitle: 'المواسم والحلقات',
      season: 'الموسم',
      episodePrefix: 'ح',
    },
  },
  fa: {
    hero: {
      back: 'بازگشت',
      watchNow: 'تماشای فیلم',
      resumeEpisode: 'ادامه',
      watchEpisode: 'تماشای فصل ۱ · قسمت ۱',
      episodeShort: 'ق',
      watchTrailer: 'تماشای پیش‌نمایش',
      watchTogether: 'تماشای هم‌زمان',
      trailerUnavailable: 'پیش‌نمایش در دسترس نیست',
      addWatchlist: 'افزودن به لیست',
      inWatchlist: 'در لیست تماشا',
      favorite: 'علاقه‌مندی',
      favorited: 'علاقه‌مند',
      share: 'اشتراک‌گذاری',
      linkCopiedToast: 'لینک مستقیم این اثر کپی شد',
      shareFailedToast: 'لینک را از نوار آدرس مرورگر کپی کنید',
      seasonsLabel: 'فصل',
      minUnit: 'د',
      hourUnit: 'س',
      userScoreLabel: 'امتیاز کاربران',
      catalogScoreLabel: 'IMDb',
    },
    info: {
      sectionTitle: 'اطلاعات اثر و انتشار',
      originalTitle: 'عنوان اصلی',
      releaseYear: 'سال انتشار',
      runtime: 'مدت زمان',
      episodeRuntime: 'مدت هر قسمت',
      seasons: 'تعداد فصل‌ها',
      genres: 'ژانرها',
      country: 'کشور سازنده',
      originalLanguage: 'زبان اصلی',
      productionCompany: 'کمپانی سازنده',
      ageRating: 'رده‌بندی سنی',
      contentWarningsTitle: 'هشدارهای محتوایی',
      ratingStandardLabel: 'سیستم رده‌بندی',
      noWarningsRecorded: 'هشدار محتوایی خاصی ثبت نشده است.',
      showWarnings: 'مشاهده هشدارها',
      hideWarnings: 'بستن هشدارها',
    },
    story: {
      sectionTitle: 'داستان و خلاصه اثر',
      readMore: 'نمایش کامل خلاصه',
      showLess: 'بستن متن',
      themesLabel: 'ویژگی‌های داستانی',
      moodsLabel: 'حال‌وهوای اثر',
      trailerNoticeTitle: 'وضعیت پیش‌نمایش رسمی',
      trailerNoticeUnavailable:
        'لینک پیش‌نمایش ویدیویی اختصاصی برای این عنوان هنوز در کاتالوگ ثبت نشده است.',
    },
    trailerModal: {
      titlePrefix: 'پیش‌نمایش رسمی',
      close: 'بستن',
      fullscreen: 'تمام‌صفحه',
      exitFullscreen: 'خروج از تمام‌صفحه',
      loading: 'در حال آماده‌سازی پیش‌نمایش...',
      errorTitle: 'خطا در بارگذاری پیش‌نمایش',
      errorDesc: 'در حال حاضر امکان پخش فایل ویدیوی پیش‌نمایش وجود ندارد.',
      retry: 'تلاش مجدد',
      unavailableTitle: 'پیش‌نمایش در دسترس نیست',
      unavailableDesc: 'هیچ لینک تاییدشده‌ای برای پیش‌نمایش این فیلم ثبت نشده است.',
    },
    technical: {
      sectionTitle: 'مشخصات فنی و پخش',
      expand: 'نمایش مشخصات فنی',
      collapse: 'بستن مشخصات فنی',
      sourceDisclosure:
        'مشخصات زیر صرفاً بر اساس منبع پخش واقعی متصل به پخش‌کننده نمایش داده می‌شوند.',
      resolutions: 'کیفیت و رزولوشن ویدیو',
      hdrSupport: 'پشتیبانی HDR',
      hdrYes: 'تاییدشده',
      hdrNo: 'محدوده دینامیکی استاندارد (SDR)',
      audioFormats: 'فرمت صدا',
      audioLanguages: 'مسیرهای صوتی موجود',
      subtitles: 'زیرنویس‌های موجود',
      aspectRatio: 'نسبت تصویر',
      noneAvailable: 'تایید نشده',
    },
    states: {
      loadingTitle: 'در حال بارگذاری صفحه فیلم…',
      errorTitle: 'خطا در بارگذاری اطلاعات اثر',
      errorDesc: 'هنگام دریافت جزئیات این فیلم خطایی رخ داد.',
      retry: 'تلاش مجدد',
      notFoundTitle: 'این عنوان در کاتالوگ یافت نشد',
      notFoundDesc: 'هیچ فیلم یا سریالی با این نشانی در کاتالوگ FENZO ثبت نشده است.',
      backToHome: 'بازگشت به صفحه اصلی',
      searchCatalog: 'جستجو در کاتالوگ',
    },
    episodes: {
      sectionTitle: 'فصل‌ها و قسمت‌ها',
      season: 'فصل',
      episodePrefix: 'ق',
    },
  },
};
