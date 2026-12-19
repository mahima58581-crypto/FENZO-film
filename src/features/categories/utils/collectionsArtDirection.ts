import { GenreId, Language } from '../../../types/streaming';

export interface MoodVisualSpec {
  tintGradient: string;
  hoverTintGradient: string;
  accentRim: string;
  imageFilterClass: string;
}

/**
 * Tailored atmospheric grading per collection ID so each curated collection
 * holds a distinct visual identity rather than repeating the same card look.
 */
export const COLLECTION_MOODS: Record<string, MoodVisualSpec> = {
  'fenzo-selection': {
    tintGradient:
      'linear-gradient(170deg, rgba(112,224,0,0.08) 0%, rgba(17,20,22,0.22) 45%, rgba(11,13,14,0.88) 100%)',
    hoverTintGradient:
      'linear-gradient(170deg, rgba(112,224,0,0.14) 0%, rgba(17,20,22,0.16) 45%, rgba(11,13,14,0.84) 100%)',
    accentRim: 'rgba(112, 224, 0, 0.45)',
    imageFilterClass: 'contrast-[1.05] saturate-[1.08]',
  },
  'award-winning': {
    tintGradient:
      'linear-gradient(170deg, rgba(212,188,122,0.08) 0%, rgba(24,28,30,0.22) 48%, rgba(11,13,14,0.88) 100%)',
    hoverTintGradient:
      'linear-gradient(170deg, rgba(212,188,122,0.14) 0%, rgba(112,224,0,0.06) 48%, rgba(11,13,14,0.84) 100%)',
    accentRim: 'rgba(212, 188, 122, 0.36)',
    imageFilterClass: 'contrast-[1.06]',
  },
  'hidden-gems': {
    tintGradient:
      'linear-gradient(170deg, rgba(104,132,164,0.08) 0%, rgba(17,20,22,0.22) 50%, rgba(11,13,14,0.88) 100%)',
    hoverTintGradient:
      'linear-gradient(170deg, rgba(112,224,0,0.12) 0%, rgba(24,28,30,0.16) 50%, rgba(11,13,14,0.84) 100%)',
    accentRim: 'rgba(146, 153, 154, 0.35)',
    imageFilterClass: 'contrast-[1.05]',
  },
  'essential-crime': {
    tintGradient:
      'linear-gradient(170deg, rgba(22,25,29,0.12) 0%, rgba(11,13,14,0.34) 52%, rgba(11,13,14,0.9) 100%)',
    hoverTintGradient:
      'linear-gradient(170deg, rgba(112,224,0,0.1) 0%, rgba(11,13,14,0.26) 52%, rgba(11,13,14,0.86) 100%)',
    accentRim: 'rgba(245, 247, 245, 0.18)',
    imageFilterClass: 'contrast-[1.1] saturate-[0.9]',
  },
  'greatest-mystery': {
    tintGradient:
      'linear-gradient(170deg, rgba(145,112,72,0.08) 0%, rgba(17,20,22,0.28) 52%, rgba(11,13,14,0.88) 100%)',
    hoverTintGradient:
      'linear-gradient(170deg, rgba(112,224,0,0.12) 0%, rgba(17,20,22,0.22) 52%, rgba(11,13,14,0.84) 100%)',
    accentRim: 'rgba(170, 140, 96, 0.28)',
    imageFilterClass: 'contrast-[1.06] saturate-[0.96]',
  },
  'fenzo-originals': {
    tintGradient:
      'linear-gradient(170deg, rgba(112,224,0,0.08) 0%, rgba(17,20,22,0.26) 52%, rgba(11,13,14,0.88) 100%)',
    hoverTintGradient:
      'linear-gradient(170deg, rgba(112,224,0,0.16) 0%, rgba(17,20,22,0.2) 52%, rgba(11,13,14,0.84) 100%)',
    accentRim: 'rgba(112, 224, 0, 0.36)',
    imageFilterClass: 'contrast-[1.05]',
  },
};

