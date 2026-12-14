import { Language } from '../../../types/streaming';
import { ReviewReportReason } from '../models/ratingReviewModel';

export const RATINGS_REVIEWS_COPY: Record<
  Language,
  {
    sectionTitle: string;
    sectionSubtitle: string;
    averageLabel: string;
    outOfTen: string;
    ratingsCountSingle: string;
    ratingsCountPlural: string;
    noRatingsYet: string;
    distributionTitle: string;
    yourRatingTitle: string;
    yourRatingPrompt: string;
    yourRatingSavedPrefix: string;
    removeRating: string;
    writeReviewTitle: string;
    editReviewTitle: string;
    alreadyReviewedNotice: string;
    editYourReviewCta: string;
    authorLabel: string;
    ratingFieldLabel: string;
    titleFieldLabel: string;
    titlePlaceholder: string;
    textFieldLabel: string;
    textPlaceholder: string;
    spoilerQuestion: string;
    spoilerNo: string;
    spoilerYes: string;
    spoilerBadge: string;
    noSpoilersBadge: string;
    revealSpoiler: string;
    hideSpoiler: string;
    spoilerWarningTitle: string;
    publishReview: string;
    saveChanges: string;
    cancelEdit: string;
    reviewsHeading: string;
    sortLabel: string;
    sortNewest: string;
    sortMostHelpful: string;
    sortHighestRated: string;
    sortLowestRated: string;
    filterLabel: string;
    filterAll: string;
    filterNoSpoilers: string;
    filterSpoilers: string;
    emptyReviewsTitle: string;
    emptyReviewsDesc: string;
    loadingText: string;
    errorTitle: string;
    retryButton: string;
    helpful: string;
    helpfulActive: string;
    report: string;
    reported: string;
    reportPrompt: string;
    reportSubmit: string;
    reportCancel: string;
    reportReasons: Record<ReviewReportReason, string>;
    edit: string;
    delete: string;
    confirmDeletePrompt: string;
    confirmDeleteYes: string;
    editedLabel: string;
    localNotice: string;
  }
