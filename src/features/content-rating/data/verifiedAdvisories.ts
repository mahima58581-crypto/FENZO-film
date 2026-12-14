import { ContentAdvisoryRecord } from '../models/contentRatingModel';

/**
 * Verified content advisories mapped strictly from real catalog metadata.
 * Titles absent from this registry do NOT receive invented warnings;
 * the UI hides unverified warning blocks rather than guessing.
 */
export const VERIFIED_CONTENT_ADVISORIES: Record<string, ContentAdvisoryRecord> = {
  'dune-part-two': {
    mediaId: 'dune-part-two',
    verifiedSourceRating: 'PG-13',
    sourceNote: 'MPAA PG-13 advisory',
    warnings: [
      {
        category: 'violence',
        severity: 'moderate',
        reason: {
          en: 'Sequences of strong sci-fi combat and large-scale desert warfare.',
          ar: 'مشاهد معارك خيال علمي وقتال صحراوي مكثف.',
          fa: 'صحنه‌های نبردهای بزرگ مقیاس و درگیری‌های علمی‌تخیلی.',
        },
      },
      {
        category: 'frightening_scenes',
        severity: 'mild',
        reason: {
          en: 'Intense sandworm encounters and dark prophetic visions.',
          ar: 'لحظات مشوقة ومواجهات متوترة في الصحراء.',
          fa: 'سکانس‌های تنش‌زا و رویارویی با موجودات عظیم صحرا.',
        },
      },
    ],
  },
  severance: {
    mediaId: 'severance',
    verifiedSourceRating: 'TV-MA',
    sourceNote: 'TV-MA advisory',
    warnings: [
      {
        category: 'mature_themes',
        severity: 'strong',
        reason: {
          en: 'Psychological distress, corporate isolation, and self-harm themes.',
          ar: 'ضغوط نفسية عميقة وموضوعات معقدة في بيئة العمل.',
          fa: 'مضامین سنگین روان‌شناختی و تنش‌های ذهنی.',
        },
      },
      {
        category: 'inappropriate_language',
        severity: 'moderate',
        reason: {
          en: 'Frequent strong language in dialogue.',
          ar: 'تکرار ألفاظ قوية في الحوارات.',
          fa: 'استفاده مکرر از الفاظ تند در دیالوگ‌ها.',
        },
      },
      {
        category: 'violence',
        severity: 'mild',
        reason: {
          en: 'Brief disturbing surgical and physical confrontation scenes.',
          ar: 'مشاهد مواجهة جسدية وتوتر حاد محدودة.',
          fa: 'صحنه‌های کوتاه تنش فیزیکی و جراحی.',
        },
      },
    ],
  },
  'the-dark-knight': {
    mediaId: 'the-dark-knight',
    verifiedSourceRating: 'PG-13',
    sourceNote: 'MPAA PG-13 advisory',
    warnings: [
      {
        category: 'violence',
        severity: 'moderate',
        reason: {
          en: 'Intense sequences of crime violence and action menace.',
          ar: 'مشاهد عنف إجرامي ومطاردات مكثفة.',
          fa: 'خشونت جنایی پرتنش و صحنه‌های اکشن سنگین.',
        },
      },
      {
        category: 'frightening_scenes',
        severity: 'moderate',
        reason: {
          en: 'Disturbing antagonist menace and explosive suspense.',
          ar: 'مشاهد تهديد وترقب نفسي مشحون.',
          fa: 'فضای تهدیدآمیز و تعلیق روانی شدید.',
        },
      },
    ],
  },
  oppenheimer: {
    mediaId: 'oppenheimer',
    verifiedSourceRating: 'R',
    sourceNote: 'MPAA R advisory',
    warnings: [
      {
        category: 'mature_themes',
        severity: 'strong',
        reason: {
          en: 'Adult historical themes, nuclear devastation anxiety, and brief nudity.',
          ar: 'موضوعات تاريخية ناضجة وتوتر نفسي حاد.',
          fa: 'مضامین تاریخی بزرگسال، تنش هسته‌ای و برخی صحنه‌های بزرگسال.',
        },
      },
      {
        category: 'inappropriate_language',
        severity: 'moderate',
        reason: {
          en: 'Strong language across political and scientific hearings.',
          ar: 'ألفاظ حادة خلال الجلسات والمواجهات.',
          fa: 'الفاظ تند در بخش‌هایی از گفتگوها و جلسات استماع.',
        },
      },
    ],
  },
  capernaum: {
    mediaId: 'capernaum',
    verifiedSourceRating: 'R',
    sourceNote: 'MPAA R advisory',
    warnings: [
      {
        category: 'mature_themes',
        severity: 'strong',
        reason: {
          en: 'Depicts severe child hardship, neglect, and emotional trauma.',
          ar: 'يتناول قضايا إنسانية قاسية ومشقة اجتماعية عميقة.',
          fa: 'بازنمایی واقعی سختی‌های اجتماعی و آسیب‌های عاطفی شدید.',
        },
      },
      {
        category: 'inappropriate_language',
        severity: 'strong',
        reason: {
          en: 'Frequent harsh street language in emotional confrontations.',
          ar: 'لغة شارع قاسية في المواجهات الدرامية.',
          fa: 'الفاظ خشن و تند در مشاجرات دراماتیک.',
        },
      },
    ],
  },
  theeb: {
    mediaId: 'theeb',
    verifiedSourceRating: 'R',
    sourceNote: 'MPAA R advisory',
    warnings: [
      {
        category: 'violence',
        severity: 'moderate',
        reason: {
          en: 'Historical desert ambushes and firearm violence.',
          ar: 'كمائن صحراوية تاريخية ومشاهد إطلاق نار.',
          fa: 'کمین‌های جنگی در صحرا و خشونت مسلحانه تاریخی.',
        },
      },
    ],
  },
  'al-hayba': {
    mediaId: 'al-hayba',
    verifiedSourceRating: 'TV-14',
    sourceNote: 'TV-14 advisory',
    warnings: [
      {
        category: 'violence',
        severity: 'moderate',
        reason: {
          en: 'Armed clan confrontations and border crime action.',
          ar: 'مواجهات مسلحة وصراعات عشائرية متوترة.',
          fa: 'درگیری‌های مسلحانه و تنش‌های جنایی مرزی.',
        },
      },
      {
        category: 'mature_themes',
        severity: 'moderate',
        reason: {
          en: 'Smuggling networks and family vengeance drama.',
          ar: 'دراما صراعات النفوذ والثأر العائلي.',
          fa: 'موضوعات جنایی و کشمکش‌های خانوادگی بزرگسال.',
        },
      },
    ],
  },
  parasite: {
    mediaId: 'parasite',
    verifiedSourceRating: 'R',
    sourceNote: 'MPAA R advisory',
    warnings: [
      {
        category: 'violence',
        severity: 'strong',
        reason: {
          en: 'Sudden graphic violence in the third act.',
          ar: 'مشاهد عنف دموي مفاجئة في الفصل الأخير.',
          fa: 'صحنه‌های خشونت شدید و ناگهانی در پرده پایانی.',
        },
      },
      {
        category: 'inappropriate_language',
        severity: 'moderate',
        reason: {
          en: 'Strong language and adult social satire.',
          ar: 'ألفاظ حادة ومواقف ناضجة.',
          fa: 'الفاظ تند و دیالوگ‌های بزرگسالانه.',
        },
      },
      {
        category: 'mature_themes',
        severity: 'moderate',
        reason: {
          en: 'Class tension and brief mature situations.',
          ar: 'توترات اجتماعية ومواقف ناضجة.',
          fa: 'تنش‌های طبقاتی و مضامین بزرگسال.',
        },
      },
    ],
  },
  'shutter-island': {
    mediaId: 'shutter-island',
    verifiedSourceRating: 'R',
    sourceNote: 'MPAA R advisory',
    warnings: [
      {
        category: 'frightening_scenes',
        severity: 'strong',
        reason: {
          en: 'Disturbing psychological hallucinations and traumatic imagery.',
          ar: 'هلوسات نفسية مقلقة وصور درامية قاسية.',
          fa: 'توهمات روان‌شناختی آزاردهنده و تصاویر دلهره‌آور.',
        },
      },
      {
        category: 'violence',
        severity: 'moderate',
        reason: {
          en: 'Historical wartime flashbacks and bloody depictions.',
          ar: 'استرجاعات حرب ومشاهد عنف.',
          fa: 'فلاش‌بک‌های جنگی و صحنه‌های خشونت.',
        },
      },
      {
        category: 'inappropriate_language',
        severity: 'moderate',
        reason: {
          en: 'Strong language throughout the investigation.',
          ar: 'ألفاظ حادة خلال التحقيق.',
          fa: 'الفاظ تند در جریان تحقیقات.',
        },
      },
    ],
  },
  'breaking-bad': {
    mediaId: 'breaking-bad',
    verifiedSourceRating: 'TV-MA',
    sourceNote: 'TV-MA advisory',
    warnings: [
      {
        category: 'violence',
        severity: 'strong',
        reason: {
          en: 'Cartel violence, shootings, and intense crime scenes.',
          ar: 'عنف عصابات وإطلاق نار ومشاهد جريمة قاسية.',
          fa: 'خشونت کارتل‌های جنایی، تیراندازی و صحنه‌های سنگین.',
        },
      },
      {
        category: 'mature_themes',
        severity: 'strong',
        reason: {
          en: 'Illicit drug manufacturing and moral decay.',
          ar: 'قضايا الجريمة المنظمة وتجارة المواد المحظورة.',
          fa: 'موضوعات تولید مواد مخدر و سقوط اخلاقی.',
        },
      },
      {
        category: 'inappropriate_language',
        severity: 'strong',
        reason: {
          en: 'Strong adult language across episodes.',
          ar: 'ألفاظ قوية مخصصة للبالغين.',
          fa: 'الفاظ تند بزرگسالانه در طول قسمت‌ها.',
        },
      },
    ],
  },
  'the-bear': {
    mediaId: 'the-bear',
    verifiedSourceRating: 'TV-MA',
    sourceNote: 'TV-MA advisory',
    warnings: [
      {
        category: 'inappropriate_language',
        severity: 'strong',
        reason: {
          en: 'Pervasive intense profanity in high-pressure kitchen scenes.',
          ar: 'ألفاظ حادة متكررة في أجواء الضغط العالي.',
          fa: 'استفاده فراوان از الفاظ تند در فضای پراسترس آشپزخانه.',
        },
      },
      {
        category: 'mature_themes',
        severity: 'moderate',
        reason: {
          en: 'Grief, family trauma, and acute panic episodes.',
          ar: 'موضوعات الفقدان والضغط النفسي الحاد.',
          fa: 'مضامین سوگواری، بحران روانی و تنش خانوادگی.',
        },
      },
    ],
  },
  'lotr-fellowship': {
    mediaId: 'lotr-fellowship',
    verifiedSourceRating: 'PG-13',
    sourceNote: 'MPAA PG-13 advisory',
    warnings: [
      {
        category: 'violence',
        severity: 'moderate',
        reason: {
          en: 'Epic fantasy sword battles and creature combat.',
          ar: 'معارك فانتازيا ملحمية بالسيوف ومواجهات شرسة.',
          fa: 'نبردهای شمشیرزنی حماسی و درگیری با موجودات تاریک.',
        },
      },
      {
        category: 'frightening_scenes',
        severity: 'moderate',
        reason: {
          en: 'Scary Ringwraiths and dark underground sequences.',
          ar: 'مشاهد مرعبة للفرسان السود والمغارات المظلمة.',
          fa: 'صحنه‌های ترسناک اشباح حلقه و نبردهای زیرزمینی.',
        },
      },
    ],
  },
  'get-out': {
    mediaId: 'get-out',
    verifiedSourceRating: 'R',
    sourceNote: 'MPAA R advisory',
    warnings: [
      {
        category: 'frightening_scenes',
        severity: 'strong',
        reason: {
          en: 'Sustained psychological horror and disturbing suspense.',
          ar: 'رعب نفسي متصاعد وتوتر مقلق.',
          fa: 'دلهره روانی شدید و صحنه‌های ترسناک.',
        },
      },
      {
        category: 'violence',
        severity: 'strong',
        reason: {
          en: 'Bloody confrontations and visceral violence.',
          ar: 'مواجهات عنيفة ومشاهد دموية.',
          fa: 'خشونت فیزیکی شدید و درگیری‌های خونین.',
        },
      },
      {
        category: 'inappropriate_language',
        severity: 'strong',
        reason: {
          en: 'Frequent strong language throughout.',
          ar: 'تکرار ألفاظ قوية للبالغين.',
          fa: 'الفاظ تند مکرر در طول فیلم.',
        },
      },
      {
        category: 'mature_themes',
        severity: 'strong',
        reason: {
          en: 'Disturbing psychological manipulation themes.',
          ar: 'موضوعات تلاعب نفسي مقلقة.',
          fa: 'مضامین آزاردهنده کنترل ذهنی و روان‌شناختی.',
        },
      },
    ],
  },
};