export const DEFAULT_COLLECTION_MOOD: MoodVisualSpec = {
  tintGradient:
    'linear-gradient(170deg, rgba(24,28,30,0.12) 0%, rgba(17,20,22,0.28) 52%, rgba(11,13,14,0.88) 100%)',
  hoverTintGradient:
    'linear-gradient(170deg, rgba(112,224,0,0.1) 0%, rgba(17,20,22,0.22) 52%, rgba(11,13,14,0.84) 100%)',
  accentRim: 'rgba(245, 247, 245, 0.14)',
  imageFilterClass: 'contrast-[1.04]',
};

/**
 * Distinct cinematic grading per genre so Horror feels nocturnal/tense,
 * Sci-Fi feels dimensional, Crime feels noir, Drama feels warm/intimate, etc.
 */
export const GENRE_MOODS: Record<GenreId, MoodVisualSpec> = {
  horror: {
    tintGradient:
      'linear-gradient(170deg, rgba(128,24,34,0.12) 0%, rgba(11,13,14,0.34) 55%, rgba(11,13,14,0.9) 100%)',
    hoverTintGradient:
      'linear-gradient(170deg, rgba(160,30,42,0.18) 0%, rgba(11,13,14,0.26) 55%, rgba(11,13,14,0.86) 100%)',
    accentRim: 'rgba(196, 54, 68, 0.32)',
    imageFilterClass: 'contrast-[1.08] saturate-[0.94]',
  },
  'sci-fi': {
    tintGradient:
      'linear-gradient(170deg, rgba(56,142,168,0.12) 0%, rgba(17,20,22,0.28) 54%, rgba(11,13,14,0.88) 100%)',
    hoverTintGradient:
      'linear-gradient(170deg, rgba(112,224,0,0.14) 0%, rgba(17,20,22,0.22) 54%, rgba(11,13,14,0.84) 100%)',
    accentRim: 'rgba(112, 224, 0, 0.32)',
    imageFilterClass: 'contrast-[1.06] saturate-[1.1]',
  },
  crime: {
    tintGradient:
      'linear-gradient(170deg, rgba(32,36,42,0.14) 0%, rgba(11,13,14,0.36) 56%, rgba(11,13,14,0.9) 100%)',
    hoverTintGradient:
      'linear-gradient(170deg, rgba(112,224,0,0.1) 0%, rgba(11,13,14,0.28) 56%, rgba(11,13,14,0.86) 100%)',
    accentRim: 'rgba(245, 247, 245, 0.2)',
    imageFilterClass: 'contrast-[1.1] saturate-[0.86]',
  },
  drama: {
    tintGradient:
      'linear-gradient(170deg, rgba(168,118,74,0.1) 0%, rgba(17,20,22,0.28) 54%, rgba(11,13,14,0.88) 100%)',
    hoverTintGradient:
      'linear-gradient(170deg, rgba(196,142,88,0.14) 0%, rgba(17,20,22,0.22) 54%, rgba(11,13,14,0.84) 100%)',
    accentRim: 'rgba(212, 160, 108, 0.26)',
    imageFilterClass: 'contrast-[1.04]',
  },
  action: {
    tintGradient:
      'linear-gradient(170deg, rgba(112,224,0,0.08) 0%, rgba(17,20,22,0.28) 54%, rgba(11,13,14,0.88) 100%)',
    hoverTintGradient:
      'linear-gradient(170deg, rgba(112,224,0,0.14) 0%, rgba(17,20,22,0.2) 54%, rgba(11,13,14,0.84) 100%)',
    accentRim: 'rgba(112, 224, 0, 0.32)',
    imageFilterClass: 'contrast-[1.08]',
  },
  thriller: {
    tintGradient:
      'linear-gradient(170deg, rgba(78,108,114,0.12) 0%, rgba(11,13,14,0.32) 55%, rgba(11,13,14,0.9) 100%)',
    hoverTintGradient:
      'linear-gradient(170deg, rgba(112,224,0,0.12) 0%, rgba(11,13,14,0.24) 55%, rgba(11,13,14,0.86) 100%)',
    accentRim: 'rgba(112, 224, 0, 0.28)',
    imageFilterClass: 'contrast-[1.08] saturate-[0.94]',
  },
  mystery: {
    tintGradient:
      'linear-gradient(170deg, rgba(124,96,158,0.12) 0%, rgba(11,13,14,0.32) 55%, rgba(11,13,14,0.9) 100%)',
    hoverTintGradient:
      'linear-gradient(170deg, rgba(112,224,0,0.12) 0%, rgba(11,13,14,0.24) 55%, rgba(11,13,14,0.86) 100%)',
    accentRim: 'rgba(164, 134, 198, 0.28)',
    imageFilterClass: 'contrast-[1.06] saturate-[0.94]',
  },
  adventure: {
    tintGradient:
      'linear-gradient(170deg, rgba(184,136,72,0.1) 0%, rgba(17,20,22,0.28) 54%, rgba(11,13,14,0.88) 100%)',
    hoverTintGradient:
      'linear-gradient(170deg, rgba(112,224,0,0.12) 0%, rgba(17,20,22,0.22) 54%, rgba(11,13,14,0.84) 100%)',
    accentRim: 'rgba(208, 160, 92, 0.28)',
    imageFilterClass: 'contrast-[1.05] saturate-[1.08]',
  },
  comedy: {
    tintGradient:
      'linear-gradient(170deg, rgba(194,158,64,0.1) 0%, rgba(17,20,22,0.28) 54%, rgba(11,13,14,0.88) 100%)',
    hoverTintGradient:
      'linear-gradient(170deg, rgba(112,224,0,0.12) 0%, rgba(17,20,22,0.22) 54%, rgba(11,13,14,0.84) 100%)',
    accentRim: 'rgba(218, 182, 82, 0.28)',
    imageFilterClass: 'saturate-[1.08]',
  },
  romance: {
    tintGradient:
      'linear-gradient(170deg, rgba(168,78,128,0.12) 0%, rgba(17,20,22,0.28) 54%, rgba(11,13,14,0.88) 100%)',
    hoverTintGradient:
      'linear-gradient(170deg, rgba(196,94,148,0.16) 0%, rgba(17,20,22,0.22) 54%, rgba(11,13,14,0.84) 100%)',
    accentRim: 'rgba(212, 114, 164, 0.3)',
    imageFilterClass: 'saturate-[1.1]',
  },
  fantasy: {
    tintGradient:
      'linear-gradient(170deg, rgba(76,142,118,0.12) 0%, rgba(17,20,22,0.28) 54%, rgba(11,13,14,0.88) 100%)',
    hoverTintGradient:
      'linear-gradient(170deg, rgba(112,224,0,0.14) 0%, rgba(17,20,22,0.22) 54%, rgba(11,13,14,0.84) 100%)',
    accentRim: 'rgba(112, 224, 0, 0.3)',
    imageFilterClass: 'contrast-[1.06] saturate-[1.08]',
  },
  animation: {
    tintGradient:
      'linear-gradient(170deg, rgba(84,158,186,0.12) 0%, rgba(17,20,22,0.26) 54%, rgba(11,13,14,0.88) 100%)',
    hoverTintGradient:
      'linear-gradient(170deg, rgba(112,224,0,0.14) 0%, rgba(17,20,22,0.2) 54%, rgba(11,13,14,0.84) 100%)',
    accentRim: 'rgba(118, 194, 220, 0.3)',
    imageFilterClass: 'saturate-[1.12]',
  },
  documentary: {
    tintGradient:
      'linear-gradient(170deg, rgba(116,128,136,0.1) 0%, rgba(17,20,22,0.28) 54%, rgba(11,13,14,0.88) 100%)',
    hoverTintGradient:
      'linear-gradient(170deg, rgba(112,224,0,0.12) 0%, rgba(17,20,22,0.22) 54%, rgba(11,13,14,0.84) 100%)',
    accentRim: 'rgba(146, 153, 154, 0.3)',
    imageFilterClass: 'contrast-[1.06]',
  },
  historical: {
    tintGradient:
      'linear-gradient(170deg, rgba(164,122,74,0.12) 0%, rgba(17,20,22,0.28) 54%, rgba(11,13,14,0.88) 100%)',
    hoverTintGradient:
      'linear-gradient(170deg, rgba(112,224,0,0.12) 0%, rgba(17,20,22,0.22) 54%, rgba(11,13,14,0.84) 100%)',
    accentRim: 'rgba(192, 146, 92, 0.3)',
    imageFilterClass: 'contrast-[1.06] saturate-[0.96]',
  },
  family: {
    tintGradient:
      'linear-gradient(170deg, rgba(112,172,118,0.1) 0%, rgba(17,20,22,0.26) 54%, rgba(11,13,14,0.88) 100%)',
    hoverTintGradient:
      'linear-gradient(170deg, rgba(112,224,0,0.14) 0%, rgba(17,20,22,0.2) 54%, rgba(11,13,14,0.84) 100%)',
    accentRim: 'rgba(112, 224, 0, 0.28)',
    imageFilterClass: 'saturate-[1.06]',
  },
  war: {
    tintGradient:
      'linear-gradient(170deg, rgba(118,124,104,0.14) 0%, rgba(17,20,22,0.34) 54%, rgba(11,13,14,0.92) 100%)',
    hoverTintGradient:
      'linear-gradient(170deg, rgba(112,224,0,0.12) 0%, rgba(17,20,22,0.24) 54%, rgba(11,13,14,0.86) 100%)',
    accentRim: 'rgba(154, 164, 134, 0.34)',
    imageFilterClass: 'contrast-[1.08] saturate-[0.86]',
  },
};

