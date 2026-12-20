import { Language, LocalizedText } from '../types/streaming';

export type SubscriptionPlanTier = 'monthly' | 'six_months' | 'yearly';
export type AccountPlanId = 'standard' | 'cinema' | 'signature';
export type PaymentMethodId = 'card_gateway' | 'digital_wallet' | 'direct_billing';
export type CheckoutStatus = 'idle' | 'processing' | 'provider_required' | 'confirmed' | 'error';

export interface SubscriptionPlanConfig {
  id: SubscriptionPlanTier;
  accountPlanId: AccountPlanId;
  durationMonths: 1 | 6 | 12;
  /**
   * Configurable pricing metadata.
   * Update these values or wire to your backend billing catalog before live launch.
   */
  configuredPrice: number;
  currency: string;
  isConfigurablePlaceholder: boolean;
  tierVariant: 'standard' | 'featured' | 'annual';
  maxStreams: number;
  maxQuality: '1080p HD' | '4K Dolby Vision';
  title: LocalizedText;
  cadenceLabel: LocalizedText;
  subtitle: LocalizedText;
  billingNote: LocalizedText;
  highlights: LocalizedText[];
}

export interface ComparisonFeatureRow {
  id: string;
  label: LocalizedText;
  values: Record<SubscriptionPlanTier, LocalizedText | boolean>;
}

export interface PremiumBenefitItem {
  id: string;
  indexLabel: string;
  title: LocalizedText;
  description: LocalizedText;
  artwork: string;
  accentSpec: LocalizedText;
}

export interface TrustPolicyItem {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
}

export interface SubscriptionFAQItem {
  id: string;
  question: LocalizedText;
  answer: LocalizedText;
}

export interface CheckoutSubmissionPayload {
  plan: SubscriptionPlanConfig;
  paymentMethod: PaymentMethodId;
  customerEmail: string;
  promoCode?: string;
  acceptedTerms: boolean;
}

export interface CheckoutSubmissionResult {
  status: 'provider_required' | 'confirmed' | 'error';
  message: LocalizedText;
  referenceId?: string;
  checkoutUrl?: string;
  httpStatus?: number;
  isServerError?: boolean;
}

/**
 * Configurable FENZO PREMIUM plan catalog.
 * Monthly & Yearly prices reflect existing app plan configuration ($9.99 / $129.00);
 * Six Months is marked as a configurable tier placeholder until synced with a billing backend.
 */
