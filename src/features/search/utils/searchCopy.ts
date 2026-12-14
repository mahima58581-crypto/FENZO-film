import { Language } from '../../../types/streaming';
import { DiscoveryRuntimeBucket } from '../../categories/models/categoryModel';
import { SearchSortOption } from '../models/searchModel';

export interface SearchDiscoveryCopy {
  hero: {
    kicker: string;
    title: string;
    subtitle: string;
    aiJumpCta: string;
    placeholder: string;
    clearAria: string;
    searchButton: string;
    suggestionsHeader: string;
    matchedVia: {
      title: string;
      original: string;
      director: string;
      cast: string;
      genre: string;
      country: string;
      tag: string;
    };
  };
  ai: {
    kicker: string;
    title: string;
    subtitle: string;
    prototypeBadge: string;
    inputPlaceholder: string;
    submitButton: string;
    refineButton: string;
    newSessionButton: string;
    editQueryLabel: string;
    examplesLabel: string;
    extractedIntentLabel: string;
    applyToGridButton: string;
    whyMatchedLabel: string;
    noMatchesText: string;
    emptyCatalogText: string;
    excludedPrefix: string;
    similarPrefix: string;
    examples: string[];
  };
  filters: {
    toggleButton: string;
    mobileTitle: string;
    applyFilters: string;
    clearAll: string;
    activePrefix: string;
    contentType: string;
    allTypes: string;
    moviesOnly: string;
    seriesOnly: string;
    genresLabel: string;
    countryLabel: string;
    allCountries: string;
    originalLanguageLabel: string;
    allLanguages: string;
    audioLanguageLabel: string;
    subtitleLanguageLabel: string;
    releaseStatusLabel: string;
    yearExactLabel: string;
    allYears: string;
    yearRangeLabel: string;
    yearFrom: string;
    yearTo: string;
    minRatingLabel: string;
    anyRating: string;
    ageRatingLabel: string;
    allAges: string;
    runtimeLabel: string;
    runtimeOptions: Record<DiscoveryRuntimeBucket, string>;
  };
  results: {
    heading: string;
    countSingular: string;
    countPlural: string;
    sortLabel: string;
    sortOptions: Record<SearchSortOption, string>;
    gridView: string;
    listView: string;
    loadMore: string;
    loadingLabel: string;
    initialTitle: string;
    initialSubtitle: string;
    noResultsTitle: string;
    noResultsSubtitle: string;
    resetAction: string;
    emptyCatalogTitle: string;
    emptyCatalogSubtitle: string;
    errorTitle: string;
    errorSubtitle: string;
    retryAction: string;
    playLabel: string;
    detailsLabel: string;
    minutesUnit: string;
  };
  history: {
    recentTitle: string;
    clearHistory: string;
    removeEntryAria: string;
    popularTitle: string;
  };
  explorer: {
    title: string;
    subtitle: string;
    browseCategory: string;
  };
  personalized: {
    title: string;
    personalizedSub: string;
    generalSub: string;
    pickedForYou: string;
    basedOnTaste: string;
    similarToFavorites: string;
    hiddenGems: string;
    discoverNew: string;
  };
}

