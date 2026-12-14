import {
  NormalizedAgeTier,
  RatingSystemConfig,
  RatingSystemId,
  WarningCategory,
  WarningSeverity,
} from '../models/contentRatingModel';
import { LocalizedText } from '../../../types/streaming';

export const RATING_SYSTEMS: Record<RatingSystemId, RatingSystemConfig> = {
  US: {
    id: 'US',
    name: { en: 'MPAA / US TV', ar: 'التصنيف الأمريكي (MPAA)', fa: 'رده‌بندی آمریکا (MPAA)' },
    countryLabel: { en: 'United States', ar: 'الولايات المتحدة', fa: 'ایالات متحده' },
    tiers: {
      G: {
        code: 'G',
        minAge: 0,
        label: { en: 'General Audiences', ar: 'مناسب للجميع', fa: 'مناسب برای همه سنین' },
        description: {
          en: 'Suitable for all ages.',
          ar: 'مناسب لجميع الأعمار.',
          fa: 'مناسب برای تمام گروه‌های سنی.',
        },
      },
      PG: {
        code: 'PG',
        minAge: 7,
        label: { en: 'Parental Guidance', ar: 'إشراف عائلي', fa: 'با راهنمایی والدین' },
        description: {
          en: 'Some material may not be suitable for young children.',
          ar: 'قد لا يناسب بعض المحتوى الأطفال الصغار.',
          fa: 'برخی صحنه‌ها ممکن است برای کودکان خردسال مناسب نباشد.',
        },
      },
      PG13: {
        code: 'PG-13',
        minAge: 13,
        label: { en: 'Parents Strongly Cautioned (13+)', ar: 'مناسب لعمر +١٣', fa: 'مناسب برای ۱۳ سال به بالا' },
        description: {
          en: 'Parents are urged to be cautious for viewers under 13.',
          ar: 'ينصح بإشراف الوالدين لمن هم دون ١٣ عاماً.',
          fa: 'برای بینندگان زیر ۱۳ سال همراهی والدین توصیه می‌شود.',
        },
      },
      R16: {
        code: '16+',
        minAge: 16,
        label: { en: 'Restricted (16+)', ar: 'مناسب لعمر +١٦', fa: 'مناسب برای ۱۶ سال به بالا' },
        description: {
          en: 'Contains intense sequences or mature themes.',
          ar: 'يتضمن مشاهد مكثفة أو موضوعات ناضجة.',
          fa: 'دارای صحنه‌های پرتنش یا مضامین بزرگسال است.',
        },
      },
      R18: {
        code: 'R / TV-MA',
        minAge: 17,
        label: { en: 'Mature Audiences (17+)', ar: 'للكبار فقط (+١٧)', fa: 'ویژه بزرگسالان (+۱۷)' },
        description: {
          en: 'Restricted to mature audiences (17+ / 18+ depending on local laws).',
          ar: 'مخصص للبالغين فقط.',
          fa: 'محدود به مخاطبان بزرگسال است.',
        },
      },
    },
  },
  IR: {
    id: 'IR',
    name: { en: 'Iran Cinema (IR)', ar: 'التصنيف الإيراني', fa: 'رده‌بندی سنی ایران' },
    countryLabel: { en: 'Iran', ar: 'إيران', fa: 'ایران' },
    tiers: {
      G: {
        code: 'همه سنین',
        minAge: 0,
        label: { en: 'All Ages', ar: 'للجميع', fa: 'مناسب همه سنین' },
        description: {
          en: 'Cleared for general viewing across all age groups.',
          ar: 'مناسب للمشاهدة العائلية لجميع الأعمار.',
          fa: 'مناسب تماشای خانوادگی برای تمام سنین.',
        },
      },
      PG: {
        code: '+7',
        minAge: 7,
        label: { en: 'Ages 7+', ar: 'لعمر +٧', fa: '۷ سال به بالا' },
        description: {
          en: 'Suitable for viewers aged 7 and older.',
          ar: 'مناسب للمشاهدين بعمر ٧ سنوات فأكثر.',
          fa: 'مناسب برای تماشاگران بالای ۷ سال.',
        },
      },
      PG13: {
        code: '+12',
        minAge: 12,
        label: { en: 'Ages 12+', ar: 'لعمر +١٢', fa: '۱۲ سال به بالا' },
        description: {
          en: 'Recommended for ages 12 and above.',
          ar: 'مناسب لعمر ١٢ سنة وما فوق.',
          fa: 'توصیه‌شده برای ۱۲ سال به بالا.',
        },
      },
      R16: {
        code: '+15',
        minAge: 15,
        label: { en: 'Ages 15+', ar: 'لعمر +١٥', fa: '۱۵ سال به بالا' },
        description: {
          en: 'Recommended for ages 15 and above.',
          ar: 'مناسب لعمر ١٥ سنة وما فوق.',
          fa: 'مناسب برای مخاطبان ۱۵ سال به بالا.',
        },
      },
      R18: {
        code: '+18',
        minAge: 18,
        label: { en: 'Adults Only (18+)', ar: 'للكبار فقط (+١٨)', fa: 'ممنوع برای زیر ۱۸ سال' },
        description: {
          en: 'Intended strictly for adult viewers aged 18+.',
          ar: 'مخصص للبالغين بعمر ١٨ سنة فأكثر.',
          fa: 'مختص مخاطبان بالای ۱۸ سال است.',
        },
      },
    },
  },
  MENA: {
    id: 'MENA',
    name: { en: 'MENA / GCAM', ar: 'تصنيف الشرق الأوسط (GCAM)', fa: 'رده‌بندی خاورمیانه (MENA)' },
    countryLabel: { en: 'Middle East & Gulf', ar: 'الشرق الأوسط والخليج', fa: 'خاورمیانه و خلیج فارس' },
    tiers: {
      G: {
        code: 'G',
        minAge: 0,
        label: { en: 'General Viewing', ar: 'مناسب للجميع', fa: 'مناسب برای همه' },
        description: {
          en: 'Suitable for all ages.',
          ar: 'مناسب لجميع الأعمار.',
          fa: 'مناسب برای تمام سنین.',
        },
      },
      PG: {
        code: 'PG',
        minAge: 7,
        label: { en: 'Parental Guidance', ar: 'إرشاد عائلي', fa: 'راهنمایی والدین' },
        description: {
          en: 'Parental guidance advised for younger viewers.',
          ar: 'يفضل مرافقة الأهل للأطفال دون ١٢ عاماً.',
          fa: 'همراهی والدین برای کودکان توصیه می‌شود.',
        },
      },
      PG13: {
        code: 'PG12',
        minAge: 12,
        label: { en: '12+ Guidance', ar: 'مناسب لعمر +١٢', fa: '۱۲ سال به بالا' },
        description: {
          en: 'Viewers under 12 require adult accompaniment.',
          ar: 'يتطلب إشرافاً عائلياً لمن هم دون ١٢ عاماً.',
          fa: 'افراد زیر ۱۲ سال نیازمند همراهی بزرگسال هستند.',
        },
      },
      R16: {
        code: 'R15',
        minAge: 15,
        label: { en: '15+ Restricted', ar: 'مناسب لعمر +١٥', fa: '۱۵ سال به بالا' },
        description: {
          en: 'No viewers under 15 permitted without guidance.',
          ar: 'لا يُنصح لمن هم دون ١٥ عاماً.',
          fa: 'مناسب برای ۱۵ سال به بالا.',
        },
      },
      R18: {
        code: 'R18',
        minAge: 18,
        label: { en: '18+ Adults Only', ar: 'للكبار فقط +١٨', fa: 'ویژه بزرگسالان (+۱۸)' },
        description: {
          en: 'Strictly for adult viewers aged 18 and over.',
          ar: 'مخصص للبالغين بعمر ١٨ سنة فأكثر فقط.',
          fa: 'مخصوص افراد ۱۸ سال به بالا.',
        },
      },
    },
  },
  UK: {
    id: 'UK',
    name: { en: 'UK BBFC', ar: 'التصنيف البريطاني (BBFC)', fa: 'رده‌بندی بریتانیا (BBFC)' },
    countryLabel: { en: 'United Kingdom', ar: 'المملكة المتحدة', fa: 'بریتانیا' },
    tiers: {
      G: {
        code: 'U',
        minAge: 4,
        label: { en: 'Universal', ar: 'عام للجميع', fa: 'مناسب همه' },
        description: {
          en: 'Suitable for audiences aged 4 years and over.',
          ar: 'مناسب لجميع الأعمار فوق ٤ سنوات.',
          fa: 'مناسب برای سنین ۴ سال به بالا.',
        },
      },
      PG: {
        code: 'PG',
        minAge: 8,
        label: { en: 'Parental Guidance', ar: 'إشراف عائلي', fa: 'با نظارت والدین' },
        description: {
          en: 'General viewing, but some scenes may be unsuitable for young children.',
          ar: 'مشاهدة عامة مع تحذير للأطفال الصغار.',
          fa: 'مناسب تماشای عمومی؛ برخی صحنه‌ها برای کودکان خردسال مناسب نیست.',
        },
      },
      PG13: {
        code: '12A',
        minAge: 12,
        label: { en: 'Ages 12+', ar: 'لعمر +١٢', fa: '۱۲ سال به بالا' },
        description: {
          en: 'Generally suitable for viewers aged 12 and over.',
          ar: 'مناسب لمن هم بعمر ١٢ سنة فأكثر.',
          fa: 'مناسب برای مخاطبان ۱۲ سال و بالاتر.',
        },
      },
      R16: {
        code: '15',
        minAge: 15,
        label: { en: 'Ages 15+', ar: 'لعمر +١٥', fa: '۱۵ سال به بالا' },
        description: {
          en: 'Suitable only for persons of 15 years and over.',
          ar: 'مناسب لمن هم بعمر ١٥ سنة فأكثر فقط.',
          fa: 'فقط برای سنین ۱۵ سال به بالا.',
        },
      },
      R18: {
        code: '18',
        minAge: 18,
        label: { en: 'Adults 18+', ar: 'للبالغين +١٨', fa: '۱۸ سال به بالا' },
        description: {
          en: 'Suitable only for adults aged 18 and over.',
          ar: 'مخصص للبالغين بعمر ١٨ سنة فأكثر فقط.',
          fa: 'محدود به بزرگسالان ۱۸ سال به بالا.',
        },
      },
    },
  },
};