export const SUBSCRIPTION_PLANS: SubscriptionPlanConfig[] = [
  {
    id: 'monthly',
    accountPlanId: 'standard',
    durationMonths: 1,
    configuredPrice: 9.99,
    currency: 'USD',
    isConfigurablePlaceholder: true,
    tierVariant: 'standard',
    maxStreams: 2,
    maxQuality: '1080p HD',
    title: {
      en: 'Monthly',
      ar: 'الباقة الشهرية',
      fa: 'اشتراک ماهانه',
    },
    cadenceLabel: {
      en: 'per month',
      ar: 'شهرياً',
      fa: 'ماهانه',
    },
    subtitle: {
      en: 'Flexible month-to-month access to the full FENZO library.',
      ar: 'وصول شهري مرن إلى مكتبة FENZO الكاملة من الأفلام والمسلسلات.',
      fa: 'دسترسی انعطاف‌پذیر ماهانه به تمام آرشیو فیلم‌ها و سریال‌های FENZO.',
    },
    billingNote: {
      en: 'Configurable monthly rate · Cancel anytime before renewal',
      ar: 'سعر شهري قابل للتعديل · يمكنك الإلغاء قبل التجديد',
      fa: 'تعرفه قابل تنظیم ماهانه · لغو در هر زمان پیش از تمدید',
    },
    highlights: [
      {
        en: 'Full access to films, series, and FENZO Clips',
        ar: 'وصول كامل للأفلام والمسلسلات ومقاطع FENZO',
        fa: 'دسترسی کامل به فیلم‌ها، سریال‌ها و کلیپ‌های FENZO',
      },
      {
        en: '1080p HD playback with EN / AR / FA subtitles',
        ar: 'بث بدقة 1080p HD مع ترجمة متعددة اللغات',
        fa: 'پخش با کیفیت 1080p HD همراه با زیرنویس چندزبانه',
      },
      {
        en: 'Stream on up to 2 supported screens simultaneously',
        ar: 'مشاهدة متزامنة على شاشتين مدعومتين',
        fa: 'تماشای هم‌زمان روی حداکثر ۲ دستگاه پشتیبانی‌شده',
      },
      {
        en: 'Synced Watchlist and Continue Watching progress',
        ar: 'مزامنة قائمة المشاهدة واستئناف التشغيل',
        fa: 'همگام‌سازی لیست تماشا و ادامه پخش',
      },
    ],
  },
  {
    id: 'six_months',
    accountPlanId: 'cinema',
    durationMonths: 6,
    configuredPrice: 69.0,
    currency: 'USD',
    isConfigurablePlaceholder: true,
    tierVariant: 'featured',
    maxStreams: 4,
    maxQuality: '4K Dolby Vision',
    title: {
      en: 'Six Months',
      ar: 'باقة ٦ أشهر',
      fa: 'اشتراک شش‌ماهه',
    },
    cadenceLabel: {
      en: 'per 6 months',
      ar: 'كل ٦ أشهر',
      fa: 'هر ۶ ماه',
    },
    subtitle: {
      en: 'Extended cinema access in 4K Dolby Vision across your devices.',
      ar: 'تجربة سينمائية ممتدة لمدة ٦ أشهر بجودة 4K Dolby Vision عبر أجهزتك.',
      fa: 'دسترسی شش‌ماهه به سینمای 4K Dolby Vision در تمام دستگاه‌های شما.',
    },
    billingNote: {
      en: 'Configurable 6-month rate · 4K HDR & Dolby Vision enabled',
      ar: 'سعر نصف سنوي قابل للتعديل · بث 4K HDR و Dolby Vision',
      fa: 'تعرفه قابل تنظیم شش‌ماهه · کیفیت 4K HDR و Dolby Vision',
    },
    highlights: [
      {
        en: '4K Dolby Vision & HDR mastering across supported titles',
        ar: 'جودة 4K Dolby Vision و HDR للأعمال المدعومة',
        fa: 'پخش 4K Dolby Vision و HDR در آثار پشتیبانی‌شده',
      },
      {
        en: 'Stream on up to 4 screens simultaneously',
        ar: 'مشاهدة متزامنة على ٤ شاشات في وقت واحد',
        fa: 'پخش هم‌زمان تا ۴ دستگاه بدون محدودیت',
      },
      {
        en: 'Priority access to FENZO Originals & regional cinema',
        ar: 'وصول كامل لأعمال FENZO الأصلية والسينما الإقليمية',
        fa: 'دسترسی کامل به آثار اختصاصی FENZO و سینمای منطقه',
      },
      {
        en: 'Custom subtitle sizing, speed, and audio preferences',
        ar: 'تخصيص حجم الترجمة والسرعة وتفضيلات الصوت',
        fa: 'شخصی‌سازی اندازه زیرنویس، سرعت پخش و زبان صدا',
      },
    ],
  },
  {
    id: 'yearly',
    accountPlanId: 'signature',
    durationMonths: 12,
    configuredPrice: 129.0,
    currency: 'USD',
    isConfigurablePlaceholder: true,
    tierVariant: 'annual',
    maxStreams: 4,
    maxQuality: '4K Dolby Vision',
    title: {
      en: 'Yearly',
      ar: 'الباقة السنوية',
      fa: 'اشتراک سالانه',
    },
    cadenceLabel: {
      en: 'per year',
      ar: 'سنوياً',
      fa: 'سالانه',
    },
    subtitle: {
      en: 'Uninterrupted year-round 4K membership built for dedicated cinema lovers.',
      ar: 'عضوية سنوية متكاملة بجودة 4K مصممة لعشاق السينما على مدار العام.',
      fa: 'عضویت کامل یک‌ساله با کیفیت 4K طراحی‌شده برای علاقه‌مندان حرفه‌ای سینما.',
    },
    billingNote: {
      en: 'Configurable annual rate · Uninterrupted 12-month cycle',
      ar: 'سعر سنوي قابل للتعديل · دورة اشتراك كاملة لمدة ١٢ شهراً',
      fa: 'تعرفه قابل تنظیم سالانه · یک سال کامل بدون وقفه',
    },
    highlights: [
      {
        en: 'Full year of 4K Dolby Vision & HDR cinema streaming',
        ar: 'عام كامل من البث السينمائي بدقة 4K Dolby Vision',
        fa: 'یک سال کامل تماشای سینمایی با کیفیت 4K Dolby Vision',
      },
      {
        en: '4 simultaneous screens across TV, web, tablet, and phone',
        ar: '٤ شاشات متزامنة عبر التلفاز والويب والهاتف والجهاز اللوحي',
        fa: 'پخش هم‌زمان در ۴ دستگاه روی تلویزیون، وب، تبلت و موبایل',
      },
      {
        en: 'Complete FENZO Originals, Iranian, Arabic & World Cinema',
        ar: 'وصول شامل لإنتاجات FENZO والسينما العربية والإيرانية والعالمية',
        fa: 'آرشیو کامل تولیدات FENZO، سینمای ایران، عربی و جهان',
      },
      {
        en: 'Dedicated member support & single annual billing cycle',
        ar: 'دعم مخصص للأعضاء مع دورة فوترة سنوية واحدة',
        fa: 'پشتیبانی ویژه اعضا با یک چرخه پرداخت سالانه',
      },
    ],
  },
];

