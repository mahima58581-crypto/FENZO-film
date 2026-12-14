import { Language } from '../../../types/streaming';

export interface SoundtrackCopySet {
  brandLockup: string;
  pageTitle: string;
  subtitle: string;
  heroNowPlayingLabel: string;
  heroListenFeaturedCta: string;
  heroExploreAlbumsCta: string;
  featuredHeading: string;
  featuredSubtitle: string;
  exclusiveHeading: string;
  exclusiveSubtitle: string;
  exclusiveEyebrow: string;
  popularHeading: string;
  mostPlayedHeading: string;
  latestHeading: string;
  iconicHeading: string;
  legendaryScoresHeading: string;
  tvScoresHeading: string;
  moodCollectionsHeading: string;
  moodCollectionsSubtitle: string;
  composerHeading: string;
  composerSubtitle: string;
  viewComposerProfile: string;
  filterByComposer: string;
  albumsCountLabel: string;
  famousWorksLabel: string;
  searchPlaceholder: string;
  allGenres: string;
  allComposers: string;
  allMediaTypes: string;
  moviesOnly: string;
  seriesOnly: string;
  allYears: string;
  sortLabel: string;
  sortFeatured: string;
  sortNewest: string;
  sortOldest: string;
  sortTracks: string;
  sortDuration: string;
  resetFilters: string;
  activeResultsLabel: string;
  tracksHeading: string;
  duration: string;
  tracksCount: string;
  composerLabel: string;
  movieLabel: string;
  releaseYear: string;
  genreLabel: string;
  playTrack: string;
  pauseTrack: string;
  resumeTrack: string;
  playAlbum: string;
  saveAlbum: string;
  savedAlbum: string;
  viewMovie: string;
  relatedHeading: string;
  backToSoundtracks: string;
  shareAlbum: string;
  linkCopied: string;
  noResults: string;
  noResultsDesc: string;
  recentlyPlayed: string;
  queueTitle: string;
  shuffleLabel: string;
  repeatOffLabel: string;
  repeatAllLabel: string;
  repeatOneLabel: string;
  muteLabel: string;
  unmuteLabel: string;
  audioUnavailableTitle: string;
  audioUnavailableHint: string;
  legalStreamingNotice: string;
  moodTabs: {
    'action-adventure': string;
    'drama-emotional': string;
    'sci-fi': string;
    'mystery-thriller': string;
  };
  genres: {
    orchestral: string;
    electronic: string;
    ambient: string;
    'persian-traditional': string;
    'cinematic-score': string;
    'jazz-noir': string;
    synthwave: string;
  };
}

