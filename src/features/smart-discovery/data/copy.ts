import { Language } from '../../../types/streaming';
import { DemoUserProfileOption } from '../types';

export const DEMO_USERS: DemoUserProfileOption[] = [
  {
    userId: 'layla@fenzocinema.com',
    label: {
      en: 'Active Member Profile',
      ar: 'حساب العضو النشط',
      fa: 'پروفایل عضو فعال',
    },
    description: {
      en: 'Uses your active FENZO account interactions, watchlist, and playback progress.',
      ar: 'يعتمد على تفاعلات حسابك الحالي وقائمتك وسجل المشاهدة.',
      fa: 'بر اساس تعاملات حساب فعلی، لیست تماشا و سابقه پخش شما.',
    },
  },
  {
    userId: 'demo-cinema-explorer',
    label: {
      en: 'New Viewer Demo (Cold Start)',
      ar: 'مستخدم جديد (تجربة البداية)',
      fa: 'کاربر تازه (تجربه شروع از صفر)',
    },
    description: {
      en: 'Test the initial onboarding experience and watch recommendations adapt from scratch.',
      ar: 'جرّب شاشة التعرف الأولي وشاهد كيف تتكيّف الترشيحات مع كل نقرة.',
      fa: 'تجربه انتخاب اولیه ژانرها و مشاهده تغییر آنی پیشنهادها با هر تعامل.',
    },
  },
];

export const DISCOVERY_COPY: Record<
  Language,
  {
    hero: {
      brandLabel: string;
      greetingSignedIn: string;
      greetingGuest: string;
      headline: string;
      subtitle: string;
      primaryCta: string;
      secondaryCta: string;
      tasteSetupCta: string;
      prototypeNote: string;
    };
    profile: {
      kicker: string;
      title: string;
      subtitle: string;
      insufficientTitle: string;
      insufficientBody: string;
      startOnboardingCta: string;
      editTasteCta: string;
      resetProfileCta: string;
      signalsRecordedLabel: string;
      topGenresTitle: string;
      topActorsTitle: string;
      topDirectorsTitle: string;
      languagesTitle: string;
      evolvingTitle: string;
      relativeScaleNote: string;
      emptyCategoryFallback: string;
      profileSwitcherLabel: string;
    };
    onboarding: {
      kicker: string;
      title: string;
      subtitle: string;
      stepGenresTitle: string;
      stepActorsTitle: string;
      stepLanguagesTitle: string;
      optionalHint: string;
      saveCta: string;
      skipCta: string;
      selectedCountLabel: string;
    };
    sections: {
      pickedForYouTitle: string;
      pickedForYouSubtitle: string;
      becauseWatchedTitle: string;
      becauseWatchedSubtitle: string;
      hiddenGemsTitle: string;
      hiddenGemsSubtitle: string;
      favoriteGenresTitle: string;
      favoriteGenresSubtitle: string;
      trendingTitle: string;
      trendingSubtitle: string;
      newForTasteTitle: string;
      newForTasteSubtitle: string;
      differentTitle: string;
      differentSubtitle: string;
      emptySectionFallback: string;
    };
    moods: {
      kicker: string;
      title: string;
      subtitle: string;
      refineAll: string;
      refineMovies: string;
      refineSeries: string;
      resultsForPrefix: string;
      clearMood: string;
    };
    card: {
      like: string;
      liked: string;
      dislike: string;
      disliked: string;
      watchlistAdd: string;
      watchlistSaved: string;
      markWatched: string;
      watchedDone: string;
      showSimilar: string;
      notInterested: string;
      details: string;
      watch: string;
      film: string;
      series: string;
      feedbackToastLiked: string;
      feedbackToastDisliked: string;
      feedbackToastWatched: string;
      feedbackToastNotInterested: string;
    };
    similarModal: {
      kicker: string;
      titlePrefix: string;
      subtitle: string;
      close: string;
      empty: string;
    };
  }
