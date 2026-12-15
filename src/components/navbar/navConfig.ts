import { GenreId, Language, LocalizedText, ScreenView } from '../../types/streaming';

export type MegaMenuId = 'movies' | 'series' | 'collections';

export interface PrimaryNavLinkConfig {
  id: string;
  label: LocalizedText;
  screen: ScreenView;
  categorySlug?: string;
  megaMenu?: MegaMenuId;
  isAi?: boolean;
}

export const PRIMARY_NAV_LINKS: PrimaryNavLinkConfig[] = [
  {
    id: 'home',
    label: { en: 'Home', ar: 'الرئيسية', fa: 'خانه' },
    screen: 'home',
  },
  {
    id: 'movies',
    label: { en: 'Movies', ar: 'أفلام', fa: 'فیلم‌ها' },
    screen: 'movies',
  },
  {
    id: 'series',
    label: { en: 'Series', ar: 'مسلسلات', fa: 'سریال‌ها' },
    screen: 'series',
  },
  {
    id: 'collections',
    label: { en: 'Collections', ar: 'مجموعات', fa: 'مجموعه‌ها' },
    screen: 'categories',
  },
  {
    id: 'clips',
    label: { en: 'Explore', ar: 'استكشاف', fa: 'اکسپلور' },
    screen: 'clips',
  },
  {
    id: 'soundtracks',
    label: { en: 'Soundtracks', ar: 'الموسيقى التصويرية', fa: 'موسیقی متن' },
    screen: 'soundtracks',
  },
  {
    id: 'academy',
    label: { en: 'FENZO Academy', ar: 'أكاديمية فنزو', fa: 'آکادمی فنزو' },
    screen: 'academy',
  },
  {
    id: 'watch-party',
    label: { en: 'Watch Party', ar: 'مشاهدة جماعية', fa: 'تماشای گروهی' },
    screen: 'watch-party',
  },
];

export const MOVIE_MEGA_MENU_GENRES: { genreId: GenreId; routeSlug: string }[] = [
  { genreId: 'action', routeSlug: 'action' },
  { genreId: 'comedy', routeSlug: 'comedy' },
  { genreId: 'drama', routeSlug: 'drama' },
  { genreId: 'crime', routeSlug: 'crime' },
  { genreId: 'mystery', routeSlug: 'mystery' },
  { genreId: 'sci-fi', routeSlug: 'science-fiction' },
  { genreId: 'horror', routeSlug: 'horror' },
  { genreId: 'fantasy', routeSlug: 'fantasy' },
  { genreId: 'romance', routeSlug: 'romance' },
  { genreId: 'animation', routeSlug: 'animation' },
  { genreId: 'documentary', routeSlug: 'documentary' },
];

export interface MegaMenuCollectionLink {
  slug: string;
  title: LocalizedText;
  subtitle: LocalizedText;
}

export const COLLECTIONS_MEGA_MENU_ITEMS: MegaMenuCollectionLink[] = [
  {
    slug: 'fenzo-selection',
    title: { en: 'FENZO Selection', ar: 'مختارات FENZO', fa: 'انتخاب FENZO' },
    subtitle: {
      en: 'Flagship cinema & exclusives',
      ar: 'أبرز المختارات الحصرية',
      fa: 'برگزیده‌های شاخص و اختصاصی',
    },
  },
  {
    slug: 'modern-masterpieces',
    title: { en: 'Modern Masterpieces', ar: 'روائع الحديثة', fa: 'شاهکارهای سینما' },
    subtitle: {
      en: 'Rated 8.2+ since 2015',
      ar: 'تقييم ٨٫٢+ منذ ٢٠١٥',
      fa: 'آثار مدرن با امتیاز ۸.۲+',
    },
  },
  {
    slug: 'award-winning',
    title: { en: 'Award Winners', ar: 'الحائزة على جوائز', fa: 'آثار برتر' },
    subtitle: {
      en: 'Oscar & festival laureates',
      ar: 'متوجة في المهرجانات',
      fa: 'برگزیده اسکار و جشنواره‌ها',
    },
  },
  {
    slug: 'hidden-gems',
    title: { en: 'Hidden Gems', ar: 'جواهر خفية', fa: 'گنجینه‌های پنهان' },
    subtitle: {
      en: 'Critically acclaimed discoveries',
      ar: 'اكتشافات نقدية نادرة',
      fa: 'آثار کمتر دیده‌شده باکیفیت',
    },
  },
  {
    slug: 'timeless-cinema',
    title: { en: 'Timeless Classics', ar: 'سينما خالدة', fa: 'سینمای ماندگار' },
    subtitle: {
      en: 'Enduring landmark titles',
      ar: 'أعمال خالدة عبر الزمن',
      fa: 'کلاسیک‌های فراموش‌نشدنی',
    },
  },
  {
    slug: 'fenzo-originals',
    title: { en: 'FENZO Exclusives', ar: 'إنتاجات FENZO', fa: 'اختصاصی FENZO' },
    subtitle: {
      en: 'Curated premieres on FENZO',
      ar: 'عروض حصرية على FENZO',
      fa: 'اکران‌های اختصاصی پلتفرم',
    },
  },
];

