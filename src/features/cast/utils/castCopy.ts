import { Language } from '../../../types/streaming';
import { FilmographyFilter, FilmographySort, PersonDepartment } from '../models/castModel';

export interface CastExplorerCopy {
  brandTitle: string;
  brandSubtitle: string;
  heroEyebrow: string;
  heroHeading: string;
  heroDescription: string;
  searchPlaceholder: string;
  clearSearch: string;
  noResultsTitle: string;
  noResultsDescription: string;
  resetFilters: string;
  suggestionsLabel: string;
  viewProfile: string;
  backToCastExplorer: string;
  backLabel: string;
  worksCountSuffix: string;
  singleWorkSuffix: string;
  departments: {
    all: string;
    Acting: string;
    Directing: string;
    Writing: string;
    Producing: string;
    Composing: string;
  };
  sections: {
    featuredActors: { title: string; subtitle: string };
    popularActors: { title: string; subtitle: string };
    famousDirectors: { title: string; subtitle: string };
    trendingPeople: { title: string; subtitle: string };
    recentlyAdded: { title: string; subtitle: string };
    mostRecognizedArtists: { title: string; subtitle: string };
    recommendedForYou: { title: string; subtitle: string };
  };
  profile: {
    addToFavorites: string;
    favorited: string;
    followArtist: string;
    following: string;
    shareProfile: string;
    shareSuccess: string;
    favoriteAddedToast: string;
    favoriteRemovedToast: string;
    followedToast: string;
    unfollowedToast: string;
    biographyTitle: string;
    careerSummaryTitle: string;
    personalInfoTitle: string;
    bornLabel: string;
    birthPlaceLabel: string;
    nationalityLabel: string;
    alternateNamesLabel: string;
    rolesLabel: string;
    worksInFenzoLabel: string;
    latestAdditionsTitle: string;
    knownForTitle: string;
    knownForSubtitle: string;
    filmographyTitle: string;
    filmographySubtitle: string;
    awardsTitle: string;
    awardsSubtitle: string;
    awardWon: string;
    awardNominated: string;
    relatedArtistsTitle: string;
    relatedArtistsSubtitle: string;
    noBiographyNote: string;
    notFoundTitle: string;
    notFoundBody: string;
    loadMore: string;
    showingCount: string;
    roleAsPrefix: string;
  };
  filmographyFilters: Record<FilmographyFilter, string>;
  filmographySorts: Record<FilmographySort, string>;
  movieDetailCredits: {
    exploreAllPeople: string;
    leadCast: string;
    supportingCast: string;
    director: string;
    writer: string;
    producer: string;
    composer: string;
  };
  stats: {
    artistsCount: string;
    filmsAndSeries: string;
    favoritesCount: string;
  };
}