> = {
  en: {
    sectionTitle: 'Ratings & Viewer Reviews',
    sectionSubtitle: 'Real ratings and written reviews stored locally per browser until backend sync is connected.',
    averageLabel: 'Audience Average',
    outOfTen: '/ 10',
    ratingsCountSingle: 'rating',
    ratingsCountPlural: 'ratings',
    noRatingsYet: 'No user ratings yet',
    distributionTitle: 'Rating Distribution (1–10)',
    yourRatingTitle: 'Rate This Title',
    yourRatingPrompt: 'Select a score from 1 to 10',
    yourRatingSavedPrefix: 'Your rating',
    removeRating: 'Remove rating',
    writeReviewTitle: 'Write a Review',
    editReviewTitle: 'Edit Your Review',
    alreadyReviewedNotice: 'You already published a review for this title. You can edit or delete it below.',
    editYourReviewCta: 'Edit my review',
    authorLabel: 'Posting as',
    ratingFieldLabel: 'Your score (1–10)',
    titleFieldLabel: 'Review title',
    titlePlaceholder: 'Summarize your perspective concisely...',
    textFieldLabel: 'Review',
    textPlaceholder: 'Share thoughtful observations on pacing, performances, cinematography, or story...',
    spoilerQuestion: 'Does your review contain spoilers?',
    spoilerNo: 'No, my review does not contain spoilers.',
    spoilerYes: 'Yes, my review contains spoilers.',
    spoilerBadge: 'SPOILER',
    noSpoilersBadge: 'No Spoilers',
    revealSpoiler: 'Reveal Review',
    hideSpoiler: 'Hide Review',
    spoilerWarningTitle: 'Warning: This review contains spoilers for this movie or series.',
    publishReview: 'Publish Review',
    saveChanges: 'Save Changes',
    cancelEdit: 'Cancel',
    reviewsHeading: 'Community Reviews',
    sortLabel: 'Sort by',
    sortNewest: 'Most Recent',
    sortMostHelpful: 'Most Helpful',
    sortHighestRated: 'Highest Rated',
    sortLowestRated: 'Lowest Rated',
    filterLabel: 'Filter',
    filterAll: 'All Reviews',
    filterNoSpoilers: 'Without Spoilers',
    filterSpoilers: 'Contains Spoilers',
    emptyReviewsTitle: 'No reviews yet',
    emptyReviewsDesc: 'No viewer reviews have been submitted for this title yet. Share the first genuine review above.',
    loadingText: 'Loading ratings and reviews...',
    errorTitle: 'Could not load reviews',
    retryButton: 'Try Again',
    helpful: 'Helpful',
    helpfulActive: 'Marked helpful',
    report: 'Report',
    reported: 'Reported locally',
    reportPrompt: 'Why are you reporting this review?',
    reportSubmit: 'Submit Report',
    reportCancel: 'Cancel',
    reportReasons: {
      spoilers: 'Unmarked spoilers',
      harassment: 'Harassment or abuse',
      spam: 'Spam or self-promotion',
      inappropriate: 'Inappropriate content',
      misleading: 'Misleading information',
    },
    edit: 'Edit',
    delete: 'Delete',
    confirmDeletePrompt: 'Delete your review permanently?',
    confirmDeleteYes: 'Delete review',
    editedLabel: 'Edited',
    localNotice: 'Helpful votes, reports, and edits are local browser interactions until NestJS moderation is connected.',
  },
  ar: {
    sectionTitle: 'التقييمات ومراجعات المشاهدين',
    sectionSubtitle: 'تقييمات ومراجعات حقيقية محفوظة محلياً في المتصفح لحين ربطها بالخادم.',
    averageLabel: 'متوسط تقييم الجمهور',
    outOfTen: '/ ١٠',
    ratingsCountSingle: 'تقييم',
    ratingsCountPlural: 'تقييمات',
    noRatingsYet: 'لا توجد تقييمات بعد',
    distributionTitle: 'توزيع التقييمات (١–١٠)',
    yourRatingTitle: 'قيّم هذا العمل',
    yourRatingPrompt: 'اختر تقييماً من ١ إلى ١٠',
    yourRatingSavedPrefix: 'تقييمك',
    removeRating: 'إزالة التقييم',
    writeReviewTitle: 'اكتب مراجعة',
    editReviewTitle: 'تعديل مراجعتك',
    alreadyReviewedNotice: 'لقد نشرت مراجعة لهذا العمل بالفعل. يمكنك تعديلها أو حذفها أدناه.',
    editYourReviewCta: 'تعديل مراجعتي',
    authorLabel: 'النشر باسم',
    ratingFieldLabel: 'تقييمك (١–١٠)',
    titleFieldLabel: 'عنوان المراجعة',
    titlePlaceholder: 'لخّص انطباعك بإيجاز...',
    textFieldLabel: 'نص المراجعة',
    textPlaceholder: 'شارك رأيك حول الإخراج والأداء والقصة والإيقاع...',
    spoilerQuestion: 'هل تحتوي مراجعتك على حرق للأحداث (Spoilers)؟',
    spoilerNo: 'لا، مراجعتي لا تحتوي على حرق للأحداث.',
    spoilerYes: 'نعم، مراجعتي تحتوي على حرق للأحداث.',
    spoilerBadge: 'حرق أحداث',
    noSpoilersBadge: 'بدون حرق',
    revealSpoiler: 'إظهار المراجعة',
    hideSpoiler: 'إخفاء المراجعة',
    spoilerWarningTitle: 'تحذير: تحتوي هذه المراجعة على تفاصيل تكشف نهاية أو أحداث العمل.',
    publishReview: 'نشر المراجعة',
    saveChanges: 'حفظ التعديلات',
    cancelEdit: 'إلغاء',
    reviewsHeading: 'مراجعات المجتمع',
    sortLabel: 'ترتيب حسب',
    sortNewest: 'الأحدث',
    sortMostHelpful: 'الأكثر فائدة',
    sortHighestRated: 'الأعلى تقييماً',
    sortLowestRated: 'الأقل تقييماً',
    filterLabel: 'تصفية',
    filterAll: 'كل المراجعات',
    filterNoSpoilers: 'بدون حرق أحداث',
    filterSpoilers: 'تحتوي على حرق',
    emptyReviewsTitle: 'لا توجد مراجعات بعد',
    emptyReviewsDesc: 'لم تُضف أي مراجعات لهذا العمل حتى الآن. كن أول من يشارك مراجعة حقيقية أعلاه.',
    loadingText: 'جاري تحميل التقييمات والمراجعات...',
    errorTitle: 'تعذّر تحميل المراجعات',
    retryButton: 'إعادة المحاولة',
    helpful: 'مفيد',
    helpfulActive: 'مُعلّم كمفيد',
    report: 'إبلاغ',
    reported: 'تم الإبلاغ محلياً',
    reportPrompt: 'ما سبب الإبلاغ عن هذه المراجعة؟',
    reportSubmit: 'إرسال البلاغ',
    reportCancel: 'إلغاء',
    reportReasons: {
      spoilers: 'حرق أحداث بدون تحذير',
      harassment: 'إساءة أو مضايقة',
      spam: 'محتوى متكرر أو ترويجي',
      inappropriate: 'محتوى غير لائق',
      misleading: 'معلومات مضللة',
    },
    edit: 'تعديل',
    delete: 'حذف',
    confirmDeletePrompt: 'هل تريد حذف مراجعتك نهائياً؟',
    confirmDeleteYes: 'حذف المراجعة',
    editedLabel: 'معدّلة',
    localNotice: 'تُحفظ التقييمات والتصويتات والبلاغات محلياً كنسخة أولية لحين ربطها بخدمة NestJS.',
  },
  fa: {
    sectionTitle: 'امتیازها و نقدهای تماشاگران',
    sectionSubtitle: 'امتیازها و نقدهای واقعی ذخیره‌شده در مرورگر تا زمان اتصال به سرور NestJS.',
    averageLabel: 'میانگین امتیاز مخاطبان',
    outOfTen: '/ ۱۰',
    ratingsCountSingle: 'امتیاز',
    ratingsCountPlural: 'امتیاز',
    noRatingsYet: 'هنوز امتیازی ثبت نشده است',
    distributionTitle: 'توزیع امتیازها (۱ تا ۱۰)',
    yourRatingTitle: 'امتیاز شما به این اثر',
    yourRatingPrompt: 'یک امتیاز از ۱ تا ۱۰ انتخاب کنید',
    yourRatingSavedPrefix: 'امتیاز شما',
    removeRating: 'حذف امتیاز',
    writeReviewTitle: 'نوشتن نقد',
    editReviewTitle: 'ویرایش نقد شما',
    alreadyReviewedNotice: 'شما قبلاً برای این اثر نقدی ثبت کرده‌اید. می‌توانید آن را در پایین ویرایش یا حذف کنید.',
    editYourReviewCta: 'ویرایش نقد من',
    authorLabel: 'ارسال با نام',
    ratingFieldLabel: 'امتیاز شما (۱ تا ۱۰)',
    titleFieldLabel: 'عنوان نقد',
    titlePlaceholder: 'دیدگاه خود را کوتاه خلاصه کنید...',
    textFieldLabel: 'متن نقد',
    textPlaceholder: 'نظر خود درباره کارگردانی، بازیگری، فیلم‌برداری یا داستان را بنویسید...',
    spoilerQuestion: 'آیا نقد شما حاوی لو رفتن داستان (اسپویل) است؟',
    spoilerNo: 'خیر، نقد من حاوی اسپویل نیست.',
    spoilerYes: 'بله، نقد من حاوی اسپویل (لو دادن داستان) است.',
    spoilerBadge: 'اسپویل',
    noSpoilersBadge: 'بدون اسپویل',
    revealSpoiler: 'نمایش نقد',
    hideSpoiler: 'پنهان کردن نقد',
    spoilerWarningTitle: 'هشدار: این نقد حاوی اطلاعاتی است که داستان فیلم یا سریال را لو می‌دهد.',
    publishReview: 'انتشار نقد',
    saveChanges: 'ذخیره تغییرات',
    cancelEdit: 'انصراف',
    reviewsHeading: 'Community Reviews',
    sortLabel: 'مرتب‌سازی',
    sortNewest: 'جدیدترین',
    sortMostHelpful: 'مفیدترین',
    sortHighestRated: 'بالاترین امتیاز',
    sortLowestRated: 'پایین‌ترین امتیاز',
    filterLabel: 'فیلتر',
    filterAll: 'همه نقدها',
    filterNoSpoilers: 'بدون اسپویل',
    filterSpoilers: 'دارای اسپویل',
    emptyReviewsTitle: 'هنوز نقدی ثبت نشده است',
    emptyReviewsDesc: 'تاکنون نقدی برای این اثر ثبت نشده است. اولین نقد واقعی را در بالا بنویسید.',
    loadingText: 'در حال بارگذاری امتیازها و نقدها...',
    errorTitle: 'خطا در بارگذاری نقدها',
    retryButton: 'تلاش مجدد',
    helpful: 'مفید بود',
    helpfulActive: 'مفید ثبت شد',
    report: 'گزارش',
    reported: 'گزارش محلی ثبت شد',
    reportPrompt: 'دلیل گزارش این نقد چیست؟',
    reportSubmit: 'ثبت گزارش',
    reportCancel: 'انصراف',
    reportReasons: {
      spoilers: 'لو دادن داستان بدون هشدار',
      harassment: 'توهین یا آزار',
      spam: 'هرزنامه یا تبلیغات',
      inappropriate: 'محتوای نامناسب',
      misleading: 'اطلاعات گمراه‌کننده',
    },
    edit: 'ویرایش',
    delete: 'حذف',
    confirmDeletePrompt: 'آیا از حذف دائمی نقد خود مطمئن هستید؟',
    confirmDeleteYes: 'حذف نقد',
    editedLabel: 'ویرایش‌شده',
    localNotice: 'رأی مفید، گزارش و ویرایش نقد تا زمان اتصال به بک‌اند NestJS به صورت محلی ذخیره می‌شود.',
  },
};