export interface SeriesShelfLink {
  id: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  screen: ScreenView;
  categorySlug?: string;
}

export const SERIES_MEGA_MENU_SHELVES: SeriesShelfLink[] = [
  {
    id: 'popular-series',
    title: { en: 'Popular Series', ar: 'المسلسلات الأكثر مشاهدة', fa: 'سریال‌های محبوب' },
    subtitle: {
      en: 'Top-rated & Emmy-winning shows',
      ar: 'أعلى التقييمات وأبرز المسلسلات',
      fa: 'پربیننده‌ترین سریال‌های کاتالوگ',
    },
    screen: 'categories',
    categorySlug: 'popular-series',
  },
  {
    id: 'new-series',
    title: { en: 'Latest Releases', ar: 'أحدث المسلسلات', fa: 'سریال‌های جدید' },
    subtitle: {
      en: 'Fresh seasons added recently',
      ar: 'أحدث المواسم المضافة حديثاً',
      fa: 'تازه‌ترین فصل‌ها و آثار اضافه‌شده',
    },
    screen: 'categories',
    categorySlug: 'recently-added',
  },
  {
    id: 'release-calendar',
    title: { en: 'Airing & Schedule', ar: 'جدول البث والحلقات', fa: 'در حال پخش و تقویم' },
    subtitle: {
      en: 'Weekly episodes & alerts',
      ar: 'متابعة الحلقات القادمة',
      fa: 'برنامه پخش هفتگی و یادآورها',
    },
    screen: 'release-calendar',
  },
  {
    id: 'all-series',
    title: { en: 'Complete Series Vault', ar: 'جميع المسلسلات', fa: 'همه سریال‌ها' },
    subtitle: {
      en: 'Browse full series directory',
      ar: 'تصفح كل المسلسلات المكتملة والمستمرة',
      fa: 'مشاهده کامل آرشیو سریال‌ها',
    },
    screen: 'series',
  },
];

export const NAVBAR_COPY: Record<
  Language,
  {
    searchLabel: string;
    searchPlaceholder: string;
    searchHint: string;
    viewAllResults: string;
    noSuggestions: string;
    popularSuggestions: string;
    clearSearch: string;
    closeSearch: string;
    smartAiDiscovery: string;
    moviesMenuHeading: string;
    moviesAllCta: string;
    moviesSpotlightHeading: string;
    seriesMenuHeading: string;
    seriesSpotlightHeading: string;
    collectionsMenuHeading: string;
    collectionsAllCta: string;
    collectionsSpotlightHeading: string;
    upgradeCta: string;
    upgradeToPro: string;
    activePlanPrefix: string;
    myProfile: string;
    switchProfile: string;
    manageProfiles: string;
    watchlist: string;
    watchHistory: string;
    downloads: string;
    mySubscription: string;
    notifications: string;
    recentAlerts: string;
    markAllRead: string;
    noNotifications: string;
    appearance: string;
    darkMode: string;
    lightMode: string;
    languageLabel: string;
    settings: string;
    signOut: string;
    signIn: string;
    kidsBadge: string;
    menu: string;
    close: string;
    matchedBy: {
      title: string;
      original: string;
      director: string;
      cast: string;
      genre: string;
      country: string;
      tag: string;
    };
    plans: {
      standard: string;
      cinema: string;
      signature: string;
      free: string;
    };
  }