export const CAST_EXPLORER_COPY: Record<Language, CastExplorerCopy> = {
  en: {
    brandTitle: 'FENZO Cast Explorer',
    brandSubtitle: 'Cinematic People Discovery',
    heroEyebrow: 'Artists · Filmmakers · Composers',
    heroHeading: 'Discover the Visionaries Behind Every Frame',
    heroDescription:
      'Explore actors, directors, writers, producers, and composers across FENZO’s cinema archive with complete filmographies and verified honors.',
    searchPlaceholder: 'Search actors, directors, composers, or films...',
    clearSearch: 'Clear search',
    noResultsTitle: 'No matching artists found',
    noResultsDescription:
      'Try another name, remove a profession filter, or search in English, Persian, or Arabic.',
    resetFilters: 'Reset filters',
    suggestionsLabel: 'Suggested artists',
    viewProfile: 'View Profile',
    backToCastExplorer: 'Cast Explorer',
    backLabel: 'Back',
    worksCountSuffix: 'titles in FENZO',
    singleWorkSuffix: 'title in FENZO',
    departments: {
      all: 'All Professions',
      Acting: 'Actors',
      Directing: 'Directors',
      Writing: 'Writers',
      Producing: 'Producers',
      Composing: 'Composers',
    },
    sections: {
      featuredActors: {
        title: 'Featured Actors',
        subtitle: 'Standout screen performances anchoring flagship premieres.',
      },
      popularActors: {
        title: 'Popular Actors',
        subtitle: 'Most watched performers across FENZO’s international, Iranian, and Arab cinema.',
      },
      famousDirectors: {
        title: 'Famous Directors',
        subtitle: 'Auteurs shaping visual language, tension, and modern cinema.',
      },
      trendingPeople: {
        title: 'Trending People',
        subtitle: 'Artists surging in audience discovery and soundtrack plays right now.',
      },
      recentlyAdded: {
        title: 'Recently Added',
        subtitle: 'Newer talent spotlights and latest season creators.',
      },
      mostRecognizedArtists: {
        title: 'Most Recognized Artists',
        subtitle: 'Academy Award, Cannes, Berlinale, BAFTA, and Emmy laureates.',
      },
      recommendedForYou: {
        title: 'Recommended For You',
        subtitle: 'Tailored to your watchlist, playback history, and favorite artists.',
      },
    },
    profile: {
      addToFavorites: 'Add to Favorites',
      favorited: 'In Favorites',
      followArtist: 'Follow',
      following: 'Following',
      shareProfile: 'Share Profile',
      shareSuccess: 'Profile link copied to clipboard',
      favoriteAddedToast: 'Added to your favorite artists',
      favoriteRemovedToast: 'Removed from favorite artists',
      followedToast: 'Now following artist updates',
      unfollowedToast: 'Unfollowed artist',
      biographyTitle: 'Biography',
      careerSummaryTitle: 'Career & Craft',
      personalInfoTitle: 'Personal Information',
      bornLabel: 'Born',
      birthPlaceLabel: 'Birthplace',
      nationalityLabel: 'Nationality',
      alternateNamesLabel: 'Also Known As',
      rolesLabel: 'Primary Disciplines',
      worksInFenzoLabel: 'FENZO Filmography',
      latestAdditionsTitle: 'Latest Additions in FENZO',
      knownForTitle: 'Known For',
      knownForSubtitle: 'Signature works defining their artistic legacy.',
      filmographyTitle: 'Complete Filmography',
      filmographySubtitle: 'Every credited work available to stream on FENZO.',
      awardsTitle: 'Awards & Achievements',
      awardsSubtitle: 'Verified honors across major international academies and festivals.',
      awardWon: 'Winner',
      awardNominated: 'Nominee',
      relatedArtistsTitle: 'Collaborators & Related Artists',
      relatedArtistsSubtitle: 'Frequent creative partners and peers across FENZO.',
      noBiographyNote: 'Verified career overview curated from FENZO credits.',
      notFoundTitle: 'Artist Profile Not Found',
      notFoundBody: 'This person could not be matched in the FENZO Cast Explorer archive.',
      loadMore: 'Load More Credits',
      showingCount: 'Showing',
      roleAsPrefix: 'as',
    },
    filmographyFilters: {
      all: 'All',
      movies: 'Movies',
      series: 'TV Series',
      acting: 'Acting',
      directing: 'Directing',
      writing: 'Writing',
      producing: 'Producing',
      composing: 'Music',
    },
    filmographySorts: {
      latest: 'Latest',
      oldest: 'Oldest',
      'highest-rated': 'Highest Rated',
      'most-popular': 'Most Popular',
    },
    movieDetailCredits: {
      exploreAllPeople: 'Open Cast Explorer',
      leadCast: 'Lead Cast',
      supportingCast: 'Supporting Cast',
      director: 'Director',
      writer: 'Writer',
      producer: 'Producer',
      composer: 'Composer',
    },
    stats: {
      artistsCount: 'Artists Indexed',
      filmsAndSeries: 'Catalog Titles',
      favoritesCount: 'Your Favorites',
    },
  },
  fa: {
    brandTitle: 'کشف عوامل سینما | FENZO',
    brandSubtitle: 'سیستم حرفه‌ای معرفی بازیگران و عوامل',
    heroEyebrow: 'بازیگران · کارگردان‌ها · نویسندگان · آهنگ‌سازان',
    heroHeading: 'کشف چهره‌های ماندگار پشت هر قاب سینمایی',
    heroDescription:
      'بازیگران، کارگردان‌ها، نویسندگان، تهیه‌کنندگان و آهنگ‌سازان آثار سینمایی و سریال‌های FENZO را با کارنامه کامل و جوایز معتبر بشناسید.',
    searchPlaceholder: 'جستجوی بازیگر، کارگردان، آهنگ‌ساز یا نام فیلم...',
    clearSearch: 'پاک کردن جستجو',
    noResultsTitle: 'هنرمند متناسبی پیدا نشد',
    noResultsDescription:
      'عبارت دیگری را امتحان کنید یا فیلتر تخصص را تغییر دهید.',
    resetFilters: 'بازنشانی فیلترها',
    suggestionsLabel: 'پیشنهادهای فوری',
    viewProfile: 'مشاهده پروفایل',
    backToCastExplorer: 'بازگشت به Cast Explorer',
    backLabel: 'بازگشت',
    worksCountSuffix: 'اثر در FENZO',
    singleWorkSuffix: 'اثر در FENZO',
    departments: {
      all: 'همه تخصص‌ها',
      Acting: 'بازیگران',
      Directing: 'کارگردان‌ها',
      Writing: 'نویسندگان',
      Producing: 'تهیه‌کنندگان',
      Composing: 'آهنگ‌سازان',
    },
    sections: {
      featuredActors: {
        title: 'بازیگران برجسته',
        subtitle: 'نقش‌آفرینی‌های درخشان در آثار شاخص و اکران‌های ویژه FENZO.',
      },
      popularActors: {
        title: 'بازیگران محبوب',
        subtitle: 'پرطرفدارترین بازیگران در سینمای جهان، ایران و جهان عرب.',
      },
      famousDirectors: {
        title: 'کارگردان‌های سرشناس',
        subtitle: 'مؤلفان بزرگ سینما و خالقان زبان بصری ماندگار.',
      },
      trendingPeople: {
        title: 'چهره‌های ترند امروز',
        subtitle: 'هنرمندانی که این روزها بیشترین جستجو و توجه مخاطبان را دارند.',
      },
      recentlyAdded: {
        title: 'تازه‌اضافه‌شده‌ها',
        subtitle: 'جدیدترین چهره‌ها و عوامل فصل‌های تازه اضافه‌شده به FENZO.',
      },
      mostRecognizedArtists: {
        title: 'پرافتخارترین هنرمندان',
        subtitle: 'برندگان و نامزدهای معتبرترین جوایز جهانی از اسکار تا کن و برلین.',
      },
      recommendedForYou: {
        title: 'پیشنهاد اختصاصی برای شما',
        subtitle: 'برگزیده بر اساس تاریخچه تماشا، فهرست علاقه و هنرمندان محبوب شما.',
      },
    },
    profile: {
      addToFavorites: 'افزودن به علاقه‌مندی‌ها',
      favorited: 'در علاقه‌مندی‌ها',
      followArtist: 'دنبال کردن',
      following: 'دنبال می‌کنید',
      shareProfile: 'اشتراک‌گذاری پروفایل',
      shareSuccess: 'لینک پروفایل کپی شد',
      favoriteAddedToast: 'به هنرمندان موردعلاقه شما اضافه شد',
      favoriteRemovedToast: 'از هنرمندان موردعلاقه حذف شد',
      followedToast: 'این هنرمند را دنبال می‌کنید',
      unfollowedToast: 'دنبال کردن لغو شد',
      biographyTitle: 'بیوگرافی',
      careerSummaryTitle: 'مسیر حرفه‌ای و سبک هنری',
      personalInfoTitle: 'اطلاعات فردی و حرفه‌ای',
      bornLabel: 'تاریخ تولد',
      birthPlaceLabel: 'محل تولد',
      nationalityLabel: 'ملیت',
      alternateNamesLabel: 'نام‌های دیگر',
      rolesLabel: 'حوزه‌های فعالیت',
      worksInFenzoLabel: 'آثار ثبت‌شده در FENZO',
      latestAdditionsTitle: 'جدیدترین آثار اضافه‌شده',
      knownForTitle: 'آثار شاخص و ماندگار',
      knownForSubtitle: 'برجسته‌ترین فیلم‌ها و سریال‌هایی که هویت هنری این چهره را ساخته‌اند.',
      filmographyTitle: 'کارنامه کامل در FENZO',
      filmographySubtitle: 'تمامی آثار مرتبط موجود برای تماشا با جزئیات نقش.',
      awardsTitle: 'جوایز و افتخارات معتبر',
      awardsSubtitle: 'افتخارات رسمی ثبت‌شده در جشنواره‌ها و آکادمی‌های سینمایی.',
      awardWon: 'برنده',
      awardNominated: 'نامزد',
      relatedArtistsTitle: 'همکاران و هنرمندان مرتبط',
      relatedArtistsSubtitle: 'همکاران خلاق و چهره‌های نزدیک در آثار مشترک FENZO.',
      noBiographyNote: 'مرور حرفه‌ای بر اساس اطلاعات رسمی و آثار ثبت‌شده در FENZO.',
      notFoundTitle: 'پروفایل هنرمند یافت نشد',
      notFoundBody: 'اطلاعات این هنرمند در آرشیو Cast Explorer موجود نیست.',
      loadMore: 'نمایش آثار بیشتر',
      showingCount: 'نمایش',
      roleAsPrefix: 'در نقش',
    },
    filmographyFilters: {
      all: 'همه',
      movies: 'فیلم‌ها',
      series: 'سریال‌ها',
      acting: 'بازیگری',
      directing: 'کارگردانی',
      writing: 'نویسندگی',
      producing: 'تهیه‌کنندگی',
      composing: 'موسیقی متن',
    },
    filmographySorts: {
      latest: 'جدیدترین',
      oldest: 'قدیمی‌ترین',
      'highest-rated': 'بالاترین امتیاز',
      'most-popular': 'محبوب‌ترین',
    },
    movieDetailCredits: {
      exploreAllPeople: 'ورود به Cast Explorer',
      leadCast: 'بازیگران اصلی',
      supportingCast: 'بازیگران مکمل',
      director: 'کارگردان',
      writer: 'نویسنده',
      producer: 'تهیه‌کننده',
      composer: 'آهنگ‌ساز',
    },
    stats: {
      artistsCount: 'هنرمند ثبت‌شده',
      filmsAndSeries: 'فیلم و سریال',
      favoritesCount: 'علاقه‌مندی‌های شما',
    },
  },
  ar: {
    brandTitle: 'مستكشف النجوم | FENZO',
    brandSubtitle: 'اكتشاف صناع السينما والنجوم',
    heroEyebrow: 'ممثلون · مخرجون · كتّاب · مؤلفون موسيقيون',
    heroHeading: 'اكتشف المبدعين خلف كل مشهد سينمائي',
    heroDescription:
      'استعرض الممثلين والمخرجين والكتّاب والمنتجين والمؤلفين الموسيقيين في أرشيف FENZO مع السجل السينمائي الكامل والجوائز الموثقة.',
    searchPlaceholder: 'ابحث عن ممثل أو مخرج أو مؤلف موسيقي أو فيلم...',
    clearSearch: 'مسح البحث',
    noResultsTitle: 'لم يتم العثور على نتائج مطابقة',
    noResultsDescription: 'جرّب اسماً آخر أو قم بتغيير فلتر التخصص.',
    resetFilters: 'إعادة ضبط الفلاتر',
    suggestionsLabel: 'اقتراحات فورية',
    viewProfile: 'عرض الملف الشخصي',
    backToCastExplorer: 'مستكشف النجوم',
    backLabel: 'رجوع',
    worksCountSuffix: 'أعمال في FENZO',
    singleWorkSuffix: 'عمل في FENZO',
    departments: {
      all: 'جميع التخصصات',
      Acting: 'الممثلون',
      Directing: 'المخرجون',
      Writing: 'الكتّاب',
      Producing: 'المنتجون',
      Composing: 'المؤلفون الموسيقيون',
    },
    sections: {
      featuredActors: {
        title: 'ممثلون مميزون',
        subtitle: 'أداء استثنائي يتصدر أبرز العروض الحصرية على FENZO.',
      },
      popularActors: {
        title: 'الممثلون الأكثر شعبية',
        subtitle: 'أكثر النجوم مشاهدة في السينما العالمية والعربية والإيرانية.',
      },
      famousDirectors: {
        title: 'مخرجون عالميون',
        subtitle: 'رؤى إخراجية صنعت تاريخ السينما الحديثة.',
      },
      trendingPeople: {
        title: 'الأكثر تداولاً اليوم',
        subtitle: 'فنانون يتصدرون اهتمام الجمهور وعمليات البحث حالياً.',
      },
      recentlyAdded: {
        title: 'المضافون حديثاً',
        subtitle: 'أحدث المواهب وصناع المواسم الجديدة في المنصة.',
      },
      mostRecognizedArtists: {
        title: 'الأكثر تتويجاً بالجوائز',
        subtitle: 'فائزون ومرشحون للأوسكار والسعفة الذهبية والدب الذهبي والإيمي.',
      },
      recommendedForYou: {
        title: 'موصى به لك',
        subtitle: 'اختيارات مبنية على قائمة مشاهداتك وتفضيلاتك الشخصية.',
      },
    },
    profile: {
      addToFavorites: 'إضافة للمفضلة',
      favorited: 'في المفضلة',
      followArtist: 'متابعة',
      following: 'متابَع',
      shareProfile: 'مشاركة الملف',
      shareSuccess: 'تم نسخ رابط الملف الشخصي',
      favoriteAddedToast: 'تمت الإضافة إلى قائمة الفنانين المفضلين',
      favoriteRemovedToast: 'تمت الإزالة من المفضلة',
      followedToast: 'تتابع الآن تحديثات هذا الفنان',
      unfollowedToast: 'تم إلغاء المتابعة',
      biographyTitle: 'السيرة الذاتية',
      careerSummaryTitle: 'المسيرة الفنية والأسلوب',
      personalInfoTitle: 'المعلومات الشخصية والمهنية',
      bornLabel: 'تاريخ الميلاد',
      birthPlaceLabel: 'مكان الميلاد',
      nationalityLabel: 'الجنسية',
      alternateNamesLabel: 'أسماء أخرى',
      rolesLabel: 'التخصصات الرئيسية',
      worksInFenzoLabel: 'الأعمال المسجلة في FENZO',
      latestAdditionsTitle: 'أحدث الإضافات في FENZO',
      knownForTitle: 'أبرز الأعمال',
      knownForSubtitle: 'الأفلام والمسلسلات التي شكّلت بصمته الفنية.',
      filmographyTitle: 'السجل السينمائي الكامل',
      filmographySubtitle: 'جميع الأعمال المعتمدة المتاحة للمشاهدة على FENZO.',
      awardsTitle: 'الجوائز والإنجازات',
      awardsSubtitle: 'تقديرات موثقة في أبرز الأكاديميات والمهرجانات الدولية.',
      awardWon: 'فائز',
      awardNominated: 'مرشح',
      relatedArtistsTitle: 'شركاء الإبداع وفنانون مشابهون',
      relatedArtistsSubtitle: 'مبدعون تشاركوا معهم أبرز الإنتاجات في FENZO.',
      noBiographyNote: 'ملخص مسيرة موثق من أرشيف FENZO.',
      notFoundTitle: 'لم يتم العثور على الملف الشخصي',
      notFoundBody: 'هذا الفنان غير متوفر في قاعدة بيانات FENZO الحالية.',
      loadMore: 'عرض المزيد من الأعمال',
      showingCount: 'عرض',
      roleAsPrefix: 'بدور',
    },
    filmographyFilters: {
      all: 'الكل',
      movies: 'أفلام',
      series: 'مسلسلات',
      acting: 'تمثيل',
      directing: 'إخراج',
      writing: 'كتابة',
      producing: 'إنتاج',
      composing: 'موسيقى تصويرية',
    },
    filmographySorts: {
      latest: 'الأحدث',
      oldest: 'الأقدم',
      'highest-rated': 'الأعلى تقييماً',
      'most-popular': 'الأكثر شعبية',
    },
    movieDetailCredits: {
      exploreAllPeople: 'استكشاف جميع النجوم',
      leadCast: 'البطولة الرئيسية',
      supportingCast: 'طاقم التمثيل المساند',
      director: 'المخرج',
      writer: 'الكاتب',
      producer: 'المنتج',
      composer: 'المؤلف الموسيقي',
    },
    stats: {
      artistsCount: 'فنان موثق',
      filmsAndSeries: 'عمل في الكتالوج',
      favoritesCount: 'المفضلون لديك',
    },
  },
};

export function getDepartmentLabel(department: PersonDepartment | string, language: Language): string {
  const map: Record<string, Record<Language, string>> = {
    Acting: { en: 'Actor', fa: 'بازیگر', ar: 'ممثل / ممثلة' },
    Directing: { en: 'Director', fa: 'کارگردان', ar: 'مخرج' },
    Writing: { en: 'Writer', fa: 'نویسنده', ar: 'كاتب' },
    Producing: { en: 'Producer', fa: 'تهیه‌کننده', ar: 'منتج' },
    Composing: { en: 'Composer', fa: 'آهنگ‌ساز', ar: 'مؤلف موسيقي' },
    Composer: { en: 'Composer', fa: 'آهنگ‌ساز', ar: 'مؤلف موسيقي' },
  };
  return map[department]?.[language] || department;
}
