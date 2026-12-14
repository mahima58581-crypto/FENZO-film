import { Language } from '../../../types/streaming';
import {
  DiscoveryRuntimeBucket,
  DiscoverySortOption,
} from '../models/categoryModel';

export interface CategoryDiscoveryCopy {
  hero: {
    allKicker: string;
    allTitle: string;
    allDescription: string;
    genreKicker: string;
    collectionKicker: string;
    featuredPrefix: string;
    exploreCta: string;
    watchFeatured: string;
    viewDetails: string;
    titlesAvailable: string;
    backToAll: string;
  };
  sections: {
    genreExplorerTitle: string;
    genreExplorerSubtitle: string;
    collectionsTitle: string;
    collectionsSubtitle: string;
    discoveryTitle: string;
    discoveryAllSubtitle: string;
    smartDiscoveryTitle: string;
    smartDiscoveryPersonalizedSub: string;
    smartDiscoveryGeneralSub: string;
    pickedForYou: string;
    basedOnTaste: string;
    similarToFavorites: string;
    discoverNew: string;
    hiddenGems: string;
  };
  filters: {
    searchPlaceholder: string;
    togglePanel: string;
    mobileDrawerTitle: string;
    applyFilters: string;
    clearAll: string;
    resultsSingular: string;
    resultsPlural: string;
    contentType: string;
    allFormats: string;
    moviesOnly: string;
    seriesOnly: string;
    genresLabel: string;
    countryLabel: string;
    allCountries: string;
    yearExactLabel: string;
    allYears: string;
    yearRangeLabel: string;
    yearFrom: string;
    yearTo: string;
    minRatingLabel: string;
    anyRating: string;
    minUserRatingLabel: string;
    ageRatingLabel: string;
    allAgeRatings: string;
    originalLanguageLabel: string;
    allLanguages: string;
    runtimeLabel: string;
    runtimeOptions: Record<DiscoveryRuntimeBucket, string>;
    sortLabel: string;
    sortOptions: Record<DiscoverySortOption, string>;
    gridView: string;
    listView: string;
    activeFiltersPrefix: string;
  };
  empty: {
    noMatchesTitle: string;
    noMatchesBody: string;
    resetAction: string;
    unknownCategoryTitle: string;
    unknownCategoryBody: string;
    returnCategories: string;
  };
  card: {
    film: string;
    series: string;
    minutesUnit: string;
    watchNow: string;
    details: string;
    addWatchlist: string;
    inWatchlist: string;
    userScorePrefix: string;
  };
}

