import { Language } from '../../../types/streaming';

export interface DownloadsCopyBundle {
  navLabel: string;
  pageKicker: string;
  pageTitle: string;
  pageSubtitle: string;
  offlineBannerTitle: string;
  offlineBannerSubtitle: string;
  offlineBannerAction: string;
  onlineStatus: string;
  offlineStatus: string;
  installApp: string;
  summary: {
    activeCount: string;
    downloadedCount: string;
    failedCount: string;
    usedStorage: string;
  };
  tabs: {
    all: string;
    active: string;
    downloaded: string;
    failed: string;
    storage: string;
  };
  actions: {
    download: string;
    downloadQuality: string;
    startDownload: string;
    downloading: string;
    paused: string;
    downloaded: string;
    playOffline: string;
    pause: string;
    resume: string;
    cancel: string;
    retry: string;
    remove: string;
    deleteSelected: string;
    deleteAll: string;
    confirmDeleteAll: string;
    cancelAction: string;
    close: string;
    manageDownloads: string;
    downloadSeason: string;
    cancelSelectedQueued: string;
    selectAll: string;
    clearSelection: string;
    manageMembership: string;
    exploreCatalog: string;
  };
  states: {
    ready: string;
    queued: string;
    downloading: string;
    paused: string;
    completed: string;
    failed: string;
    notLicensed: string;
    subscriptionRequired: string;
    insufficientStorage: string;
    expired: string;
    incompatibleBrowser: string;
    offlineBadge: string;
    prototypeBadge: string;
  };
  modal: {
    title: string;
    subtitle: string;
    selectQuality: string;
    noVersionsAvailable: string;
    qualityTier: string;
    resolution: string;
    fileSize: string;
    sizeUnknown: string;
    format: string;
    estimatedTime: string;
    etaUnavailable: string;
    licenseWindow: string;
    licenseDaysUnit: string;
    storageCheck: string;
    storageAvailable: string;
    storageUnsupported: string;
    subtitlesIncluded: string;
    audioIncluded: string;
    prototypeNotice: string;
    confirmNote: string;
  };
  sections: {
    activeTitle: string;
    activeEmptyTitle: string;
    activeEmptyDesc: string;
    downloadedTitle: string;
    downloadedEmptyTitle: string;
    downloadedEmptyDesc: string;
    failedTitle: string;
    failedEmptyTitle: string;
    failedEmptyDesc: string;
    storageTitle: string;
    storageSubtitle: string;
  };
  library: {
    filterAll: string;
    filterMovies: string;
    filterSeries: string;
    sortNewest: string;
    sortLargest: string;
    sortExpiring: string;
    downloadedOn: string;
    licenseExpiresOn: string;
    licenseExpiredMsg: string;
    playbackBlockedTitle: string;
    playbackBlockedExpired: string;
    playbackBlockedUnauthorized: string;
    playbackBlockedMissing: string;
  };
  storage: {
    fenzoUsed: string;
    deviceFree: string;
    deviceQuota: string;
    totalFiles: string;
    moviesBreakdown: string;
    seriesBreakdown: string;
    estimateUnavailable: string;
    devicesTitle: string;
    devicesSubtitle: string;
    currentDevice: string;
    removeDevice: string;
    deleteAllModalTitle: string;
    deleteAllModalBody: string;
  };
  series: {
    seasonDownloadCount: string;
    allEpisodesDownloaded: string;
    someUnlicensedNotice: string;
    episodeNotLicensed: string;
  };
  architectureNotice: {
    title: string;
    summary: string;
    points: string[];
  };
  toasts: {
    started: string;
    seasonQueued: string;
    paused: string;
    resumed: string;
    cancelled: string;
    deleted: string;
    deletedMany: string;
    deletedAll: string;
    completed: string;
    failed: string;
    alreadyDownloaded: string;
  };
}