export const COMPARISON_FEATURES: ComparisonFeatureRow[] = [
  {
    id: 'duration',
    label: {
      en: 'Billing Duration',
      ar: 'مدة الاشتراك',
      fa: 'مدت دوره اشتراک',
    },
    values: {
      monthly: { en: '1 Month', ar: 'شهر واحد', fa: '۱ ماه' },
      six_months: { en: '6 Months', ar: '٦ أشهر', fa: '۶ ماه' },
      yearly: { en: '12 Months', ar: '١٢ شهراً', fa: '۱۲ ماه' },
    },
  },
  {
    id: 'catalog',
    label: {
      en: 'Movies, Series & FENZO Clips',
      ar: 'الأفلام والمسلسلات ومقاطع FENZO',
      fa: 'فیلم‌ها، سریال‌ها و کلیپ‌های FENZO',
    },
    values: {
      monthly: true,
      six_months: true,
      yearly: true,
    },
  },
  {
    id: 'quality',
    label: {
      en: 'Maximum Video Quality',
      ar: 'أقصى جودة بث',
      fa: 'حداکثر کیفیت تصویر',
    },
    values: {
      monthly: { en: '1080p HD', ar: '1080p HD', fa: '1080p HD' },
      six_months: { en: '4K Dolby Vision / HDR', ar: '4K Dolby Vision / HDR', fa: '4K Dolby Vision / HDR' },
      yearly: { en: '4K Dolby Vision / HDR', ar: '4K Dolby Vision / HDR', fa: '4K Dolby Vision / HDR' },
    },
  },
  {
    id: 'streams',
    label: {
      en: 'Simultaneous Screens',
      ar: 'الشاشات المتزامنة',
      fa: 'تعداد دستگاه هم‌زمان',
    },
    values: {
      monthly: { en: '2 Screens', ar: 'شاشتان', fa: '۲ دستگاه' },
      six_months: { en: '4 Screens', ar: '٤ شاشات', fa: '۴ دستگاه' },
      yearly: { en: '4 Screens', ar: '٤ شاشات', fa: '۴ دستگاه' },
    },
  },
  {
    id: 'devices',
    label: {
      en: 'Web, Mobile & Smart TV Apps',
      ar: 'تطبيقات الويب والهاتف والتلفاز الذكي',
      fa: 'وب، موبایل و تلویزیون هوشمند',
    },
    values: {
      monthly: true,
      six_months: true,
      yearly: true,
    },
  },
  {
    id: 'personalization',
    label: {
      en: 'Multilingual Subtitles & Sync',
      ar: 'ترجمة متعددة اللغات ومزامنة القائمة',
      fa: 'زیرنویس چندزبانه و همگام‌سازی لیست',
    },
    values: {
      monthly: true,
      six_months: true,
      yearly: true,
    },
  },
  {
    id: 'support',
    label: {
      en: 'Customer Support',
      ar: 'دعم العملاء',
      fa: 'پشتیبانی کاربران',
    },
    values: {
      monthly: { en: 'Standard Help Center', ar: 'مركز المساعدة القياسي', fa: 'پشتیبانی استاندارد' },
      six_months: { en: 'Priority Assistance', ar: 'دعم ذو أولوية', fa: 'پشتیبانی با اولویت' },
      yearly: { en: 'Dedicated Concierge', ar: 'دعم مخصص للأعضاء', fa: 'پشتیبانی اختصاصی اعضا' },
    },
  },
];