> = {
  en: {
    hero: {
      brandLabel: 'FENZO SMART DISCOVERY',
      greetingSignedIn: 'Curated live for',
      greetingGuest: 'Curated around your cinema taste',
      headline: 'YOUR NEXT FAVORITE MOVIE STARTS HERE.',
      subtitle: 'Discover movies and series selected around your personal taste.',
      primaryCta: 'Explore Your Picks',
      secondaryCta: 'Open Mood Discovery',
      tasteSetupCta: 'Tune Your Taste',
      prototypeNote: 'Local taste modeling stored in your browser for this preview.',
    },
    profile: {
      kicker: 'Personal Taste Profile',
      title: 'How FENZO Understands Your Cinema Taste',
      subtitle:
        'Computed dynamically from your recorded opens, watchlist saves, ratings, completed titles, and onboarding selections.',
      insufficientTitle: 'Building Your Taste Profile',
      insufficientBody:
        'Smart Discovery needs a few recorded interactions or quick genre selections before displaying reliable taste weights. Explore titles below or set your starter preferences.',
      startOnboardingCta: 'Select Starter Genres',
      editTasteCta: 'Update Preferences',
      resetProfileCta: 'Reset Demo Activity',
      signalsRecordedLabel: 'recorded taste signals',
      topGenresTitle: 'Most Preferred Genres',
      topActorsTitle: 'Favorite Actors',
      topDirectorsTitle: 'Favorite Directors',
      languagesTitle: 'Preferred Languages',
      evolvingTitle: 'Recently Evolving Interests',
      relativeScaleNote: 'Bars reflect relative weight across your own recorded interactions.',
      emptyCategoryFallback: 'Interact with more titles to surface patterns here.',
      profileSwitcherLabel: 'Local Profile Mode',
    },
    onboarding: {
      kicker: 'Taste Calibration',
      title: 'Tell FENZO What Moves You',
      subtitle:
        'Choose genres you naturally gravitate toward. You can optionally add favorite actors or languages, or skip anytime.',
      stepGenresTitle: 'Favorite Genres',
      stepActorsTitle: 'Favorite Actors (Optional)',
      stepLanguagesTitle: 'Preferred Content Languages (Optional)',
      optionalHint: 'Optional — leave empty if you prefer open discovery.',
      saveCta: 'Save Taste Profile',
      skipCta: 'Skip for Now',
      selectedCountLabel: 'selected',
    },
    sections: {
      pickedForYouTitle: 'PICKED FOR YOU',
      pickedForYouSubtitle:
        'Highest-scoring titles aligned with your genre, cast, director, and thematic preferences.',
      becauseWatchedTitle: 'BECAUSE YOU WATCHED',
      becauseWatchedSubtitle: 'Titles sharing creative DNA, pacing, or themes with',
      hiddenGemsTitle: 'HIDDEN GEMS',
      hiddenGemsSubtitle:
        'Under-the-radar and acclaimed regional cinema matched specifically to your profile.',
      favoriteGenresTitle: 'YOUR FAVORITE GENRES',
      favoriteGenresSubtitle: 'Strongest recommendations within your top preferred genres.',
      trendingTitle: 'TRENDING FOR YOU',
      trendingSubtitle: 'Popular titles across FENZO re-ranked around your personal taste.',
      newForTasteTitle: 'NEW FOR YOUR TASTE',
      newForTasteSubtitle: 'Recent additions and newer releases tailored to what you enjoy.',
      differentTitle: 'DISCOVER SOMETHING DIFFERENT',
      differentSubtitle:
        'Thoughtful picks outside your top genres that connect through shared themes or acclaim.',
      emptySectionFallback: 'Record a few more interactions or adjust your preferences to populate this shelf.',
    },
    moods: {
      kicker: 'Interactive Exploration',
      title: 'FENZO MOOD DISCOVERY',
      subtitle:
        'Select your current mood to match genres, tone, and thematic tags weighted with your taste profile.',
      refineAll: 'All Titles',
      refineMovies: 'Movies Only',
      refineSeries: 'TV Series Only',
      resultsForPrefix: 'Ranked for',
      clearMood: 'Clear Selection',
    },
    card: {
      like: 'Like',
      liked: 'Liked',
      dislike: 'Dislike',
      disliked: 'Disliked',
      watchlistAdd: 'Watchlist',
      watchlistSaved: 'Saved',
      markWatched: 'Watched',
      watchedDone: 'Completed',
      showSimilar: 'Similar',
      notInterested: 'Hide',
      details: 'Details',
      watch: 'Watch',
      film: 'Film',
      series: 'Series',
      feedbackToastLiked: 'Taste profile boosted from your Like',
      feedbackToastDisliked: 'Recommendation profile adjusted',
      feedbackToastWatched: 'Marked as watched and recorded',
      feedbackToastNotInterested: 'Hidden from recommendations',
    },
    similarModal: {
      kicker: 'Content Similarity Engine',
      titlePrefix: 'Similar to',
      subtitle: 'Ranked by overlapping genres, cast, directors, tags, and regional cinema profile.',
      close: 'Close',
      empty: 'No close matches found in the remaining catalog.',
    },
  },
  ar: {
    hero: {
      brandLabel: 'الاكتشاف الذكي من FENZO',
      greetingSignedIn: 'مُختارة خصيصاً لحساب',
      greetingGuest: 'مُصممة حول ذائقتك السينمائية',
      headline: 'فيلمك المفضل القادم يبدأ من هنا.',
      subtitle: 'اكتشف أفلاماً ومسلسلات منتقاة بعناية لتناسب ذوقك الشخصي.',
      primaryCta: 'استكشف اختياراتك',
      secondaryCta: 'اكتشف حسب المزاج',
      tasteSetupCta: 'اضبط ذوقك',
      prototypeNote: 'يتم تحليل الذائقة محلياً في المتصفح ضمن نسخة المعاينة الحالية.',
    },
    profile: {
      kicker: 'ملف الذائقة الشخصية',
      title: 'كيف يفهم FENZO ذوقك السينمائي',
      subtitle:
        'يُبنى ديناميكياً من تفاعلاتك المسجلة: الأعمال التي فتحتها أو حفظتها أو قيّمتها أو أكملتها واختياراتك الأولية.',
      insufficientTitle: 'جارٍ تكوين ملف ذائقتك',
      insufficientBody:
        'يحتاج محرك الاكتشاف لبضع تفاعلات أو اختيار سريع للأنواع المفضلة قبل عرض أوزان دقيقة. تصفح الأعمال أدناه أو حدد تفضيلاتك المبدئية.',
      startOnboardingCta: 'اختر أنواعك المفضلة',
      editTasteCta: 'تعديل التفضيلات',
      resetProfileCta: 'إعادة ضبط بيانات التجربة',
      signalsRecordedLabel: 'إشارة تفاعل مسجلة',
      topGenresTitle: 'أكثر الأنواع تفضيلاً',
      topActorsTitle: 'الممثلون المفضلون',
      topDirectorsTitle: 'المخرجون المفضلون',
      languagesTitle: 'لغات المحتوى المفضلة',
      evolvingTitle: 'اهتمامات متنامية حديثاً',
      relativeScaleNote: 'تعكس الأشرطة الوزن النسبي ضمن تفاعلاتك المسجلة فعلياً فقط.',
      emptyCategoryFallback: 'تفاعل مع مزيد من الأعمال لإظهار أنماط أوضح هنا.',
      profileSwitcherLabel: 'وضع الملف المحلي',
    },
    onboarding: {
      kicker: 'معايرة الذوق',
      title: 'أخبر FENZO بما يستهويك',
      subtitle:
        'اختر الأنواع السينمائية الأقرب لذوقك، ويمكنك إضافة ممثلين أو لغات مفضلة اختيارياً أو التخطي في أي وقت.',
      stepGenresTitle: 'الأنواع المفضلة',
      stepActorsTitle: 'الممثلون المفضلون (اختياري)',
      stepLanguagesTitle: 'لغات المحتوى المفضلة (اختياري)',
      optionalHint: 'اختياري — اتركه فارغاً للاستكشاف المفتوح.',
      saveCta: 'حفظ ملف الذوق',
      skipCta: 'تخطي الآن',
      selectedCountLabel: 'مختار',
    },
    sections: {
      pickedForYouTitle: 'مختارة لك',
      pickedForYouSubtitle: 'أعلى الأعمال تطابقاً مع تفضيلاتك في الأنواع والمخرجين والممثلين والمواضيع.',
      becauseWatchedTitle: 'لأنك شاهدت',
      becauseWatchedSubtitle: 'أعمال تشترك في الإيقاع أو الروح الإبداعية أو المواضيع مع',
      hiddenGemsTitle: 'جواهر خفية',
      hiddenGemsSubtitle: 'أعمال أقل انتشاراً وذات قيمة فنية عالية متوافقة مع ذوقك.',
      favoriteGenresTitle: 'من أنواعك المفضلة',
      favoriteGenresSubtitle: 'أقوى الترشيحات ضمن الأنواع الأكثر تفضيلاً لديك.',
      trendingTitle: 'رائج وفق ذوقك',
      trendingSubtitle: 'الأعمال الرائجة على FENZO مُعاد ترتيبها حسب ملف ذوقك.',
      newForTasteTitle: 'جديد يناسب ذوقك',
      newForTasteSubtitle: 'أحدث الإضافات والإصدارات القريبة المتوافقة مع اهتماماتك.',
      differentTitle: 'اكتشف شيئاً مختلفاً',
      differentSubtitle: 'اختيارات مدروسة خارج أنواعك المعتادة تربطها سمات فنية مشتركة.',
      emptySectionFallback: 'سجّل مزيداً من التفاعلات أو حدّث تفضيلاتك لتظهر نتائج هذا القسم.',
    },
    moods: {
      kicker: 'استكشاف تفاعلي',
      title: 'اكتشاف FENZO حسب المزاج',
      subtitle: 'اختر حالتك المزاجية الحالية لمطابقة الأنواع والسمات مع ملف ذائقتك.',
      refineAll: 'الكل',
      refineMovies: 'أفلام فقط',
      refineSeries: 'مسلسلات فقط',
      resultsForPrefix: 'مُرتبة لحالة',
      clearMood: 'مسح الاختيار',
    },
    card: {
      like: 'أعجبني',
      liked: 'مُعجب به',
      dislike: 'لا يناسبني',
      disliked: 'مرفوض',
      watchlistAdd: 'قائمتي',
      watchlistSaved: 'محفوظ',
      markWatched: 'تمت المشاهدة',
      watchedDone: 'مُكتمل',
      showSimilar: 'مشابهة',
      notInterested: 'إخفاء',
      details: 'التفاصيل',
      watch: 'مشاهدة',
      film: 'فيلم',
      series: 'مسلسل',
      feedbackToastLiked: 'تم تعزيز ملف ذوقك بإعجابك',
      feedbackToastDisliked: 'تم تعديل الترشيحات بناءً على رأيك',
      feedbackToastWatched: 'تم تسجيل العمل كمشاهَد',
      feedbackToastNotInterested: 'تم إخفاء العمل من الترشيحات',
    },
    similarModal: {
      kicker: 'محرك التشابه السينمائي',
      titlePrefix: 'أعمال مشابهة لـ',
      subtitle: 'مرتبة حسب تقاطع الأنواع والممثلين والمخرج والسمات واللغة.',
      close: 'إغلاق',
      empty: 'لا توجد أعمال مطابقة إضافية في الكتالوج حالياً.',
    },
  },
  fa: {
    hero: {
      brandLabel: 'کشف هوشمند FENZO',
      greetingSignedIn: 'چینش‌شده به‌صورت زنده برای',
      greetingGuest: 'طراحی‌شده بر پایه سلیقه سینمایی شما',
      headline: 'فیلم محبوب بعدی شما از اینجا آغاز می‌شود.',
      subtitle: 'فیلم‌ها و سریال‌هایی را کشف کنید که دقیقاً پیرامون سلیقه شخصی شما انتخاب شده‌اند.',
      primaryCta: 'مشاهده پیشنهادهای شما',
      secondaryCta: 'کشف بر اساس حال‌وهوا',
      tasteSetupCta: 'تنظیم سلیقه',
      prototypeNote: 'مدل‌سازی سلیقه در این نسخه آزمایشی به‌صورت محلی در مرورگر شما ذخیره می‌شود.',
    },
    profile: {
      kicker: 'پروفایل سلیقه شخصی',
      title: 'FENZO چگونه سلیقه شما را می‌شناسد',
      subtitle:
        'به‌صورت پویا از روی آثار بازشده، لیست تماشا، امتیازها، آثار تکمیل‌شده و انتخاب‌های اولیه شما ساخته می‌شود.',
      insufficientTitle: 'در حال ساخت پروفایل سلیقه شما',
      insufficientBody:
        'سیستم پیشنهاد هوشمند برای نمایش وزن‌های واقعی سلیقه به چند تعامل ثبت‌شده یا انتخاب سریع ژانرها نیاز دارد. با آثار تعامل کنید یا ژانرهای محبوبتان را برگزینید.',
      startOnboardingCta: 'انتخاب ژانرهای اولیه',
      editTasteCta: 'ویرایش سلیقه',
      resetProfileCta: 'بازنشانی داده‌های دمو',
      signalsRecordedLabel: 'سیگنال تعامل ثبت‌شده',
      topGenresTitle: 'محبوب‌ترین ژانرها',
      topActorsTitle: 'بازیگران مورد علاقه',
      topDirectorsTitle: 'کارگردانان محبوب',
      languagesTitle: 'زبان‌های ترجیحی',
      evolvingTitle: 'علایق رو‌به‌رشد اخیر',
      relativeScaleNote: 'نمودارها بیانگر وزن نسبی بر پایه تعاملات ثبت‌شده واقعی خود شما هستند.',
      emptyCategoryFallback: 'برای کشف الگوهای دقیق‌تر، با چند اثر دیگر تعامل داشته باشید.',
      profileSwitcherLabel: 'حالت پروفایل محلی',
    },
    onboarding: {
      kicker: 'کالیبراسیون سلیقه',
      title: 'به FENZO بگویید چه دنیاهایی را دوست دارید',
      subtitle:
        'ژانرهایی را که بیشتر می‌پسندید انتخاب کنید. افزودن بازیگر یا زبان اختیاری است و هر زمان می‌توانید رد شوید.',
      stepGenresTitle: 'ژانرهای محبوب',
      stepActorsTitle: 'بازیگران مورد علاقه (اختیاری)',
      stepLanguagesTitle: 'زبان محتوای ترجیحی (اختیاری)',
      optionalHint: 'اختیاری — برای کشف آزاد می‌توانید خالی بگذارید.',
      saveCta: 'ذخیره پروفایل سلیقه',
      skipCta: 'فعلاً رد شدن',
      selectedCountLabel: 'انتخاب‌شده',
    },
    sections: {
      pickedForYouTitle: 'انتخاب‌شده برای شما',
      pickedForYouSubtitle: 'بالاترین امتیاز هم‌خوانی با ژانر، بازیگران، کارگردان و حال‌وهوای مورد علاقه شما.',
      becauseWatchedTitle: 'چون این اثر را دیده‌اید',
      becauseWatchedSubtitle: 'آثاری با پیوند خلاقانه، ریتم یا مضمون مشترک با',
      hiddenGemsTitle: 'گوهرهای پنهان',
      hiddenGemsSubtitle: 'آثار کمتر دیده‌شده و تحسین‌شده متناسب با سلیقه شما، نه انتخاب‌های تصادفی.',
      favoriteGenresTitle: 'از ژانرهای محبوب شما',
      favoriteGenresSubtitle: 'قوی‌ترین پیشنهادها در ژانرهایی که بیشترین امتیاز را گرفته‌اند.',
      trendingTitle: 'پربازدیدهای متناسب با شما',
      trendingSubtitle: 'آثار محبوب FENZO بازچینش‌شده بر اساس پروفایل سلیقه شما.',
      newForTasteTitle: 'تازه‌های متناسب با سلیقه‌تان',
      newForTasteSubtitle: 'تازه‌ترین افزوده‌ها و آثار جدید هماهنگ با علاقه شما.',
      differentTitle: 'کشف تجربه‌ای متفاوت',
      differentSubtitle: 'پیشنهادهای سنجیده خارج از ژانرهای همیشگی با پیوند موضوعی و هنری.',
      emptySectionFallback: 'برای تکمیل این ردیف با چند اثر تعامل کنید یا سلیقه خود را تنظیم نمایید.',
    },
    moods: {
      kicker: 'کشف تعاملی',
      title: 'کشف بر اساس حال‌وهوا در FENZO',
      subtitle: 'حال‌وهوای کنونی خود را انتخاب کنید تا ژانرها و برچسب‌ها با سلیقه شما هم‌تراز شوند.',
      refineAll: 'همه آثار',
      refineMovies: 'فقط فیلم‌ها',
      refineSeries: 'فقط سریال‌ها',
      resultsForPrefix: 'چینش‌شده برای حال‌وهوای',
      clearMood: 'پاک کردن انتخاب',
    },
    card: {
      like: 'پسندیدم',
      liked: 'پسندیده',
      dislike: 'نپسندیدم',
      disliked: 'نپسندیده',
      watchlistAdd: 'لیست من',
      watchlistSaved: 'ذخیره شد',
      markWatched: 'دیدم',
      watchedDone: 'تکمیل‌شده',
      showSimilar: 'مشابه',
      notInterested: 'عدم نمایش',
      details: 'جزئیات',
      watch: 'تماشا',
      film: 'فیلم',
      series: 'سریال',
      feedbackToastLiked: 'پروفایل سلیقه با پسند شما تقویت شد',
      feedbackToastDisliked: 'پیشنهادها بر اساس بازخورد شما تنظیم شد',
      feedbackToastWatched: 'به‌عنوان دیده‌شده ثبت گردید',
      feedbackToastNotInterested: 'از پیشنهادهای بعدی کنار گذاشته شد',
    },
    similarModal: {
      kicker: 'موتور شباهت محتوایی',
      titlePrefix: 'آثار مشابه با',
      subtitle: 'رتبه‌بندی‌شده بر پایه ژانر، بازیگران، کارگردان، برچسب‌ها و زبان مشترک.',
      close: 'بستن',
      empty: 'اثر مشابه دیگری در کاتالوگ باقی نمانده است.',
    },
  },
};
