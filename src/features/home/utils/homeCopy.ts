import { Language } from '../../../types/streaming';

export interface HomeSectionCopy {
  continueTitle: string;
  continueSubtitle: string;
  continueAction: string;
  removeHistoryLabel: string;
  remainingSuffix: string;
  watchedLabel: string;
  personalizedTitle: string;
  personalizedSubtitle: string;
  generalDiscoveryTitle: string;
  generalDiscoverySubtitle: string;
  openDiscoveryCta: string;
  trendingTitle: string;
  trendingSubtitle: string;
  trendingMoviesTitle: string;
  trendingMoviesSubtitle: string;
  trendingSeriesTitle: string;
  trendingSeriesSubtitle: string;
  classicMoviesTitle: string;
  classicMoviesSubtitle: string;
  newReleasesTitle: string;
  newReleasesSubtitle: string;
  newLabel: string;
  originalsKicker: string;
  originalsTitle: string;
  originalsSubtitle: string;
  watchAction: string;
  detailsAction: string;
  addWatchlist: string;
  inWatchlist: string;
  popularMoviesTitle: string;
  popularMoviesSubtitle: string;
  viewAllMovies: string;
  popularSeriesTitle: string;
  popularSeriesSubtitle: string;
  viewAllSeries: string;
  becauseWatchedTitle: string;
  becauseWatchedPrefix: string;
  becauseWatchedSignalGenre: string;
  becauseWatchedSignalDirector: string;
  genresTitle: string;
  genresSubtitle: string;
  exploreGenresAction: string;
  titlesUnit: string;
  topRatedTitle: string;
  topRatedSubtitle: string;
  hiddenGemsTitle: string;
  hiddenGemsSubtitle: string;
  hiddenGemsNote: string;
  upcomingTitle: string;
  upcomingSubtitle: string;
  upcomingViewCalendar: string;
  remindMe: string;
  reminderSet: string;
  todayLabel: string;
  castTitle: string;
  castSubtitle: string;
  castExploreAll: string;
  viewProfile: string;
  worksUnit: string;
  collectionsTitle: string;
  collectionsSubtitle: string;
  collectionsExploreAll: string;
  openCollection: string;
  movieLabel: string;
  seriesLabel: string;
}