export const DOWNLOADS_COPY: Record<Language, DownloadsCopyBundle> = {
  en: {
    navLabel: 'FENZO Downloads',
    pageKicker: 'OFFLINE CINEMA VAULT',
    pageTitle: 'FENZO DOWNLOADS',
    pageSubtitle: 'Your Cinema, Anywhere — manage licensed offline films, series episodes, and device storage.',
    offlineBannerTitle: 'Offline Mode Active',
    offlineBannerSubtitle: 'No internet connection detected. Watch your verified offline downloads inside FENZO.',
    offlineBannerAction: 'Open Downloads',
    onlineStatus: 'Online',
    offlineStatus: 'Offline',
    installApp: 'Install App',
    summary: {
      activeCount: 'Active & Queued',
      downloadedCount: 'Ready Offline',
      failedCount: 'Needs Attention',
      usedStorage: 'FENZO Vault',
    },
    tabs: {
      all: 'Overview',
      active: 'Active',
      downloaded: 'Downloaded',
      failed: 'Failed',
      storage: 'Storage Manager',
    },
    actions: {
      download: 'Download',
      downloadQuality: 'Choose Download Quality',
      startDownload: 'Confirm & Download',
      downloading: 'Downloading',
      paused: 'Paused',
      downloaded: 'Downloaded',
      playOffline: 'Play Offline',
      pause: 'Pause',
      resume: 'Resume',
      cancel: 'Cancel',
      retry: 'Retry',
      remove: 'Delete',
      deleteSelected: 'Delete Selected',
      deleteAll: 'Delete All Downloads',
      confirmDeleteAll: 'Delete Everything',
      cancelAction: 'Keep Files',
      close: 'Close',
      manageDownloads: 'Open Downloads',
      downloadSeason: 'Download Licensed Season',
      cancelSelectedQueued: 'Cancel Selected',
      selectAll: 'Select All',
      clearSelection: 'Clear Selection',
      manageMembership: 'View Membership',
      exploreCatalog: 'Explore Catalog',
    },
    states: {
      ready: 'Licensed for Offline Download',
      queued: 'Queued',
      downloading: 'Downloading',
      paused: 'Paused',
      completed: 'Saved Offline',
      failed: 'Download Failed',
      notLicensed: 'Not Licensed for Download',
      subscriptionRequired: 'Active Membership Required',
      insufficientStorage: 'Insufficient Storage',
      expired: 'Offline License Expired',
      incompatibleBrowser: 'Browser Unsupported',
      offlineBadge: 'Offline Playback',
      prototypeBadge: 'Verified Test Stream',
    },
    modal: {
      title: 'Download for Offline Viewing',
      subtitle: 'Only verified, licensor-authorized file versions available for this title are listed below.',
      selectQuality: 'Available Licensed Versions',
      noVersionsAvailable: 'No downloadable media files are licensed for this title.',
      qualityTier: 'Quality',
      resolution: 'Resolution',
      fileSize: 'File Size',
      sizeUnknown: 'Calculating from stream',
      format: 'Format',
      estimatedTime: 'Est. Time',
      etaUnavailable: 'Measured once transfer starts',
      licenseWindow: 'Offline License Window',
      licenseDaysUnit: 'days',
      storageCheck: 'Browser Storage Quota',
      storageAvailable: 'free reported by browser',
      storageUnsupported: 'Browser storage estimate unavailable',
      subtitlesIncluded: 'Offline Subtitles',
      audioIncluded: 'Audio Track',
      prototypeNotice:
        'React Prototype Mode: This download caches FENZO’s real local 720p H.264/AAC MP4 test master and WebVTT subtitles into IndexedDB. Multi-bitrate 1080p/4K files are hidden until connected to CDN encodes.',
      confirmNote: 'Downloads remain playable offline inside FENZO until the license window expires.',
    },
    sections: {
      activeTitle: 'Active Downloads',
      activeEmptyTitle: 'No active transfers',
      activeEmptyDesc: 'Queued or in-progress downloads will display live speed, progress, and controls here.',
      downloadedTitle: 'Downloaded Library',
      downloadedEmptyTitle: 'Your offline cinema vault is empty',
      downloadedEmptyDesc: 'Download any licensed movie or series episode to watch without an internet connection.',
      failedTitle: 'Failed Downloads',
      failedEmptyTitle: 'No failed downloads',
      failedEmptyDesc: 'Any interrupted or failed offline transfers appear here for immediate retry.',
      storageTitle: 'Storage Manager',
      storageSubtitle: 'Inspect FENZO IndexedDB usage, registered offline devices, and reclaim device storage.',
    },
    library: {
      filterAll: 'All Titles',
      filterMovies: 'Movies',
      filterSeries: 'Series Episodes',
      sortNewest: 'Newest Downloaded',
      sortLargest: 'Largest Size',
      sortExpiring: 'Expiring Soon',
      downloadedOn: 'Downloaded',
      licenseExpiresOn: 'License expires',
      licenseExpiredMsg: 'Offline license expired — reconnect online to renew or remove.',
      playbackBlockedTitle: 'Offline Playback Blocked',
      playbackBlockedExpired: 'Your offline viewing license for this title has expired. Connect to the internet to re-verify your subscription.',
      playbackBlockedUnauthorized: 'This offline file belongs to a different signed-in FENZO account or revoked device.',
      playbackBlockedMissing: 'The cached video file could not be located in browser storage. Please remove and re-download.',
    },
    storage: {
      fenzoUsed: 'Used by FENZO',
      deviceFree: 'Device Free Space',
      deviceQuota: 'Origin Quota',
      totalFiles: 'Cached Items',
      moviesBreakdown: 'Movies',
      seriesBreakdown: 'Series',
      estimateUnavailable: 'Browser does not expose storage quota',
      devicesTitle: 'Authorized Offline Devices',
      devicesSubtitle: 'Enforces subscription device limits for offline license issuance.',
      currentDevice: 'This Browser',
      removeDevice: 'Revoke',
      deleteAllModalTitle: 'Delete all offline downloads?',
      deleteAllModalBody: 'All cached videos, offline subtitles, and offline licenses stored in IndexedDB will be permanently removed from this browser.',
    },
    series: {
      seasonDownloadCount: 'licensed episodes ready',
      allEpisodesDownloaded: 'Season downloaded',
      someUnlicensedNotice: 'Streaming-only episodes without offline rights are automatically skipped.',
      episodeNotLicensed: 'Streaming Only',
    },
    architectureNotice: {
      title: 'Offline Architecture & Prototype Disclosure',
      summary: 'Built for seamless transition from React IndexedDB prototype to NestJS + PostgreSQL + DRM.',
      points: [
        'Storage & Playback: Permitted video and WebVTT subtitle files are persisted in browser IndexedDB and played offline via ephemeral Blob URLs inside FENZO’s existing player.',
        'Browser Limits: Closing the browser tab interrupts active Fetch streams; browsers cannot enforce hardware Widevine/FairPlay offline DRM without a licensed CDM & native/EME license server.',
        'Backend Ready: Signed short-lived CDN URLs, PostgreSQL download/license records, and server-side subscription verification plug directly into NestJsDownloadBackendAdapter.',
      ],
    },
    toasts: {
      started: 'Download started',
      seasonQueued: 'Licensed season episodes queued for download',
      paused: 'Download paused',
      resumed: 'Download resumed',
      cancelled: 'Download cancelled',
      deleted: 'Removed from offline storage',
      deletedMany: 'Selected downloads deleted',
      deletedAll: 'All offline downloads cleared',
      completed: 'Saved for offline viewing',
      failed: 'Download failed — check FENZO Downloads for details',
      alreadyDownloaded: 'Already saved offline in this quality',
    },
  },
  ar: {
    navLabel: 'تنزيلات FENZO',
    pageKicker: 'مكتبة المشاهدة دون إنترنت',
    pageTitle: 'FENZO DOWNLOADS',
    pageSubtitle: 'سينماك في أي مكان — أدر الأفلام والحلقات المرخصة للمشاهدة دون اتصال ومساحة التخزين.',
    offlineBannerTitle: 'وضع عدم الاتصال نشط',
    offlineBannerSubtitle: 'لا يوجد اتصال بالإنترنت حالياً. يمكنك تشغيل التنزيلات الصالحة مباشرة داخل FENZO.',
    offlineBannerAction: 'فتح التنزيلات',
    onlineStatus: 'متصل',
    offlineStatus: 'غير متصل',
    installApp: 'تثبيت التطبيق',
    summary: {
      activeCount: 'قيد التنزيل والانتظار',
      downloadedCount: 'جاهز دون اتصال',
      failedCount: 'يتطلب مراجعة',
      usedStorage: 'مساحة FENZO',
    },
    tabs: {
      all: 'نظرة عامة',
      active: 'التنزيلات النشطة',
      downloaded: 'المكتملة',
      failed: 'الفاشلة',
      storage: 'إدارة التخزين',
    },
    actions: {
      download: 'تنزيل',
      downloadQuality: 'اختيار جودة التنزيل',
      startDownload: 'تأكيد وبدء التنزيل',
      downloading: 'جارٍ التنزيل',
      paused: 'متوقف مؤقتاً',
      downloaded: 'تم التنزيل',
      playOffline: 'تشغيل دون اتصال',
      pause: 'إيقاف مؤقت',
      resume: 'استئناف',
      cancel: 'إلغاء',
      retry: 'إعادة المحاولة',
      remove: 'حذف الملف',
      deleteSelected: 'حذف المحدد',
      deleteAll: 'حذف جميع التنزيلات',
      confirmDeleteAll: 'حذف الكل نهائياً',
      cancelAction: 'إبقاء الملفات',
      close: 'إغلاق',
      manageDownloads: 'إدارة التنزيلات',
      downloadSeason: 'تنزيل حلقات الموسم المرخصة',
      cancelSelectedQueued: 'إلغاء المحدد',
      selectAll: 'تحديد الكل',
      clearSelection: 'إلغاء التحديد',
      manageMembership: 'عرض الاشتراك',
      exploreCatalog: 'تصفح المكتبة',
    },
    states: {
      ready: 'مرخص للتنزيل القانوني',
      queued: 'في قائمة الانتظار',
      downloading: 'جارٍ التنزيل',
      paused: 'متوقف مؤقتاً',
      completed: 'محفوظ دون اتصال',
      failed: 'فشل التنزيل',
      notLicensed: 'غير مرخص للتنزيل',
      subscriptionRequired: 'يتطلب اشتراكاً نشطاً',
      insufficientStorage: 'المساحة غير كافية',
      expired: 'انتهت صلاحية الترخيص',
      incompatibleBrowser: 'المتصفح غير مدعوم',
      offlineBadge: 'تشغيل دون إنترنت',
      prototypeBadge: 'مصدر اختبار موثق',
    },
    modal: {
      title: 'التنزيل للمشاهدة دون اتصال',
      subtitle: 'تُعرض أدناه فقط النسخ الحقيقية المرخصة والمتاحة لهذا العمل.',
      selectQuality: 'الجودات المتاحة والمرخصة',
      noVersionsAvailable: 'لا تتوفر ملفات مرخصة للتنزيل لهذا العمل حالياً.',
      qualityTier: 'الجودة',
      resolution: 'الدقة',
      fileSize: 'حجم الملف',
      sizeUnknown: 'يُحسب من الخادم',
      format: 'الصيغة',
      estimatedTime: 'الوقت التقديري',
      etaUnavailable: 'يُحسب بعد بدء النقل',
      licenseWindow: 'مدة صلاحية المشاهدة دون اتصال',
      licenseDaysUnit: 'يوم',
      storageCheck: 'سعة التخزين المتاحة',
      storageAvailable: 'متاحة حسب المتصفح',
      storageUnsupported: 'المتصفح لا يكشف المساحة المتبقية',
      subtitlesIncluded: 'الترجمات المرفقة',
      audioIncluded: 'المسار الصوتي',
      prototypeNotice:
        'وضع النموذج الأولي (React): يتم تخزين ملف الاختبار الفعلي 720p H.264/AAC MP4 وملفات الترجمة WebVTT داخل IndexedDB. لا تُعرض جودات 1080p/4K دون ملفات ترميز حقيقية.',
      confirmNote: 'تبقى الملفات صالحة للتشغيل دون إنترنت داخل FENZO طوال مدة الترخيص.',
    },
    sections: {
      activeTitle: 'التنزيلات الجارية',
      activeEmptyTitle: 'لا توجد تنزيلات نشطة',
      activeEmptyDesc: 'تظهر هنا التنزيلات الجارية مع السرعة الحقيقية ونسبة التقدم وأزرار التحكم.',
      downloadedTitle: 'المحتوى المحفوظ دون اتصال',
      downloadedEmptyTitle: 'لا توجد ملفات محفوظة بعد',
      downloadedEmptyDesc: 'قم بتنزيل أي فيلم أو حلقة مرخصة لمشاهدتها لاحقاً بدون إنترنت.',
      failedTitle: 'التنزيلات المتعثرة',
      failedEmptyTitle: 'لا توجد تنزيلات فاشلة',
      failedEmptyDesc: 'أي تنزيل ينقطع أو يتعذر إكماله سيظهر هنا مع السبب وإمكانية الإعادة.',
      storageTitle: 'إدارة مساحة التخزين',
      storageSubtitle: 'متابعة المساحة المستخدمة بواسطة FENZO والأجهزة المصرح بها وتنظيف الملفات.',
    },
    library: {
      filterAll: 'الكل',
      filterMovies: 'الأفلام',
      filterSeries: 'حلقات المسلسلات',
      sortNewest: 'الأحدث تنزيلاً',
      sortLargest: 'الأكبر حجماً',
      sortExpiring: 'الأقرب للانتهاء',
      downloadedOn: 'تاريخ التنزيل',
      licenseExpiresOn: 'انتهاء الترخيص',
      licenseExpiredMsg: 'انتهت صلاحية الترخيص — اتصل بالإنترنت للتجديد أو الحذف.',
      playbackBlockedTitle: 'تم إيقاف التشغيل دون اتصال',
      playbackBlockedExpired: 'انتهت صلاحية ترخيص المشاهدة دون اتصال لهذا الملف. يرجى الاتصال بالإنترنت للتحقق من الاشتراك.',
      playbackBlockedUnauthorized: 'هذا الملف مرتبط بحساب آخر أو بجهاز تم إلغاء تصريحه.',
      playbackBlockedMissing: 'تعذر العثور على ملف الفيديو في تخزين المتصفح. يرجى حذفه وإعادة التنزيل.',
    },
    storage: {
      fenzoUsed: 'المستخدم في FENZO',
      deviceFree: 'المساحة الحرة المتاحة',
      deviceQuota: 'حصة المتصفح',
      totalFiles: 'عدد الملفات',
      moviesBreakdown: 'الأفلام',
      seriesBreakdown: 'المسلسلات',
      estimateUnavailable: 'المتصفح لا يوفر تقدير المساحة',
      devicesTitle: 'الأجهزة المصرح بها',
      devicesSubtitle: 'تطبيق حدود الأجهزة المسموحة وفق باقة الاشتراك.',
      currentDevice: 'هذا المتصفح',
      removeDevice: 'إلغاء التصريح',
      deleteAllModalTitle: 'حذف جميع التنزيلات المحفوظة؟',
      deleteAllModalBody: 'سيتم حذف جميع ملفات الفيديو والترجمات والتراخيص المحلية من IndexedDB نهائياً.',
    },
    series: {
      seasonDownloadCount: 'حلقات مرخصة للتنزيل',
      allEpisodesDownloaded: 'تم تنزيل الموسم بالكامل',
      someUnlicensedNotice: 'تُستثنى الحلقات التي يقتصر ترخيصها على البث المباشر فقط.',
      episodeNotLicensed: 'بث فقط',
    },
    architectureNotice: {
      title: 'الشفافية التقنية وبنية النظام',
      summary: 'مصمم للانتقال السلس إلى خادم NestJS وقاعدة بيانات PostgreSQL وحماية DRM.',
      points: [
        'التخزين والتشغيل: تُحفظ ملفات الفيديو والترجمات المصرح بها في IndexedDB وتُشغّل عبر Blob URLs داخل مشغل FENZO الحالي.',
        'قيود المتصفح: إغلاق التبويب يوقف التحميل النشط؛ كما لا توفر المتصفحات ترخيص DRM غير متصل إلا مع CDM وخادم تراخيص فعلي.',
        'جاهزية الخادم: روابط التحميل الموقعة قصيرة العمر وسجلات PostgreSQL متصلة بواجهة NestJsDownloadBackendAdapter.',
      ],
    },
    toasts: {
      started: 'بدأ التنزيل',
      seasonQueued: 'تمت إضافة الحلقات المرخصة إلى قائمة التنزيل',
      paused: 'تم إيقاف التنزيل مؤقتاً',
      resumed: 'تم استئناف التنزيل',
      cancelled: 'تم إلغاء التنزيل',
      deleted: 'تم حذف الملف من التخزين المحلي',
      deletedMany: 'تم حذف الملفات المحددة',
      deletedAll: 'تم مسح جميع التنزيلات',
      completed: 'اكتمل الحفظ للمشاهدة دون اتصال',
      failed: 'تعذر إكمال التنزيل — راجع صفحة التنزيلات',
      alreadyDownloaded: 'هذه الجودة محفوظة مسبقاً',
    },
  },
  fa: {
    navLabel: 'دانلودهای FENZO',
    pageKicker: 'سینمای آفلاین قانونی',
    pageTitle: 'FENZO DOWNLOADS',
    pageSubtitle: 'سینمای شما، در همه‌جا — مدیریت فیلم‌ها و قسمت‌های دانلودشده مجاز، وضعیت مجوز آفلاین و فضای دستگاه.',
    offlineBannerTitle: 'حالت آفلاین فعال است',
    offlineBannerSubtitle: 'اتصال اینترنت برقرار نیست. آثار دارای مجوز آفلاین را مستقیماً در FENZO تماشا کنید.',
    offlineBannerAction: 'مشاهده دانلودها',
    onlineStatus: 'آنلاین',
    offlineStatus: 'آفلاین',
    installApp: 'نصب اپلیکیشن',
    summary: {
      activeCount: 'در حال دانلود و صف',
      downloadedCount: 'آماده پخش آفلاین',
      failedCount: 'ناموفق / نیازمند بررسی',
      usedStorage: 'فضای اشغالی FENZO',
    },
    tabs: {
      all: 'نمای کلی',
      active: 'در حال دانلود',
      downloaded: 'دانلودشده‌ها',
      failed: 'ناموفق‌ها',
      storage: 'مدیریت فضا',
    },
    actions: {
      download: 'دانلود',
      downloadQuality: 'انتخاب کیفیت دانلود',
      startDownload: 'تأیید و شروع دانلود',
      downloading: 'در حال دانلود',
      paused: 'متوقف‌شده',
      downloaded: 'دانلودشده',
      playOffline: 'پخش آفلاین',
      pause: 'توقف',
      resume: 'ادامه',
      cancel: 'لغو',
      retry: 'تلاش مجدد',
      remove: 'حذف فایل',
      deleteSelected: 'حذف انتخابی',
      deleteAll: 'حذف همه دانلودها',
      confirmDeleteAll: 'حذف کامل همه فایل‌ها',
      cancelAction: 'انصراف',
      close: 'بستن',
      manageDownloads: 'صفحه دانلودها',
      downloadSeason: 'دانلود کل فصل مجاز',
      cancelSelectedQueued: 'لغو موارد انتخاب‌شده',
      selectAll: 'انتخاب همه',
      clearSelection: 'لغو انتخاب',
      manageMembership: 'مدیریت اشتراک',
      exploreCatalog: 'مشاهده فیلم‌ها و سریال‌ها',
    },
    states: {
      ready: 'دارای مجوز دانلود قانونی',
      queued: 'در صف دانلود',
      downloading: 'در حال دانلود',
      paused: 'متوقف‌شده',
      completed: 'ذخیره‌شده برای پخش آفلاین',
      failed: 'دانلود ناموفق',
      notLicensed: 'بدون مجوز دانلود آفلاین',
      subscriptionRequired: 'نیازمند اشتراک فعال',
      insufficientStorage: 'فضای ذخیره‌سازی ناکافی',
      expired: 'مجوز آفلاین منقضی شده',
      incompatibleBrowser: 'مرورگر ناسازگار',
      offlineBadge: 'پخش آفلاین',
      prototypeBadge: 'نسخه آزمایشی واقعی',
    },
    modal: {
      title: 'دانلود برای تماشای آفلاین',
      subtitle: 'تنها نسخه‌های واقعی و دارای مجوز صاحب‌اثر که فایل معتبر دارند نمایش داده می‌شوند.',
      selectQuality: 'کیفیت‌های مجاز و موجود',
      noVersionsAvailable: 'هیچ فایل مجازی برای دانلود این اثر ثبت نشده است.',
      qualityTier: 'کیفیت',
      resolution: 'رزولوشن واقعی',
      fileSize: 'حجم فایل',
      sizeUnknown: 'در حال محاسبه از جریان',
      format: 'فرمت',
      estimatedTime: 'زمان تخمینی',
      etaUnavailable: 'پس از شروع انتقال محاسبه می‌شود',
      licenseWindow: 'اعتبار مجوز آفلاین',
      licenseDaysUnit: 'روز',
      storageCheck: 'وضعیت فضای مرورگر',
      storageAvailable: 'فضای آزاد اعلام‌شده توسط مرورگر',
      storageUnsupported: 'مرورگر امکان خواندن فضای آزاد را نمی‌دهد',
      subtitlesIncluded: 'زیرنویس‌های آفلاین',
      audioIncluded: 'مسیر صوتی',
      prototypeNotice:
        'حالت نمونه اولیه React: در این نسخه فقط فایل واقعی 720p H.264/AAC MP4 و زیرنویس‌های WebVTT موجود در پروژه در IndexedDB ذخیره می‌شوند. کیفیت‌های 1080p/4K بدون فایل واقعی نمایش داده نمی‌شوند.',
      confirmNote: 'فایل دانلودشده تا پایان مدت اعتبار مجوز آفلاین، بدون اینترنت در پخش‌کننده FENZO قابل تماشا است.',
    },
    sections: {
      activeTitle: 'دانلودهای فعال و صف',
      activeEmptyTitle: 'دانلود فعالی وجود ندارد',
      activeEmptyDesc: 'دانلودهای در حال انجام یا در صف، همراه با سرعت واقعی و زمان باقی‌مانده اینجا نمایش داده می‌شوند.',
      downloadedTitle: 'آثار دانلودشده',
      downloadedEmptyTitle: 'هنوز اثری برای تماشای آفلاین دانلود نشده است',
      downloadedEmptyDesc: 'فیلم‌ها یا قسمت‌های دارای مجوز را دانلود کنید تا در سفر یا بدون اینترنت تماشا کنید.',
      failedTitle: 'دانلودهای ناموفق',
      failedEmptyTitle: 'دانلود ناموفقی ثبت نشده است',
      failedEmptyDesc: 'در صورت بروز خطای شبکه یا قطع انتقال، جزئیات خطا و گزینه تلاش مجدد اینجا قرار می‌گیرد.',
      storageTitle: 'مدیریت فضای ذخیره‌سازی',
      storageSubtitle: 'بررسی فضای مصرفی FENZO، دسته‌بندی فیلم/سریال، دستگاه‌های مجاز و حذف فایل‌ها.',
    },
    library: {
      filterAll: 'همه آثار',
      filterMovies: 'فیلم‌ها',
      filterSeries: 'قسمت‌های سریال',
      sortNewest: 'جدیدترین دانلود',
      sortLargest: 'بیشترین حجم',
      sortExpiring: 'نزدیک‌ترین انقضا',
      downloadedOn: 'تاریخ دانلود',
      licenseExpiresOn: 'انقضای مجوز آفلاین',
      licenseExpiredMsg: 'مجوز آفلاین منقضی شده — برای تمدید مجوز به اینترنت متصل شوید یا فایل را حذف کنید.',
      playbackBlockedTitle: 'پخش آفلاین مسدود شد',
      playbackBlockedExpired: 'مهلت مجوز آفلاین این فایل به پایان رسیده است. برای تمدید اعتبار، اتصال اینترنت را برقرار کنید.',
      playbackBlockedUnauthorized: 'این فایل متعلق به حساب کاربری یا دستگاه مجاز فعلی نیست.',
      playbackBlockedMissing: 'فایل ویدیویی در حافظه مرورگر یافت نشد. لطفاً آن را حذف و مجدداً دانلود کنید.',
    },
    storage: {
      fenzoUsed: 'فضای استفاده‌شده توسط FENZO',
      deviceFree: 'فضای آزاد تخمینی',
      deviceQuota: 'سهمیه مرورگر',
      totalFiles: 'تعداد فایل‌ها',
      moviesBreakdown: 'فیلم‌ها',
      seriesBreakdown: 'سریال‌ها',
      estimateUnavailable: 'مرورگر فضای آزاد را گزارش نمی‌دهد',
      devicesTitle: 'دستگاه‌های مجاز آفلاین',
      devicesSubtitle: 'اعمال سقف تعداد دستگاه مجاز بر اساس طرح اشتراک شما.',
      currentDevice: 'این مرورگر',
      removeDevice: 'لغو مجوز دستگاه',
      deleteAllModalTitle: 'حذف تمام دانلودهای آفلاین؟',
      deleteAllModalBody: 'تمام ویدیوها، زیرنویس‌ها و مجوزهای آفلاین ذخیره‌شده در IndexedDB مرورگر به‌طور کامل حذف می‌شوند.',
    },
    series: {
      seasonDownloadCount: 'قسمت مجاز آماده دانلود',
      allEpisodesDownloaded: 'کل فصل دانلود شده',
      someUnlicensedNotice: 'قسمت‌هایی که صرفاً مجوز پخش آنلاین دارند به‌صورت خودکار نادیده گرفته می‌شوند.',
      episodeNotLicensed: 'فقط پخش آنلاین',
    },
    architectureNotice: {
      title: 'محدودیت‌های نمونه اولیه و معماری سرور',
      summary: 'آماده اتصال مستقیم به بک‌اند NestJS، دیتابیس PostgreSQL و سیستم DRM.',
      points: [
        'ذخیره‌سازی و پخش آفلاین: ویدیوها و زیرنویس‌های WebVTT در IndexedDB ذخیره شده و بدون اینترنت از طریق Blob URL در پخش‌کننده اصلی FENZO اجرا می‌شوند.',
        'محدودیت‌های مرورگر: بستن تب مرورگر انتقال فعال را متوقف می‌کند و مرورگرها بدون سرور مجوز Widevine/FairPlay/PlayReady امکان DRM سخت‌افزاری آفلاین ندارند.',
        'آمادگی NestJS / PostgreSQL: دریافت لینک امضاشده کوتاه‌مدت، ثبت دستگاه، بررسی اشتراک و ابطال مجوز از طریق قرارداد NestJsDownloadBackendAdapter جداسازی شده است.',
      ],
    },
    toasts: {
      started: 'دانلود آغاز شد',
      seasonQueued: 'قسمت‌های مجاز فصل به صف دانلود اضافه شدند',
      paused: 'دانلود متوقف شد',
      resumed: 'دانلود ادامه یافت',
      cancelled: 'دانلود لغو شد',
      deleted: 'فایل از حافظه آفلاین حذف شد',
      deletedMany: 'موارد انتخاب‌شده حذف شدند',
      deletedAll: 'تمام دانلودهای آفلاین پاک‌سازی شدند',
      completed: 'با موفقیت برای تماشای آفلاین ذخیره شد',
      failed: 'دانلود ناموفق بود — جزئیات در صفحه دانلودها قابل مشاهده است',
      alreadyDownloaded: 'این کیفیت قبلاً دانلود شده است',
    },
  },
};
