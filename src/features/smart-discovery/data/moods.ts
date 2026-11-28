import { MoodDefinition } from '../types';

export const MOOD_DEFINITIONS: MoodDefinition[] = [
  {
    id: 'action-adrenaline',
    title: {
      en: 'Action & Adrenaline',
      ar: 'أكشن وأدرينالين',
      fa: 'اکشن و آدرنالین',
    },
    subtitle: {
      en: 'High-stakes pursuits, intensity, and towering cinema energy.',
      ar: 'مطاردات حابسة للأنفاس وطاقة سينمائية متفجرة.',
      fa: 'تعقیب‌وگریزهای نفس‌گیر، نبردهای پرتنش و انرژی بالا.',
    },
    artwork: '/images/movies/the-dark-knight-backdrop.jpg',
    genres: ['action', 'crime', 'adventure'],
    tags: ['adrenaline', 'high-stakes', 'vigilante', 'survival', 'desert-epic'],
    accentHue: '#FFD000',
  },
  {
    id: 'mystery-suspense',
    title: {
      en: 'Mystery & Suspense',
      ar: 'غموض وتشويق',
      fa: 'معمایی و تعلیق',
    },
    subtitle: {
      en: 'Unanswered questions, investigations, and slow-burn revelations.',
      ar: 'أسئلة معلّقة وتحقيقات مشحونة بالتوتر والمفاجآت.',
      fa: 'پرسش‌های بی‌پاسخ، معماهای پیچیده و غافلگیری‌های تدریجی.',
    },
    artwork: '/images/movies/shutter-island-backdrop.jpg',
    genres: ['mystery', 'thriller', 'crime'],
    tags: ['disappearance', 'dark-mystery', 'memory-mystery', 'twist-ending', 'slow-burn'],
    accentHue: '#FFEB38',
  },
  {
    id: 'emotional-stories',
    title: {
      en: 'Emotional Stories',
      ar: 'قصص إنسانية مؤثرة',
      fa: 'داستان‌های عمیق و احساسی',
    },
    subtitle: {
      en: 'Intimate human portraits, devotion, and unforgettable heart.',
      ar: 'حكايات إنسانية صادقة ومشاعر تلامس الوجدان.',
      fa: 'روایت‌های صمیمی انسانی، عشق، خانواده و لحظات ماندگار.',
    },
    artwork: '/images/movies/a-separation-backdrop.jpg',
    genres: ['drama', 'romance', 'family'],
    tags: ['emotional-core', 'family-bond', 'bittersweet-love', 'social-realism', 'resilience'],
    accentHue: '#FFD000',
  },
  {
    id: 'relax-enjoy',
    title: {
      en: 'Relax & Enjoy',
      ar: 'استرخِ واستمتع',
      fa: 'آرامش و تماشای دل‌نشین',
    },
    subtitle: {
      en: 'Gentle rhythms, poetic animation, warmth, and lyrical beauty.',
      ar: 'إيقاع هادئ ورسوم شاعرية وأجواء دافئة مريحة.',
      fa: 'ریتم آرام، انیمیشن شاعرانه، گرمای انسانی و زیبایی بصری.',
    },
    artwork: '/images/movies/spirited-away-backdrop.jpg',
    genres: ['animation', 'family', 'romance', 'fantasy'],
    tags: ['gentle-pacing', 'uplifting', 'childhood-wonder', 'musical', 'spirit-realm'],
    accentHue: '#FFEB38',
  },
  {
    id: 'adventure',
    title: {
      en: 'Adventure',
      ar: 'مغامرة واستكشاف',
      fa: 'ماجراجویی و سفر',
    },
    subtitle: {
      en: 'Vast deserts, mythic fellowships, and voyages beyond the horizon.',
      ar: 'صحارٍ شاسعة ورحلات أسطورية نحو آفاق بعيدة.',
      fa: 'کوهستان‌ها و کویرهای بی‌پایان، سفرهای حماسی و کشف ناشناخته‌ها.',
    },
    artwork: '/images/movies/lotr-fellowship-backdrop.jpg',
    genres: ['adventure', 'fantasy', 'sci-fi'],
    tags: ['epic-journey', 'mythic-quest', 'fellowship', 'cosmic-expedition', 'historical-journey'],
    accentHue: '#FFD000',
  },
  {
    id: 'dark-intense',
    title: {
      en: 'Dark & Intense',
      ar: 'أجواء داكنة ومكثفة',
      fa: 'تاریک و پرتنش',
    },
    subtitle: {
      en: 'Moral reckonings, neo-noir tensions, and uncompromising drama.',
      ar: 'صراعات أخلاقية حادة وإثارة نفسية قاتمة.',
      fa: 'دوراهی‌های اخلاقی سنگین، فضای نئونوآر و تنش بی‌وقفه.',
    },
    artwork: '/images/movies/breaking-bad-backdrop.jpg',
    genres: ['crime', 'thriller', 'horror'],
    tags: ['neo-noir', 'moral-reckoning', 'cartel-tension', 'power-struggle', 'intense-dialogue'],
    accentHue: '#FFEB38',
  },
  {
    id: 'mind-bending',
    title: {
      en: 'Mind-Bending',
      ar: 'أفلام تُحير العقل',
      fa: 'ذهن‌برگردان و پیچیده',
    },
    subtitle: {
      en: 'Split memories, relativity, and layered puzzles that linger.',
      ar: 'ذكريات منقسمة ونظريات زمنية وألغاز ذهنية متقنة.',
      fa: 'حافظه‌های دوپاره، نسبیت زمان و معماهایی که تا روزها در ذهن می‌مانند.',
    },
    artwork: '/images/movies/severance-backdrop.jpg',
    genres: ['sci-fi', 'mystery', 'thriller'],
    tags: ['mind-bending', 'time-space', 'memory-mystery', 'philosophical', 'corporate-dystopia'],
    accentHue: '#FFD000',
  },
  {
    id: 'comedy-fun',
    title: {
      en: 'Comedy & Fun',
      ar: 'كوميديا ومتعة',
      fa: 'کمدی و سرگرمی هوشمند',
    },
    subtitle: {
      en: 'Razor-sharp satire, kinetic banter, and crowd-pleasing spirit.',
      ar: 'كوميديا ذكية وإيقاع مرح ومفارقات لا تُنسى.',
      fa: 'طنز ظریف، موقعیت‌های کمدی تیزهوشانه و ریتم پرانرژی.',
    },
    artwork: '/images/movies/the-bear-backdrop.jpg',
    genres: ['comedy', 'romance', 'family'],
    tags: ['dark-humor', 'class-satire', 'fast-paced', 'musical', 'uplifting'],
    accentHue: '#FFEB38',
  },
];