export const CATEGORY_DISCOVERY_COPY: Record<Language, CategoryDiscoveryCopy> = {
  en: {
    hero: {
      allKicker: 'FENZO Curated Universe',
      allTitle: 'Cinema & Series Discovery',
      allDescription:
        'Explore distinct genres, hand-crafted editorial collections, and intelligent discovery across world cinema and acclaimed television.',
      genreKicker: 'Genre Universe',
      collectionKicker: 'Editorial Collection',
      featuredPrefix: 'Spotlight Title',
      exploreCta: 'Browse Titles',
      watchFeatured: 'Watch Spotlight',
      viewDetails: 'Title Details',
      titlesAvailable: 'titles available',
      backToAll: 'All Categories',
    },
    sections: {
      genreExplorerTitle: 'Explore by Genre',
      genreExplorerSubtitle:
        'Select any genre world to open its dedicated cinema backdrop, curated picks, and filters.',
      collectionsTitle: 'Featured Editorial Collections',
      collectionsSubtitle:
        'Data-driven selections built strictly from verified catalog attributes.',
      discoveryTitle: 'Catalog Discovery',
      discoveryAllSubtitle: 'Filter, sort, and compare across the entire FENZO library.',
      smartDiscoveryTitle: 'Smart Discovery',
      smartDiscoveryPersonalizedSub:
        'Personalized using your watchlist, ratings, viewing history, and explicit taste preferences.',
      smartDiscoveryGeneralSub:
        'Highlights surfaced directly from the catalog while no personal taste signals are active yet.',
      pickedForYou: 'Recommended For You',
      basedOnTaste: 'Based on Your Taste',
      similarToFavorites: 'Similar to Your Favorites',
      discoverNew: 'Discover Something New',
      hiddenGems: 'Hidden Gems',
    },
    filters: {
      searchPlaceholder: 'Search titles, directors, cast, or keywords...',
      togglePanel: 'Filters',
      mobileDrawerTitle: 'Filter Discovery',
      applyFilters: 'Show Results',
      clearAll: 'Clear All',
      resultsSingular: 'title',
      resultsPlural: 'titles',
      contentType: 'Content Type',
      allFormats: 'All',
      moviesOnly: 'Movies',
      seriesOnly: 'TV Series',
      genresLabel: 'Genres',
      countryLabel: 'Country',
      allCountries: 'All Countries',
      yearExactLabel: 'Release Year',
      allYears: 'Any Year',
      yearRangeLabel: 'Year Range',
      yearFrom: 'From',
      yearTo: 'To',
      minRatingLabel: 'Minimum Rating',
      anyRating: 'Any Rating',
      minUserRatingLabel: 'Member Rating',
      ageRatingLabel: 'Age Classification',
      allAgeRatings: 'All Ages',
      originalLanguageLabel: 'Original Language',
      allLanguages: 'All Languages',
      runtimeLabel: 'Runtime',
      runtimeOptions: {
        all: 'Any Duration',
        short: 'Short (< 90m)',
        medium: 'Standard (90–135m)',
        long: 'Extended (> 135m)',
      },
      sortLabel: 'Sort By',
      sortOptions: {
        popular: 'Most Popular',
        'highest-rated': 'Highest Rated',
        'recently-added': 'Recently Added',
        newest: 'Newest Releases',
        oldest: 'Oldest Releases',
        alphabetical: 'Alphabetical',
      },
      gridView: 'Grid view',
      listView: 'List view',
      activeFiltersPrefix: 'Active filters:',
    },
    empty: {
      noMatchesTitle: 'No matching titles found',
      noMatchesBody:
        'Adjust your active filters or search terms to explore more films and TV series.',
      resetAction: 'Reset Filters',
      unknownCategoryTitle: 'Category Not Found',
      unknownCategoryBody:
        'The requested category route does not match any genre or curated collection in the FENZO catalog.',
      returnCategories: 'Explore All Categories',
    },
    card: {
      film: 'Movie',
      series: 'TV Series',
      minutesUnit: 'min',
      watchNow: 'Play',
      details: 'Details',
      addWatchlist: 'Watchlist',
      inWatchlist: 'In Watchlist',
      userScorePrefix: 'Members',
    },
  },
  ar: {
    hero: {
      allKicker: 'عالم FENZO السينمائي',
      allTitle: 'استكشاف الأفلام والمسلسلات',
      allDescription:
        'تصفح التصنيفات السينمائية، المجموعات المختارة بعناية، والتوصيات الذكية عبر السينما العالمية والعربية والإيرانية.',
      genreKicker: 'عالم التصنيف',
      collectionKicker: 'مجموعة تحريرية',
      featuredPrefix: 'العمل المختار',
      exploreCta: 'استعراض الأعمال',
      watchFeatured: 'شاهد الآن',
      viewDetails: 'تفاصيل العمل',
      titlesAvailable: 'عمل متاح',
      backToAll: 'كل التصنيفات',
    },
    sections: {
      genreExplorerTitle: 'استكشف حسب التصنيف',
      genreExplorerSubtitle:
        'اختر أي تصنيف للدخول إلى صفحته المخصصة بخلفيته السينمائية ومرشحاته المباشرة.',
      collectionsTitle: 'مجموعات تحريرية مميزة',
      collectionsSubtitle: 'اختيارات مبنية بدقة على بيانات الدليل الموثقة.',
      discoveryTitle: 'دليل الاستكشاف',
      discoveryAllSubtitle: 'صفّ ورتّب وقارن بين جميع الأعمال المتاحة في FENZO.',
      smartDiscoveryTitle: 'الاستكشاف الذكي',
      smartDiscoveryPersonalizedSub:
        'مخصص استناداً إلى قائمتك وتقييماتك وسجل مشاهداتك وتفضيلاتك.',
      smartDiscoveryGeneralSub:
        'اختيارات عامة من الدليل في غياب إشارات تفضيل شخصية حتى الآن.',
      pickedForYou: 'مقترح لك',
      basedOnTaste: 'بناءً على ذوقك',
      similarToFavorites: 'مشابه لمفضلاتك',
      discoverNew: 'اكتشف شيئاً جديداً',
      hiddenGems: 'جواهر خفية',
    },
    filters: {
      searchPlaceholder: 'ابحث عن عنوان، مخرج، ممثل أو كلمة مفتاحية...',
      togglePanel: 'الفلاتر',
      mobileDrawerTitle: 'تصفية الاستكشاف',
      applyFilters: 'عرض النتائج',
      clearAll: 'مسح الكل',
      resultsSingular: 'عمل',
      resultsPlural: 'أعمال',
      contentType: 'النوع',
      allFormats: 'الكل',
      moviesOnly: 'أفلام',
      seriesOnly: 'مسلسلات',
      genresLabel: 'التصنيفات',
      countryLabel: 'الدولة',
      allCountries: 'كل الدول',
      yearExactLabel: 'سنة الإصدار',
      allYears: 'كل السنوات',
      yearRangeLabel: 'نطاق السنوات',
      yearFrom: 'من',
      yearTo: 'إلى',
      minRatingLabel: 'الحد الأدنى للتقييم',
      anyRating: 'أي تقييم',
      minUserRatingLabel: 'تقييم الأعضاء',
      ageRatingLabel: 'التصنيف العمري',
      allAgeRatings: 'جميع الأعمار',
      originalLanguageLabel: 'اللغة الأصلية',
      allLanguages: 'كل اللغات',
      runtimeLabel: 'المدة',
      runtimeOptions: {
        all: 'أي مدة',
        short: 'قصير (أقل من ٩٠ د)',
        medium: 'متوسط (٩٠–١٣٥ د)',
        long: 'طويل (أكثر من ١٣٥ د)',
      },
      sortLabel: 'الترتيب',
      sortOptions: {
        popular: 'الأكثر شعبية',
        'highest-rated': 'الأعلى تقييماً',
        'recently-added': 'أضيف حديثاً',
        newest: 'الأحدث إصداراً',
        oldest: 'الأقدم إصداراً',
        alphabetical: 'أبجدياً',
      },
      gridView: 'عرض شبكي',
      listView: 'عرض قائمة',
      activeFiltersPrefix: 'الفلاتر النشطة:',
    },
    empty: {
      noMatchesTitle: 'لا توجد أعمال مطابقة',
      noMatchesBody: 'عدّل الفلاتر النشطة أو كلمات البحث لاستكشاف مزيد من الأعمال.',
      resetAction: 'إعادة ضبط الفلاتر',
      unknownCategoryTitle: 'التصنيف غير موجود',
      unknownCategoryBody:
        'المسار المطلوب لا يطابق أي تصنيف أو مجموعة متاحة في دليل FENZO.',
      returnCategories: 'العودة لكل التصنيفات',
    },
    card: {
      film: 'فيلم',
      series: 'مسلسل',
      minutesUnit: 'د',
      watchNow: 'تشغيل',
      details: 'التفاصيل',
      addWatchlist: 'للقائمة',
      inWatchlist: 'في القائمة',
      userScorePrefix: 'الأعضاء',
    },
  },
  fa: {
    hero: {
      allKicker: 'جهان انتخاب‌شده FENZO',
      allTitle: 'کشف فیلم‌ها و سریال‌ها',
      allDescription:
        'ژانرهای متمایز، مجموعه‌های ویژه تحریریه و پیشنهادهای هوشمند را در سینمای ایران، عرب و جهان کاوش کنید.',
      genreKicker: 'دنیای ژانر',
      collectionKicker: 'مجموعه برگزیده',
      featuredPrefix: 'عنوان شاخص',
      exploreCta: 'مشاهده آثار',
      watchFeatured: 'پخش اثر شاخص',
      viewDetails: 'جزئیات اثر',
      titlesAvailable: 'اثر در دسترس',
      backToAll: 'همه دسته‌بندی‌ها',
    },
    sections: {
      genreExplorerTitle: 'کاوش بر اساس ژانر',
      genreExplorerSubtitle:
        'هر ژانر را برای ورود به صفحه اختصاصی، پس‌زمینه سینمایی و فیلترهای دقیق آن انتخاب کنید.',
      collectionsTitle: 'مجموعه‌های ویژه تحریریه',
      collectionsSubtitle: 'چینش داده‌محور بر اساس مشخصات تاییدشده کاتالوگ.',
      discoveryTitle: 'کاوش کاتالوگ',
      discoveryAllSubtitle: 'فیلتر، مرتب‌سازی و جستجو در میان تمام آثار کاتالوگ FENZO.',
      smartDiscoveryTitle: 'کشف هوشمند',
      smartDiscoveryPersonalizedSub:
        'شخصی‌سازی‌شده بر اساس لیست تماشا، امتیازها، تاریخچه تماشا و سلیقه شما.',
      smartDiscoveryGeneralSub:
        'پیشنهادهای عمومی از کاتالوگ تا زمان ثبت سیگنال‌های سلیقه شخصی.',
      pickedForYou: 'پیشنهاد برای شما',
      basedOnTaste: 'بر اساس سلیقه شما',
      similarToFavorites: 'مشابه علاقه‌مندی‌های شما',
      discoverNew: 'کشف تجربه‌ای تازه',
      hiddenGems: 'گنجینه‌های پنهان',
    },
    filters: {
      searchPlaceholder: 'جستجوی عنوان، کارگردان، بازیگر یا کلیدواژه...',
      togglePanel: 'فیلترها',
      mobileDrawerTitle: 'فیلترهای کاوش',
      applyFilters: 'نمایش نتایج',
      clearAll: 'پاک‌کردن همه',
      resultsSingular: 'اثر',
      resultsPlural: 'اثر',
      contentType: 'قالب اثر',
      allFormats: 'همه',
      moviesOnly: 'فیلم‌ها',
      seriesOnly: 'سریال‌ها',
      genresLabel: 'ژانرها',
      countryLabel: 'کشور',
      allCountries: 'همه کشورها',
      yearExactLabel: 'سال انتشار',
      allYears: 'همه سال‌ها',
      yearRangeLabel: 'بازه سال',
      yearFrom: 'از',
      yearTo: 'تا',
      minRatingLabel: 'حداقل امتیاز',
      anyRating: 'همه امتیازها',
      minUserRatingLabel: 'امتیاز کاربران',
      ageRatingLabel: 'رده‌بندی سنی',
      allAgeRatings: 'همه سنین',
      originalLanguageLabel: 'زبان اصلی',
      allLanguages: 'همه زبان‌ها',
      runtimeLabel: 'مدت زمان',
      runtimeOptions: {
        all: 'هر مدت',
        short: 'کوتاه (کمتر از ۹۰ د)',
        medium: 'متوسط (۹۰ تا ۱۳۵ د)',
        long: 'بلند (بیش از ۱۳۵ د)',
      },
      sortLabel: 'مرتب‌سازی',
      sortOptions: {
        popular: 'محبوب‌ترین',
        'highest-rated': 'بیشترین امتیاز',
        'recently-added': 'تازه‌اضافه‌شده',
        newest: 'جدیدترین‌ها',
        oldest: 'قدیمی‌ترین‌ها',
        alphabetical: 'الفبایی',
      },
      gridView: 'نمای شبکه‌ای',
      listView: 'نمای فهرستی',
      activeFiltersPrefix: 'فیلترهای فعال:',
    },
    empty: {
      noMatchesTitle: 'اثری با این شرایط یافت نشد',
      noMatchesBody: 'فیلترهای فعال یا عبارت جستجو را تغییر دهید تا آثار بیشتری ببینید.',
      resetAction: 'بازنشانی فیلترها',
      unknownCategoryTitle: 'دسته‌بندی یافت نشد',
      unknownCategoryBody:
        'نشانی واردشده با هیچ ژانر یا مجموعه معتبری در کاتالوگ FENZO مطابقت ندارد.',
      returnCategories: 'بازگشت به همه دسته‌بندی‌ها',
    },
    card: {
      film: 'فیلم',
      series: 'سریال',
      minutesUnit: 'دقیقه',
      watchNow: 'پخش',
      details: 'جزئیات',
      addWatchlist: 'لیست تماشا',
      inWatchlist: 'در لیست تماشا',
      userScorePrefix: 'کاربران',
    },
  },
};
