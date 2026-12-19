import { CATALOG } from '../../../data/catalog';
import { EXPANDED_MOVIE_METADATA_INDEX } from '../../../data/catalogExpansionMetadata';
import { EnrichedMovie, EnrichedMovieMetadata } from '../types';

/**
 * Extended metadata index for all catalog movies and series.
 * Structured cleanly so a future NestJS + PostgreSQL backend can serve
 * these normalized relations directly from movie metadata tables.
 */
export const MOVIE_METADATA_INDEX: Record<string, EnrichedMovieMetadata> = {
  'dune-part-two': {
    movieId: 'dune-part-two',
    countries: ['United States', 'Canada'],
    languages: ['English'],
    tags: ['desert-epic', 'prophecy', 'space-opera', 'visual-spectacle', 'political-intrigue'],
    popularityScore: 0.96,
  },
  severance: {
    movieId: 'severance',
    countries: ['United States'],
    languages: ['English'],
    tags: ['psychological', 'corporate-dystopia', 'mind-bending', 'slow-burn', 'memory-mystery'],
    popularityScore: 0.92,
  },
  interstellar: {
    movieId: 'interstellar',
    countries: ['United States', 'United Kingdom'],
    languages: ['English'],
    tags: ['time-space', 'emotional-core', 'cosmic-expedition', 'philosophical', 'visual-spectacle'],
    popularityScore: 0.97,
  },
  'the-dark-knight': {
    movieId: 'the-dark-knight',
    countries: ['United States', 'United Kingdom'],
    languages: ['English'],
    tags: ['neo-noir', 'moral-conflict', 'vigilante', 'high-stakes', 'psychological'],
    popularityScore: 0.98,
  },
  oppenheimer: {
    movieId: 'oppenheimer',
    countries: ['United States', 'United Kingdom'],
    languages: ['English'],
    tags: ['biopic', 'moral-reckoning', 'oscar-winner', 'courtroom-tension', 'intense-dialogue'],
    popularityScore: 0.90,
  },
  'a-separation': {
    movieId: 'a-separation',
    countries: ['Iran'],
    languages: ['Persian'],
    tags: ['moral-conflict', 'family-bond', 'oscar-winner', 'social-realism', 'intense-dialogue'],
    popularityScore: 0.68,
  },
  'the-salesman': {
    movieId: 'the-salesman',
    countries: ['Iran', 'France'],
    languages: ['Persian'],
    tags: ['moral-reckoning', 'psychological', 'oscar-winner', 'theater-stage', 'slow-burn'],
    popularityScore: 0.58,
  },
  'about-elly': {
    movieId: 'about-elly',
    countries: ['Iran'],
    languages: ['Persian'],
    tags: ['disappearance', 'slow-burn', 'social-realism', 'ensemble-tension', 'dark-mystery'],
    popularityScore: 0.55,
  },
  'children-of-heaven': {
    movieId: 'children-of-heaven',
    countries: ['Iran'],
    languages: ['Persian'],
    tags: ['family-bond', 'uplifting', 'emotional-core', 'gentle-pacing', 'childhood-wonder'],
    popularityScore: 0.60,
  },
  capernaum: {
    movieId: 'capernaum',
    countries: ['Lebanon', 'France'],
    languages: ['Arabic'],
    tags: ['social-realism', 'emotional-core', 'resilience', 'courtroom-tension', 'festival-laureate'],
    popularityScore: 0.64,
  },
  theeb: {
    movieId: 'theeb',
    countries: ['Jordan', 'United Kingdom'],
    languages: ['Arabic'],
    tags: ['desert-epic', 'coming-of-age', 'survival', 'historical-journey', 'festival-laureate'],
    popularityScore: 0.50,
  },
  'al-hayba': {
    movieId: 'al-hayba',
    countries: ['Lebanon', 'Syria'],
    languages: ['Arabic'],
    tags: ['clan-rivalry', 'high-stakes', 'border-town', 'power-struggle', 'intense-dialogue'],
    popularityScore: 0.74,
  },
  parasite: {
    movieId: 'parasite',
    countries: ['South Korea'],
    languages: ['Korean'],
    tags: ['class-satire', 'oscar-winner', 'twist-ending', 'dark-humor', 'psychological'],
    popularityScore: 0.94,
  },
  'spirited-away': {
    movieId: 'spirited-away',
    countries: ['Japan'],
    languages: ['Japanese'],
    tags: ['spirit-realm', 'oscar-winner', 'coming-of-age', 'gentle-pacing', 'childhood-wonder'],
    popularityScore: 0.88,
  },
  'shutter-island': {
    movieId: 'shutter-island',
    countries: ['United States'],
    languages: ['English'],
    tags: ['mind-bending', 'twist-ending', 'memory-mystery', 'psychological', 'dark-mystery'],
    popularityScore: 0.84,
  },
  'breaking-bad': {
    movieId: 'breaking-bad',
    countries: ['United States'],
    languages: ['English'],
    tags: ['moral-conflict', 'cartel-tension', 'high-stakes', 'transformation', 'neo-noir'],
    popularityScore: 0.99,
  },
  'the-bear': {
    movieId: 'the-bear',
    countries: ['United States'],
    languages: ['English'],
    tags: ['culinary-pressure', 'ensemble-tension', 'emotional-core', 'fast-paced', 'resilience'],
    popularityScore: 0.83,
  },
  'free-solo': {
    movieId: 'free-solo',
    countries: ['United States'],
    languages: ['English'],
    tags: ['survival', 'oscar-winner', 'real-story', 'adrenaline', 'focus'],
    popularityScore: 0.56,
  },
  'la-la-land': {
    movieId: 'la-la-land',
    countries: ['United States'],
    languages: ['English'],
    tags: ['musical', 'bittersweet-love', 'artistic-dream', 'uplifting', 'visual-spectacle'],
    popularityScore: 0.82,
  },
  'lotr-fellowship': {
    movieId: 'lotr-fellowship',
    countries: ['New Zealand', 'United States'],
    languages: ['English'],
    tags: ['mythic-quest', 'fellowship', 'visual-spectacle', 'oscar-winner', 'epic-journey'],
    popularityScore: 0.95,
  },
  'get-out': {
    movieId: 'get-out',
    countries: ['United States'],
    languages: ['English'],
    tags: ['social-satire', 'twist-ending', 'psychological', 'oscar-winner', 'dark-mystery'],
    popularityScore: 0.81,
  },
  ...EXPANDED_MOVIE_METADATA_INDEX,
};