export const SOUNDTRACKS_COPY: Record<Language, SoundtrackCopySet> = {
  fa: {
    brandLockup: 'FENZO SOUNDTRACKS',
    pageTitle: 'موسیقی متن فیلم‌ها',
    subtitle: 'دنیای موسیقی سینما و تلویزیون را کشف کن؛ از قطعات ماندگار تا شاهکارهای موسیقی متن.',
    heroNowPlayingLabel: 'در حال پخش در سالن صدا',
    heroListenFeaturedCta: 'شنیدن قطعه برگزیده',
    heroExploreAlbumsCta: 'مرور آلبوم‌ها',
    featuredHeading: 'آلبوم‌های شاخص و برگزیده',
    featuredSubtitle: 'منتخب شاهکارهای شنیداری سینمای جهان با کیفیت استودیویی',
    exclusiveHeading: 'نمایش اختصاصی آلبوم',
    exclusiveSubtitle: 'چیدمان ویژه برای تجربه‌های شنیداری متمایز در سینمای معاصر',
    exclusiveEyebrow: 'انتخاب ویژه سردبیر صدا',
    popularHeading: 'محبوب‌ترین موسیقی‌های متن',
    mostPlayedHeading: 'پربازدیدترین و شنیده‌شده‌ترین آثار',
    latestHeading: 'تازه‌ترین آثار اضافه‌شده',
    iconicHeading: 'ماندگارترین اسکورهای تاریخ سینما',
    legendaryScoresHeading: 'موسیقی متن فیلم‌های ماندگار',
    tvScoresHeading: 'موسیقی متن سریال‌های شاخص',
    moodCollectionsHeading: 'کشف بر اساس حال‌وهوا و ژانر سینما',
    moodCollectionsSubtitle: 'آلبوم‌های مرتبط با فیلم‌ها و سریال‌های هم‌ژانر در کاتالوگ FENZO',
    composerHeading: 'کانون توجه آهنگ‌سازان',
    composerSubtitle: 'با خالقان اصلی جهان‌های صوتی فیلم‌ها و سریال‌های FENZO آشنا شوید',
    viewComposerProfile: 'مشاهده پروفایل',
    filterByComposer: 'نمایش آثار',
    albumsCountLabel: 'آلبوم ثبت‌شده',
    famousWorksLabel: 'آثار شاخص',
    searchPlaceholder: 'جست‌وجو بر اساس فیلم، سریال، آلبوم یا آهنگ‌ساز...',
    allGenres: 'همه ژانرها',
    allComposers: 'همه آهنگ‌سازان',
    allMediaTypes: 'فیلم و سریال',
    moviesOnly: 'فقط فیلم‌ها',
    seriesOnly: 'فقط سریال‌ها',
    allYears: 'همه سال‌ها',
    sortLabel: 'مرتب‌سازی',
    sortFeatured: 'پیشنهاد ویژه',
    sortNewest: 'جدیدترین انتشار',
    sortOldest: 'قدیمی‌ترین',
    sortTracks: 'بیشترین تعداد قطعه',
    sortDuration: 'طولانی‌ترین آلبوم',
    resetFilters: 'پاک کردن فیلترها',
    activeResultsLabel: 'نتایج یافت‌شده',
    tracksHeading: 'فهرست قطعات آلبوم',
    duration: 'مدت زمان',
    tracksCount: 'قطعه',
    composerLabel: 'آهنگ‌ساز',
    movieLabel: 'اثر مرتبط',
    releaseYear: 'سال انتشار',
    genreLabel: 'ژانر موسیقی',
    playTrack: 'پخش قطعه',
    pauseTrack: 'توقف پخش',
    resumeTrack: 'ادامه پخش',
    playAlbum: 'پخش آلبوم',
    saveAlbum: 'ذخیره در فهرست',
    savedAlbum: 'ذخیره‌شده در فهرست',
    viewMovie: 'مشاهده فیلم یا سریال',
    relatedHeading: 'موسیقی‌های متن مرتبط',
    backToSoundtracks: 'بازگشت به موسیقی متن‌ها',
    shareAlbum: 'اشتراک‌گذاری آلبوم',
    linkCopied: 'لینک آلبوم کپی شد',
    noResults: 'هیچ موسیقی متنی با این فیلترها پیدا نشد',
    noResultsDesc: 'عبارت جست‌وجو، آهنگ‌ساز یا سال انتشار را تغییر دهید تا آثار بیشتری نمایش داده شود.',
    recentlyPlayed: 'اخیراً پخش‌شده',
    queueTitle: 'صف پخش آلبوم',
    shuffleLabel: 'پخش تصادفی',
    repeatOffLabel: 'تکرار خاموش',
    repeatAllLabel: 'تکرار آلبوم',
    repeatOneLabel: 'تکرار قطعه',
    muteLabel: 'بی‌صدا',
    unmuteLabel: 'صدادار',
    audioUnavailableTitle: 'پیش‌نمایش صوتی در دسترس نیست',
    audioUnavailableHint: 'این قطعه فاقد منبع صوتی مستقیم است یا در حال حاضر قابل پخش نیست.',
    legalStreamingNotice: 'پخش صوتی با رعایت حقوق نشر از طریق منابع مجاز و پیش‌نمایش‌های معتبر انجام می‌شود.',
    moodTabs: {
      'action-adventure': 'اکشن و ماجراجویی',
      'drama-emotional': 'درام و احساسی',
      'sci-fi': 'علمی‌تخیلی',
      'mystery-thriller': 'معمایی و دلهره‌آور',
    },
    genres: {
      orchestral: 'ارکسترال و سمفونیک',
      electronic: 'الکترونیک',
      ambient: 'امبینت و فضایی',
      'persian-traditional': 'موسیقی فیلم ایرانی',
      'cinematic-score': 'اسکور سینمایی',
      'jazz-noir': 'جاز و نوآر',
      synthwave: 'سینث‌ویو',
    },
  },
  ar: {
    brandLockup: 'FENZO SOUNDTRACKS',
    pageTitle: 'موسيقى الأفلام التصويرية',
    subtitle: 'اكتشف عالم موسيقى السينما والتلفزيون؛ من المقطوعات الخالدة إلى روائع الموسيقى التصويرية.',
    heroNowPlayingLabel: 'قيد التشغيل الآن',
    heroListenFeaturedCta: 'استمع للمختارات',
    heroExploreAlbumsCta: 'استكشف الألبومات',
    featuredHeading: 'ألبومات موسيقية بارزة',
    featuredSubtitle: 'مختارات صوتية رفيعة المستوى لأضخم الإنتاجات السينمائية',
    exclusiveHeading: 'عرض الألبوم الحصري',
    exclusiveSubtitle: 'تنسيق تحريري خاص لأبرز التجارب الموسيقية في السينما الحديثة',
    exclusiveEyebrow: 'اختيار الصوت المميز',
    popularHeading: 'الألبومات الأكثر شهرة',
    mostPlayedHeading: 'الأكثر استماعاً وتداولاً',
    latestHeading: 'المضافة حديثاً',
    iconicHeading: 'أعظم المقطوعات التصويرية',
    legendaryScoresHeading: 'روائع موسيقى الأفلام',
    tvScoresHeading: 'موسيقى المسلسلات المميزة',
    moodCollectionsHeading: 'استكشف حسب الأجواء والتصنيف',
    moodCollectionsSubtitle: 'ألبومات مرتبطة بأفلام ومسلسلات مختارة من مكتبة FENZO',
    composerHeading: 'أضواء على المؤلفين الموسيقيين',
    composerSubtitle: 'تعرّف على المبدعين وراء العوالم السمعية لأعمال FENZO',
    viewComposerProfile: 'عرض الملف الشخصي',
    filterByComposer: 'تصفية الأعمال',
    albumsCountLabel: 'ألبومات متاحة',
    famousWorksLabel: 'أبرز الأعمال',
    searchPlaceholder: 'ابحث بالفيلم، المسلسل، الألبوم أو المؤلف...',
    allGenres: 'كل التصنيفات',
    allComposers: 'كل المؤلفين',
    allMediaTypes: 'الأفلام والمسلسلات',
    moviesOnly: 'الأفلام فقط',
    seriesOnly: 'المسلسلات فقط',
    allYears: 'كل السنوات',
    sortLabel: 'الترتيب',
    sortFeatured: 'المميزة أولاً',
    sortNewest: 'الأحدث إصداراً',
    sortOldest: 'الأقدم',
    sortTracks: 'الأكثر مقاطع',
    sortDuration: 'الأطول مدة',
    resetFilters: 'إعادة ضبط الفلاتر',
    activeResultsLabel: 'النتائج المطابقة',
    tracksHeading: 'قائمة مقاطع الألبوم',
    duration: 'المدة',
    tracksCount: 'مقطع',
    composerLabel: 'المؤلف',
    movieLabel: 'العمل المرتبط',
    releaseYear: 'سنة الإصدار',
    genreLabel: 'النوع الموسيقي',
    playTrack: 'تشغيل المقطع',
    pauseTrack: 'إيقاف مؤقت',
    resumeTrack: 'استئناف',
    playAlbum: 'تشغيل الألبوم',
    saveAlbum: 'حفظ في القائمة',
    savedAlbum: 'محفوظ في القائمة',
    viewMovie: 'عرض العمل السينمائي',
    relatedHeading: 'ألبومات موسيقية مشابهة',
    backToSoundtracks: 'العودة إلى الموسيقى التصويرية',
    shareAlbum: 'مشاركة الألبوم',
    linkCopied: 'تم نسخ رابط الألبوم',
    noResults: 'لم يتم العثور على موسيقى تصويرية مطابقة',
    noResultsDesc: 'جرّب تغيير كلمة البحث أو الفلاتر لإظهار نتائج أخرى.',
    recentlyPlayed: 'تم تشغيله مؤخراً',
    queueTitle: 'قائمة التشغيل',
    shuffleLabel: 'تشغيل عشوائي',
    repeatOffLabel: 'بدون تكرار',
    repeatAllLabel: 'تكرار الألبوم',
    repeatOneLabel: 'تكرار المقطع',
    muteLabel: 'كتم الصوت',
    unmuteLabel: 'إلغاء الكتم',
    audioUnavailableTitle: 'المعاينة الصوتية غير متاحة',
    audioUnavailableHint: 'هذا المقطع لا يتضمن مصدراً صوتياً مباشراً في الوقت الحالي.',
    legalStreamingNotice: 'تعتمد المعاينات الصوتية على مصادر مرخصة ومتوافقة مع حقوق النشر.',
    moodTabs: {
      'action-adventure': 'أكشن ومغامرة',
      'drama-emotional': 'دراما وعاطفة',
      'sci-fi': 'خيال علمي',
      'mystery-thriller': 'غموض وإثارة',
    },
    genres: {
      orchestral: 'أوركسترالي',
      electronic: 'إلكتروني',
      ambient: 'محيطي / هادئ',
      'persian-traditional': 'موسيقى إيرانية',
      'cinematic-score': 'موسيقى سينمائية',
      'jazz-noir': 'جاز نوير',
      synthwave: 'سينث ويف',
    },
  },
  en: {
    brandLockup: 'FENZO SOUNDTRACKS',
    pageTitle: 'Cinema & Series Soundtracks',
    subtitle: 'Discover the sonic architecture of film and television — from unforgettable themes to orchestral masterpieces.',
    heroNowPlayingLabel: 'Now Playing in Studio',
    heroListenFeaturedCta: 'Listen to Featured Score',
    heroExploreAlbumsCta: 'Explore Albums',
    featuredHeading: 'Featured Soundtracks',
    featuredSubtitle: 'Curated flagship scores from modern and timeless cinema',
    exclusiveHeading: 'Exclusive Album Showcase',
    exclusiveSubtitle: 'An editorial spotlight on landmark film and television compositions',
    exclusiveEyebrow: 'Curated Audio Edition',
    popularHeading: 'Popular Soundtracks',
    mostPlayedHeading: 'Most Played Scores',
    latestHeading: 'Recently Added',
    iconicHeading: 'Most Iconic Scores',
    legendaryScoresHeading: 'Legendary Film Scores',
    tvScoresHeading: 'TV Series Soundtracks',
    moodCollectionsHeading: 'Explore by Cinematic Mood',
    moodCollectionsSubtitle: 'Score albums matched directly to film & series genres in FENZO',
    composerHeading: 'Composer Spotlight',
    composerSubtitle: 'Meet the composers shaping the emotional pulse of FENZO titles',
    viewComposerProfile: 'View Profile',
    filterByComposer: 'Filter Scores',
    albumsCountLabel: 'Soundtracks',
    famousWorksLabel: 'Notable Works',
    searchPlaceholder: 'Search by movie, series, album, or composer...',
    allGenres: 'All Genres',
    allComposers: 'All Composers',
    allMediaTypes: 'Movies & Series',
    moviesOnly: 'Movies Only',
    seriesOnly: 'Series Only',
    allYears: 'All Years',
    sortLabel: 'Sort',
    sortFeatured: 'Featured',
    sortNewest: 'Newest Year',
    sortOldest: 'Classic First',
    sortTracks: 'Most Tracks',
    sortDuration: 'Longest Duration',
    resetFilters: 'Reset Filters',
    activeResultsLabel: 'Matching Soundtracks',
    tracksHeading: 'Album Tracklist',
    duration: 'Duration',
    tracksCount: 'tracks',
    composerLabel: 'Composer',
    movieLabel: 'Associated Title',
    releaseYear: 'Release Year',
    genreLabel: 'Musical Genre',
    playTrack: 'Play Track',
    pauseTrack: 'Pause',
    resumeTrack: 'Resume',
    playAlbum: 'Play Album',
    saveAlbum: 'Save to Watchlist',
    savedAlbum: 'Saved in Watchlist',
    viewMovie: 'Open Associated Title',
    relatedHeading: 'Related Soundtracks',
    backToSoundtracks: 'Back to Soundtracks',
    shareAlbum: 'Share Album',
    linkCopied: 'Album link copied',
    noResults: 'No soundtracks match your current filters',
    noResultsDesc: 'Try another title keyword, composer, or release year to browse the collection.',
    recentlyPlayed: 'Recently Played',
    queueTitle: 'Album Queue',
    shuffleLabel: 'Shuffle',
    repeatOffLabel: 'Repeat Off',
    repeatAllLabel: 'Repeat Album',
    repeatOneLabel: 'Repeat Track',
    muteLabel: 'Mute',
    unmuteLabel: 'Unmute',
    audioUnavailableTitle: 'Audio Preview Unavailable',
    audioUnavailableHint: 'This track does not carry a playable direct audio source at this time.',
    legalStreamingNotice: 'Audio streaming uses licensed and authorized preview sources in compliance with rights holders.',
    moodTabs: {
      'action-adventure': 'Action & Adventure',
      'drama-emotional': 'Drama & Emotional',
      'sci-fi': 'Science Fiction',
      'mystery-thriller': 'Mystery & Thriller',
    },
    genres: {
      orchestral: 'Orchestral',
      electronic: 'Electronic',
      ambient: 'Ambient',
      'persian-traditional': 'Iranian Film Score',
      'cinematic-score': 'Cinematic Score',
      'jazz-noir': 'Jazz Noir',
      synthwave: 'Synthwave',
    },
  },
};
