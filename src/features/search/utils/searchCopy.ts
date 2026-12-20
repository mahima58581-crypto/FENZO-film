import { Language } from '../../../types/streaming';
import { DiscoveryRuntimeBucket } from '../../categories/models/categoryModel';
import { SearchSortOption } from '../models/searchModel';

export interface SearchDiscoveryCopy {
  hero: {
    kicker: string;
    title: string;
    subtitle: string;
    aiJumpCta: string;
    aiModeToggle: string;
    catalogModeToggle: string;
    clearSearch: string;
    examplesLabel: string;
    placeholder: string;
    aiPlaceholder: string;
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
    resetShort: string;
    activePrefix: string;
    contentType: string;
    allTypes: string;
    moviesOnly: string;
    seriesOnly: string;
    genresLabel: string;
    allGenres: string;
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
    categoriesTitle: string;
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
      kicker: 'FENZO Discovery',
      title: 'Discover Your Next Story',
      subtitle: 'Discover movies and series tailored to your taste.',
      aiJumpCta: 'AI Story Match',
      aiModeToggle: 'AI Discovery',
      catalogModeToggle: 'Direct Search',
      clearSearch: 'Clear search',
      examplesLabel: 'Story prompts',
      placeholder: "Search for a movie or describe what you'd love to watch...",
      aiPlaceholder: 'Describe mood, twist, genre, or a title you liked...',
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
      kicker: 'AI Story Discovery',
      title: 'AI Story Discovery',
      subtitle: 'Describe the story you want. Let FENZO find the closest matches.',
      prototypeBadge: 'Smart Story Match',
      inputPlaceholder:
        'Describe mood, genre, ending, cast, director, or a title you liked...',
      submitButton: 'Find Matches',
      refineButton: 'Refine',
      newSessionButton: 'Clear AI',
      editQueryLabel: 'Edit or refine request',
      examplesLabel: 'Example Discovery Prompts',
      extractedIntentLabel: 'Matched criteria',
      applyToGridButton: 'Use as Catalog Filters',
      whyMatchedLabel: 'Why it fits',
      noMatchesText:
        'No titles matched every constraint of this prompt. Try removing a restriction or switching genres.',
      emptyCatalogText:
        'The catalog currently contains zero titles, so natural-language matching cannot return results.',
      excludedPrefix: 'Exclude',
      similarPrefix: 'Similar to',
      examples: [
        'I want a mystery movie with an unexpected ending.',
        'An action movie packed with suspense.',
        'A mini-series worth watching.',
        'Recommend something similar to Inception.',
      ],
    },
    filters: {
      toggleButton: 'Filters',
      mobileTitle: 'Refine Search Filters',
      applyFilters: 'Apply Filters',
      clearAll: 'Clear All',
      resetShort: 'Reset',
      activePrefix: 'Active:',
      contentType: 'Type',
      allTypes: 'All',
      moviesOnly: 'Movies',
      seriesOnly: 'Series',
      genresLabel: 'Genre',
      allGenres: 'All Genres',
      countryLabel: 'Country',
      allCountries: 'All Countries',
      originalLanguageLabel: 'Language',
      allLanguages: 'All Languages',
      audioLanguageLabel: 'Audio Language',
      subtitleLanguageLabel: 'Subtitle Language',
      releaseStatusLabel: 'Release Status',
      yearExactLabel: 'Year',
      allYears: 'Any Year',
      yearRangeLabel: 'Year Range',
      yearFrom: 'From',
      yearTo: 'To',
      minRatingLabel: 'Rating',
      anyRating: 'Any Rating',
      ageRatingLabel: 'Age Rating',
      allAges: 'All Ages',
      runtimeLabel: 'Runtime',
      runtimeOptions: {
        all: 'Any Duration',
        short: 'Short (< 90m)',
        medium: 'Standard (90–135m)',
        long: 'Extended (> 135m)',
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
      categoriesTitle: 'Trending Categories',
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
      kicker: 'بحث FENZO السينمائي',
      title: 'اكتشف قصتك القادمة',
      subtitle: 'اكتشف الأفلام والمسلسلات التي تناسب ذوقك.',
      aiJumpCta: 'بحث ذكي بالوصف',
      aiModeToggle: 'بحث ذكي',
      catalogModeToggle: 'بحث مباشر',
      clearSearch: 'مسح البحث',
      examplesLabel: 'جرّب وصفاً:',
      placeholder: 'ابحث عن فيلم أو صف لنا ما تحب مشاهدته...',
      aiPlaceholder: 'صف القصة أو المزاج أو النهاية التي تبحث عنها...',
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
      kicker: 'اكتشاف ذكي بالوصف',
      title: 'اكتشاف ذكي بالوصف',
      subtitle: 'صف القصة التي تريدها، ودع FENZO يعثر على أقرب الأعمال تطابقاً.',
      prototypeBadge: 'مطابقة ذكية',
      inputPlaceholder: 'صف المزاج، التصنيف، النهاية، المخرج أو عملاً أعجبك...',
      submitButton: 'بحث',
      refineButton: 'تحديث',
      newSessionButton: 'مسح الوصف',
      editQueryLabel: 'عدّل أو نقّح طلبك',
      examplesLabel: 'أمثلة لوصف البحث',
      extractedIntentLabel: 'المعايير المستخرجة',
      applyToGridButton: 'تحويل إلى فلاتر الدليل',
      whyMatchedLabel: 'سبب التطابق',
      noMatchesText: 'لم يطابق أي عمل جميع قيود هذا الوصف. جرّب تخفيف بعض الشروط.',
      emptyCatalogText: 'الدليل فارغ حالياً ولا يمكن عرض نتائج للبحث الطبيعي.',
      excludedPrefix: 'استبعاد',
      similarPrefix: 'مشابه لـ',
      examples: [
        'أريد فيلماً غامضاً بنهاية غير متوقعة.',
        'فيلم أكشن مليء بالإثارة.',
        'مسلسل قصير يستحق المشاهدة.',
        'اقترح عملاً مشابهاً لفيلم Inception.',
      ],
    },
    filters: {
      toggleButton: 'الفلاتر',
      mobileTitle: 'تخصيص فلاتر البحث',
      applyFilters: 'تطبيق الفلاتر',
      clearAll: 'مسح الكل',
      resetShort: 'إعادة ضبط',
      activePrefix: 'الفلاتر النشطة:',
      contentType: 'النوع',
      allTypes: 'الكل',
      moviesOnly: 'أفلام',
      seriesOnly: 'مسلسلات',
      genresLabel: 'التصنيفات',
      allGenres: 'كل التصنيفات',
      countryLabel: 'الدولة',
      allCountries: 'كل الدول',
      originalLanguageLabel: 'اللغة',
      allLanguages: 'كل اللغات',
      audioLanguageLabel: 'لغة الصوت',
      subtitleLanguageLabel: 'لغة الترجمة',
      releaseStatusLabel: 'حالة الإصدار',
      yearExactLabel: 'السنة',
      allYears: 'كل السنوات',
      yearRangeLabel: 'نطاق السنوات',
      yearFrom: 'من',
      yearTo: 'إلى',
      minRatingLabel: 'التقييم',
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
      categoriesTitle: 'التصنيفات الشائعة',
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
      kicker: 'جستجوی سینمایی FENZO',
      title: 'داستان بعدی خود را کشف کنید',
      subtitle: 'فیلم‌ها و سریال‌هایی را کشف کنید که با سلیقه شما هم‌خوان است.',
      aiJumpCta: 'جستجوی هوشمند داستان',
      aiModeToggle: 'جستجوی هوشمند',
      catalogModeToggle: 'جستجوی مستقیم',
      clearSearch: 'پاک کردن جستجو',
      examplesLabel: 'نمونه توصیف:',
      placeholder: 'نام فیلم را بنویسید یا داستانی که دوست دارید ببینید توصیف کنید...',
      aiPlaceholder: 'حال‌وهوا، ژانر یا پایانی که می‌خواهید را بنویسید...',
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
      kicker: 'کشف هوشمند داستان',
      title: 'کشف هوشمند داستان',
      subtitle: 'داستانی که می‌خواهید را توصیف کنید تا FENZO نزدیک‌ترین آثار را پیدا کند.',
      prototypeBadge: 'تطبیق هوشمند',
      inputPlaceholder:
        'ژانر، فضا، نوع پایان، کارگردان یا فیلمی که دوست داشتید را بنویسید...',
      submitButton: 'جستجو',
      refineButton: 'به‌روزرسانی',
      newSessionButton: 'پاک کردن توصیف',
      editQueryLabel: 'ویرایش یا دقیق‌تر کردن درخواست',
      examplesLabel: 'نمونه درخواست‌های کشف',
      extractedIntentLabel: 'معیارهای استخراج‌شده',
      applyToGridButton: 'تبدیل به فیلترهای کاتالوگ',
      whyMatchedLabel: 'دلیل تطابق',
      noMatchesText:
        'هیچ اثری با تمام قیدهای این درخواست هم‌خوان نبود. برخی محدودیت‌ها را کم کنید.',
      emptyCatalogText: 'کاتالوگ در حال حاضر خالی است و امکان تطبیق هوشمند وجود ندارد.',
      excludedPrefix: 'حذف',
      similarPrefix: 'مشابه',
      examples: [
        'یک فیلم معمایی با پایان غیرمنتظره می‌خواهم.',
        'یک فیلم اکشن و پرهیجان.',
        'یک سریال کوتاه که ارزش دیدن داشته باشد.',
        'چیزی شبیه Inception پیشنهاد بده.',
      ],
    },
    filters: {
      toggleButton: 'فیلترها',
      mobileTitle: 'فیلترهای پیشرفته جستجو',
      applyFilters: 'اعمال فیلترها',
      clearAll: 'پاک کردن همه',
      resetShort: 'بازنشانی',
      activePrefix: 'فیلترهای فعال:',
      contentType: 'نوع',
      allTypes: 'همه',
      moviesOnly: 'فیلم‌ها',
      seriesOnly: 'سریال‌ها',
      genresLabel: 'ژانرها',
      allGenres: 'همه ژانرها',
      countryLabel: 'کشور',
      allCountries: 'همه کشورها',
      originalLanguageLabel: 'زبان',
      allLanguages: 'همه زبان‌ها',
      audioLanguageLabel: 'زبان صدا',
      subtitleLanguageLabel: 'زبان زیرنویس',
      releaseStatusLabel: 'وضعیت انتشار',
      yearExactLabel: 'سال',
      allYears: 'همه سال‌ها',
      yearRangeLabel: 'بازه سال',
      yearFrom: 'از',
      yearTo: 'تا',
      minRatingLabel: 'امتیاز',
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
      categoriesTitle: 'ژانرهای پرطرفدار',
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
