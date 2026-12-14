import { Language } from '../../../types/streaming';

export const RECOMMENDATIONS_COPY: Record<
  Language,
  {
    sections: {
      pickedForYouTitle: string;
      pickedForYouSubtitle: string;
      pickedForYouFallbackSubtitle: string;
      similarMoviesTitle: string;
      similarMoviesSubtitle: string;
      becauseWatchedTitle: string;
      becauseWatchedSubtitle: string;
      favoriteGenresTitle: string;
      favoriteGenresSubtitle: string;
      moreLikeFavoritesTitle: string;
      moreLikeFavoritesSubtitle: string;
      discoverNewTitle: string;
      discoverNewSubtitle: string;
      emptyCatalog: string;
      emptySimilar: string;
      emptySection: string;
    };
    actions: {
      notForMe: string;
      restoreExcluded: string;
      favoriteMovie: string;
      favoritedMovie: string;
    };
    profile: {
      title: string;
      subtitle: string;
      emptyTitle: string;
      emptyBody: string;
      signalsCountLabel: string;
      preferredGenres: string;
      favoriteMovies: string;
      ratingsSummary: string;
      positiveRatings: string;
      negativeRatings: string;
      preferredActors: string;
      preferredDirectors: string;
      storyThemesAndMoods: string;
      watchHistoryStats: string;
      completedLabel: string;
      inProgressLabel: string;
      excludedSection: string;
      noDataInCategory: string;
      manageGenresHint: string;
      localNote: string;
    };
  }
