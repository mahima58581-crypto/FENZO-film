import { Language } from '../../../types/streaming';

export interface AuthCopyBundle {
  brandSubtitle: string;
  closeLabel: string;
  languageSwitchLabel: string;
  tabs: {
    register: string;
    login: string;
  };
  progress: {
    stepOf: string;
    registerSteps: [string, string, string, string, string];
    loginSteps: [string, string];
  };
  step1: {
    title: string;
    subtitle: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    countrySearchPlaceholder: string;
    consentIntro: string;
    termsLink: string;
    andWord: string;
    privacyLink: string;
    consentError: string;
    nameError: string;
    phoneError: string;
    phoneHintIraq: string;
    continueCta: string;
    sendingCta: string;
    switchToLogin: string;
    smsNotConfiguredTitle: string;
    smsNotConfiguredBody: string;
  };
  login: {
    title: string;
    subtitle: string;
    sendCodeCta: string;
    switchToRegister: string;
    accountNotFound: string;
  };
  step2: {
    title: string;
    subtitle: string;
    sentToLabel: string;
    otpAriaLabel: string;
    verifyCta: string;
    verifyingCta: string;
    resendCountdown: string;
    resendCta: string;
    editPhoneCta: string;
    invalidCodeError: string;
    expiredError: string;
    maxAttemptsError: string;
    pasteHint: string;
  };
  step3: {
    title: string;
    subtitle: string;
    continueNote: string;
    continueNowCta: string;
  };
  step4: {
    title: string;
    subtitle: string;
    dayLabel: string;
    monthLabel: string;
    yearLabel: string;
    dayPlaceholder: string;
    monthPlaceholder: string;
    yearPlaceholder: string;
    months: string[];
    privacyNote: string;
    adultPreviewTitle: string;
    adultPreviewDesc: string;
    minorPreviewTitle: string;
    minorPreviewDesc: string;
    invalidDobError: string;
    futureDobError: string;
    unrealisticYearError: string;
    missingDobError: string;
    tooYoungError: string;
    confirmCta: string;
    savingCta: string;
  };
  step5: {
    title: string;
    subtitle: string;
    userNameLabel: string;
    verifiedPhoneLabel: string;
    accountStatusLabel: string;
    accountStatusValue: string;
    contentPolicyLabel: string;
    contentPolicyAdult: string;
    contentPolicyMinor: string;
    enterCta: string;
  };
  reminder: {
    message: string;
    termsLink: string;
    privacyLink: string;
    closeLabel: string;
  };
  restricted: {
    title: string;
    subtitle: string;
    detail: string;
    backHomeCta: string;
    browseSafeCta: string;
  };
  errors: {
    rateLimited: string;
    accountExists: string;
    serverError: string;
  };
  legal: {
    termsTitle: string;
    termsUpdated: string;
    termsSections: { heading: string; body: string }[];
    privacyTitle: string;
    privacyUpdated: string;
    privacySections: { heading: string; body: string }[];
  };
}

