import { Language } from '../../../types/streaming';
import {
  EpisodeScheduleType,
  ReleaseStatus,
  ReleaseType,
} from '../models/releaseModel';

export interface ReleaseCalendarCopySet {
  navLabel: string;
  hero: {
    title: string;
    subtitle: string;
    description: string;
    exploreCta: string;
    featuredUpcomingLabel: string;
    noUpcomingTitle: string;
    noUpcomingDesc: string;
    countdownLabel: string;
    timezoneNote: string;
  };
  tabs: {
    calendar: string;
    movies: string;
    series: string;
    myReleases: string;
  };
  modes: {
    month: string;
    week: string;
    day: string;
    today: string;
    prev: string;
    next: string;
  };
  statusLabels: Record<ReleaseStatus, string>;
  releaseTypeLabels: Record<ReleaseType, string>;
  scheduleTypeLabels: Record<EpisodeScheduleType, string>;
  verification: {
    confirmed: string;
    estimated: string;
    sourcePrefix: string;
    dateTba: string;
    timeTba: string;
    releaseToday: string;
  };
  countdown: {
    days: string;
    hours: string;
    minutes: string;
    seconds: string;
    released: string;
    todayDateOnly: string;
    daysUntilPrefix: string;
    daysUnit: string;
    tba: string;
  };
  filters: {
    searchPlaceholder: string;
    allTypes: string;
    moviesOnly: string;
    seriesOnly: string;
    allReleaseTypes: string;
    allStatuses: string;
    allGenres: string;
    allCountries: string;
    allMonths: string;
    allYears: string;
    followedOnly: string;
    reset: string;
    resultsCount: string;
  };
  sections: {
    upcomingTitle: string;
    upcomingSubtitle: string;
    upcomingEmptyTitle: string;
    upcomingEmptyDesc: string;
    catalogArchiveTitle: string;
    catalogArchiveSubtitle: string;
    dayEmptyTitle: string;
    dayEmptyDesc: string;
    movieTrackerTitle: string;
    movieTrackerSubtitle: string;
    theatricalLabel: string;
    digitalLabel: string;
    platformLabel: string;
    seriesTrackerTitle: string;
    seriesTrackerSubtitle: string;
    myReleasesTitle: string;
    myReleasesSubtitle: string;
    myFollowedSeries: string;
    myUpcomingFollowedEpisodes: string;
    myWatchlistMovies: string;
    myActiveReminders: string;
    myRecentEpisodes: string;
    myReleasesEmptyTitle: string;
    myReleasesEmptyDesc: string;
    localPrototypeNotice: string;
  };
  actions: {
    remindMe: string;
    reminderOn: string;
    reminderDisabled: string;
    removeReminder: string;
    followSeries: string;
    followingSeries: string;
    alertsOn: string;
    alertsOff: string;
    addWatchlist: string;
    inWatchlist: string;
    openDetails: string;
    viewRelease: string;
    close: string;
  };
  reminderPrefs: {
    title: string;
    subtitle: string;
    premieresToggle: string;
    episodesToggle: string;
    delaysToggle: string;
    leadTimeLabel: string;
    leadDayOf: string;
    lead24h: string;
    lead72h: string;
    prototypeDisclaimer: string;
  };
  modal: {
    exactDate: string;
    localTime: string;
    sourceTime: string;
    scheduleType: string;
    seasonEpisode: string;
    country: string;
    synopsis: string;
    ageRating: string;
    platform: string;
  };
}