export const TAG_LABELS: Record<string, { en: string; ar: string; fa: string }> = {
  'desert-epic': { en: 'Desert Epic', ar: 'ملحمة صحراوية', fa: 'حماسه کویری' },
  prophecy: { en: 'Prophecy & Destiny', ar: 'النبوءة والمصير', fa: 'پیشگویی و سرنوشت' },
  'space-opera': { en: 'Space Opera', ar: 'أوبرا فضائية', fa: 'حماسه فضایی' },
  'visual-spectacle': { en: 'Visual Spectacle', ar: 'إبهار بصري', fa: 'شکوه بصری' },
  'political-intrigue': { en: 'Political Intrigue', ar: 'دسائس سياسية', fa: 'سیاست و توطئه' },
  psychological: { en: 'Psychological Depth', ar: 'عمق نفسي', fa: 'روان‌شناختی' },
  'corporate-dystopia': { en: 'Corporate Mystery', ar: 'غموض مؤسسي', fa: 'پادآرمان‌شهر اداری' },
  'mind-bending': { en: 'Mind-Bending', ar: 'مُحيّر للعقل', fa: 'ذهن‌برگردان' },
  'slow-burn': { en: 'Slow-Burn Tension', ar: 'توتر متصاعد', fa: 'تعلیق آرام و عمیق' },
  'memory-mystery': { en: 'Memory & Identity', ar: 'لغز الذاكرة والهوية', fa: 'معمای حافظه و هویت' },
  'time-space': { en: 'Time & Relativity', ar: 'الزمن والفضاء', fa: 'زمان و فضا' },
  'emotional-core': { en: 'Emotional Resonance', ar: 'تأثير عاطفي عميق', fa: 'بار احساسی عمیق' },
  'cosmic-expedition': { en: 'Cosmic Expedition', ar: 'رحلة كونية', fa: 'سفر کیهانی' },
  philosophical: { en: 'Philosophical', ar: 'فلسفي', fa: 'فلسفی' },
  'neo-noir': { en: 'Neo-Noir', ar: 'نيو نوار', fa: 'نئو-نوآر' },
  'moral-conflict': { en: 'Moral Dilemma', ar: 'صراع أخلاقي', fa: 'دوراهی اخلاقی' },
  vigilante: { en: 'Dark Vigilante', ar: 'عدالة مظلمة', fa: 'عدالت تاریک' },
  'high-stakes': { en: 'High Stakes', ar: 'رهانات كبرى', fa: 'پرتنش و پرخطر' },
  biopic: { en: 'Biographical Drama', ar: 'سيرة ذاتية', fa: 'درام زندگی‌نامه' },
  'moral-reckoning': { en: 'Moral Reckoning', ar: 'حساب أخلاقي', fa: 'بازخواست اخلاقی' },
  'oscar-winner': { en: 'Award Laureate', ar: 'حائز على جوائز عالمية', fa: 'برنده جایزه اسکار' },
  'courtroom-tension': { en: 'Inquiry & Testimony', ar: 'توتر المحاكمات', fa: 'تنش دادگاهی' },
  'intense-dialogue': { en: 'Sharp Dialogue', ar: 'حوارات حادة', fa: 'دیالوگ‌های نفس‌گیر' },
  'family-bond': { en: 'Family Bonds', ar: 'روابط أسرية', fa: 'پیوندهای خانوادگی' },
  'social-realism': { en: 'Social Realism', ar: 'واقعية اجتماعية', fa: 'رئالیسم اجتماعی' },
  'theater-stage': { en: 'Stage & Subtext', ar: 'مسرح وإسقاطات', fa: 'تئاتر و لایه‌های پنهان' },
  disappearance: { en: 'Disappearance Mystery', ar: 'لغز اختفاء', fa: 'معمای ناپدیدشدن' },
  'ensemble-tension': { en: 'Ensemble Drama', ar: 'توتر جماعي', fa: 'تنش گروهی' },
  'dark-mystery': { en: 'Dark Mystery', ar: 'غموض قاتم', fa: 'معمای تاریک' },
  uplifting: { en: 'Heartwarming & Uplifting', ar: 'ملهم ودافئ', fa: 'امیدبخش و دل‌نشین' },
  'gentle-pacing': { en: 'Gentle Rhythm', ar: 'إيقاع هادئ', fa: 'ریتم آرام' },
  'childhood-wonder': { en: 'Youth & Wonder', ar: 'براءة ودهشة', fa: 'نگاه معصومانه' },
  resilience: { en: 'Human Resilience', ar: 'صمود إنساني', fa: 'تاب‌آوری انسانی' },
  'festival-laureate': { en: 'Festival Acclaimed', ar: 'متوج في المهرجانات', fa: 'تحسین‌شده در جشنواره‌ها' },
  'coming-of-age': { en: 'Coming of Age', ar: 'نضوج وتجربة', fa: 'بلوغ و خودشناسی' },
  survival: { en: 'Survival', ar: 'البقاء والتحدي', fa: 'بقا و چالش' },
  'historical-journey': { en: 'Historical Odyssey', ar: 'رحلة تاريخية', fa: 'سفر تاریخی' },
  'clan-rivalry': { en: 'Clan Rivalry', ar: 'صراعات عشائرية', fa: 'رقابت قبیله‌ای' },
  'border-town': { en: 'Borderland Intrigue', ar: 'أجواء حدودية', fa: 'فضای مرزی' },
  'power-struggle': { en: 'Power Struggle', ar: 'صراع النفوذ', fa: 'جدال قدرت' },
  'class-satire': { en: 'Social Satire', ar: 'سخرية اجتماعية', fa: 'طنز اجتماعی تلخ' },
  'twist-ending': { en: 'Twist Revelations', ar: 'تحولات مفاجئة', fa: 'پایان غافلگیرکننده' },
  'dark-humor': { en: 'Dark Humor', ar: 'كوميديا سوداء', fa: 'طنز سیاه' },
  'spirit-realm': { en: 'Mythic Spirit World', ar: 'عالم الأرواح', fa: 'جهان اسطوره‌ای ارواح' },
  'cartel-tension': { en: 'Underworld Tension', ar: 'توتر عصابات', fa: 'دنیای زیرزمینی جرم' },
  transformation: { en: 'Character Transformation', ar: 'تحول الشخصية', fa: 'دگرگونی شخصیت' },
  'culinary-pressure': { en: 'High-Pressure Craft', ar: 'إيقاع متسارع', fa: 'ریتم پرشتاب آشپزخانه' },
  'fast-paced': { en: 'Fast Paced', ar: 'إيقاع سريع', fa: 'ریتم سریع' },
  'real-story': { en: 'True Story', ar: 'قصة حقيقية', fa: 'داستان واقعی' },
  adrenaline: { en: 'Adrenaline Rush', ar: 'أدرينالين متدفق', fa: 'آدرنالین خالص' },
  focus: { en: 'Peak Human Focus', ar: 'تركيز أقصى', fa: 'تمرکز فراانسانی' },
  musical: { en: 'Musical & Jazz', ar: 'موسيقي وجاز', fa: 'موزیکال و جاز' },
  'bittersweet-love': { en: 'Bittersweet Love', ar: 'حب وشجن', fa: 'عشق و دلتنگی' },
  'artistic-dream': { en: 'Artistic Dreams', ar: 'أحلام فنية', fa: 'رویاهای هنری' },
  'mythic-quest': { en: 'Mythic Quest', ar: 'مهمة أسطورية', fa: 'سفر اسطوره‌ای' },
  fellowship: { en: 'Fellowship', ar: 'رفقة ومصير', fa: 'هم‌پیمانی و یاران' },
  'epic-journey': { en: 'Epic Journey', ar: 'رحلة ملحمية', fa: 'حماسه بزرگ' },
  'social-satire': { en: 'Sharp Satire', ar: 'نقد اجتماعي حاد', fa: 'نقد تند اجتماعی' },
};