export interface CollectionsEditorialCopy {
  brandLockup: string;
  heroTitle: string;
  heroDescription: string;
  exploreCollectionsCta: string;
  browseGenresCta: string;
  collectionsCountLabel: string;
  genresCountLabel: string;
  titlesCountLabel: string;
  featuredWorldsTitle: string;
  genreSectionTitle: string;
  genreSectionSubtitle: string;
  genreDefaultSort: string;
  genreMostTitlesSort: string;
  exploreAction: string;
  spotlightKicker: string;
  spotlightExploreCta: string;
  toolbarSearchPlaceholder: string;
  toolbarAllTypes: string;
  toolbarMoviesType: string;
  toolbarSeriesType: string;
  toolbarSortLabel: string;
  toolbarSortCurated: string;
  toolbarSortMostTitles: string;
  toolbarSortAlphabetical: string;
  toolbarReset: string;
  toolbarActiveLabel: string;
  toolbarEmptyTitle: string;
  toolbarEmptySubtitle: string;
  moviesUnit: string;
  seriesUnit: string;
  rowsHeadingKicker: string;
  rows: {
    hiddenGemsTitle: string;
    hiddenGemsSubtitle: string;
    criticsTitle: string;
    criticsSubtitle: string;
    popularTitle: string;
    popularSubtitle: string;
    recentTitle: string;
    recentSubtitle: string;
    mindBendingTitle: string;
    mindBendingSubtitle: string;
    legendarySeriesTitle: string;
    legendarySeriesSubtitle: string;
    recommendedTitle: string;
    recommendedSubtitle: string;
  };
}