export const PREMIUM_BENEFITS: PremiumBenefitItem[] = [
  {
    id: 'collection',
    indexLabel: '01',
    title: {
      en: 'Premium Movie Collection',
      ar: 'مكتبة أفلام سينمائية مختارة',
      fa: 'مجموعه برگزیده فیلم و سریال',
    },
    description: {
      en: 'Curated international blockbusters, Iranian cinema masterpieces, acclaimed Arabic series, and festival-winning titles in one vault.',
      ar: 'أفلام عالمية مختارة، روائع السينما الإيرانية، مسلسلات عربية بارزة، وأعمال حائزة على جوائز المهرجانات في مكان واحد.',
      fa: 'آثار برگزیده سینمای جهان، شاهکارهای سینمای ایران، سریال‌های مطرح عربی و فیلم‌های تحسین‌شده جشنواره‌ای در یک مجموعه.',
    },
    artwork: '/images/movies/dune-part-two-backdrop.jpg',
    accentSpec: {
      en: 'International · Iranian · Arabic',
      ar: 'عالمي · إيراني · عربي',
      fa: 'بین‌المللی · ایرانی · عربی',
    },
  },
  {
    id: 'quality',
    indexLabel: '02',
    title: {
      en: 'High-Quality Streaming',
      ar: 'بث فائق الدقة 4K HDR',
      fa: 'پخش با کیفیت سینمایی 4K HDR',
    },
    description: {
      en: 'Adaptive playback from 720p to 4K Dolby Vision and HDR, paired with customizable subtitle sizing and playback speed controls.',
      ar: 'تشغيل تكيفي يصل إلى 4K Dolby Vision وHDR مع تحكم كامل في حجم الترجمة وسرعة التشغيل.',
      fa: 'پخش تطبیقی تا کیفیت 4K Dolby Vision و HDR همراه با تنظیم دقیق اندازه زیرنویس و سرعت پخش.',
    },
    artwork: '/images/movies/interstellar-backdrop.jpg',
    accentSpec: {
      en: '4K Dolby Vision · Adaptive Bitrate',
      ar: '4K Dolby Vision · بث تكيفي',
      fa: '4K Dolby Vision · پخش تطبیقی',
    },
  },
  {
    id: 'exclusive',
    indexLabel: '03',
    title: {
      en: 'Exclusive Content',
      ar: 'إنتاجات FENZO الحصرية',
      fa: 'آثار اختصاصی FENZO',
    },
    description: {
      en: 'Stream FENZO Originals, curated vertical FENZO Clips, trailers, and director spotlight series tailored for discerning viewers.',
      ar: 'استمتع بأعمال FENZO الأصلية ومقاطع FENZO Clips العمودية والعروض الحصرية المصممة لعشاق السينما.',
      fa: 'تماشای آثار اختصاصی FENZO، کلیپ‌های عمودی FENZO Clips، پیش‌نمایش‌ها و مجموعه‌های ویژه.',
    },
    artwork: '/images/movies/severance-backdrop.jpg',
    accentSpec: {
      en: 'FENZO Originals & Clips',
      ar: 'أعمال أصلية ومقاطع حصرية',
      fa: 'تولیدات اختصاصی و کلیپ‌ها',
    },
  },
  {
    id: 'personalized',
    indexLabel: '04',
    title: {
      en: 'Personalized Recommendations',
      ar: 'ترشيحات مصممة لذوقك',
      fa: 'پیشنهادهای هوشمند و شخصی',
    },
    description: {
      en: 'Seamless Continue Watching resume markers, personal Watchlist syncing, and curated genre discovery in English, Arabic, and Persian.',
      ar: 'استكمال المشاهدة من لحظة التوقف ومزامنة قائمتك الخاصة واكتشاف التصنيفات بثلاث لغات.',
      fa: 'ادامه پخش دقیق از لحظه توقف، همگام‌سازی لیست تماشا و کشف ژانرها در سه زبان.',
    },
    artwork: '/images/movies/oppenheimer-backdrop.jpg',
    accentSpec: {
      en: 'EN · AR · FA Interface',
      ar: 'واجهة عربية وإنجليزية وفارسية',
      fa: 'رابط کاربری فارسی، عربی و انگلیسی',
    },
  },
  {
    id: 'devices',
    indexLabel: '05',
    title: {
      en: 'Multi-Device Streaming',
      ar: 'مشاهدة سلسة عبر كل الأجهزة',
      fa: 'تماشا در همه دستگاه‌ها',
    },
    description: {
      en: 'Move effortlessly between desktop browsers, tablets, smartphones, and smart TV interfaces with up to 4 concurrent screens.',
      ar: 'انتقل بسلاسة بين المتصفح والهاتف والجهاز اللوحي والتلفاز الذكي مع دعم حتى ٤ شاشات متزامنة.',
      fa: 'جابه‌جایی بی‌وقفه میان مرورگر دسکتاپ، موبایل، تبلت و تلویزیون هوشمند با پخش هم‌زمان تا ۴ دستگاه.',
    },
    artwork: '/images/movies/the-dark-knight-backdrop.jpg',
    accentSpec: {
      en: 'Up to 4 Concurrent Screens',
      ar: 'حتى ٤ شاشات متزامنة',
      fa: 'تا ۴ صفحه هم‌زمان',
    },
  },
];

