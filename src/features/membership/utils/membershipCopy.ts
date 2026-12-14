import { Language } from '../../../types/streaming';
import { MembershipStatus } from '../models/membershipModel';

export interface MembershipCopyBundle {
  kicker: string;
  heading: string;
  welcomeBack: string;
  manageSubtitle: string;
  membershipIdLabel: string;
  memberSinceLabel: string;
  statusLabel: string;
  validThruLabel: string;
  startDateLabel: string;
  expirationDateLabel: string;
  nextBillingDateLabel: string;
  autoRenewLabel: string;
  autoRenewActive: string;
  autoRenewDisabled: string;
  autoRenewToggleCta: string;
  autoRenewConfirmDisable: string;
  autoRenewConfirmEnable: string;

  // Countdown & Progress
  countdownHeading: string;
  countdownSubheading: string;
  daysUnit: string;
  hoursUnit: string;
  minutesUnit: string;
  secondsUnit: string;
  timeRemainingLabel: string;
  timeConsumedLabel: string;
  totalDurationLabel: string;
  elapsedLabel: string;
  remainingLabel: string;
  percentConsumed: string;
  percentRemaining: string;

  // Status badges & banners
  statuses: Record<
    MembershipStatus,
    {
      badge: string;
      title: string;
      description: string;
    }
  >;

  // Benefits
  benefitsHeading: string;
  benefitsSubtitle: string;
  includedInPlan: string;
  notIncluded: string;
  upgradeToUnlock: string;
  compareAllPlansCta: string;
  benefitsList: {
    videoQuality: { title: string; desc: string };
    concurrency: { title: string; desc: string };
    audio: { title: string; desc: string };
    devices: { title: string; desc: string };
    library: { title: string; desc: string };
    adFree: { title: string; desc: string };
    offline: { title: string; desc: string };
    subtitles: { title: string; desc: string };
  };

  // Renewal & Upgrades
  renewalHeading: string;
  renewalSubtitle: string;
  renewCurrentPlanCta: string;
  upgradePlanCta: string;
  renewMonths1: string;
  renewMonths6: string;
  renewMonths12: string;
  bestValueTag: string;
  flexibleTag: string;
  currentPlanTag: string;
  activePlanSummary: string;
  cancelMembershipCta: string;
  reactivateMembershipCta: string;
  cancelDisclaimer: string;

  // History
  historyHeading: string;
  historySubtitle: string;
  filterAll: string;
  filterCompleted: string;
  filterActive: string;
  filterRenewed: string;
  noHistoryTitle: string;
  noHistoryDesc: string;
  invoiceCol: string;
  planCol: string;
  dateCol: string;
  periodCol: string;
  amountCol: string;
  statusCol: string;
  downloadReceipt: string;
  receiptDownloadedToast: string;

  // Smart Notifications
  notifsHeading: string;
  notifsSubtitle: string;
  urgentExpiryWarning: string;
  soonExpiryWarning: string;
  expiredAlert: string;
  emailAlertsLabel: string;
  emailAlertsDesc: string;
  inAppRemindersLabel: string;
  inAppRemindersDesc: string;
  billingReceiptsLabel: string;
  billingReceiptsDesc: string;

  // Analytics
  analyticsHeading: string;
  activeDaysMetric: string;
  remainingDaysMetric: string;
  renewalsMetric: string;
  tierRankMetric: string;

  // Simulator for QA & Dev
  simulatorHeading: string;
  simulatorSubtitle: string;
  scenarioActiveGold: string;
  scenarioExpiringSoon: string;
  scenarioExpired: string;
  scenarioCancelled: string;
  scenarioPending: string;
  scenarioNoSub: string;
  scenarioStandard: string;
  scenarioBlack: string;
  resetDefaultCta: string;
}