export const RAW_RATING_TO_TIER: Record<string, NormalizedAgeTier> = {
  G: 'G',
  'TV-G': 'G',
  'TV-Y': 'G',
  U: 'G',
  PG: 'PG',
  'TV-PG': 'PG',
  'TV-Y7': 'PG',
  'PG-13': 'PG13',
  PG13: 'PG13',
  'TV-14': 'PG13',
  '12A': 'PG13',
  PG12: 'PG13',
  '+12': 'PG13',
  '15': 'R16',
  '+15': 'R16',
  R15: 'R16',
  '16+': 'R16',
  R: 'R18',
  'TV-MA': 'R18',
  'NC-17': 'R18',
  '18': 'R18',
  '+18': 'R18',
  R18: 'R18',
};

export const WARNING_CATEGORY_LABELS: Record<WarningCategory, LocalizedText> = {
  violence: {
    en: 'Violence & Action Intensity',
    ar: 'العنف ومشاهد القتال',
    fa: 'خشونت و صحنه‌های درگیری',
  },
  frightening_scenes: {
    en: 'Frightening & Intense Scenes',
    ar: 'مشاهد مخيفة أو متوترة',
    fa: 'صحنه‌های دلهره‌آور و ترسناک',
  },
  inappropriate_language: {
    en: 'Strong Language',
    ar: 'ألفاظ غير مناسبة للأطفال',
    fa: 'دیالوگ‌ها و الفاظ نامناسب برای کودکان',
  },
  mature_themes: {
    en: 'Mature Themes',
    ar: 'موضوعات ومفاهيم ناضجة',
    fa: 'مضامین بزرگسال و موضوعات حساس',
  },
};

export const WARNING_SEVERITY_LABELS: Record<WarningSeverity, LocalizedText> = {
  mild: { en: 'Mild', ar: 'خفيف', fa: 'خفیف' },
  moderate: { en: 'Moderate', ar: 'متوسط', fa: 'متوسط' },
  strong: { en: 'Strong', ar: 'مرتفع', fa: 'شدید' },
};