export const FENZO_AUTH_COPY: Record<Language, AuthCopyBundle> = {
  ar: {
    brandSubtitle: 'بوابة الأعضاء',
    closeLabel: 'إغلاق',
    languageSwitchLabel: 'اللغة',
    tabs: {
      register: 'حساب جديد',
      login: 'تسجيل الدخول',
    },
    progress: {
      stepOf: 'الخطوة',
      registerSteps: ['البيانات', 'التحقق', 'الترحيب', 'العمر', 'جاهز'],
      loginSteps: ['رقم الهاتف', 'رمز التحقق'],
    },
    step1: {
      title: 'Welcome to FENZO',
      subtitle: 'تجربتك السينمائية تبدأ من هنا.',
      fullNameLabel: 'الاسم الكامل',
      fullNamePlaceholder: 'أدخل اسمك الكامل',
      phoneLabel: 'رقم الهاتف',
      phonePlaceholder: '770 123 4567',
      countrySearchPlaceholder: 'ابحث عن الدولة أو الرمز...',
      consentIntro: 'أوافق صراحةً على',
      termsLink: 'شروط الاستخدام',
      andWord: 'و',
      privacyLink: 'سياسة الخصوصية',
      consentError: 'يرجى الموافقة الصريحة على شروط الاستخدام وسياسة الخصوصية للمتابعة.',
      nameError: 'يرجى إدخال اسم صحيح مكوّن من حرفين على الأقل.',
      phoneError: 'يرجى إدخال رقم هاتف صحيح مع رمز الدولة (مثال العراق: 964+).',
      phoneHintIraq: 'يدعم الأرقام العراقية (+964) والدولية.',
      continueCta: 'متابعة',
      sendingCta: 'جارٍ الإرسال...',
      switchToLogin: 'لديك حساب بالفعل؟ سجّل دخولك',
      smsNotConfiguredTitle: 'خدمة الرسائل النصية (SMS) غير مفعّلة على الخادم بعد',
      smsNotConfiguredBody:
        'لا يستخدم FENZO رموز OTP وهمية أو تحققاً من طرف المتصفح. لإرسال رمز تحقق حقيقي، أضف بيانات مزوّد الرسائل (Twilio Verify) في متغيرات البيئة على الخادم.',
    },
    login: {
      title: 'مرحباً بعودتك',
      subtitle: 'أدخل رقم هاتفك المسجّل لاستلام رمز التحقق والدخول فوراً.',
      sendCodeCta: 'إرسال رمز التحقق',
      switchToRegister: 'مستخدم جديد؟ أنشئ حسابك الآن',
      accountNotFound: 'لا يوجد حساب مسجّل بهذا الرقم.',
    },
    step2: {
      title: 'Verify Your Number',
      subtitle: 'أرسلنا رمز تحقق عبر رسالة نصية إلى هاتفك.',
      sentToLabel: 'تم الإرسال إلى',
      otpAriaLabel: 'خانة رمز التحقق',
      verifyCta: 'تأكيد الرمز',
      verifyingCta: 'جارٍ التحقق...',
      resendCountdown: 'إعادة الإرسال بعد',
      resendCta: 'طلب رمز جديد',
      editPhoneCta: 'تعديل رقم الهاتف',
      invalidCodeError: 'رمز التحقق غير صحيح. يرجى التأكد وإعادة المحاولة.',
      expiredError: 'انتهت صلاحية الرمز. يرجى طلب رمز جديد.',
      maxAttemptsError: 'تجاوزت عدد المحاولات المسموح بها. اطلب رمزاً جديداً.',
      pasteHint: 'يمكنك لصق الرمز مباشرة في أي خانة.',
    },
    step3: {
      title: "YOU'RE IN!",
      subtitle: 'مرحباً بك في عالم FENZO.',
      continueNote: 'جارٍ الانتقال لإعداد تفضيلاتك...',
      continueNowCta: 'متابعة الآن',
    },
    step4: {
      title: "Let's Get to Know You",
      subtitle: 'أدخل تاريخ ميلادك لتخصيص تجربتك وضبط حماية المحتوى تلقائياً.',
      dayLabel: 'اليوم',
      monthLabel: 'الشهر',
      yearLabel: 'السنة',
      dayPlaceholder: 'DD',
      monthPlaceholder: 'MM',
      yearPlaceholder: 'YYYY',
      months: [
        'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
        'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
      ],
      privacyNote: 'تاريخ ميلادك يُشفّر على الخادم ولا يُحفظ في LocalStorage أو يُشارك مع الآخرين.',
      adultPreviewTitle: 'حساب بالغ (+18)',
      adultPreviewDesc: 'وصول كامل إلى المحتوى المصنّف للبالغين وفق القوانين والتصنيف العمري.',
      minorPreviewTitle: 'حماية القاصرين مفعّلة تلقائياً (دون 18)',
      minorPreviewDesc: 'سيتم حجب الأفلام المخصصة للبالغين وأعمال الرعب والمحتوى غير المناسب في الواجهة والبحث والروابط المباشرة.',
      invalidDobError: 'يرجى إدخال تاريخ ميلاد حقيقي وصحيح.',
      futureDobError: 'لا يمكن أن يكون تاريخ الميلاد في المستقبل.',
      unrealisticYearError: 'يرجى إدخال سنة ميلاد صحيحة.',
      missingDobError: 'يرجى إكمال اليوم والشهر والسنة.',
      tooYoungError: 'يرجى التحقق من سنة الميلاد المدخلة.',
      confirmCta: 'تأكيد وإكمال الحساب',
      savingCta: 'جارٍ الحفظ بأمان...',
    },
    step5: {
      title: 'YOUR FENZO EXPERIENCE IS READY',
      subtitle: 'تم إنشاء حسابك بنجاح.',
      userNameLabel: 'الاسم',
      verifiedPhoneLabel: 'رقم الهاتف الموثّق',
      accountStatusLabel: 'حالة الحساب',
      accountStatusValue: 'مكتمل وموثّق',
      contentPolicyLabel: 'إعدادات المحتوى',
      contentPolicyAdult: 'محتوى كامل (+18)',
      contentPolicyMinor: 'وضع محمي (دون 18)',
      enterCta: 'ENTER FENZO',
    },
    reminder: {
      message: 'Please take a moment to read our Terms of Use and Privacy Policy.',
      termsLink: 'شروط الاستخدام',
      privacyLink: 'سياسة الخصوصية',
      closeLabel: 'إغلاق التنبيه',
    },
    restricted: {
      title: 'محتوى مقيّد بالعمر (+18)',
      subtitle: 'هذا العمل غير متاح ضمن إعدادات الحماية العمرية الحالية لحسابك.',
      detail: 'يتم تطبيق القيود العمرية على الخادم والواجهة والبحث ونتائج الاكتشاف والروابط المباشرة لحماية المستخدمين دون ١٨ عاماً.',
      backHomeCta: 'العودة للرئيسية',
      browseSafeCta: 'استكشاف الأعمال المناسبة',
    },
    errors: {
      rateLimited: 'عدد الطلبات مرتفع. يرجى الانتظار قليلاً قبل إعادة المحاولة.',
      accountExists: 'هذا الرقم مسجّل مسبقاً. يرجى الانتقال إلى تسجيل الدخول.',
      serverError: 'تعذر الاتصال بخدمة التحقق حالياً. يرجى المحاولة لاحقاً.',
    },
    legal: {
      termsTitle: 'شروط الاستخدام — FENZO',
      termsUpdated: 'آخر تحديث: ٢٠٢٦',
      termsSections: [
        {
          heading: '1. إنشاء الحساب والتحقق',
          body: 'يتطلب الوصول الكامل إلى ميزات الأعضاء التحقق من رقم هاتف فعّال عبر رمز تحقق لمرة واحدة (OTP) وموافقة صريحة ومنفصلة على هذه الشروط.',
        },
        {
          heading: '2. التصنيف العمري وحماية القاصرين',
          body: 'يلتزم المستخدم بإدخال تاريخ ميلاده الحقيقي. الحسابات الأقل من ١٨ عاماً تخضع تلقائياً لتصفية المحتوى المقيد وأعمال الرعب على مستوى الخادم والواجهة والبحث.',
        },
        {
          heading: '3. الاستخدام العادل وحقوق المحتوى',
          body: 'جميع الأعمال والمعلومات والملصقات مخصصة للاستخدام الشخصي فقط ضمن منصة FENZO، ويُحظر أي محاولة لتجاوز القيود العمرية أو الوصول غير المصرح به.',
        },
      ],
      privacyTitle: 'سياسة الخصوصية — FENZO',
      privacyUpdated: 'آخر تحديث: ٢٠٢٦',
      privacySections: [
        {
          heading: '1. البيانات التي نجمعها',
          body: 'نجمع فقط الحد الأدنى اللازم لتشغيل حسابك: الاسم، رقم الهاتف الموثّق (بصيغة مقنّعة عند العرض)، وتاريخ الميلاد للتحقق من ملاءمة المحتوى العمري.',
        },
        {
          heading: '2. الحماية وعدم التخزين غير الآمن',
          body: 'يُشفّر تاريخ الميلاد ورقم الهاتف على الخادم، ولا تُخزّن رموز الجلسة أو البيانات الحساسة داخل LocalStorage في المتصفح.',
        },
        {
          heading: '3. إدارة رقم الهاتف والحساب',
          body: 'يمكنك طلب تغيير رقم هاتفك في أي وقت عبر إعادة التحقق برمز جديد، أو تسجيل الخروج لإنهاء جلستك فوراً.',
        },
      ],
    },
  },
  en: {
    brandSubtitle: 'Member Access',
    closeLabel: 'Close',
    languageSwitchLabel: 'Language',
    tabs: {
      register: 'Create Account',
      login: 'Sign In',
    },
    progress: {
      stepOf: 'Step',
      registerSteps: ['Details', 'Verify', 'Welcome', 'Age', 'Ready'],
      loginSteps: ['Phone', 'Verify'],
    },
    step1: {
      title: 'Welcome to FENZO',
      subtitle: 'Your cinematic experience starts here.',
      fullNameLabel: 'Full Name',
      fullNamePlaceholder: 'Enter your full name',
      phoneLabel: 'Phone Number',
      phonePlaceholder: '770 123 4567',
      countrySearchPlaceholder: 'Search country or dial code...',
      consentIntro: 'I explicitly agree to the',
      termsLink: 'Terms of Use',
      andWord: 'and',
      privacyLink: 'Privacy Policy',
      consentError: 'Please explicitly accept the Terms of Use and Privacy Policy to continue.',
      nameError: 'Please enter a valid full name (at least 2 characters).',
      phoneError: 'Please enter a valid mobile number with country code (e.g., Iraq +964).',
      phoneHintIraq: 'Supports Iraq (+964) and international numbers.',
      continueCta: 'Continue',
      sendingCta: 'Sending code...',
      switchToLogin: 'Already have an account? Sign in',
      smsNotConfiguredTitle: 'Live SMS Verification Isn’t Configured Yet',
      smsNotConfiguredBody:
        'FENZO never uses fake OTP codes or client-only verification. Configure Twilio Verify credentials in server environment secrets to send real SMS codes.',
    },
    login: {
      title: 'Welcome Back',
      subtitle: 'Enter your registered phone number to receive a verification code.',
      sendCodeCta: 'Send Verification Code',
      switchToRegister: 'New to FENZO? Create an account',
      accountNotFound: 'No registered account was found for this phone number.',
    },
    step2: {
      title: 'Verify Your Number',
      subtitle: "We've sent a verification code to your phone.",
      sentToLabel: 'Code sent to',
      otpAriaLabel: 'Verification code digit',
      verifyCta: 'Verify Code',
      verifyingCta: 'Verifying...',
      resendCountdown: 'Resend code in',
      resendCta: 'Request New Code',
      editPhoneCta: 'Edit Phone Number',
      invalidCodeError: 'Invalid verification code. Please check and try again.',
      expiredError: 'Verification code expired. Please request a new one.',
      maxAttemptsError: 'Too many invalid attempts. Request a new code to continue.',
      pasteHint: 'You can paste the full code into any box.',
    },
    step3: {
      title: "YOU'RE IN!",
      subtitle: 'Welcome to the world of FENZO.',
      continueNote: 'Transitioning to age personalization...',
      continueNowCta: 'Continue Now',
    },
    step4: {
      title: "Let's Get to Know You",
      subtitle: 'Please enter your date of birth to personalize your experience.',
      dayLabel: 'Day',
      monthLabel: 'Month',
      yearLabel: 'Year',
      dayPlaceholder: 'DD',
      monthPlaceholder: 'MM',
      yearPlaceholder: 'YYYY',
      months: [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December',
      ],
      privacyNote: 'Your date of birth is encrypted on the server and never stored in browser LocalStorage.',
      adultPreviewTitle: 'Adult Access (18+)',
      adultPreviewDesc: 'Full access to mature-rated titles in accordance with content rating rules.',
      minorPreviewTitle: 'Youth Protection Enabled (Under 18)',
      minorPreviewDesc: 'Mature/adult titles, uncensored content, and horror works are blocked across browsing, search, discovery, and direct links.',
      invalidDobError: 'Please enter a real, valid date of birth.',
      futureDobError: 'Date of birth cannot be in the future.',
      unrealisticYearError: 'Please enter a valid birth year.',
      missingDobError: 'Please complete day, month, and year.',
      tooYoungError: 'Please double-check your birth year.',
      confirmCta: 'Confirm & Finish',
      savingCta: 'Saving securely...',
    },
    step5: {
      title: 'YOUR FENZO EXPERIENCE IS READY',
      subtitle: 'Your account has been successfully created.',
      userNameLabel: 'Name',
      verifiedPhoneLabel: 'Verified Phone',
      accountStatusLabel: 'Account Status',
      accountStatusValue: 'Complete & Verified',
      contentPolicyLabel: 'Content Settings',
      contentPolicyAdult: 'Full Catalog (18+)',
      contentPolicyMinor: 'Protected (Under 18)',
      enterCta: 'ENTER FENZO',
    },
    reminder: {
      message: 'Please take a moment to read our Terms of Use and Privacy Policy.',
      termsLink: 'Terms of Use',
      privacyLink: 'Privacy Policy',
      closeLabel: 'Dismiss reminder',
    },
    restricted: {
      title: 'Age-Restricted Content (18+)',
      subtitle: 'This title is blocked under your account’s active age protection settings.',
      detail: 'Age restrictions are enforced across the backend API, search, smart discovery, catalog views, and direct URLs for viewers under 18.',
      backHomeCta: 'Back to Home',
      browseSafeCta: 'Browse Allowed Titles',
    },
    errors: {
      rateLimited: 'Too many requests. Please wait a moment before trying again.',
      accountExists: 'This phone number is already registered. Please sign in instead.',
      serverError: 'Unable to reach the verification service. Please try again.',
    },
    legal: {
      termsTitle: 'FENZO Terms of Use',
      termsUpdated: 'Last updated: 2026',
      termsSections: [
        {
          heading: '1. Account Verification',
          body: 'Member access requires verifying a valid phone number through a backend one-time password (OTP) flow and providing explicit, separate consent to these terms.',
        },
        {
          heading: '2. Age Ratings & Minor Protection',
          body: 'You agree to enter an accurate date of birth. Accounts under 18 are automatically restricted from mature/adult ratings and horror titles across API responses, browsing, search, and direct links.',
        },
        {
          heading: '3. Acceptable Use',
          body: 'FENZO accounts and catalog content are intended for personal viewing only. Attempting to bypass age protections or rate limits is prohibited.',
        },
      ],
      privacyTitle: 'FENZO Privacy Policy',
      privacyUpdated: 'Last updated: 2026',
      privacySections: [
        {
          heading: '1. Data We Collect',
          body: 'We collect only the minimum details required for membership: your name, verified phone number (masked in the UI), and date of birth to enforce appropriate age ratings.',
        },
        {
          heading: '2. Security & Sensitive Data Storage',
          body: 'Phone numbers and dates of birth are encrypted server-side. Session tokens and sensitive personal data are never stored in browser LocalStorage.',
        },
        {
          heading: '3. Phone Number Updates & Logout',
          body: 'Changing your registered phone number requires completing a fresh OTP verification. Signing out immediately revokes the active server session.',
        },
      ],
    },
  },
  fa: {
    brandSubtitle: 'ورود اعضا',
    closeLabel: 'بستن',
    languageSwitchLabel: 'زبان',
    tabs: {
      register: 'ثبت‌نام جدید',
      login: 'ورود',
    },
    progress: {
      stepOf: 'مرحله',
      registerSteps: ['اطلاعات', 'تأیید شماره', 'خوشامد', 'سن', 'آماده'],
      loginSteps: ['شماره تلفن', 'کد تأیید'],
    },
    step1: {
      title: 'Welcome to FENZO',
      subtitle: 'تجربه سینمایی شما از اینجا آغاز می‌شود.',
      fullNameLabel: 'نام کامل',
      fullNamePlaceholder: 'نام و نام خانوادگی خود را وارد کنید',
      phoneLabel: 'شماره تلفن',
      phonePlaceholder: '770 123 4567',
      countrySearchPlaceholder: 'جستجوی کشور یا پیش‌شماره...',
      consentIntro: 'به‌صورت صریح موافقم با',
      termsLink: 'قوانین استفاده',
      andWord: 'و',
      privacyLink: 'حریم خصوصی',
      consentError: 'برای ادامه لازم است قوانین استفاده و حریم خصوصی را به‌صورت صریح تأیید کنید.',
      nameError: 'لطفاً نام معتبر (حداقل ۲ حرف) وارد کنید.',
      phoneError: 'لطفاً شماره موبایل معتبر با کد کشور (مانند عراق +964) وارد کنید.',
      phoneHintIraq: 'پشتیبانی از شماره‌های عراق (+964) و بین‌المللی.',
      continueCta: 'ادامه',
      sendingCta: 'در حال ارسال...',
      switchToLogin: 'قبلاً ثبت‌نام کرده‌اید؟ وارد شوید',
      smsNotConfiguredTitle: 'سرویس ارسال پیامک واقعی هنوز روی سرور تنظیم نشده است',
      smsNotConfiguredBody:
        'پلتفرم FENZO از کد OTP ساختگی یا تأیید سمت مرورگر استفاده نمی‌کند. برای فعال‌سازی ارسال واقعی پیامک، کلیدهای Twilio Verify را در متغیرهای محیطی سرور قرار دهید.',
    },
    login: {
      title: 'خوش آمدید',
      subtitle: 'برای دریافت کد تأیید و ورود سریع، شماره تلفن ثبت‌شده خود را وارد کنید.',
      sendCodeCta: 'ارسال کد تأیید',
      switchToRegister: 'کاربر جدید هستید؟ ثبت‌نام کنید',
      accountNotFound: 'حساب کاربری با این شماره پیدا نشد.',
    },
    step2: {
      title: 'Verify Your Number',
      subtitle: 'کد تأیید به شماره تلفن شما پیامک شد.',
      sentToLabel: 'ارسال‌شده به',
      otpAriaLabel: 'رقم کد تأیید',
      verifyCta: 'تأیید کد',
      verifyingCta: 'در حال بررسی...',
      resendCountdown: 'ارسال مجدد تا',
      resendCta: 'درخواست کد جدید',
      editPhoneCta: 'ویرایش شماره تلفن',
      invalidCodeError: 'کد تأیید اشتباه است. لطفاً دوباره بررسی کنید.',
      expiredError: 'اعتبار این کد به پایان رسیده است. کد جدید درخواست کنید.',
      maxAttemptsError: 'تعداد تلاش‌های ناموفق بیش از حد مجاز بود. کد جدید درخواست کنید.',
      pasteHint: 'امکان Paste کردن مستقیم کل کد وجود دارد.',
    },
    step3: {
      title: "YOU'RE IN!",
      subtitle: 'به دنیای FENZO خوش آمدید.',
      continueNote: 'در حال انتقال به مرحله تنظیم سن...',
      continueNowCta: 'ادامه اکنون',
    },
    step4: {
      title: "Let's Get to Know You",
      subtitle: 'برای شخصی‌سازی تجربه و تنظیم محدودیت محتوایی، تاریخ تولد خود را وارد کنید.',
      dayLabel: 'روز',
      monthLabel: 'ماه',
      yearLabel: 'سال',
      dayPlaceholder: 'DD',
      monthPlaceholder: 'MM',
      yearPlaceholder: 'YYYY',
      months: [
        'ژانویه', 'فوریه', 'مارس', 'آوریل', 'مه', 'ژوئن',
        'ژوئیه', 'اوت', 'سپتامبر', 'اکتبر', 'نوامبر', 'دسامبر',
      ],
      privacyNote: 'تاریخ تولد شما روی سرور رمزنگاری می‌شود و در LocalStorage مرورگر ذخیره نمی‌شود.',
      adultPreviewTitle: 'حساب بزرگسال (+۱۸)',
      adultPreviewDesc: 'دسترسی به آثار مجاز بزرگسالان مطابق رده‌بندی سنی فعال می‌شود.',
      minorPreviewTitle: 'حفاظت سنی فعال (زیر ۱۸ سال)',
      minorPreviewDesc: 'آثار بزرگسالان، بدون سانسور و ژانر ترسناک در کل سایت، جستجو، پیشنهادها و لینک مستقیم مسدود می‌شوند.',
      invalidDobError: 'لطفاً یک تاریخ تولد واقعی و معتبر وارد کنید.',
      futureDobError: 'تاریخ تولد نمی‌تواند در آینده باشد.',
      unrealisticYearError: 'لطفاً سال تولد معتبر وارد کنید.',
      missingDobError: 'لطفاً روز، ماه و سال تولد را کامل وارد کنید.',
      tooYoungError: 'لطفاً سال تولد واردشده را بررسی کنید.',
      confirmCta: 'تأیید و تکمیل حساب',
      savingCta: 'در حال ذخیره‌سازی امن...',
    },
    step5: {
      title: 'YOUR FENZO EXPERIENCE IS READY',
      subtitle: 'حساب کاربری شما با موفقیت ایجاد شد.',
      userNameLabel: 'نام کاربر',
      verifiedPhoneLabel: 'شماره تأییدشده',
      accountStatusLabel: 'وضعیت حساب',
      accountStatusValue: 'تکمیل و تأییدشده',
      contentPolicyLabel: 'تنظیمات محتوا',
      contentPolicyAdult: 'دسترسی کامل (+۱۸)',
      contentPolicyMinor: 'حالت محافظت‌شده (زیر ۱۸)',
      enterCta: 'ENTER FENZO',
    },
    reminder: {
      message: 'Please take a moment to read our Terms of Use and Privacy Policy.',
      termsLink: 'قوانین استفاده',
      privacyLink: 'حریم خصوصی',
      closeLabel: 'بستن اعلان',
    },
    restricted: {
      title: 'محتوای دارای محدودیت سنی (+۱۸)',
      subtitle: 'این اثر بر اساس تنظیمات سنی حساب شما در دسترس نیست.',
      detail: 'برای کاربران زیر ۱۸ سال، این محدودیت هم در Backend و API و هم در جستجو، پیشنهادها و لینک مستقیم صفحات اعمال می‌شود.',
      backHomeCta: 'بازگشت به خانه',
      browseSafeCta: 'مرور آثار مجاز',
    },
    errors: {
      rateLimited: 'درخواست‌های زیاد ارسال شده است. لطفاً کمی صبر کنید.',
      accountExists: 'این شماره قبلاً ثبت شده است. لطفاً از بخش ورود استفاده کنید.',
      serverError: 'ارتباط با سرویس تأیید برقرار نشد. لطفاً دوباره تلاش کنید.',
    },
    legal: {
      termsTitle: 'قوانین استفاده — FENZO',
      termsUpdated: 'آخرین به‌روزرسانی: ۲۰۲۶',
      termsSections: [
        {
          heading: '۱. تأیید حساب کاربری',
          body: 'ساخت و ورود به حساب نیازمند تأیید واقعی شماره تلفن از طریق Backend و موافقت صریح و جداگانه با این قوانین است.',
        },
        {
          heading: '۲. رده‌بندی سنی و حفاظت کاربران زیر ۱۸ سال',
          body: 'کاربر باید تاریخ تولد واقعی خود را وارد کند. برای افراد زیر ۱۸ سال، محتوای بزرگسالان و ترسناک در API، صفحه اصلی، جستجو و لینک مستقیم مسدود می‌شود.',
        },
        {
          heading: '۳. استفاده مجاز',
          body: 'هرگونه تلاش برای دور زدن محدودیت‌های سنی، محدودیت درخواست OTP یا دسترسی غیرمجاز به اطلاعات ممنوع است.',
        },
      ],
      privacyTitle: 'سیاست حریم خصوصی — FENZO',
      privacyUpdated: 'آخرین به‌روزرسانی: ۲۰۲۶',
      privacySections: [
        {
          heading: '۱. داده‌های دریافتی',
          body: 'تنها اطلاعات ضروری شامل نام، شماره تلفن تأییدشده (نمایش ماسک‌شده) و تاریخ تولد برای اعمال رده‌بندی سنی ذخیره می‌شوند.',
        },
        {
          heading: '۲. رمزنگاری و عدم ذخیره در LocalStorage',
          body: 'تاریخ تولد و شماره تلفن روی سرور رمزنگاری می‌شوند و توکن‌های نشست یا اطلاعات حساس در LocalStorage ثبت نمی‌شوند.',
        },
        {
          heading: '۳. مدیریت شماره و نشست',
          body: 'تغییر شماره تلفن تنها با تأیید مجدد پیامکی انجام می‌شود و با خروج از حساب، نشست سرور فوراً لغو می‌شود.',
        },
      ],
    },
  },
};