export const TRUST_POLICIES: TrustPolicyItem[] = [
  {
    id: 'renewal',
    title: {
      en: 'Clear Renewal Cycle',
      ar: 'دورة تجديد واضحة',
      fa: 'چرخه تمدید شفاف',
    },
    description: {
      en: 'Memberships run for the exact selected period (1, 6, or 12 months). Any future recurring billing is clearly confirmed before payment authorization.',
      ar: 'تستمر العضوية للمدة المحددة بدقة (شهر، ٦ أشهر، أو ١٢ شهراً)، ويتم تأكيد تفاصيل التجديد بوضوح قبل إتمام الدفع.',
      fa: 'عضویت دقیقاً برای دوره انتخاب‌شده (۱، ۶ یا ۱۲ ماه) فعال می‌شود و جزئیات تمدید پیش از تایید پرداخت نمایش داده می‌شود.',
    },
  },
  {
    id: 'cancellation',
    title: {
      en: 'Flexible Cancellation',
      ar: 'إلغاء مرن في أي وقت',
      fa: 'امکان لغو در هر زمان',
    },
    description: {
      en: 'You can cancel upcoming renewal at any time from your account preferences without hidden lock-in penalties.',
      ar: 'يمكنك إيقاف التجديد التلقائي في أي وقت من إعدادات الحساب دون رسوم مخفية.',
      fa: 'امکان لغو تمدید دوره بعدی در هر زمان بدون جریمه پنهان از بخش تنظیمات حساب وجود دارد.',
    },
  },
  {
    id: 'refund',
    title: {
      en: 'Refund & Billing Policy',
      ar: 'سياسة الاسترداد والفوترة',
      fa: 'سیاست بازپرداخت و صورت‌حساب',
    },
    description: {
      en: 'Billing support requests for duplicate or erroneous charges are handled through FENZO concierge support in accordance with your regional payment provider terms.',
      ar: 'تُعالج طلبات مراجعة الفوترة أو الرسوم المكررة عبر فريق دعم FENZO وفق شروط مزود الدفع المعتمد.',
      fa: 'درخواست‌های بررسی صورت‌حساب یا تراکنش‌های اشتباه از طریق پشتیبانی FENZO و طبق ضوابط درگاه پرداخت پیگیری می‌شود.',
    },
  },
  {
    id: 'security',
    title: {
      en: 'Provider-Hosted Checkout Security',
      ar: 'أمان الدفع عبر المزود المعتمد',
      fa: 'امنیت پرداخت درگاه رسمی',
    },
    description: {
      en: 'FENZO does not store raw card numbers or CVV codes in browser storage. Live card processing is delegated directly to a configured payment provider session.',
      ar: 'لا تخزن FENZO أرقام البطاقات أو رموز CVV في المتصفح، وتتم معالجة المدفوعات الحية مباشرة عبر جلسة مزود الدفع المعتمد.',
      fa: 'پلتفرم FENZO شماره کارت یا کد CVV را در مرورگر ذخیره نمی‌کند و پردازش پرداخت واقعی مستقیماً به درگاه امن متصل‌شده واگذار می‌شود.',
    },
  },
];