> = {
  en: {
    sections: {
      pickedForYouTitle: 'Picked For You',
      pickedForYouSubtitle: 'Weighted by your ratings, favorite genres, watchlist, and completed titles.',
      pickedForYouFallbackSubtitle: 'Explore acclaimed titles across the catalog while your taste profile builds.',
      similarMoviesTitle: 'Similar Titles',
      similarMoviesSubtitle: 'Matched by genres, story themes, mood, director, cast, language, and country.',
      becauseWatchedTitle: 'Because You Watched',
      becauseWatchedSubtitle: 'Closely connected to your recent viewing:',
      favoriteGenresTitle: 'Based on Your Favorite Genres',
      favoriteGenresSubtitle: 'Focused on your top selected and rated genres.',
      moreLikeFavoritesTitle: 'More Like Your Favorites',
      moreLikeFavoritesSubtitle: 'Curated from titles you bookmarked, favorited, or rated 7+/10.',
      discoverNewTitle: 'Discover Something New',
      discoverNewSubtitle: 'Fresh genres and regions outside your usual picks.',
      emptyCatalog: 'No catalog titles are currently available to recommend.',
      emptySimilar: 'Not enough verified metadata matches exist to recommend similar titles right now.',
      emptySection: 'No matching titles available in this section yet.',
    },
    actions: {
      notForMe: 'Hide',
      restoreExcluded: 'Restore',
      favoriteMovie: 'Favorite',
      favoritedMovie: 'Favorited',
    },
    profile: {
      title: 'Your Taste Profile',
      subtitle: 'Built strictly from your local ratings, favorite genres, cast/director affinities, and watch history.',
      emptyTitle: 'No preference signals recorded yet',
      emptyBody: 'Rate movies 1–10, choose favorite genres below, or watch titles to personalize your FENZO recommendations.',
      signalsCountLabel: 'active signals',
      preferredGenres: 'Preferred Genres (tap to toggle)',
      favoriteMovies: 'Favorite Titles',
      ratingsSummary: 'Your Ratings',
      positiveRatings: 'Positive (7–10)',
      negativeRatings: 'Negative (1–4)',
      preferredActors: 'Preferred Actors',
      preferredDirectors: 'Preferred Directors',
      storyThemesAndMoods: 'Story Themes & Moods',
      watchHistoryStats: 'Watch Activity',
      completedLabel: 'Completed',
      inProgressLabel: 'In Progress',
      excludedSection: 'Excluded From Recommendations',
      noDataInCategory: 'None recorded yet.',
      manageGenresHint: 'Explicitly toggled genres carry higher recommendation weight than passive clicks.',
      localNote: 'Stored locally in your browser without inferring sensitive personal attributes.',
    },
  },
  ar: {
    sections: {
      pickedForYouTitle: 'مختارات لك',
      pickedForYouSubtitle: 'مرتبة حسب تقييماتك وأنواعك المفضلة وقائمتك وما أتممت مشاهدته.',
      pickedForYouFallbackSubtitle: 'اكتشف أعمالاً بارزة في الدليل ريثما تتكوّن تفضيلاتك.',
      similarMoviesTitle: 'أعمال مشابهة',
      similarMoviesSubtitle: 'تطابق مبني على النوع، موضوع القصة، المزاج، المخرج، طاقم التمثيل، اللغة والبلد.',
      becauseWatchedTitle: 'لأنك شاهدت',
      becauseWatchedSubtitle: 'أعمال قريبة في طابعها من مشاهدتك:',
      favoriteGenresTitle: 'بناءً على أنواعك المفضلة',
      favoriteGenresSubtitle: 'توصيات مركّزة على تصنيفاتك المفضلة والأعلى تقييماً.',
      moreLikeFavoritesTitle: 'المزيد مثل مفضلاتك',
      moreLikeFavoritesSubtitle: 'مختارة استناداً إلى مفضلاتك وقائمة المشاهدة والتقييمات الإيجابية.',
      discoverNewTitle: 'اكتشف شيئاً جديداً',
      discoverNewSubtitle: 'أفلام ومسلسلات من خارج تصنيفاتك المعتادة.',
      emptyCatalog: 'لا توجد أعمال متاحة في الدليل للتوصية حالياً.',
      emptySimilar: 'لا تتوفر بيانات وصفية كافية لاقتراح أعمال مشابهة حالياً.',
      emptySection: 'لا توجد أعمال مطابقة في هذا القسم حالياً.',
    },
    actions: {
      notForMe: 'إخفاء',
      restoreExcluded: 'استعادة',
      favoriteMovie: 'تفضيل',
      favoritedMovie: 'مفضل',
    },
    profile: {
      title: 'ملف ذوقك السينمائي',
      subtitle: 'يُبنى من تقييماتك وأنواعك المفضلة وسجل مشاهدتك دون تخمين خصائص شخصية.',
      emptyTitle: 'لا توجد إشارات تفضيل مسجلة بعد',
      emptyBody: 'قيّم الأعمال من ١ إلى ١٠ أو اختر أنواعك المفضلة أدناه لتخصيص التوصيات.',
      signalsCountLabel: 'إشارة نشطة',
      preferredGenres: 'الأنواع المفضلة (اضغط للتبديل)',
      favoriteMovies: 'الأعمال المفضلة',
      ratingsSummary: 'تقييماتك',
      positiveRatings: 'إيجابية (٧–١٠)',
      negativeRatings: 'سلبية (١–٤)',
      preferredActors: 'الممثلون المفضلون',
      preferredDirectors: 'المخرجون المفضلون',
      storyThemesAndMoods: 'ثيمات القصة والمزاج',
      watchHistoryStats: 'نشاط المشاهدة',
      completedLabel: 'مكتملة',
      inProgressLabel: 'قيد المشاهدة',
      excludedSection: 'مستبعدة من التوصيات',
      noDataInCategory: 'لم يُسجل شيء بعد.',
      manageGenresHint: 'تحمل الأنواع المختارة صراحةً وزناً أكبر من التصفح العابر.',
      localNote: 'تُحفظ هذه التفضيلات محلياً في متصفحك فقط.',
    },
  },
  fa: {
    sections: {
      pickedForYouTitle: 'پیشنهاد ویژه برای شما',
      pickedForYouSubtitle: 'اولویت‌بندی‌شده بر اساس امتیازهای شما، ژانرهای محبوب، لیست تماشا و آثار دیده‌شده.',
      pickedForYouFallbackSubtitle: 'تا زمان شکل‌گیری سلیقه شما، آثار تحسین‌شده کاتالوگ را کشف کنید.',
      similarMoviesTitle: 'آثار مشابه',
      similarMoviesSubtitle: 'تطبیق بر اساس ژانر، مضمون داستان، حال‌وهوا، کارگردان، بازیگران، زبان و کشور.',
      becauseWatchedTitle: 'چون تماشا کردید',
      becauseWatchedSubtitle: 'آثار نزدیک به تجربه تماشای اخیر شما:',
      favoriteGenresTitle: 'بر اساس ژانرهای محبوب شما',
      favoriteGenresSubtitle: 'متمرکز بر ژانرهای انتخاب‌شده و دارای امتیاز بالا.',
      moreLikeFavoritesTitle: 'مشابه آثار موردعلاقه شما',
      moreLikeFavoritesSubtitle: 'برگزیده از روی علاقه‌مندی‌ها، لیست تماشا و امتیازهای ۷ به بالا.',
      discoverNewTitle: 'کشف تجربه‌ای تازه',
      discoverNewSubtitle: 'ژانرها و سینماهای تازه خارج از انتخاب‌های همیشگی شما.',
      emptyCatalog: 'در حال حاضر عنوانی برای پیشنهاد در کاتالوگ موجود نیست.',
      emptySimilar: 'اطلاعات تاییدشده کافی برای پیشنهاد آثار مشابه این عنوان موجود نیست.',
      emptySection: 'در حال حاضر عنوان همسویی برای این بخش یافت نشد.',
    },
    actions: {
      notForMe: 'عدم نمایش',
      restoreExcluded: 'بازگردانی',
      favoriteMovie: 'علاقه‌مندی',
      favoritedMovie: 'علاقه‌مند',
    },
    profile: {
      title: 'پروفایل سلیقه سینمایی شما',
      subtitle: 'ساخته‌شده از امتیازها، ژانرهای محبوب و تاریخچه تماشای شما بدون استنتاج اطلاعات حساس.',
      emptyTitle: 'هنوز سیگنال سلیقه‌ای ثبت نشده است',
      emptyBody: 'به فیلم‌ها از ۱ تا ۱۰ امتیاز دهید، ژانرهای محبوب را انتخاب کنید یا آثاری را تماشا کنید.',
      signalsCountLabel: 'سیگنال فعال',
      preferredGenres: 'ژانرهای محبوب (برای تغییر کلیک کنید)',
      favoriteMovies: 'عناوین موردعلاقه',
      ratingsSummary: 'امتیازهای شما',
      positiveRatings: 'مثبت (۷ تا ۱۰)',
      negativeRatings: 'منفی (۱ تا ۴)',
      preferredActors: 'بازیگران محبوب',
      preferredDirectors: 'کارگردانان محبوب',
      storyThemesAndMoods: 'مضامین داستانی و حال‌وهوا',
      watchHistoryStats: 'فعالیت تماشا',
      completedLabel: 'تکمیل‌شده',
      inProgressLabel: 'در حال تماشا',
      excludedSection: 'حذف‌شده از پیشنهادها',
      noDataInCategory: 'موردی ثبت نشده است.',
      manageGenresHint: 'ژانرها و امتیازهای صریح وزن بسیار بیشتری از مرور ساده دارند.',
      localNote: 'اطلاعات سلیقه فقط در مرورگر شما ذخیره می‌شود.',
    },
  },
};