export const SEARCH_DISCOVERY_COPY: Record<Language, SearchDiscoveryCopy> = {
  en: {
    hero: {
      kicker: 'FENZO Search & Discovery Studio',
      title: 'Discover Your Next Story',
      subtitle:
        'Search across international, Arabic, and Iranian cinema by title, cast, director, language, or mood—or describe what you want in natural language.',
      aiJumpCta: 'Try AI Story Discovery',
      placeholder: 'Search titles, actors, directors, countries, languages, or keywords...',
      clearAria: 'Clear search query',
      searchButton: 'Search',
      suggestionsHeader: 'Live Catalog Matches',
      matchedVia: {
        title: 'Title',
        original: 'Original Title',
        director: 'Director',
        cast: 'Cast',
        genre: 'Genre',
        country: 'Country',
        tag: 'Keyword',
      },
    },
    ai: {
      kicker: 'FENZO AI · Deterministic Intent Analyzer',
      title: "Tell FENZO What You're Looking For",
      subtitle: 'Describe the story you want. Let FENZO find the closest matches.',
      prototypeBadge: 'Local Intent Engine · Ready for NestJS AI Provider',
      inputPlaceholder:
        'Describe mood, genre, ending, cast, director, or a title you liked...',
      submitButton: 'Find Matches',
      refineButton: 'Refine Session',
      newSessionButton: 'New Session',
      editQueryLabel: 'Edit or refine request',
      examplesLabel: 'Example Discovery Prompts',
      extractedIntentLabel: 'Detected Criteria (Click to remove)',
      applyToGridButton: 'Filter Main Catalog With Intent',
      whyMatchedLabel: 'Why this matched',
      noMatchesText:
        'No titles matched every constraint of this prompt. Try removing a restriction or switching genres.',
      emptyCatalogText:
        'The catalog currently contains zero titles, so natural-language matching cannot return results.',
      excludedPrefix: 'Exclude',
      similarPrefix: 'Similar to',
      examples: [
        'Find a mystery movie with an unexpected ending.',
        'I want a complex crime series.',
        'Recommend something similar to Inception.',
        'Find a family-friendly adventure movie.',
        'Show me a science-fiction movie with a psychological story.',
      ],
    },
    filters: {
      toggleButton: 'Filters',
      mobileTitle: 'Refine Search Filters',
      applyFilters: 'Apply Filters',
      clearAll: 'Clear All',
      activePrefix: 'Active Filters:',
      contentType: 'Content Type',
      allTypes: 'All',
      moviesOnly: 'Movies',
      seriesOnly: 'TV Series',
      genresLabel: 'Genres',
      countryLabel: 'Country',
      allCountries: 'All Countries',
      originalLanguageLabel: 'Original Language',
      allLanguages: 'All Languages',
      audioLanguageLabel: 'Audio Language',
      subtitleLanguageLabel: 'Subtitle Language',
      releaseStatusLabel: 'Release Status',
      yearExactLabel: 'Release Year',
      allYears: 'Any Year',
      yearRangeLabel: 'Year Range',
      yearFrom: 'From',
      yearTo: 'To',
      minRatingLabel: 'Minimum Rating',
      anyRating: 'Any Rating',
      ageRatingLabel: 'Age Classification',
      allAges: 'All Ratings',
      runtimeLabel: 'Runtime',
      runtimeOptions: {
        all: 'Any Duration',
        short: 'Short (< 90 min)',
        medium: 'Standard (90–135 min)',
        long: 'Extended (> 135 min)',
      },
    },
    results: {
      heading: 'Search Results',
      countSingular: 'matching title',
      countPlural: 'matching titles',
      sortLabel: 'Sort results',
      sortOptions: {
        relevance: 'Relevance',
        newest: 'Newest First',
        'highest-rated': 'Highest Rated',
        alphabetical: 'Alphabetical',
      },
      gridView: 'Grid view',
      listView: 'List view',
      loadMore: 'Load More Results',
      loadingLabel: 'Searching catalog...',
      initialTitle: 'Trending & Curated Starting Points',
      initialSubtitle:
        'Start typing above, pick a recent search, or describe a story to FENZO AI.',
      noResultsTitle: 'No matching titles found',
      noResultsSubtitle:
        'No films or TV series matched your current query and active filters. Reset filters or broaden your search.',
      resetAction: 'Reset All Filters',
      emptyCatalogTitle: 'Catalog Is Empty',
      emptyCatalogSubtitle:
        'No movies or TV series are currently loaded in the catalog source.',
      errorTitle: 'Unable to Complete Search',
      errorSubtitle:
        'An unexpected error occurred while filtering the catalog. Retry to run the query again.',
      retryAction: 'Retry Search',
      playLabel: 'Play',
      detailsLabel: 'Details',
      minutesUnit: 'min',
    },
    history: {
      recentTitle: 'Recent Searches',
      clearHistory: 'Clear History',
      removeEntryAria: 'Remove search term',
      popularTitle: 'Popular Searches',
    },
    explorer: {
      title: 'Discovery Explorer',
      subtitle: 'Step into dedicated cinema worlds by genre with curated backdrops and filters.',
      browseCategory: 'Explore category',
    },
    personalized: {
      title: 'Personalized Discovery',
      personalizedSub:
        'Generated from your watchlist, ratings, watch history, and taste profile.',
      generalSub:
        'Catalog highlights surfaced while your personal taste profile has limited activity.',
      pickedForYou: 'Picked For You',
      basedOnTaste: 'Based on Your Taste',
      similarToFavorites: 'Similar to Your Favorites',
      hiddenGems: 'Hidden Gems',
      discoverNew: 'Discover Something New',
    },
  },
  ar: {
    hero: {
      kicker: 'استوديو البحث والاكتشاف من FENZO',
      title: 'اكتشف قصتك التالية',
      subtitle:
        'ابحث في السينما العالمية والعربية والإيرانية بالعنوان أو الممثلين أو المخرج أو اللغة، أو صف ما تبحث عنه بلغة طبيعية.',
      aiJumpCta: 'جرّب الاكتشاف الذكي',
      placeholder: 'ابحث عن عنوان، ممثل، مخرج، دولة، لغة أو كلمة مفتاحية...',
      clearAria: 'مسح نص البحث',
      searchButton: 'بحث',
      suggestionsHeader: 'اقتراحات مباشرة من الدليل',
      matchedVia: {
        title: 'العنوان',
        original: 'العنوان الأصلي',
        director: 'المخرج',
        cast: 'التمثيل',
        genre: 'التصنيف',
        country: 'الدولة',
        tag: 'كلمة مفتاحية',
      },
    },
    ai: {
      kicker: 'FENZO AI · محلل نوايا محلي حتمي',
      title: 'أخبر FENZO بما تبحث عنه',
      subtitle: 'صف القصة التي تريدها، ودع FENZO يعثر على أقرب الأعمال تطابقاً.',
      prototypeBadge: 'محلل محلي حتمي · جاهز للربط لاحقاً بخادم NestJS',
      inputPlaceholder: 'صف المزاج، التصنيف، النهاية، المخرج أو عملاً أعجبك...',
      submitButton: 'ابحث عن التطابقات',
      refineButton: 'تنقيح الجلسة',
      newSessionButton: 'جلسة جديدة',
      editQueryLabel: 'عدّل أو نقّح طلبك',
      examplesLabel: 'أمثلة لوصف البحث',
      extractedIntentLabel: 'المعايير المستخرجة (انقر للإزالة)',
      applyToGridButton: 'تطبيق المعايير على الدليل الرئيسي',
      whyMatchedLabel: 'سبب التطابق',
      noMatchesText: 'لم يطابق أي عمل جميع قيود هذا الوصف. جرّب تخفيف بعض الشروط.',
      emptyCatalogText: 'الدليل فارغ حالياً ولا يمكن عرض نتائج للبحث الطبيعي.',
      excludedPrefix: 'استبعاد',
      similarPrefix: 'مشابه لـ',
      examples: [
        'ابحث عن فيلم غموض بنهاية غير متوقعة.',
        'أريد مسلسل جريمة معقد.',
        'اقترح عملاً مشابهاً لفيلم Inception.',
        'ابحث عن فيلم مغامرة عائلي.',
        'أرني فيلم خيال علمي بقصة نفسية.',
      ],
    },
    filters: {
      toggleButton: 'الفلاتر',
      mobileTitle: 'تخصيص فلاتر البحث',
      applyFilters: 'تطبيق الفلاتر',
      clearAll: 'مسح الكل',
      activePrefix: 'الفلاتر النشطة:',
      contentType: 'نوع المحتوى',
      allTypes: 'الكل',
      moviesOnly: 'أفلام',
      seriesOnly: 'مسلسلات',
      genresLabel: 'التصنيفات',
      countryLabel: 'الدولة',
      allCountries: 'كل الدول',
      originalLanguageLabel: 'اللغة الأصلية',
      allLanguages: 'كل اللغات',
      audioLanguageLabel: 'لغة الصوت',
      subtitleLanguageLabel: 'لغة الترجمة',
      releaseStatusLabel: 'حالة الإصدار',
      yearExactLabel: 'سنة الإصدار',
      allYears: 'كل السنوات',
      yearRangeLabel: 'نطاق السنوات',
      yearFrom: 'من',
      yearTo: 'إلى',
      minRatingLabel: 'الحد الأدنى للتقييم',
      anyRating: 'أي تقييم',
      ageRatingLabel: 'التصنيف العمري',
      allAges: 'جميع الأعمار',
      runtimeLabel: 'المدة',
      runtimeOptions: {
        all: 'أي مدة',
        short: 'قصير (أقل من ٩٠ د)',
        medium: 'متوسط (٩٠–١٣٥ د)',
        long: 'طويل (أكثر من ١٣٥ د)',
      },
    },
    results: {
      heading: 'نتائج البحث',
      countSingular: 'عمل مطابق',
      countPlural: 'أعمال مطابقة',
      sortLabel: 'ترتيب النتائج',
      sortOptions: {
        relevance: 'الأكثر صلة',
        newest: 'الأحدث أولاً',
        'highest-rated': 'الأعلى تقييماً',
        alphabetical: 'أبجدياً',
      },
      gridView: 'عرض شبكي',
      listView: 'عرض قائمة',
      loadMore: 'عرض المزيد من النتائج',
      loadingLabel: 'جارٍ البحث في الدليل...',
      initialTitle: 'أعمال رائجة ونقاط انطلاق مختارة',
      initialSubtitle: 'ابدأ الكتابة أعلاه، اختر من سجل البحث، أو صف قصتك لمساعد FENZO.',
      noResultsTitle: 'لم يتم العثور على نتائج مطابقة',
      noResultsSubtitle: 'لا توجد أفلام أو مسلسلات تطابق الفلاتر والبحث الحالي.',
      resetAction: 'إعادة ضبط الفلاتر',
      emptyCatalogTitle: 'الدليل فارغ',
      emptyCatalogSubtitle: 'لا تتوفر أعمال محملة حالياً في مصدر الدليل.',
      errorTitle: 'تعذر إتمام البحث',
      errorSubtitle: 'حدث خطأ أثناء تصفية الدليل. أعد المحاولة.',
      retryAction: 'إعادة البحث',
      playLabel: 'تشغيل',
      detailsLabel: 'التفاصيل',
      minutesUnit: 'د',
    },
    history: {
      recentTitle: 'عمليات البحث الأخيرة',
      clearHistory: 'مسح السجل',
      removeEntryAria: 'إزالة عبارة البحث',
      popularTitle: 'عمليات البحث الشائعة',
    },
    explorer: {
      title: 'مستكشف التصنيفات',
      subtitle: 'انتقل مباشرة إلى عوالم التصنيفات السينمائية بخلفياتها ومرشحاتها.',
      browseCategory: 'استعراض التصنيف',
    },
    personalized: {
      title: 'اكتشاف مخصص لك',
      personalizedSub: 'مبني على قائمتك وتقييماتك وسجل مشاهداتك وذوقك.',
      generalSub: 'مختارات عامة من الدليل عند محدودية إشارات التفضيل الشخصية.',
      pickedForYou: 'مختار لك',
      basedOnTaste: 'بناءً على ذوقك',
      similarToFavorites: 'مشابه لمفضلاتك',
      hiddenGems: 'جواهر خفية',
      discoverNew: 'اكتشف شيئاً جديداً',
    },
  },
  fa: {
    hero: {
      kicker: 'استودیوی جستجو و کشف FENZO',
      title: 'داستان بعدی خود را کشف کنید',
      subtitle:
        'در سینمای ایران، عرب و جهان بر اساس عنوان، بازیگر، کارگردان، کشور یا زبان جستجو کنید—یا حال‌وهوای داستان دلخواه‌تان را به زبان طبیعی توصیف کنید.',
      aiJumpCta: 'کشف هوشمند داستان',
      placeholder: 'جستجوی عنوان، بازیگر، کارگردان، کشور، زبان یا کلیدواژه...',
      clearAria: 'پاک کردن جستجو',
      searchButton: 'جستجو',
      suggestionsHeader: 'پیشنهادهای زنده از کاتالوگ',
      matchedVia: {
        title: 'عنوان',
        original: 'عنوان اصلی',
        director: 'کارگردان',
        cast: 'بازیگر',
        genre: 'ژانر',
        country: 'کشور',
        tag: 'کلیدواژه',
      },
    },
    ai: {
      kicker: 'FENZO AI · تحلیل‌گر قطعی نیت جستجو',
      title: 'به FENZO بگویید دنبال چه چیزی هستید',
      subtitle: 'داستانی که می‌خواهید را توصیف کنید تا FENZO نزدیک‌ترین آثار را پیدا کند.',
      prototypeBadge: 'موتور محلی بدون سرور · آماده اتصال به NestJS',
      inputPlaceholder:
        'ژانر، فضا، نوع پایان، کارگردان یا فیلمی که دوست داشتید را بنویسید...',
      submitButton: 'یافتن آثار هم‌خوان',
      refineButton: 'اصلاح نتایج',
      newSessionButton: 'جلسه جدید',
      editQueryLabel: 'ویرایش یا دقیق‌تر کردن درخواست',
      examplesLabel: 'نمونه درخواست‌های کشف',
      extractedIntentLabel: 'معیارهای استخراج‌شده (برای حذف کلیک کنید)',
      applyToGridButton: 'اعمال معیارها روی کاتالوگ اصلی',
      whyMatchedLabel: 'دلیل تطابق',
      noMatchesText:
        'هیچ اثری با تمام قیدهای این درخواست هم‌خوان نبود. برخی محدودیت‌ها را کم کنید.',
      emptyCatalogText: 'کاتالوگ در حال حاضر خالی است و امکان تطبیق هوشمند وجود ندارد.',
      excludedPrefix: 'حذف',
      similarPrefix: 'مشابه',
      examples: [
        'یه فیلم معمایی با پایان غیرمنتظره پیدا کن.',
        'یه سریال جنایی پیچیده می‌خوام.',
        'چیزی شبیه Inception پیشنهاد بده.',
        'یک فیلم ماجراجویی خانوادگی پیدا کن.',
        'یه فیلم علمی‌تخیلی با داستان روان‌شناختی نشون بده.',
      ],
    },
    filters: {
      toggleButton: 'فیلترها',
      mobileTitle: 'فیلترهای پیشرفته جستجو',
      applyFilters: 'اعمال فیلترها',
      clearAll: 'پاک کردن همه',
      activePrefix: 'فیلترهای فعال:',
      contentType: 'نوع محتوا',
      allTypes: 'همه',
      moviesOnly: 'فیلم‌ها',
      seriesOnly: 'سریال‌ها',
      genresLabel: 'ژانرها',
      countryLabel: 'کشور',
      allCountries: 'همه کشورها',
      originalLanguageLabel: 'زبان اصلی',
      allLanguages: 'همه زبان‌ها',
      audioLanguageLabel: 'زبان صدا',
      subtitleLanguageLabel: 'زبان زیرنویس',
      releaseStatusLabel: 'وضعیت انتشار',
      yearExactLabel: 'سال انتشار',
      allYears: 'همه سال‌ها',
      yearRangeLabel: 'بازه سال',
      yearFrom: 'از',
      yearTo: 'تا',
      minRatingLabel: 'حداقل امتیاز',
      anyRating: 'همه امتیازها',
      ageRatingLabel: 'رده‌بندی سنی',
      allAges: 'همه رده‌ها',
      runtimeLabel: 'مدت زمان',
      runtimeOptions: {
        all: 'هر مدت',
        short: 'کوتاه (زیر ۹۰ دقیقه)',
        medium: 'متوسط (۹۰ تا ۱۳۵ دقیقه)',
        long: 'بلند (بالای ۱۳۵ دقیقه)',
      },
    },
    results: {
      heading: 'نتایج جستجو',
      countSingular: 'اثر مطابق',
      countPlural: 'اثر مطابق',
      sortLabel: 'مرتب‌سازی نتایج',
      sortOptions: {
        relevance: 'مرتبط‌ترین',
        newest: 'جدیدترین‌ها',
        'highest-rated': 'بیشترین امتیاز',
        alphabetical: 'الفبایی',
      },
      gridView: 'نمای شبکه‌ای',
      listView: 'نمای فهرستی',
      loadMore: 'نمایش آثار بیشتر',
      loadingLabel: 'در حال جستجو در کاتالوگ...',
      initialTitle: 'آثار داغ و نقطه شروع کاوش',
      initialSubtitle:
        'در کادر بالا بنویسید، از تاریخچه جستجو انتخاب کنید یا داستان دلخواه‌تان را به FENZO AI بگویید.',
      noResultsTitle: 'نتیجه‌ای یافت نشد',
      noResultsSubtitle:
        'هیچ فیلم یا سریالی با جستجو و فیلترهای فعلی هم‌خوان نیست. فیلترها را بازنشانی کنید.',
      resetAction: 'بازنشانی همه فیلترها',
      emptyCatalogTitle: 'کاتالوگ خالی است',
      emptyCatalogSubtitle: 'در حال حاضر هیچ فیلم یا سریالی در منبع کاتالوگ وجود ندارد.',
      errorTitle: 'خطا در اجرای جستجو',
      errorSubtitle: 'هنگام جستجو خطایی رخ داد. دوباره تلاش کنید.',
      retryAction: 'تلاش مجدد',
      playLabel: 'پخش',
      detailsLabel: 'جزئیات',
      minutesUnit: 'دقیقه',
    },
    history: {
      recentTitle: 'جستجوهای اخیر',
      clearHistory: 'پاک‌کردن تاریخچه',
      removeEntryAria: 'حذف مورد از تاریخچه',
      popularTitle: 'جستجوهای پرطرفدار',
    },
    explorer: {
      title: 'کاوشگر ژانرها',
      subtitle: 'ورود مستقیم به صفحات اختصاصی هر ژانر با پس‌زمینه سینمایی و فیلتر کامل.',
      browseCategory: 'مشاهده دسته‌بندی',
    },
    personalized: {
      title: 'کشف شخصی‌سازی‌شده',
      personalizedSub: 'چیده‌شده بر اساس لیست تماشا، امتیازها، تاریخچه تماشا و سلیقه شما.',
      generalSub: 'پیشنهادهای کاتالوگ در زمانی که فعالیت سلیقه شخصی هنوز محدود است.',
      pickedForYou: 'پیشنهاد برای شما',
      basedOnTaste: 'بر اساس سلیقه شما',
      similarToFavorites: 'مشابه علاقه‌مندی‌های شما',
      hiddenGems: 'گنجینه‌های پنهان',
      discoverNew: 'تجربه‌ای تازه',
    },
  },
};