export const RELEASE_CALENDAR_COPY: Record<Language, ReleaseCalendarCopySet> = {
  en: {
    navLabel: 'Calendar',
    hero: {
      title: 'Release Calendar',
      subtitle: "Discover What's Coming Next",
      description:
        'Track verified theatrical premieres, digital streaming arrivals, and TV episode schedules across your local timezone.',
      exploreCta: 'Explore Calendar',
      featuredUpcomingLabel: 'Next Scheduled Release',
      noUpcomingTitle: 'No Verified Upcoming Dates Published Yet',
      noUpcomingDesc:
        'FENZO only displays verified theatrical, digital, or episode schedules. Browse existing catalog releases or follow series to receive updates as new dates are confirmed.',
      countdownLabel: 'Countdown to Premiere',
      timezoneNote: 'Times automatically convert to your local timezone:',
    },
    tabs: {
      calendar: 'Calendar & Schedule',
      movies: 'Movie Premiere Tracker',
      series: 'TV Series Tracker',
      myReleases: 'My Releases',
    },
    modes: {
      month: 'Monthly',
      week: 'Weekly',
      day: 'Daily',
      today: 'Today',
      prev: 'Previous',
      next: 'Next',
    },
    statusLabels: {
      upcoming: 'Upcoming',
      today: 'Releasing Today',
      released: 'Released',
      delayed: 'Delayed',
      cancelled: 'Cancelled',
      unknown: 'Date TBA',
    },
    releaseTypeLabels: {
      theatrical: 'Theatrical Premiere',
      digital: 'Digital Streaming',
      episode: 'New Episode',
      season: 'Full Season',
    },
    scheduleTypeLabels: {
      weekly: 'Weekly Episodes',
      full_season: 'Complete Season Release',
      special: 'Special Episode',
      season_premiere: 'Season Premiere',
      season_finale: 'Season Finale',
      unknown: 'Schedule Unknown',
    },
    verification: {
      confirmed: 'Confirmed',
      estimated: 'Estimated Date',
      sourcePrefix: 'Source:',
      dateTba: 'Date to be announced',
      timeTba: 'Release time TBA',
      releaseToday: 'Releasing Today',
    },
    countdown: {
      days: 'Days',
      hours: 'Hrs',
      minutes: 'Min',
      seconds: 'Sec',
      released: 'Released',
      todayDateOnly: 'Releases Today',
      daysUntilPrefix: 'In',
      daysUnit: 'days',
      tba: 'Date TBA',
    },
    filters: {
      searchPlaceholder: 'Search movies, series, or episode titles...',
      allTypes: 'All Formats',
      moviesOnly: 'Movies',
      seriesOnly: 'TV Series',
      allReleaseTypes: 'All Release Types',
      allStatuses: 'All Statuses',
      allGenres: 'All Genres',
      allCountries: 'All Countries',
      allMonths: 'All Months',
      allYears: 'All Years',
      followedOnly: 'Followed Only',
      reset: 'Reset',
      resultsCount: 'titles shown',
    },
    sections: {
      upcomingTitle: 'Upcoming & Scheduled Releases',
      upcomingSubtitle: 'Verified upcoming dates and confirmed schedule updates.',
      upcomingEmptyTitle: 'No verified upcoming releases scheduled',
      upcomingEmptyDesc:
        'When verified cinema dates, digital streaming launches, or future episodes are added to the catalog, they appear here in chronological order.',
      catalogArchiveTitle: 'Verified Catalog Titles & Episode Library',
      catalogArchiveSubtitle:
        'Existing titles and released seasons in the FENZO catalog (year-verified; exact calendar day omitted unless published).',
      dayEmptyTitle: 'No releases scheduled for this date',
      dayEmptyDesc: 'Select another date or switch filters to inspect catalog releases.',
      movieTrackerTitle: 'Movie Premiere Tracker',
      movieTrackerSubtitle:
        'Distinguishes verified cinema release dates from digital streaming availability.',
      theatricalLabel: 'Cinema Date',
      digitalLabel: 'Digital Release',
      platformLabel: 'Availability',
      seriesTrackerTitle: 'TV Series Episode Tracker',
      seriesTrackerSubtitle:
        'Follow multiple series simultaneously with explicit schedule types—never assuming weekly drops.',
      myReleasesTitle: 'My Releases',
      myReleasesSubtitle:
        'Personalized queue built from your followed series, watchlist movies, and release reminders.',
      myFollowedSeries: 'Followed Series',
      myUpcomingFollowedEpisodes: 'Upcoming Episodes from Followed Series',
      myWatchlistMovies: 'Movies in Your Watchlist',
      myActiveReminders: 'Active Reminders',
      myRecentEpisodes: 'Released Episodes from Followed Series',
      myReleasesEmptyTitle: 'Your personalized release feed is empty',
      myReleasesEmptyDesc:
        'Follow TV series, add movies to your watchlist, or enable Remind Me on any release to track them here.',
      localPrototypeNotice:
        'Local prototype: reminders and preferences are stored in your browser and reflected in the FENZO Notification Center. Server push notifications require the future NestJS & PostgreSQL backend.',
    },
    actions: {
      remindMe: 'Remind Me',
      reminderOn: 'Reminder Active',
      reminderDisabled: 'Paused',
      removeReminder: 'Remove',
      followSeries: 'Follow Series',
      followingSeries: 'Following',
      alertsOn: 'Alerts On',
      alertsOff: 'Alerts Muted',
      addWatchlist: 'Add to Watchlist',
      inWatchlist: 'In Watchlist',
      openDetails: 'Open Details Page',
      viewRelease: 'Release Details',
      close: 'Close',
    },
    reminderPrefs: {
      title: 'Reminder & Notification Preferences',
      subtitle: 'Customize what gets synced to your FENZO Notification Center.',
      premieresToggle: 'Movie Premieres',
      episodesToggle: 'New Episodes',
      delaysToggle: 'Schedule Changes & Delays',
      leadTimeLabel: 'Lead Time',
      leadDayOf: 'Day of release',
      lead24h: '24 hours before',
      lead72h: '72 hours before',
      prototypeDisclaimer:
        'Stored locally in your browser; live background push notifications require backend integration.',
    },
    modal: {
      exactDate: 'Verified Date',
      localTime: 'Your Local Time',
      sourceTime: 'Source Timezone',
      scheduleType: 'Schedule Pattern',
      seasonEpisode: 'Season & Episode',
      country: 'Country',
      synopsis: 'Synopsis',
      ageRating: 'Age Rating',
      platform: 'Platform Availability',
    },
  },
  ar: {
    navLabel: 'التقويم',
    hero: {
      title: 'تقويم الإصدارات',
      subtitle: 'اكتشف ما هو قادم قريباً',
      description:
        'تابع مواعيد العرض السينمائي، الإصدارات الرقمية، وجداول حلقات المسلسلات بتوقيتك المحلي.',
      exploreCta: 'استكشاف التقويم',
      featuredUpcomingLabel: 'الإصدار القادم التالي',
      noUpcomingTitle: 'لا توجد مواعيد قادمة موثقة منشورة بعد',
      noUpcomingDesc:
        'تعرض FENZO فقط المواعيد السينمائية والرقمية ومواعيد الحلقات المؤكدة. تصفح الأعمال المتاحة أو تابع مسلسلاتك المفضلة.',
      countdownLabel: 'العد التنازلي للإصدار',
      timezoneNote: 'يتم تحويل الأوقات تلقائياً إلى منطقتك الزمنية:',
    },
    tabs: {
      calendar: 'التقويم والجدول',
      movies: 'متتبع الأفلام',
      series: 'متتبع المسلسلات',
      myReleases: 'إصداراتي',
    },
    modes: {
      month: 'شهري',
      week: 'أسبوعي',
      day: 'يومي',
      today: 'اليوم',
      prev: 'السابق',
      next: 'التالي',
    },
    statusLabels: {
      upcoming: 'قادم',
      today: 'يصدر اليوم',
      released: 'صدر بالفعل',
      delayed: 'مؤجل',
      cancelled: 'ملغى',
      unknown: 'التاريخ قريباً',
    },
    releaseTypeLabels: {
      theatrical: 'عرض سينمائي',
      digital: 'بث رقمي',
      episode: 'حلقة جديدة',
      season: 'موسم كامل',
    },
    scheduleTypeLabels: {
      weekly: 'حلقات أسبوعية',
      full_season: 'طرح موسم كامل',
      special: 'حلقة خاصة',
      season_premiere: 'افتتاح الموسم',
      season_finale: 'نهاية الموسم',
      unknown: 'جدول غير محدد',
    },
    verification: {
      confirmed: 'مؤكد',
      estimated: 'تاريخ تقديري',
      sourcePrefix: 'المصدر:',
      dateTba: 'سيتم الإعلان عن التاريخ لاحقاً',
      timeTba: 'الوقت غير محدد',
      releaseToday: 'يصدر اليوم',
    },
    countdown: {
      days: 'يوم',
      hours: 'ساعة',
      minutes: 'دقيقة',
      seconds: 'ثانية',
      released: 'صدر بالفعل',
      todayDateOnly: 'يصدر اليوم',
      daysUntilPrefix: 'خلال',
      daysUnit: 'يوم',
      tba: 'قريباً',
    },
    filters: {
      searchPlaceholder: 'ابحث عن فيلم أو مسلسل أو عنوان حلقة...',
      allTypes: 'كل الأنواع',
      moviesOnly: 'أفلام',
      seriesOnly: 'مسلسلات',
      allReleaseTypes: 'كل أنواع الإصدار',
      allStatuses: 'كل الحالات',
      allGenres: 'كل التصنيفات',
      allCountries: 'كل الدول',
      allMonths: 'كل الأشهر',
      allYears: 'كل السنوات',
      followedOnly: 'المتابَعة فقط',
      reset: 'إعادة ضبط',
      resultsCount: 'عمل معروض',
    },
    sections: {
      upcomingTitle: 'الإصدارات المجدولة والقادمة',
      upcomingSubtitle: 'مواعيد قادمة موثقة وتحديثات الجداول الزمنية.',
      upcomingEmptyTitle: 'لا توجد إصدارات قادمة مجدولة حالياً',
      upcomingEmptyDesc:
        'عند إضافة مواعيد سينمائية أو رقمية أو حلقات مستقبلية موثقة إلى الدليل ستظهر هنا مرتبة زمنياً.',
      catalogArchiveTitle: 'الأعمال والحلقات الموثقة في الدليل',
      catalogArchiveSubtitle:
        'الأعمال المتاحة حالياً في دليل FENZO مع سنة الإصدار الموثقة دون افتراض أيام غير منشورة.',
      dayEmptyTitle: 'لا توجد إصدارات في هذا اليوم',
      dayEmptyDesc: 'اختر يوماً آخر أو عدّل عوامل التصفية لاستعراض الأعمال.',
      movieTrackerTitle: 'متتبع عروض الأفلام',
      movieTrackerSubtitle: 'يميز بوضوح بين مواعيد العرض السينمائي وتوفر البث الرقمي.',
      theatricalLabel: 'عرض السينما',
      digitalLabel: 'الإصدار الرقمي',
      platformLabel: 'التوفر',
      seriesTrackerTitle: 'متتبع حلقات المسلسلات',
      seriesTrackerSubtitle: 'تابع عدة مسلسلات معاً مع بيان نمط الإصدار الفعلي لكل مسلسل.',
      myReleasesTitle: 'إصداراتي',
      myReleasesSubtitle: 'قائمتك الخاصة من المسلسلات المتابعة، أفلام قائمتك، والتذكيرات النشطة.',
      myFollowedSeries: 'المسلسلات المتابعة',
      myUpcomingFollowedEpisodes: 'الحلقات القادمة للمسلسلات المتابعة',
      myWatchlistMovies: 'أفلام في قائمتك',
      myActiveReminders: 'التذكيرات النشطة',
      myRecentEpisodes: 'أحدث الحلقات المتاحة',
      myReleasesEmptyTitle: 'قائمة إصداراتك فارغة بعد',
      myReleasesEmptyDesc:
        'تابع مسلسلاً أو أضف فيلماً لقائمتك أو فعّل التذكير لمتابعة الإصدارات هنا.',
      localPrototypeNotice:
        'نموذج أولي محلي: تُحفظ التذكيرات والتفضيلات في المتصفح وتُعرض في مركز إشعارات FENZO؛ إشعارات الخادم تتطلب ربط NestJS وPostgreSQL.',
    },
    actions: {
      remindMe: 'ذكّرني',
      reminderOn: 'التذكير مفعّل',
      reminderDisabled: 'متوقف',
      removeReminder: 'إزالة',
      followSeries: 'متابعة المسلسل',
      followingSeries: 'متابَع',
      alertsOn: 'التنبيهات مفعّلة',
      alertsOff: 'التنبيهات صامتة',
      addWatchlist: 'أضف للقائمة',
      inWatchlist: 'في القائمة',
      openDetails: 'فتح صفحة العمل',
      viewRelease: 'تفاصيل الإصدار',
      close: 'إغلاق',
    },
    reminderPrefs: {
      title: 'تفضيلات التذكير والإشعارات',
      subtitle: 'حدّد التنبيهات التي تُرسل إلى مركز إشعارات FENZO.',
      premieresToggle: 'إطلاقات الأفلام',
      episodesToggle: 'الحلقات الجديدة',
      delaysToggle: 'تعديلات المواعيد والتأجيلات',
      leadTimeLabel: 'وقت التذكير المسبق',
      leadDayOf: 'في يوم الإصدار',
      lead24h: 'قبل ٢٤ ساعة',
      lead72h: 'قبل ٧٢ ساعة',
      prototypeDisclaimer: 'تُحفظ التفضيلات محلياً في المتصفح فقط.',
    },
    modal: {
      exactDate: 'التاريخ الموثق',
      localTime: 'بتوقيتك المحلي',
      sourceTime: 'توقيت المصدر',
      scheduleType: 'نمط الإصدار',
      seasonEpisode: 'الموسم والحلقة',
      country: 'الدولة',
      synopsis: 'الملخص',
      ageRating: 'التصنيف العمري',
      platform: 'حالة التوفر',
    },
  },
  fa: {
    navLabel: 'تقویم پخش',
    hero: {
      title: 'تقویم انتشار آثار',
      subtitle: 'ببینید چه آثاری در راه‌اند',
      description:
        'اکران‌های سینمایی تاییدشده، انتشارهای دیجیتال و زمان‌بندی قسمت‌های سریال‌ها را بر اساس منطقه زمانی خود دنبال کنید.',
      exploreCta: 'مشاهده تقویم',
      featuredUpcomingLabel: 'انتشار پیش‌روی بعدی',
      noUpcomingTitle: 'هنوز تاریخ انتشار آتی تاییدشده‌ای ثبت نشده است',
      noUpcomingDesc:
        'FENZO تنها تاریخ‌های تاییدشده سینما، دیجیتال و جدول پخش سریال‌ها را نمایش می‌دهد. می‌توانید آثار موجود را مرور یا سریال‌ها را دنبال کنید.',
      countdownLabel: 'شمارش معکوس تا انتشار',
      timezoneNote: 'ساعت‌ها به‌صورت خودکار به منطقه زمانی شما تبدیل می‌شوند:',
    },
    tabs: {
      calendar: 'تقویم و جدول زمان‌بندی',
      movies: 'پیگیری اکران فیلم‌ها',
      series: 'پیگیری قسمت‌های سریال',
      myReleases: 'انتشارهای من',
    },
    modes: {
      month: 'ماهانه',
      week: 'هفتگی',
      day: 'روزانه',
      today: 'امروز',
      prev: 'قبلی',
      next: 'بعدی',
    },
    statusLabels: {
      upcoming: 'در راه',
      today: 'انتشار امروز',
      released: 'منتشرشده',
      delayed: 'به تعویق افتاده',
      cancelled: 'لغوشده',
      unknown: 'تاریخ نامشخص',
    },
    releaseTypeLabels: {
      theatrical: 'اکران سینمایی',
      digital: 'پخش دیجیتال',
      episode: 'قسمت جدید',
      season: 'فصل کامل',
    },
    scheduleTypeLabels: {
      weekly: 'پخش هفتگی',
      full_season: 'انتشار یکجای فصل',
      special: 'قسمت ویژه',
      season_premiere: 'شروع فصل',
      season_finale: 'پایان فصل',
      unknown: 'زمان‌بندی نامشخص',
    },
    verification: {
      confirmed: 'تاییدشده',
      estimated: 'تاریخ تخمینی',
      sourcePrefix: 'منبع:',
      dateTba: 'تاریخ متعاقباً اعلام می‌شود',
      timeTba: 'ساعت انتشار نامشخص',
      releaseToday: 'انتشار امروز',
    },
    countdown: {
      days: 'روز',
      hours: 'ساعت',
      minutes: 'دقیقه',
      seconds: 'ثانیه',
      released: 'منتشرشده',
      todayDateOnly: 'انتشار امروز',
      daysUntilPrefix: 'تا',
      daysUnit: 'روز دیگر',
      tba: 'نامشخص',
    },
    filters: {
      searchPlaceholder: 'جستجوی عنوان فیلم، سریال یا نام قسمت...',
      allTypes: 'همه قالب‌ها',
      moviesOnly: 'فیلم‌ها',
      seriesOnly: 'سریال‌ها',
      allReleaseTypes: 'همه انواع انتشار',
      allStatuses: 'همه وضعیت‌ها',
      allGenres: 'همه ژانرها',
      allCountries: 'همه کشورها',
      allMonths: 'همه ماه‌ها',
      allYears: 'همه سال‌ها',
      followedOnly: 'فقط دنبال‌شده‌ها',
      reset: 'بازنشانی',
      resultsCount: 'عنوان نمایش داده شده',
    },
    sections: {
      upcomingTitle: 'انتشارهای زمان‌بندی‌شده و پیش‌رو',
      upcomingSubtitle: 'تاریخ‌های تاییدشده پیش‌رو و تغییرات رسمی جدول پخش.',
      upcomingEmptyTitle: 'هیچ انتشار آتی تاییدشده‌ای ثبت نشده است',
      upcomingEmptyDesc:
        'به‌محض ثبت تاریخ اکران سینما، پخش دیجیتال یا قسمت‌های آینده در کاتالوگ، فهرست زمانی آن‌ها در این بخش نمایش داده می‌شود.',
      catalogArchiveTitle: 'آثار و قسمت‌های ثبت‌شده در کاتالوگ',
      catalogArchiveSubtitle:
        'عناوین موجود در کاتالوگ FENZO با سال انتشار تاییدشده (بدون ساخت تاریخ روز جعلی).',
      dayEmptyTitle: 'انتشاری برای این تاریخ ثبت نشده است',
      dayEmptyDesc: 'تاریخ دیگری را انتخاب کنید یا فیلترها را تغییر دهید.',
      movieTrackerTitle: 'ردیاب اکران فیلم‌ها',
      movieTrackerSubtitle: 'تفکیک شفاف میان تاریخ اکران سینمایی و دسترسی پخش دیجیتال.',
      theatricalLabel: 'اکران سینما',
      digitalLabel: 'پخش دیجیتال',
      platformLabel: 'دسترسی پلتفرم',
      seriesTrackerTitle: 'ردیاب قسمت‌های سریال',
      seriesTrackerSubtitle:
        'دنبال‌کردن هم‌زمان چند سریال با مشخص‌کردن الگوی پخش واقعی هر اثر.',
      myReleasesTitle: 'انتشارهای من',
      myReleasesSubtitle:
        'نمای شخصی بر پایه سریال‌های دنبال‌شده، لیست تماشا و یادآورهای فعال شما.',
      myFollowedSeries: 'سریال‌های دنبال‌شده',
      myUpcomingFollowedEpisodes: 'قسمت‌های آتی سریال‌های دنبال‌شده',
      myWatchlistMovies: 'فیلم‌های لیست تماشای شما',
      myActiveReminders: 'یادآورهای فعال',
      myRecentEpisodes: 'قسمت‌های منتشرشده سریال‌های دنبال‌شده',
      myReleasesEmptyTitle: 'فهرست پیگیری شما هنوز خالی است',
      myReleasesEmptyDesc:
        'سریالی را دنبال کنید، فیلمی به لیست تماشا اضافه کنید یا یادآور بگذارید.',
      localPrototypeNotice:
        'نمونه مرورگر: یادآورها و تنظیمات به‌صورت محلی ذخیره و با مرکز اعلان FENZO هماهنگ می‌شوند؛ اعلان لحظه‌ای سرور نیازمند NestJS و PostgreSQL است.',
    },
    actions: {
      remindMe: 'یادآوری کن',
      reminderOn: 'یادآور فعال است',
      reminderDisabled: 'متوقف',
      removeReminder: 'حذف',
      followSeries: 'دنبال کردن سریال',
      followingSeries: 'دنبال‌شده',
      alertsOn: 'اعلان روشن',
      alertsOff: 'اعلان خاموش',
      addWatchlist: 'افزودن به لیست',
      inWatchlist: 'در لیست تماشا',
      openDetails: 'مشاهده صفحه اثر',
      viewRelease: 'جزئیات انتشار',
      close: 'بستن',
    },
    reminderPrefs: {
      title: 'تنظیمات یادآور و اعلان',
      subtitle: 'مدیریت اعلان‌هایی که به مرکز اعلان FENZO ارسال می‌شوند.',
      premieresToggle: 'اکران و انتشار فیلم‌ها',
      episodesToggle: 'قسمت‌های جدید سریال',
      delaysToggle: 'تغییرات زمان‌بندی و تعویق‌ها',
      leadTimeLabel: 'زمان یادآوری پیش از انتشار',
      leadDayOf: 'روز انتشار',
      lead24h: '۲۴ ساعت قبل',
      lead72h: '۷۲ ساعت قبل',
      prototypeDisclaimer:
        'در این نسخه تنظیمات فقط در مرورگر شما ذخیره می‌شوند.',
    },
    modal: {
      exactDate: 'تاریخ تاییدشده',
      localTime: 'به وقت محلی شما',
      sourceTime: 'منطقه زمانی منبع',
      scheduleType: 'الگوی پخش',
      seasonEpisode: 'فصل و قسمت',
      country: 'کشور',
      synopsis: 'خلاصه داستان',
      ageRating: 'رده‌بندی سنی',
      platform: 'وضعیت دسترسی',
    },
  },
};