> = {
  fa: {
    searchLabel: 'جست‌وجو',
    searchPlaceholder: 'جست‌وجوی فیلم، سریال، بازیگر یا کارگردان...',
    searchHint: 'برای جست‌وجو Enter و برای بستن Esc بزنید',
    viewAllResults: 'مشاهده همه نتایج برای',
    noSuggestions: 'موردی با این عبارت پیدا نشد؛ کلید Enter را بزنید',
    popularSuggestions: 'پیشنهادهای سریع',
    clearSearch: 'پاک کردن متن',
    closeSearch: 'بستن جست‌وجو',
    smartAiDiscovery: 'جست‌وجوی هوشمند با FENZO AI',
    moviesMenuHeading: 'ژانرهای سینمایی',
    moviesAllCta: 'مشاهده همه فیلم‌ها',
    moviesSpotlightHeading: 'پیشنهاد ویژه سینما',
    seriesMenuHeading: 'بخش‌های سریال',
    seriesSpotlightHeading: 'سریال‌های منتخب FENZO',
    collectionsMenuHeading: 'کلکسیون‌های اختصاصی',
    collectionsAllCta: 'همه دسته‌بندی‌ها و مجموعه‌ها',
    collectionsSpotlightHeading: 'نگاه ویژه ویراستار',
    upgradeCta: 'خرید اشتراک',
    upgradeToPro: 'ارتقای اشتراک',
    activePlanPrefix: 'اشتراک',
    myProfile: 'پروفایل من',
    switchProfile: 'تغییر پروفایل',
    manageProfiles: 'مدیریت پروفایل‌ها',
    watchlist: 'فهرست تماشا',
    watchHistory: 'تاریخچه تماشا',
    downloads: 'دانلودها',
    mySubscription: 'اشتراک من',
    notifications: 'اعلان‌ها',
    recentAlerts: 'اعلان‌های اخیر',
    markAllRead: 'خواندن همه',
    noNotifications: 'اعلان جدیدی وجود ندارد',
    appearance: 'حالت نمایش',
    darkMode: 'تیره',
    lightMode: 'روشن',
    languageLabel: 'زبان رابط',
    settings: 'تنظیمات',
    signOut: 'خروج از حساب',
    signIn: 'ورود به حساب',
    kidsBadge: 'کودک',
    menu: 'منوی ناوبری',
    close: 'بستن',
    matchedBy: {
      title: 'عنوان',
      original: 'عنوان اصلی',
      director: 'کارگردان',
      cast: 'بازیگر',
      genre: 'ژانر',
      country: 'کشور',
      tag: 'کلیدواژه',
    },
    plans: {
      standard: 'ماهانه',
      cinema: 'سینما ۶ ماهه',
      signature: 'ویژه سالانه',
      free: 'کاربر مهمان',
    },
  },
  ar: {
    searchLabel: 'بحث',
    searchPlaceholder: 'ابحث عن فيلم، مسلسل، ممثل أو مخرج...',
    searchHint: 'اضغط Enter للبحث و Esc للإغلاق',
    viewAllResults: 'عرض جميع النتائج عن',
    noSuggestions: 'لا توجد اقتراحات مطابقة؛ اضغط Enter للبحث الكامل',
    popularSuggestions: 'اقتراحات سريعة',
    clearSearch: 'مسح النص',
    closeSearch: 'إغلاق البحث',
    smartAiDiscovery: 'الاكتشاف الذكي عبر FENZO AI',
    moviesMenuHeading: 'التصنيفات السينمائية',
    moviesAllCta: 'عرض جميع الأفلام',
    moviesSpotlightHeading: 'أبرز الأفلام المختارة',
    seriesMenuHeading: 'تصفح المسلسلات',
    seriesSpotlightHeading: 'مسلسلات FENZO المختارة',
    collectionsMenuHeading: 'مجموعات مختارة بعناية',
    collectionsAllCta: 'استكشاف كل التصنيفات',
    collectionsSpotlightHeading: 'اختيار المحررين',
    upgradeCta: 'شراء اشتراك',
    upgradeToPro: 'ترقية الاشتراك',
    activePlanPrefix: 'باقة',
    myProfile: 'ملفي الشخصي',
    switchProfile: 'تغيير الملف الشخصي',
    manageProfiles: 'إدارة الملفات الشخصية',
    watchlist: 'قائمة المشاهدة',
    watchHistory: 'سجل المشاهدة',
    downloads: 'التنزيلات',
    mySubscription: 'اشتراكي',
    notifications: 'الإشعارات',
    recentAlerts: 'أحدث التنبيهات',
    markAllRead: 'تحديد الكل كمقروء',
    noNotifications: 'لا توجد إشعارات جديدة',
    appearance: 'المظهر',
    darkMode: 'داكن',
    lightMode: 'فاتح',
    languageLabel: 'لغة الواجهة',
    settings: 'الإعدادات',
    signOut: 'تسجيل الخروج',
    signIn: 'تسجيل الدخول',
    kidsBadge: 'أطفال',
    menu: 'القائمة',
    close: 'إغلاق',
    matchedBy: {
      title: 'العنوان',
      original: 'العنوان الأصلي',
      director: 'المخرج',
      cast: 'تمثيل',
      genre: 'التصنيف',
      country: 'البلد',
      tag: 'وسم',
    },
    plans: {
      standard: 'الباقة الشهرية',
      cinema: 'باقة ٦ أشهر',
      signature: 'السنوية VIP',
      free: 'بدون باقة',
    },
  },
  en: {
    searchLabel: 'Search',
    searchPlaceholder: 'Search movies, series, cast, or directors...',
    searchHint: 'Press Enter to search · Esc to close',
    viewAllResults: 'View all results for',
    noSuggestions: 'No instant matches — press Enter to search full catalog',
    popularSuggestions: 'Popular Searches',
    clearSearch: 'Clear query',
    closeSearch: 'Close search',
    smartAiDiscovery: 'Ask FENZO AI Discovery',
    moviesMenuHeading: 'Film Genres',
    moviesAllCta: 'Browse All Movies',
    moviesSpotlightHeading: 'Cinema Spotlight',
    seriesMenuHeading: 'Series Directory',
    seriesSpotlightHeading: 'Featured Series',
    collectionsMenuHeading: 'Editorial Collections',
    collectionsAllCta: 'All Categories & Collections',
    collectionsSpotlightHeading: 'Curator Pick',
    upgradeCta: 'UPGRADE',
    upgradeToPro: 'UPGRADE',
    activePlanPrefix: 'Plan',
    myProfile: 'My Profile',
    switchProfile: 'Switch Profile',
    manageProfiles: 'Manage Profiles',
    watchlist: 'Watchlist',
    watchHistory: 'Watch History',
    downloads: 'Downloads',
    mySubscription: 'My Subscription',
    notifications: 'Notifications',
    recentAlerts: 'Recent Alerts',
    markAllRead: 'Mark all read',
    noNotifications: 'No new notifications',
    appearance: 'Appearance',
    darkMode: 'Dark',
    lightMode: 'Light',
    languageLabel: 'Language',
    settings: 'Settings',
    signOut: 'Sign Out',
    signIn: 'Sign In',
    kidsBadge: 'Kids',
    menu: 'Menu',
    close: 'Close',
    matchedBy: {
      title: 'Title',
      original: 'Original',
      director: 'Director',
      cast: 'Cast',
      genre: 'Genre',
      country: 'Country',
      tag: 'Tag',
    },
    plans: {
      standard: 'Monthly',
      cinema: 'Cinema 4K',
      signature: 'Signature VIP',
      free: 'Free Tier',
    },
  },
};