export const COLLECTIONS_EDITORIAL_COPY: Record<Language, CollectionsEditorialCopy> = {
  fa: {
    brandLockup: 'کلکسیون‌های سینمایی FENZO',
    heroTitle: 'دنیای سینما را به سبک خودت کشف کن',
    heroDescription:
      'از مجموعه‌های اختصاصی FENZO تا ژانرهای محبوبت؛ دنیای تازه‌ای از فیلم‌ها و سریال‌ها منتظر توست.',
    exploreCollectionsCta: 'مشاهده کلکسیون‌ها',
    browseGenresCta: 'کاوش در ژانرها',
    collectionsCountLabel: 'مجموعه اختصاصی',
    genresCountLabel: 'ژانر سینمایی',
    titlesCountLabel: 'عنوان کاتالوگ',
    featuredWorldsTitle: 'دنیاهای برگزیده',
    genreSectionTitle: 'کاوش ژانرها',
    genreSectionSubtitle:
      'هر ژانر با اتمسفر بصری، فیلم‌های شاخص و فیلترهای اختصاصی خود طراحی شده است.',
    genreDefaultSort: 'چینش سینمایی',
    genreMostTitlesSort: 'پرتعدادترین',
    exploreAction: 'ورود به مجموعه',
    spotlightKicker: 'ویترین ویژه تحریریه',
    spotlightExploreCta: 'کاوش این مجموعه',
    toolbarSearchPlaceholder: 'جستجو در نام کلکسیون‌ها و ژانرها...',
    toolbarAllTypes: 'همه قالب‌ها',
    toolbarMoviesType: 'فیلم‌ها',
    toolbarSeriesType: 'سریال‌ها',
    toolbarSortLabel: 'مرتب‌سازی',
    toolbarSortCurated: 'چینش برگزیده',
    toolbarSortMostTitles: 'بیشترین عنوان',
    toolbarSortAlphabetical: 'الفبایی',
    toolbarReset: 'پاک‌کردن فیلترها',
    toolbarActiveLabel: 'فیلتر فعال',
    toolbarEmptyTitle: 'کلکسیون یا ژانری یافت نشد',
    toolbarEmptySubtitle: 'عبارت جستجو یا فیلتر نوع محتوا را تغییر دهید.',
    moviesUnit: 'فیلم',
    seriesUnit: 'سریال',
    rowsHeadingKicker: 'قفسه‌های کاتالوگ FENZO',
    rows: {
      hiddenGemsTitle: 'گنجینه‌های پنهان',
      hiddenGemsSubtitle: 'آثار تحسین‌شده با امتیاز بالا برای کشف سینمای متفاوت.',
      criticsTitle: 'برگزیده منتقدان و جشنواره‌ها',
      criticsSubtitle: 'فیلم‌ها و سریال‌های برنده جوایز معتبر و دارای بالاترین تحسین منتقدان.',
      popularTitle: 'محبوب‌ترین آثار',
      popularSubtitle: 'عناوینی که بیشترین توجه مخاطبان FENZO را به خود جلب کرده‌اند.',
      recentTitle: 'تازه‌اضافه‌شده‌ها',
      recentSubtitle: 'جدیدترین آثار اضافه‌شده و تولیدات متاخر کاتالوگ.',
      mindBendingTitle: 'آثار معمایی و ذهن‌انگیز',
      mindBendingSubtitle: 'سفر به مرزهای علمی‌تخیلی، تعلیق روان‌شناختی و پیچیدگی روایی.',
      legendarySeriesTitle: 'سریال‌های ماندگار',
      legendarySeriesSubtitle: 'مجموعه‌های اپیزودیک تحسین‌شده برای تماشای مداوم.',
      recommendedTitle: 'پیشنهادهای ویژه FENZO',
      recommendedSubtitle: 'گزیده‌ای هوشمند متناسب با کاتالوگ و سلیقه سینمایی شما.',
    },
  },
  ar: {
    brandLockup: 'مجموعات FENZO السينمائية',
    heroTitle: 'اكتشف عوالم السينما بأسلوبك الخاص',
    heroDescription:
      'من مجموعات FENZO الحصرية إلى تصنيفاتك المفضلة؛ عالم متجدد من الأفلام والمسلسلات بانتظارك.',
    exploreCollectionsCta: 'استكشاف المجموعات',
    browseGenresCta: 'تصفح التصنيفات',
    collectionsCountLabel: 'مجموعة مختارة',
    genresCountLabel: 'تصنيف سينمائي',
    titlesCountLabel: 'عمل في الدليل',
    featuredWorldsTitle: 'عوالم مختارة',
    genreSectionTitle: 'استكشاف التصنيفات',
    genreSectionSubtitle:
      'كل تصنيف يفتح بخلفيته السينمائية الخاصة وقوائمه المنسقة ومرشحاته الدقيقة.',
    genreDefaultSort: 'الترتيب المختار',
    genreMostTitlesSort: 'الأكثر أعمالاً',
    exploreAction: 'فتح المجموعة',
    spotlightKicker: 'اختيار التحرير الخاص',
    spotlightExploreCta: 'استكشف المجموعة',
    toolbarSearchPlaceholder: 'ابحث في المجموعات والتصنيفات...',
    toolbarAllTypes: 'الكل',
    toolbarMoviesType: 'أفلام',
    toolbarSeriesType: 'مسلسلات',
    toolbarSortLabel: 'الترتيب',
    toolbarSortCurated: 'الترتيب المختار',
    toolbarSortMostTitles: 'الأكثر أعمالاً',
    toolbarSortAlphabetical: 'أبجدياً',
    toolbarReset: 'إعادة ضبط',
    toolbarActiveLabel: 'فلاتر نشطة',
    toolbarEmptyTitle: 'لم يتم العثور على مجموعات مطابقة',
    toolbarEmptySubtitle: 'عدّل كلمات البحث أو نوع المحتوى لعرض المجموعات المتاحة.',
    moviesUnit: 'فيلم',
    seriesUnit: 'مسلسل',
    rowsHeadingKicker: 'رفوف دليل FENZO',
    rows: {
      hiddenGemsTitle: 'جواهر خفية',
      hiddenGemsSubtitle: 'أعمال مميزة بتقييمات مرتفعة تستحق الاكتشاف.',
      criticsTitle: 'مفضلات النقاد والمهرجانات',
      criticsSubtitle: 'أعمال متوجة بجوائز عالمية وإشادات نقدية عالية.',
      popularTitle: 'الأكثر شعبية',
      popularSubtitle: 'الأفلام والمسلسلات الأكثر رواجاً بين مشاهدي FENZO.',
      recentTitle: 'أضيف حديثاً',
      recentSubtitle: 'أحدث الإضافات والإصدارات المعاصرة في الدليل.',
      mindBendingTitle: 'أفلام الغموض والخيال العميق',
      mindBendingSubtitle: 'تجارب سينمائية تمزج بين الخيال العلمي والتشويق النفسي.',
      legendarySeriesTitle: 'مسلسلات أيقونية',
      legendarySeriesSubtitle: 'أبرز الإنتاجات الدرامية والتلفزيونية متعددة الحلقات.',
      recommendedTitle: 'توصيات FENZO المختارة',
      recommendedSubtitle: 'اختيارات منتقاة من الدليل بناءً على ذوقك وتفضيلاتك.',
    },
  },
  en: {
    brandLockup: 'FENZO COLLECTIONS',
    heroTitle: 'Discover Cinema Worlds Your Way',
    heroDescription:
      'From exclusive FENZO curations to iconic genres—a curated archive of landmark films and series awaits.',
    exploreCollectionsCta: 'Explore Collections',
    browseGenresCta: 'Browse Genres',
    collectionsCountLabel: 'Curated Collections',
    genresCountLabel: 'Genre Worlds',
    titlesCountLabel: 'Catalog Titles',
    featuredWorldsTitle: 'Featured Worlds',
    genreSectionTitle: 'Explore Genres',
    genreSectionSubtitle:
      'Every genre carries its own visual atmosphere, signature backdrop, and live catalog filters.',
    genreDefaultSort: 'Curated Order',
    genreMostTitlesSort: 'Most Titles',
    exploreAction: 'Open World',
    spotlightKicker: 'FENZO Editorial Spotlight',
    spotlightExploreCta: 'Explore Collection',
    toolbarSearchPlaceholder: 'Search collections and genres...',
    toolbarAllTypes: 'All Formats',
    toolbarMoviesType: 'Movies',
    toolbarSeriesType: 'TV Series',
    toolbarSortLabel: 'Sort',
    toolbarSortCurated: 'Curated Order',
    toolbarSortMostTitles: 'Most Titles',
    toolbarSortAlphabetical: 'Alphabetical',
    toolbarReset: 'Reset Filters',
    toolbarActiveLabel: 'Active',
    toolbarEmptyTitle: 'No matching collections or genres',
    toolbarEmptySubtitle: 'Try clearing your search or switching the format filter.',
    moviesUnit: 'Movies',
    seriesUnit: 'Series',
    rowsHeadingKicker: 'Curated Catalog Shelves',
    rows: {
      hiddenGemsTitle: 'Hidden Gems',
      hiddenGemsSubtitle: 'High-rated catalog films with quieter mainstream discovery.',
      criticsTitle: 'Critics’ Favorites',
      criticsSubtitle: 'Award-winning laureates and top-rated masterworks.',
      popularTitle: 'Most Popular',
      popularSubtitle: 'Titles drawing the highest engagement across FENZO.',
      recentTitle: 'Recently Added',
      recentSubtitle: 'Recent additions and contemporary releases in the library.',
      mindBendingTitle: 'Mind-Bending Cinema',
      mindBendingSubtitle: 'Sci-fi odysseys, psychological mysteries, and sharp thrillers.',
      legendarySeriesTitle: 'Legendary Series',
      legendarySeriesSubtitle: 'Acclaimed multi-season storytelling ready to stream.',
      recommendedTitle: 'FENZO Recommendations',
      recommendedSubtitle: 'Curated picks surfaced from the catalog for your taste.',
    },
  },
};