export const LANGUAGE_LABELS: Record<string, { en: string; ar: string; fa: string }> = {
  English: { en: 'English', ar: 'الإنجليزية', fa: 'انگلیسی' },
  Persian: { en: 'Persian', ar: 'الفارسية', fa: 'فارسی' },
  Arabic: { en: 'Arabic', ar: 'العربية', fa: 'عربی' },
  Korean: { en: 'Korean', ar: 'الكورية', fa: 'کره‌ای' },
  Japanese: { en: 'Japanese', ar: 'اليابانية', fa: 'ژاپنی' },
  French: { en: 'French', ar: 'الفرنسية', fa: 'فرانسوی' },
  German: { en: 'German', ar: 'الألمانية', fa: 'آلمانی' },
  Italian: { en: 'Italian', ar: 'الإيطالية', fa: 'ایتالیایی' },
  Spanish: { en: 'Spanish', ar: 'الإسبانية', fa: 'اسپانیایی' },
  Portuguese: { en: 'Portuguese', ar: 'البرتغالية', fa: 'پرتغالی' },
  Cantonese: { en: 'Cantonese', ar: 'الكانتونية', fa: 'کانتونی' },
  Mandarin: { en: 'Mandarin', ar: 'الماندرين', fa: 'ماندارین' },
  Russian: { en: 'Russian', ar: 'الروسية', fa: 'روسی' },
};