export const SUBSCRIPTION_FAQS: SubscriptionFAQItem[] = [
  {
    id: 'included',
    question: {
      en: 'What does a FENZO membership include?',
      ar: 'ماذا تشمل عضوية FENZO؟',
      fa: 'عضویت FENZO چه امکاناتی را شامل می‌شود؟',
    },
    answer: {
      en: 'Membership unlocks the complete catalog of international movies, regional Iranian and Arabic productions, FENZO Originals, FENZO Clips, multi-language EN/AR/FA subtitles, and synchronized Watchlist and Continue Watching progress.',
      ar: 'تشمل العضوية الوصول الكامل لمكتبة الأفلام العالمية والإنتاجات العربية والإيرانية، وأعمال FENZO الأصلية ومقاطع Clips، مع ترجمة متعددة اللغات ومزامنة قائمة المشاهدة.',
      fa: 'عضویت FENZO دسترسی کامل به آرشیو فیلم‌های بین‌المللی، سینمای ایران و عربی، تولیدات اختصاصی FENZO، بخش کلیپ‌ها، زیرنویس چندزبانه و همگام‌سازی لیست تماشا را فراهم می‌کند.',
    },
  },
  {
    id: 'quality-devices',
    question: {
      en: 'What video quality and devices are supported?',
      ar: 'ما جودة الفيديو والأجهزة المدعومة؟',
      fa: 'چه کیفیت تصویر و دستگاه‌هایی پشتیبانی می‌شوند؟',
    },
    answer: {
      en: 'Monthly includes 1080p HD on up to 2 screens, while Six Months and Yearly support up to 4K Dolby Vision / HDR across web browsers, smartphones, tablets, and Smart TV platforms on up to 4 simultaneous screens.',
      ar: 'توفر الباقة الشهرية جودة 1080p HD على شاشتين، بينما تدعم باقة ٦ أشهر والسنوية جودة 4K Dolby Vision وHDR على الويب والهواتف والأجهزة اللوحية والشاشات الذكية حتى ٤ شاشات متزامنة.',
      fa: 'اشتراک ماهانه کیفیت 1080p HD روی ۲ دستگاه و اشتراک‌های شش‌ماهه و سالانه کیفیت 4K Dolby Vision و HDR را روی وب، موبایل، تبلت و تلویزیون هوشمند تا ۴ دستگاه هم‌زمان پشتیبانی می‌کنند.',
    },
  },
  {
    id: 'difference',
    question: {
      en: 'What is the difference between Monthly, Six Months, and Yearly plans?',
      ar: 'ما الفرق بين الباقة الشهرية وباقة ٦ أشهر والباقة السنوية؟',
      fa: 'تفاوت اشتراک ماهانه، شش‌ماهه و سالانه چیست؟',
    },
    answer: {
      en: 'Monthly focuses on flexible 30-day access in 1080p HD (2 screens). Six Months upgrades playback to 4K Dolby Vision and 4 concurrent screens for half a year. Yearly extends full 4K Dolby Vision access across a complete 12-month cycle with dedicated concierge support.',
      ar: 'الباقة الشهرية تمنح مرونة شهرية بدقة 1080p HD على شاشتين، بينما ترتقي باقة ٦ أشهر إلى 4K Dolby Vision وأربع شاشات لنصف عام، وتوفر الباقة السنوية كامل مزايا 4K طوال ١٢ شهراً مع دعم مخصص.',
      fa: 'اشتراک ماهانه برای دسترسی منعطف ۳۰روزه با کیفیت 1080p HD و ۲ دستگاه است؛ شش‌ماهه کیفیت 4K Dolby Vision و ۴ دستگاه هم‌زمان را برای شش ماه ارائه می‌دهد و سالانه کل سال را با پشتیبانی اختصاصی پوشش می‌دهد.',
    },
  },
  {
    id: 'cancel',
    question: {
      en: 'Can I cancel my subscription anytime?',
      ar: 'هل يمكنني إلغاء اشتراكي في أي وقت؟',
      fa: 'آیا می‌توانم در هر زمان اشتراکم را لغو کنم؟',
    },
    answer: {
      en: 'Yes. You remain in control of your membership and can cancel upcoming renewals anytime before the next billing date, keeping access through the end of your active period.',
      ar: 'نعم، يمكنك إلغاء التجديد في أي وقت قبل موعد الفوترة التالي مع الاحتفاظ بالوصول حتى نهاية دورتك الحالية.',
      fa: 'بله، پیش از تاریخ تمدید بعدی می‌توانید در هر زمان اشتراک را لغو کنید و تا پایان دوره فعال خود به تماشا ادامه دهید.',
    },
  },
  {
    id: 'switch-plan',
    question: {
      en: 'Can I change or upgrade my plan later?',
      ar: 'هل يمكنني تغيير أو ترقية الباقة لاحقاً؟',
      fa: 'آیا امکان تغییر یا ارتقای طرح اشتراک در آینده وجود دارد؟',
    },
    answer: {
      en: 'Yes. You can switch between Monthly, Six Months, and Yearly plans anytime from the FENZO Premium page or your account settings.',
      ar: 'نعم، يمكنك التبديل بين الباقة الشهرية و٦ أشهر والسنوية في أي وقت من صفحة FENZO Premium أو إعدادات الحساب.',
      fa: 'بله، در هر زمان می‌توانید طرح خود را میان اشتراک ماهانه، شش‌ماهه و سالانه از صفحه FENZO Premium تغییر دهید.',
    },
  },
  {
    id: 'payment-security',
    question: {
      en: 'Is the payment process secure?',
      ar: 'هل عملية الدفع آمنة؟',
      fa: 'آیا فرآیند پرداخت امن است؟',
    },
    answer: {
      en: 'Yes. Sensitive payment credentials are never stored in the FENZO frontend or browser storage. Live billing connects exclusively to an encrypted payment provider checkout session.',
      ar: 'نعم، لا يتم حفظ أي بيانات بطاقات حساسة في الواجهة أو المتصفح، ويتم ربط الدفع الحقيقي مباشرة بجلسة دفع مشفرة لدى المزود المعتمد.',
      fa: 'بله، اطلاعات حساس کارت بانکی هرگز در مرورگر یا رابط کاربری ذخیره نمی‌شود و پرداخت واقعی تنها از طریق نشست رمزگذاری‌شده درگاه رسمی انجام می‌گیرد.',
    },
  },
  {
    id: 'activation',
    question: {
      en: 'When does my subscription activate after checkout?',
      ar: 'متى يتم تفعيل اشتراكي بعد إتمام الدفع؟',
      fa: 'اشتراک پس از پرداخت چه زمانی فعال می‌شود؟',
    },
    answer: {
      en: 'As soon as your payment provider confirms the transaction, your FENZO account membership updates immediately across your signed-in profile.',
      ar: 'بمجرد تأكيد المعاملة من مزود الدفع، يتم تحديث حالة عضويتك فوراً على حسابك في FENZO.',
      fa: 'بلافاصله پس از تایید تراکنش توسط درگاه پرداخت، وضعیت اشتراک شما روی حساب کاربری FENZO فعال خواهد شد.',
    },
  },
];