export const HOME_REDESIGN_COPY: Record<Language, HomeSectionCopy> = {
  fa: {
    continueTitle: 'ادامه تماشا',
    continueSubtitle: 'دقیقاً از همان لحظه‌ای که متوقف شدید، ادامه دهید.',
    continueAction: 'ادامه پخش',
    removeHistoryLabel: 'حذف از ادامه تماشا',
    remainingSuffix: 'دقیقه باقی‌مانده',
    watchedLabel: 'تماشاشده',
    personalizedTitle: 'پیشنهاد ویژه برای شما',
    personalizedSubtitle: 'چینش هوشمند بر اساس علاقه‌مندی‌ها و تاریخچه تماشای شما.',
    generalDiscoveryTitle: 'انتخاب‌های کشف کاتالوگ',
    generalDiscoverySubtitle: 'آثار شاخص و متنوع برای شروع تجربه سینمایی شما در FENZO.',
    openDiscoveryCta: 'کشف هوشمند',
    trendingTitle: 'داغ‌ترین‌های امروز',
    trendingSubtitle: 'پربازدیدترین فیلم‌ها و سریال‌های این روزهای FENZO.',
    trendingMoviesTitle: 'فیلم‌های ترند',
    trendingMoviesSubtitle: 'فیلم‌های داغ و پربازدید هفته با بالاترین توجه مخاطبان.',
    trendingSeriesTitle: 'سریال‌های ترند',
    trendingSeriesSubtitle: 'سریال‌ها و انیمه‌های پرمخاطب که الان بیشترین توجه را دارند.',
    classicMoviesTitle: 'کلاسیک‌های ماندگار',
    classicMoviesSubtitle: 'شاهکارهای جاودانه تاریخ سینما از دهه‌های طلایی تا پایان قرن بیستم.',
    newReleasesTitle: 'تازه‌ترین انتشارها',
    newReleasesSubtitle: 'جدیدترین آثار اضافه‌شده و اکران‌های متاخر کاتالوگ.',
    newLabel: 'تازه',
    originalsKicker: 'اختصاصی FENZO',
    originalsTitle: 'آثار اورجینال و ویژه FENZO',
    originalsSubtitle: 'تولیدات و آثار برگزیده‌ای که به‌صورت اختصاصی در کاتالوگ قرار گرفته‌اند.',
    watchAction: 'تماشا کنید',
    detailsAction: 'جزئیات اثر',
    addWatchlist: 'افزودن به لیست تماشا',
    inWatchlist: 'در لیست تماشا',
    popularMoviesTitle: 'فیلم‌های محبوب',
    popularMoviesSubtitle: 'آثار سینمایی پرمخاطب با بالاترین توجه کاربران.',
    viewAllMovies: 'همه فیلم‌ها',
    popularSeriesTitle: 'سریال‌های پرطرفدار',
    popularSeriesSubtitle: 'مجموعه‌های اپیزودیک و پرکشش برای تماشای فصل‌به‌فصل.',
    viewAllSeries: 'همه سریال‌ها',
    becauseWatchedTitle: 'چون تماشا کردید',
    becauseWatchedPrefix: 'بر اساس اثر تماشاشده:',
    becauseWatchedSignalGenre: 'ژانر مشترک',
    becauseWatchedSignalDirector: 'کارگردان مشترک',
    genresTitle: 'کاوش بر اساس ژانر',
    genresSubtitle: 'به دنیای ژانر دلخواهتان با تصویرسازی اختصاصی وارد شوید.',
    exploreGenresAction: 'همه ژانرها',
    titlesUnit: 'عنوان',
    topRatedTitle: 'برترین آثار از نگاه امتیاز',
    topRatedSubtitle: 'مرتب‌شده بر اساس بالاترین امتیازهای ثبت‌شده IMDb در کاتالوگ.',
    hiddenGemsTitle: 'گنجینه‌های پنهان',
    hiddenGemsSubtitle: 'آثار باکیفیت و تحسین‌شده با امتیاز بالا برای کشف سینمای متفاوت.',
    hiddenGemsNote: 'امتیاز بالا · کشف کمتر دیده‌شده',
    upcomingTitle: 'انتشارهای پیش‌رو',
    upcomingSubtitle: 'عناوین دارای تاریخ انتشار رسمی و برنامه‌ریزی‌شده.',
    upcomingViewCalendar: 'تقویم کامل',
    remindMe: 'یادآوری',
    reminderSet: 'یادآور فعال',
    todayLabel: 'امروز',
    castTitle: 'ویترین بازیگران و کارگردانان',
    castSubtitle: 'چهره‌های برجسته سینما و مرور آثار واقعی هر هنرمند در کاتالوگ.',
    castExploreAll: 'کاشف ستارگان',
    viewProfile: 'مشاهده پروفایل',
    worksUnit: 'اثر در کاتالوگ',
    collectionsTitle: 'کلکسیون‌های اختصاصی FENZO',
    collectionsSubtitle: 'دروازه ورود به مجموعه‌های موضوعی و انتخاب‌های تحریریه.',
    collectionsExploreAll: 'همه کلکسیون‌ها',
    openCollection: 'مشاهده کلکسیون',
    movieLabel: 'فیلم',
    seriesLabel: 'سریال',
  },
  ar: {
    continueTitle: 'متابعة المشاهدة',
    continueSubtitle: 'استكمل المشاهدة من اللحظة التي توقفت عندها تماماً.',
    continueAction: 'استكمال',
    removeHistoryLabel: 'إزالة من متابعة المشاهدة',
    remainingSuffix: 'دقيقة متبقية',
    watchedLabel: 'تمت مشاهدته',
    personalizedTitle: 'مختارات مخصصة لك',
    personalizedSubtitle: 'توصيات منتقاة بناءً على تفضيلاتك وسجل المشاهدة الفعلي.',
    generalDiscoveryTitle: 'مختارات الاستكشاف العام',
    generalDiscoverySubtitle: 'أعمال مميزة ومتنوعة من دليل FENZO للبدء.',
    openDiscoveryCta: 'الاستكشاف الذكي',
    trendingTitle: 'الأكثر رواجاً الآن',
    trendingSubtitle: 'الأفلام والمسلسلات الأعلى شعبية وتفاعلاً في المنصة.',
    trendingMoviesTitle: 'أفلام رائجة الآن',
    trendingMoviesSubtitle: 'أبرز الأفلام الأعلى مشاهدة وتفاعلاً هذا الأسبوع.',
    trendingSeriesTitle: 'مسلسلات رائجة الآن',
    trendingSeriesSubtitle: 'أكثر المسلسلات والأنمي طلباً ومتابعة في المنصة.',
    classicMoviesTitle: 'كلاسيكيات خالدة',
    classicMoviesSubtitle: 'روائع السينما العالمية التي صمدت أمام الزمن حتى نهاية القرن العشرين.',
    newReleasesTitle: 'أحدث الإصدارات',
    newReleasesSubtitle: 'أحدث الإضافات والإصدارات المعاصرة في دليل FENZO.',
    newLabel: 'جديد',
    originalsKicker: 'حصري لـ FENZO',
    originalsTitle: 'إنتاجات وأعمال FENZO الحصرية',
    originalsSubtitle: 'أبرز العناوين الحصرية المختارة بتجربة عرض سينمائية متكاملة.',
    watchAction: 'شاهد الآن',
    detailsAction: 'التفاصيل',
    addWatchlist: 'إضافة للقائمة',
    inWatchlist: 'في قائمتك',
    popularMoviesTitle: 'أفلام رائجة',
    popularMoviesSubtitle: 'مجموعة منتقاة من الأفلام السينمائية الأعلى جذباً للمشاهدين.',
    viewAllMovies: 'كل الأفلام',
    popularSeriesTitle: 'مسلسلات مميزة',
    popularSeriesSubtitle: 'أعمال درامية متسلسلة بمواسم وحلقات جاهزة للبث.',
    viewAllSeries: 'كل المسلسلات',
    becauseWatchedTitle: 'لأنك شاهدت',
    becauseWatchedPrefix: 'بناءً على مشاهدتك لـ:',
    becauseWatchedSignalGenre: 'تصنيف مشابه',
    becauseWatchedSignalDirector: 'نفس المخرج',
    genresTitle: 'استكشف حسب التصنيف',
    genresSubtitle: 'ادخل إلى عالم كل تصنيف بصورته الفريدة وعدد أعماله الحقيقي.',
    exploreGenresAction: 'كل التصنيفات',
    titlesUnit: 'عمل',
    topRatedTitle: 'الأعلى تقييماً',
    topRatedSubtitle: 'أعمال مرتبة وفق أعلى تقييمات IMDb الموثقة في الدليل.',
    hiddenGemsTitle: 'جواهر خفية',
    hiddenGemsSubtitle: 'أعمال ذات تقييم مرتفع تستحق الاكتشاف بعيداً عن الضجيج المعتاد.',
    hiddenGemsNote: 'تقييم مرتفع · اكتشاف خاص',
    upcomingTitle: 'إصدارات قادمة',
    upcomingSubtitle: 'الأعمال المجدولة بتواريخ إصدار موثقة.',
    upcomingViewCalendar: 'التقويم الكامل',
    remindMe: 'تذكيري',
    reminderSet: 'تم التفعيل',
    todayLabel: 'اليوم',
    castTitle: 'واجهة النجوم والمخرجين',
    castSubtitle: 'تعرّف على أبرز الممثلين والمخرجين وأعمالهم المتوفرة في المنصة.',
    castExploreAll: 'استكشاف النجوم',
    viewProfile: 'عرض الملف',
    worksUnit: 'أعمال',
    collectionsTitle: 'مجموعات FENZO المختارة',
    collectionsSubtitle: 'مدخل مباشر إلى المجموعات التحريرية والرفوف السينمائية.',
    collectionsExploreAll: 'كل المجموعات',
    openCollection: 'فتح المجموعة',
    movieLabel: 'فيلم',
    seriesLabel: 'مسلسل',
  },
  en: {
    continueTitle: 'Continue Watching',
    continueSubtitle: 'Pick up right where you paused across films and episodes.',
    continueAction: 'Resume',
    removeHistoryLabel: 'Remove from Continue Watching',
    remainingSuffix: 'min left',
    watchedLabel: 'watched',
    personalizedTitle: 'Personalized For You',
    personalizedSubtitle: 'Curated from your saved preferences, ratings, and watch history.',
    generalDiscoveryTitle: 'Curated Discovery Picks',
    generalDiscoverySubtitle: 'Editorial highlights surfaced from across the FENZO catalog.',
    openDiscoveryCta: 'Smart Discovery',
    trendingTitle: 'Trending Now',
    trendingSubtitle: 'Titles drawing the highest audience momentum on FENZO.',
    trendingMoviesTitle: 'Trending Movies',
    trendingMoviesSubtitle: 'High-momentum feature films leading viewer attention this week.',
    trendingSeriesTitle: 'Trending Series',
    trendingSeriesSubtitle: 'Most-watched series and anime capturing audiences right now.',
    classicMoviesTitle: 'Classic Movies',
    classicMoviesSubtitle: 'Timeless cinema landmarks spanning Hollywood and world film through 1999.',
    newReleasesTitle: 'New Releases',
    newReleasesSubtitle: 'Recently added titles and contemporary cinema arrivals.',
    newLabel: 'New',
    originalsKicker: 'FENZO Originals',
    originalsTitle: 'Originals & Exclusives',
    originalsSubtitle: 'Signature exclusives presented with full editorial context.',
    watchAction: 'Watch Now',
    detailsAction: 'View Details',
    addWatchlist: 'Add to Watchlist',
    inWatchlist: 'In Watchlist',
    popularMoviesTitle: 'Popular Movies',
    popularMoviesSubtitle: 'Acclaimed feature films anchored in high audience interest.',
    viewAllMovies: 'All Movies',
    popularSeriesTitle: 'Popular Series',
    popularSeriesSubtitle: 'Multi-season series and acclaimed episodic storytelling.',
    viewAllSeries: 'All Series',
    becauseWatchedTitle: 'Because You Watched',
    becauseWatchedPrefix: 'Matched from:',
    becauseWatchedSignalGenre: 'Shared genre',
    becauseWatchedSignalDirector: 'Same director',
    genresTitle: 'Explore By Genre',
    genresSubtitle: 'Dedicated worlds for every genre with real live catalog counts.',
    exploreGenresAction: 'All Genres',
    titlesUnit: 'titles',
    topRatedTitle: 'Top Rated',
    topRatedSubtitle: 'Ordered directly by verified IMDb catalog score.',
    hiddenGemsTitle: 'Hidden Gems',
    hiddenGemsSubtitle: 'High-rated catalog films with quieter mainstream exposure.',
    hiddenGemsNote: 'High Score · Under-the-Radar',
    upcomingTitle: 'Upcoming Releases',
    upcomingSubtitle: 'Scheduled premieres with verified release dates.',
    upcomingViewCalendar: 'Full Calendar',
    remindMe: 'Remind Me',
    reminderSet: 'Reminder Set',
    todayLabel: 'Today',
    castTitle: 'Cast & Directors Spotlight',
    castSubtitle: 'Explore acclaimed performers and filmmakers connected to their catalog works.',
    castExploreAll: 'Cast Explorer',
    viewProfile: 'View Profile',
    worksUnit: 'credits',
    collectionsTitle: 'FENZO Collections',
    collectionsSubtitle: 'Editorial gateways into curated worlds and regional archives.',
    collectionsExploreAll: 'All Collections',
    openCollection: 'Open Collection',
    movieLabel: 'Movie',
    seriesLabel: 'Series',
  },
};