export const MEMBERSHIP_COPY: Record<Language, MembershipCopyBundle> = {
  en: {
    kicker: 'YOUR MEMBERSHIP',
    heading: 'Cinema Membership Center',
    welcomeBack: 'Welcome back,',
    manageSubtitle:
      'Manage your luxury FENZO subscription, monitor active streaming time, explore exclusive benefits, and customize auto-renewal.',
    membershipIdLabel: 'MEMBER ID',
    memberSinceLabel: 'Member Since',
    statusLabel: 'STATUS',
    validThruLabel: 'VALID THRU',
    startDateLabel: 'Start Date',
    expirationDateLabel: 'Expiration Date',
    nextBillingDateLabel: 'Next Billing Cycle',
    autoRenewLabel: 'Auto-Renewal',
    autoRenewActive: 'Active (Renews automatically)',
    autoRenewDisabled: 'Disabled (Manual renewal)',
    autoRenewToggleCta: 'Manage Auto-Renew',
    autoRenewConfirmDisable: 'Turn off auto-renewal for next cycle?',
    autoRenewConfirmEnable: 'Enable seamless auto-renewal for your cinema pass?',

    countdownHeading: 'Remaining Cinema Time',
    countdownSubheading: 'Real-time subscription countdown synchronized with your access credentials.',
    daysUnit: 'DAYS',
    hoursUnit: 'HOURS',
    minutesUnit: 'MINS',
    secondsUnit: 'SECS',
    timeRemainingLabel: 'Time Remaining',
    timeConsumedLabel: 'Time Consumed',
    totalDurationLabel: 'Total Duration',
    elapsedLabel: 'Elapsed Time',
    remainingLabel: 'Remaining Time',
    percentConsumed: 'Consumed',
    percentRemaining: 'Remaining',

    statuses: {
      active: {
        badge: 'ACTIVE MEMBERSHIP',
        title: 'Membership is Active',
        description: 'Your cinema privileges and 4K streaming access are active and fully authorized.',
      },
      expiring_soon: {
        badge: 'EXPIRING SOON',
        title: 'Subscription Expiring Soon',
        description: 'Your cinema pass will expire within the week. Renew now to avoid interruption.',
      },
      expired: {
        badge: 'MEMBERSHIP EXPIRED',
        title: 'Subscription Expired',
        description: 'Your cinema pass has lapsed. Renew your membership to regain full 4K library access.',
      },
      cancelled: {
        badge: 'SCHEDULED TO END',
        title: 'Cancellation Scheduled',
        description: 'Auto-renewal is cancelled. Your 4K cinema access remains fully active until your expiration date.',
      },
      pending: {
        badge: 'ACTIVATION PENDING',
        title: 'Payment Verification Pending',
        description: 'Your payment is being verified by your bank. Privileges will unlock immediately upon settlement.',
      },
      none: {
        badge: 'NO ACTIVE PASS',
        title: 'No Active Subscription',
        description: 'You are viewing as a guest. Select a cinematic membership pass to unlock all films and series.',
      },
    },

    benefitsHeading: 'Your Exclusive Benefits',
    benefitsSubtitle: 'Privileges and playback specifications tied to your current membership tier.',
    includedInPlan: 'Included in your tier',
    notIncluded: 'Available on higher tier',
    upgradeToUnlock: 'Upgrade to Unlock',
    compareAllPlansCta: 'Compare All Plans',
    benefitsList: {
      videoQuality: {
        title: 'Cinematic Visual Resolution',
        desc: 'Mastered in 4K Dolby Vision & HDR10+ for crystal-clear clarity.',
      },
      concurrency: {
        title: 'Simultaneous Screens',
        desc: 'Concurrent streaming across your household without interruption.',
      },
      audio: {
        title: 'Acoustic Sound Profile',
        desc: 'Dolby Atmos Spatial Audio mastered for high-fidelity theater sound.',
      },
      devices: {
        title: 'Ecosystem Devices',
        desc: 'Smart TVs, Apple TV, Android TV, iPad, tablets, phone, and web browser.',
      },
      library: {
        title: 'FENZO Originals & Pre-releases',
        desc: 'Priority premiere access to festival films, director cuts, and exclusive series.',
      },
      adFree: {
        title: '100% Ad-Free Experience',
        desc: 'Zero commercial interruptions from start to finish.',
      },
      offline: {
        title: 'Offline Video Downloads',
        desc: 'Download films and series for offline viewing while travelling.',
      },
      subtitles: {
        title: 'Custom Multi-Language Subtitles',
        desc: 'Adjust typography, sizing, colors, and timing across EN / AR / FA tracks.',
      },
    },

    renewalHeading: 'Renewal & Plan Options',
    renewalSubtitle: 'Extend your cinema access or upgrade your tier with seamless pricing.',
    renewCurrentPlanCta: 'Renew Current Plan',
    upgradePlanCta: 'Upgrade to Signature',
    renewMonths1: '1 Month Renewal',
    renewMonths6: '6 Months Renewal',
    renewMonths12: '1 Year Renewal',
    bestValueTag: 'BEST VALUE · SAVE 35%',
    flexibleTag: 'FLEXIBLE ACCESS',
    currentPlanTag: 'CURRENT TIER',
    activePlanSummary: 'You are currently enjoying the FENZO cinema library.',
    cancelMembershipCta: 'Cancel Membership',
    reactivateMembershipCta: 'Reactivate Auto-Renewal',
    cancelDisclaimer:
      'If you cancel, you will retain complete streaming access until the scheduled expiration date.',

    historyHeading: 'Subscription & Invoice History',
    historySubtitle: 'Official transaction records, billing receipts, and past renewals.',
    filterAll: 'All Records',
    filterCompleted: 'Completed',
    filterActive: 'Active Cycle',
    filterRenewed: 'Renewed',
    noHistoryTitle: 'No Subscription History Found',
    noHistoryDesc: 'Completed purchases and billing receipts will appear here.',
    invoiceCol: 'Invoice',
    planCol: 'Membership Plan',
    dateCol: 'Billing Date',
    periodCol: 'Coverage Period',
    amountCol: 'Amount',
    statusCol: 'Status',
    downloadReceipt: 'Download Receipt',
    receiptDownloadedToast: 'Official receipt generated & saved',

    notifsHeading: 'Smart Expiration Alerts',
    notifsSubtitle: 'Automated reminders ensuring you never lose cinema access unexpectedly.',
    urgentExpiryWarning: 'Urgent: Your cinema pass expires in less than 24 hours!',
    soonExpiryWarning: 'Reminder: Your cinema pass expires in 7 days.',
    expiredAlert: 'Your subscription has expired. Renew to resume playback.',
    emailAlertsLabel: 'Email Renewal Alerts',
    emailAlertsDesc: 'Receive notification 7 days, 3 days, and 1 day before expiration.',
    inAppRemindersLabel: 'In-App Reminder Banners',
    inAppRemindersDesc: 'Show unobtrusive expiration badges on playback and navigation.',
    billingReceiptsLabel: 'PDF Billing Receipts',
    billingReceiptsDesc: 'Send formal payment receipts to your registered email.',

    analyticsHeading: 'Membership Summary',
    activeDaysMetric: 'Active Member Days',
    remainingDaysMetric: 'Days Remaining',
    renewalsMetric: 'Completed Cycles',
    tierRankMetric: 'Current Tier Status',

    simulatorHeading: 'Scenario Simulator (QA & Testing)',
    simulatorSubtitle: 'Test all 6 membership states and tier aesthetics with realistic data.',
    scenarioActiveGold: 'Active Gold',
    scenarioExpiringSoon: 'Expiring Soon (3 Days)',
    scenarioExpired: 'Expired (0 Days)',
    scenarioCancelled: 'Cancelled (Active till End)',
    scenarioPending: 'Pending Payment',
    scenarioNoSub: 'No Subscription',
    scenarioStandard: 'Standard Tier (Ice Blue)',
    scenarioBlack: 'Black Tier (Platinum)',
    resetDefaultCta: 'Reset to Layla’s Account',
  },

  ar: {
    kicker: 'عضويتك السينمائية',
    heading: 'مركز العضوية والاشتراكات',
    welcomeBack: 'مرحباً بعودتك،',
    manageSubtitle:
      'إدارة اشتراكك الفاخر في FENZO، ومتابعة الوقت المتبقي للبث، واستكشاف المزايا الحصرية، وتخصيص التجديد التلقائي.',
    membershipIdLabel: 'رقم العضوية',
    memberSinceLabel: 'عضو منذ',
    statusLabel: 'الحالة',
    validThruLabel: 'صالح حتى',
    startDateLabel: 'تاريخ البدء',
    expirationDateLabel: 'تاريخ الانتهاء',
    nextBillingDateLabel: 'دورة الدفع القادمة',
    autoRenewLabel: 'التجديد التلقائي',
    autoRenewActive: 'مفعل (يتجدد تلقائياً)',
    autoRenewDisabled: 'معطل (تجديد يدوي)',
    autoRenewToggleCta: 'إدارة التجديد التلقائي',
    autoRenewConfirmDisable: 'هل تود إيقاف التجديد التلقائي للدورة القادمة؟',
    autoRenewConfirmEnable: 'هل تود تفعيل التجديد التلقائي لاشتراكك السينمائي؟',

    countdownHeading: 'الوقت المتبقي للعضوية',
    countdownSubheading: 'عداد تنازلي دقيق ولحظي متزامن مع تصريح وصولك السينمائي.',
    daysUnit: 'يوم',
    hoursUnit: 'ساعة',
    minutesUnit: 'دقيقة',
    secondsUnit: 'ثانية',
    timeRemainingLabel: 'الوقت المتبقي',
    timeConsumedLabel: 'الوقت المستهلك',
    totalDurationLabel: 'المدة الإجمالية',
    elapsedLabel: 'المدة المنقضية',
    remainingLabel: 'المدة المتبقية',
    percentConsumed: 'المستهلك',
    percentRemaining: 'المتبقي',

    statuses: {
      active: {
        badge: 'عضوية نشطة',
        title: 'الاشتراك نشط ومصرح',
        description: 'امتيازاتك السينمائية وبث 4K نشطة ومتاحة بكامل المزايا.',
      },
      expiring_soon: {
        badge: 'ينتهي قريباً',
        title: 'الاشتراك قارب على الانتهاء',
        description: 'ستنتهي باقتك خلال أسبوع. جدد الآن لضمان استمرار المشاهدة دون انقطاع.',
      },
      expired: {
        badge: 'عضوية منتهية',
        title: 'انتهت صلاحية الاشتراك',
        description: 'انتهت باقتك السينمائية. جدد عضويتك لاستعادة الوصول إلى مكتبة 4K الكاملة.',
      },
      cancelled: {
        badge: 'مجدول للإلغاء',
        title: 'تم إيقاف التجديد',
        description: 'تم إلغاء التجديد التلقائي. سيظل وصولك السينمائي نشطاً بالكامل حتى موعد الانتهاء.',
      },
      pending: {
        badge: 'قيد التفعيل',
        title: 'بانتظار تأكيد الدفع',
        description: 'عملية الدفع قيد المعالجة البنكية، وسيتم فتح الامتيازات فوراً عند التأكيد.',
      },
      none: {
        badge: 'لا يوجد اشتراك',
        title: 'تصفح بدون اشتراك نشط',
        description: 'أنت تتصفح كزائر. اختر إحدى باقات العضوية السينمائية لفتح جميع الأفلام والمسلسلات.',
      },
    },

    benefitsHeading: 'مزاياك السينمائية الحصرية',
    benefitsSubtitle: 'المواصفات والامتيازات الفنية المرتبطة بباقة اشتراكك الحالية.',
    includedInPlan: 'مضمنة في باقتك',
    notIncluded: 'متاحة في باقة أعلى',
    upgradeToUnlock: 'ترقية للفتح',
    compareAllPlansCta: 'مقارنة كافة الباقات',
    benefitsList: {
      videoQuality: {
        title: 'دقة العرض السينمائي',
        desc: 'ماسترينغ فائق الجودة بدقة 4K Dolby Vision و HDR10+ لأعلى وضوح.',
      },
      concurrency: {
        title: 'الشاشات المتزامنة',
        desc: 'مشاهدة متزامنة عبر أجهزة العائلة دون أي تعارض.',
      },
      audio: {
        title: 'الملف الصوتي المسرحي',
        desc: 'صوت مكاني Dolby Atmos لتجربة سينمائية متكاملة.',
      },
      devices: {
        title: 'منظومة الأجهزة',
        desc: 'تلفزيونات ذكية، Apple TV، أندرويد TV، أجهزة لوحية، هواتف ومتصفح الويب.',
      },
      library: {
        title: 'أعمال FENZO الأصلية والعروض الحصرية',
        desc: 'أولوية المشاهدة لأفلام المهرجانات، نسخ المخرج، والمسلسلات الحصرية.',
      },
      adFree: {
        title: 'تجربة خالية تماماً من الإعلانات',
        desc: 'بدون أي انقطاع تجاري من بداية العمل حتى نهايته.',
      },
      offline: {
        title: 'تحميل الأعمال للمشاهدة بدون إنترنت',
        desc: 'حمّل أفلامك ومسلسلاتك المفضلة للمشاهدة أثناء السفر.',
      },
      subtitles: {
        title: 'تخصيص الترجمة متعددة اللغات',
        desc: 'تحكم في حجم ولون وتوقيت خطوط الترجمة باللغات العربية والإنجليزية والفارسية.',
      },
    },

    renewalHeading: 'خيارات التجديد والترقية',
    renewalSubtitle: 'تمديد اشتراكك السينمائي أو الترقية لباقة أعلى بأسعار سلسة.',
    renewCurrentPlanCta: 'تجديد الباقة الحالية',
    upgradePlanCta: 'ترقية إلى سيجنتشر',
    renewMonths1: 'تجديد لشهر واحد',
    renewMonths6: 'تجديد لـ ٦ أشهر',
    renewMonths12: 'تجديد سنوي كامل',
    bestValueTag: 'أفضل قيمة · وفر ٣٥٪',
    flexibleTag: 'وصول مرن',
    currentPlanTag: 'باقتك الحالية',
    activePlanSummary: 'أنت تستمتع حالياً بمكتبة FENZO السينمائية الكاملة.',
    cancelMembershipCta: 'إلغاء الاشتراك',
    reactivateMembershipCta: 'إعادة تفعيل التجديد',
    cancelDisclaimer:
      'في حال الإلغاء، ستحتفظ بحق المشاهدة الكامل حتى تاريخ الانتهاء المجدول دون أي توقف.',

    historyHeading: 'سجل الاشتراكات والفواتير',
    historySubtitle: 'السجلات المالية الرسمية، إيصالات الدفع، ودورات التجديد السابقة.',
    filterAll: 'كافة السجلات',
    filterCompleted: 'المكتملة',
    filterActive: 'الدورة النشطة',
    filterRenewed: 'المجددة',
    noHistoryTitle: 'لا توجد سجلات اشتراك سابقة',
    noHistoryDesc: 'ستظهر هنا الإيصالات الرسمية وعمليات الشراء المكتملة.',
    invoiceCol: 'رقم الفاتورة',
    planCol: 'باقة الاشتراك',
    dateCol: 'تاريخ الفاتورة',
    periodCol: 'فترة التغطية',
    amountCol: 'المبلغ',
    statusCol: 'الحالة',
    downloadReceipt: 'تحميل الإيصال',
    receiptDownloadedToast: 'تم إنشاء الإيصال الرسمي وحفظه بنجاح',

    notifsHeading: 'تنبيهات الانتهاء الذكية',
    notifsSubtitle: 'إشعارات تلقائية تضمن عدم انقطاع وصولك السينمائي المفاجئ.',
    urgentExpiryWarning: 'عاجل: باقتك السينمائية تنتهي خلال أقل من ٢٤ ساعة!',
    soonExpiryWarning: 'تذكير: باقتك السينمائية ستنتهي خلال ٧ أيام.',
    expiredAlert: 'انتهت صلاحية اشتراكك. جدد الآن لمتابعة المشاهدة.',
    emailAlertsLabel: 'تنبيهات البريد الإلكتروني',
    emailAlertsDesc: 'تلقي إشعار قبل ٧ أيام، ٣ أيام، ويوم واحد من موعد الانتهاء.',
    inAppRemindersLabel: 'تنبيهات التطبيق',
    inAppRemindersDesc: 'إظهار شريط تنبيه لطيف على الشاشات وقوائم التشغيل.',
    billingReceiptsLabel: 'إيصالات الدفع بصيغة PDF',
    billingReceiptsDesc: 'إرسال نسخ الإيصالات الرسمية إلى بريدك الإلكتروني.',

    analyticsHeading: 'ملخص العضوية',
    activeDaysMetric: 'أيام العضوية النشطة',
    remainingDaysMetric: 'الأيام المتبقية',
    renewalsMetric: 'دورات التجديد',
    tierRankMetric: 'مستوى الباقة',

    simulatorHeading: 'محاكي السيناريوهات (للاختبار والمراجعة)',
    simulatorSubtitle: 'اختبر جميع حالات الاشتراك الست وتصاميم الباقات بواقعية تامة.',
    scenarioActiveGold: 'اشتراك ذهبي نشط',
    scenarioExpiringSoon: 'ينتهي قريباً (٣ أيام)',
    scenarioExpired: 'منتهي (٠ يوم)',
    scenarioCancelled: 'ملغى (نشط حتى الموعد)',
    scenarioPending: 'بانتظار الدفع',
    scenarioNoSub: 'بدون اشتراك',
    scenarioStandard: 'الباقة القياسية (أزرق جليدي)',
    scenarioBlack: 'باقة بلاك (بلاتينيوم)',
    resetDefaultCta: 'استعادة حساب ليلى الأساسي',
  },

  fa: {
    kicker: 'مرکز عضویت اختصاصی',
    heading: 'داشبورد اشتراک و عضویت سینمایی',
    welcomeBack: 'خوش آمدید،',
    manageSubtitle:
      'مدیریت اشتراک لوکس FENZO، مشاهده زمان دقیق باقی‌مانده، بررسی امتیازات انحصاری و تنظیمات تمدید خودکار.',
    membershipIdLabel: 'شناسه عضویت',
    memberSinceLabel: 'عضو از تاریخ',
    statusLabel: 'وضعیت',
    validThruLabel: 'معتبر تا',
    startDateLabel: 'تاریخ آغاز',
    expirationDateLabel: 'تاریخ انقضا',
    nextBillingDateLabel: 'دوره پرداخت بعدی',
    autoRenewLabel: 'تمدید خودکار',
    autoRenewActive: 'فعال (تمدید خودکار)',
    autoRenewDisabled: 'غیرفعال (تمدید دستی)',
    autoRenewToggleCta: 'مدیریت تمدید خودکار',
    autoRenewConfirmDisable: 'آیا مایل به خاموش کردن تمدید خودکار برای دوره بعد هستید؟',
    autoRenewConfirmEnable: 'آیا تمدید خودکار اشتراک سینمایی فعال شود؟',

    countdownHeading: 'زمان باقی‌مانده تا پایان عضویت',
    countdownSubheading: 'شمارش معکوس دقیق و لحظه‌ای هماهنگ با مجوزهای پخش سینمایی شما.',
    daysUnit: 'روز',
    hoursUnit: 'ساعت',
    minutesUnit: 'دقیقه',
    secondsUnit: 'ثانیه',
    timeRemainingLabel: 'زمان باقی‌مانده',
    timeConsumedLabel: 'زمان سپری‌شده',
    totalDurationLabel: 'کل دوره',
    elapsedLabel: 'سپری‌شده',
    remainingLabel: 'باقی‌مانده',
    percentConsumed: 'مصرف‌شده',
    percentRemaining: 'باقی‌مانده',

    statuses: {
      active: {
        badge: 'اشتراک فعال',
        title: 'عضویت فعال و مجاز',
        description: 'امتیازات سینمایی و دسترسی به پخش 4K شما کاملاً فعال و بدون محدودیت است.',
      },
      expiring_soon: {
        badge: 'نزدیک به انقضا',
        title: 'اشتراک رو به پایان است',
        description: 'اشتراک شما تا کمتر از یک هفته دیگر منقضی می‌شود. برای جلوگیری از قطعی تمدید کنید.',
      },
      expired: {
        badge: 'اشتراک منقضی‌شده',
        title: 'پایان اعتبار عضویت',
        description: 'اعتبار عضویت سینمایی شما به پایان رسیده است. برای تماشای آثار 4K اشتراک خود را تمدید کنید.',
      },
      cancelled: {
        badge: 'زمان‌بندی‌شده برای لغو',
        title: 'تمدید خودکار متوقف شد',
        description: 'تمدید خودکار لغو شده است. دسترسی کامل سینمایی شما تا موعد انقضا کاملاً فعال خواهد ماند.',
      },
      pending: {
        badge: 'در انتظار فعال‌سازی',
        title: 'در انتظار تأیید پرداخت',
        description: 'تراکنش در حال پردازش در شبکه بانکی است و به محض تأیید نهایی فوراً فعال خواهد شد.',
      },
      none: {
        badge: 'بدون اشتراک فعال',
        title: 'مشاهده به عنوان کاربر مهمان',
        description: 'شما در حال مشاهده مهمان هستید. برای دسترسی به آرشیو کامل فیلم‌ها و سریال‌ها، اشتراک تهیه کنید.',
      },
    },

    benefitsHeading: 'امتیازات انحصاری شما',
    benefitsSubtitle: 'مشخصات فنی و امکانات اختصاصی متصل به رده اشتراک فعلی شما.',
    includedInPlan: 'موجود در اشتراک شما',
    notIncluded: 'موجود در رده‌های بالاتر',
    upgradeToUnlock: 'ارتقا برای آزادسازی',
    compareAllPlansCta: 'مقایسه تمام طرح‌ها',
    benefitsList: {
      videoQuality: {
        title: 'کیفیت تصویر سینمایی',
        desc: 'کیفیت فوق‌العاده 4K Dolby Vision و HDR10+ برای شفاف‌ترین تجربه تماشا.',
      },
      concurrency: {
        title: 'دستگاه‌های هم‌زمان',
        desc: 'پخش هم‌زمان در سراسر منزل بدون ایجاد تداخل.',
      },
      audio: {
        title: 'صدای فراگیر سالن سینما',
        desc: 'صدای فضایی Dolby Atmos با وضوح استودیویی.',
      },
      devices: {
        title: 'دستگاه‌های پشتیبانی‌شده',
        desc: 'تلویزیون‌های هوشمند، Apple TV، اندروید تی‌وی، تبلت‌ها، موبایل و مرورگر وب.',
      },
      library: {
        title: 'آثار اختصاصی FENZO و پیش‌نمایش‌ها',
        desc: 'اولویت تماشای فیلم‌های جشنواره‌ای، نسخه‌های کارگردان و سریال‌های انحصاری.',
      },
      adFree: {
        title: '۱۰۰٪ بدون تبلیغات',
        desc: 'تماشای کاملاً پیوسته و بدون وقفه از ابتدا تا انتهای اثر.',
      },
      offline: {
        title: 'دانلود و تماشای آفلاین',
        desc: 'دانلود فیلم‌ها و سریال‌ها برای تماشا در سفر بدون نیاز به اینترنت.',
      },
      subtitles: {
        title: 'زیرنویس شخصی‌سازی‌شده چندزبانه',
        desc: 'تنظیم فونت، اندازه، رنگ و هماهنگی زیرنویس‌های فارسی، عربی و انگلیسی.',
      },
    },

    renewalHeading: 'گزینه‌های تمدید و ارتقا',
    renewalSubtitle: 'تمدید دوره سینمایی یا ارتقای رده با تعرفه‌های شفاف و منصفانه.',
    renewCurrentPlanCta: 'تمدید اشتراک فعلی',
    upgradePlanCta: 'ارتقا به بلک سیگنچر',
    renewMonths1: 'تمدید ۱ ماهه',
    renewMonths6: 'تمدید ۶ ماهه',
    renewMonths12: 'تمدید ۱ ساله کامل',
    bestValueTag: 'بیشترین صرفه · ۳۵٪ تخفیف',
    flexibleTag: 'دسترسی انعطاف‌پذیر',
    currentPlanTag: 'طرح فعلی شما',
    activePlanSummary: 'شما هم‌اکنون به کل آرشیو سینمای FENZO دسترسی دارید.',
    cancelMembershipCta: 'لغو تمدید خودکار',
    reactivateMembershipCta: 'فعال‌سازی مجدد تمدید خودکار',
    cancelDisclaimer:
      'در صورت لغو، تا آخرین روز موعد انقضا دسترسی شما به تماشای فیلم‌ها قطع نخواهد شد.',

    historyHeading: 'سوابق عضویت و صورت‌حساب‌ها',
    historySubtitle: 'رسیدهای مالی معتبر، فاکتورهای رسمی و سوابق تمدیدهای پیشین.',
    filterAll: 'همه سوابق',
    filterCompleted: 'تکمیل‌شده',
    filterActive: 'دوره فعال',
    filterRenewed: 'تمدیدشده',
    noHistoryTitle: 'هیچ سابقه‌ای ثبت نشده است',
    noHistoryDesc: 'فاکتورها و پرداخت‌های تکمیل‌شده شما در این بخش نمایش داده می‌شوند.',
    invoiceCol: 'شماره فاکتور',
    planCol: 'طرح عضویت',
    dateCol: 'تاریخ صدور',
    periodCol: 'دوره پوشش',
    amountCol: 'مبلغ',
    statusCol: 'وضعیت',
    downloadReceipt: 'دریافت فاکتور',
    receiptDownloadedToast: 'فاکتور رسمی دانلود و ذخیره شد',

    notifsHeading: 'هشدارهای هوشمند انقضا',
    notifsSubtitle: 'یادآورهای خودکار برای اطمینان از پیوستگی دسترسی سینمایی شما.',
    urgentExpiryWarning: 'فوری: کمتر از ۲۴ ساعت تا پایان اعتبار اشتراک شما باقی مانده است!',
    soonExpiryWarning: 'یادآوری: اشتراک سینمایی شما ۷ روز دیگر به پایان می‌رسد.',
    expiredAlert: 'اشتراک شما منقضی شده است. برای از سرگیری پخش تمدید کنید.',
    emailAlertsLabel: 'هشدارهای ایمیلی تمدید',
    emailAlertsDesc: 'دریافت ایمیل یادآوری در ۷ روز، ۳ روز و ۱ روز مانده به انقضا.',
    inAppRemindersLabel: 'بنرهای یادآور درون‌برنامه‌ای',
    inAppRemindersDesc: 'نمایش نشان کوچک یادآور در صفحه اصلی و پخش‌کننده.',
    billingReceiptsLabel: 'رسید رسمی پرداخت',
    billingReceiptsDesc: 'ارسال خودکار فاکتور به آدرس ایمیل ثبت‌شده شما.',

    analyticsHeading: 'خلاصه وضعیت عضویت',
    activeDaysMetric: 'روزهای عضویت فعال',
    remainingDaysMetric: 'روزهای باقی‌مانده',
    renewalsMetric: 'دوره‌های تمدید',
    tierRankMetric: 'رده اشتراک',

    simulatorHeading: 'شبیه‌ساز وضعیت‌ها (ویژه بررسی و آزمایش)',
    simulatorSubtitle: 'تمام ۶ وضعیت اشتراک و ۳ رده بصری را با اطلاعات واقعی شبیه‌سازی کنید.',
    scenarioActiveGold: 'اشتراک طلایی فعال',
    scenarioExpiringSoon: 'رو به پایان (۳ روز)',
    scenarioExpired: 'منقضی‌شده (۰ روز)',
    scenarioCancelled: 'لغوشده (فعال تا موعد)',
    scenarioPending: 'در انتظار پرداخت',
    scenarioNoSub: 'بدون اشتراک',
    scenarioStandard: 'رده استاندارد (آبی یخی)',
    scenarioBlack: 'رده بلک (پلاتین)',
    resetDefaultCta: 'بازنشانی به حساب اصلی لیلا',
  },
};