export function formatConfiguredPrice(price: number, currency: string, language: Language): string {
  try {
    const locale = language === 'ar' ? 'ar-EG' : language === 'fa' ? 'fa-IR' : 'en-US';
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: price % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2,
    }).format(price);
  } catch {
    return `$${price.toFixed(2)}`;
  }
}

/**
 * Payment-provider-ready checkout submission layer.
 * Connects to a configured backend checkout endpoint (`VITE_FENZO_CHECKOUT_ENDPOINT`)
 * when available. In client-only environments without a live payment backend, returns an
 * explicit `provider_required` state instead of simulating a fake credit card charge.
 */
export async function submitSubscriptionCheckout(
  payload: CheckoutSubmissionPayload
): Promise<CheckoutSubmissionResult> {
  if (!payload.acceptedTerms) {
    return {
      status: 'error',
      message: {
        en: 'Please acknowledge the renewal and cancellation terms before continuing.',
        ar: 'يرجى الموافقة على شروط التجديد والإلغاء قبل المتابعة.',
        fa: 'لطفاً پیش از ادامه، شرایط تمدید و لغو اشتراک را تایید کنید.',
      },
    };
  }

  const emailTrimmed = payload.customerEmail.trim();
  if (!emailTrimmed || !emailTrimmed.includes('@')) {
    return {
      status: 'error',
      message: {
        en: 'Please enter a valid account email address for billing confirmation.',
        ar: 'يرجى إدخال بريد إلكتروني صالح لتأكيد الفوترة.',
        fa: 'لطفاً یک نشانی ایمیل معتبر برای تایید صورت‌حساب وارد کنید.',
      },
    };
  }

  const endpoint = import.meta.env.VITE_FENZO_CHECKOUT_ENDPOINT as string | undefined;

  if (endpoint) {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId: payload.plan.id,
          accountPlanId: payload.plan.accountPlanId,
          durationMonths: payload.plan.durationMonths,
          paymentMethod: payload.paymentMethod,
          customerEmail: emailTrimmed,
          promoCode: payload.promoCode?.trim() || undefined,
        }),
      });

      if (!response.ok) {
        const isServer = response.status >= 500 && response.status <= 599;
        return {
          status: 'error',
          httpStatus: response.status,
          isServerError: isServer,
          message: {
            en: isServer
              ? 'Sorry, something went wrong on our server. Please try again later.'
              : 'Unable to reach the payment provider right now. Please try again shortly.',
            ar: isServer
              ? 'عذراً، حدث خطأ في الخادم. يرجى المحاولة لاحقاً.'
              : 'تعذر الاتصال بمزود الدفع حالياً. يرجى المحاولة مرة أخرى.',
            fa: isServer
              ? 'متأسفیم، خطایی در سرور رخ داده است. لطفاً بعداً دوباره تلاش کنید.'
              : 'ارتباط با درگاه پرداخت در این لحظه برقرار نشد. لطفاً دوباره تلاش کنید.',
          },
        };
      }

      const data = (await response.json()) as {
        referenceId?: string;
        checkoutUrl?: string;
        confirmed?: boolean;
      };

      if (data.checkoutUrl) {
        return {
          status: 'confirmed',
          referenceId: data.referenceId,
          checkoutUrl: data.checkoutUrl,
          message: {
            en: 'Hosted payment session created. Continue with your provider to finalize billing.',
            ar: 'تم إنشاء جلسة الدفع الآمنة لدى المزود المعتمد.',
            fa: 'نشست امن پرداخت درگاه با موفقیت ایجاد شد.',
          },
        };
      }

      if (data.confirmed) {
        return {
          status: 'confirmed',
          referenceId: data.referenceId,
          message: {
            en: 'Membership confirmed by billing provider.',
            ar: 'تم تأكيد العضوية من مزود الدفع.',
            fa: 'عضویت شما توسط درگاه پرداخت تایید شد.',
          },
        };
      }
    } catch (err) {
      const offline =
        (typeof navigator !== 'undefined' && navigator.onLine === false) ||
        (err instanceof Error && /offline|network|internet|failed to fetch/i.test(err.message));
      return {
        status: 'error',
        isServerError: !offline,
        message: offline
          ? {
              en: 'Network connection is unavailable while initiating checkout session. No charge was made.',
              ar: 'انقطع الاتصال بالإنترنت أثناء بدء جلسة الدفع. لم يتم خصم أي مبلغ.',
              fa: 'اتصال اینترنت هنگام اتصال به درگاه پرداخت قطع شد. هیچ مبلغی کسر نشد.',
            }
          : {
              en: 'Sorry, something went wrong on our server. Please try again later.',
              ar: 'عذراً، حدث خطأ في الخادم. يرجى المحاولة لاحقاً.',
              fa: 'متأسفیم، خطایی در سرور رخ داده است. لطفاً بعداً دوباره تلاش کنید.',
            },
      };
    }
  }

  // Brief natural settle before reporting honest client-side provider status
  await new Promise((resolve) => window.setTimeout(resolve, 420));

  return {
    status: 'provider_required',
    message: {
      en: 'No live payment gateway is connected in this preview build. No charge was processed. You can still apply this tier to preview the member experience across FENZO.',
      ar: 'لم يتم ربط بوابة دفع حية في هذه النسخة المعاينة، ولم يتم خصم أي مبلغ. يمكنك مع ذلك تفعيل الباقة محلياً لمعاينة تجربة العضوية داخل FENZO.',
      fa: 'در این نسخه پیش‌نمایش، درگاه پرداخت زنده متصل نیست و هیچ مبلغی دریافت نمی‌شود. با این حال می‌توانید این طرح را برای پیش‌نمایش تجربه کاربری در FENZO فعال کنید.',
    },
  };
}