export const COUNTRY_LABELS: Record<string, { en: string; ar: string; fa: string }> = {
  'United States': { en: 'United States', ar: 'الولايات المتحدة', fa: 'ایالات متحده' },
  'United Kingdom': { en: 'United Kingdom', ar: 'المملكة المتحدة', fa: 'بریتانیا' },
  Canada: { en: 'Canada', ar: 'كندا', fa: 'کانادا' },
  Iran: { en: 'Iran', ar: 'إيران', fa: 'ایران' },
  France: { en: 'France', ar: 'فرنسا', fa: 'فرانسه' },
  Lebanon: { en: 'Lebanon', ar: 'لبنان', fa: 'لبنان' },
  Syria: { en: 'Syria', ar: 'سوريا', fa: 'سوریه' },
  Jordan: { en: 'Jordan', ar: 'الأردن', fa: 'اردن' },
  'South Korea': { en: 'South Korea', ar: 'كوريا الجنوبية', fa: 'کره جنوبی' },
  Japan: { en: 'Japan', ar: 'اليابان', fa: 'ژاپن' },
  'New Zealand': { en: 'New Zealand', ar: 'نيوزيلندا', fa: 'نیوزیلند' },
  Germany: { en: 'Germany', ar: 'ألمانيا', fa: 'آلمان' },
  Italy: { en: 'Italy', ar: 'إيطاليا', fa: 'ایتالیا' },
  Spain: { en: 'Spain', ar: 'إسبانيا', fa: 'اسپانیا' },
  Brazil: { en: 'Brazil', ar: 'البرازيل', fa: 'برزیل' },
  Mexico: { en: 'Mexico', ar: 'المكسيك', fa: 'مکزیک' },
  'Hong Kong': { en: 'Hong Kong', ar: 'هونغ كونغ', fa: 'هنگ‌کنگ' },
  Australia: { en: 'Australia', ar: 'أستراليا', fa: 'استرالیا' },
  Poland: { en: 'Poland', ar: 'بولندا', fa: 'لهستان' },
  Netherlands: { en: 'Netherlands', ar: 'هولندا', fa: 'هلند' },
  Finland: { en: 'Finland', ar: 'فنلندا', fa: 'فنلاند' },
  Ireland: { en: 'Ireland', ar: 'أيرلندا', fa: 'ایرلند' },
  'South Africa': { en: 'South Africa', ar: 'جنوب أفريقيا', fa: 'آفریقای جنوبی' },
  Libya: { en: 'Libya', ar: 'ليبيا', fa: 'لیبی' },
  Kuwait: { en: 'Kuwait', ar: 'الكويت', fa: 'کویت' },
  Morocco: { en: 'Morocco', ar: 'المغرب', fa: 'مراکش' },
  Colombia: { en: 'Colombia', ar: 'كولومبيا', fa: 'کلمبیا' },
  India: { en: 'India', ar: 'الهند', fa: 'هند' },
};

export function getEnrichedCatalog(): EnrichedMovie[] {
  return CATALOG.map((item) => {
    const meta = MOVIE_METADATA_INDEX[item.id];
    const fallbackLanguages =
      item.region === 'iranian'
        ? ['Persian']
        : item.region === 'arabic'
        ? ['Arabic']
        : ['English'];
    const fallbackCountries =
      item.region === 'iranian' ? ['Iran'] : item.region === 'arabic' ? ['Lebanon'] : ['United States'];

    return {
      ...item,
      countries: meta?.countries ?? fallbackCountries,
      languages: meta?.languages ?? fallbackLanguages,
      tags: meta?.tags ?? item.genres,
      popularityScore:
        meta?.popularityScore ?? Math.min(0.95, Math.max(0.45, Number.parseFloat(item.imdbScore) / 10)),
    };
  });
}
