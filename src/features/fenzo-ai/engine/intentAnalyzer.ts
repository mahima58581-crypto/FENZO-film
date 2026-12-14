import { GenreId, MediaItem, MediaType } from '../../../types/streaming';
import { MoodId, StoryCharacteristic } from '../../catalog/models/movieModel';

export interface UserSearchIntent {
  rawQuery: string;
  detectedLanguage: 'en' | 'ar' | 'fa';
  genres: GenreId[];
  moods: MoodId[];
  storyCharacteristics: StoryCharacteristic[];
  releaseYear: number | null;
  releaseYearOperator?: 'eq' | 'min' | 'max';
  languages: string[];
  countries: string[];
  contentType: MediaType | null;
  actors: string[];
  directors: string[];
  excludedGenres: GenreId[];
  excludedContentType: MediaType | null;
  similarTo: string[];
  similarHintGenres: GenreId[];
  similarHintMoods: MoodId[];
  similarHintCharacteristics: StoryCharacteristic[];
  familyFriendly: boolean;
  freeKeywords: string[];
}

const GENRE_ALIASES: Record<string, GenreId> = {
  // English
  action: 'action',
  adventure: 'adventure',
  comedy: 'comedy',
  comedies: 'comedy',
  drama: 'drama',
  dramas: 'drama',
  horror: 'horror',
  scary: 'horror',
  romance: 'romance',
  romantic: 'romance',
  'sci-fi': 'sci-fi',
  scifi: 'sci-fi',
  'science fiction': 'sci-fi',
  'science-fiction': 'sci-fi',
  thriller: 'thriller',
  suspenseful: 'thriller',
  animation: 'animation',
  animated: 'animation',
  anime: 'animation',
  documentary: 'documentary',
  documentaries: 'documentary',
  fantasy: 'fantasy',
  crime: 'crime',
  criminal: 'crime',
  historical: 'historical',
  history: 'historical',
  biographical: 'historical',
  family: 'family',
  'family-friendly': 'family',
  mystery: 'mystery',
  mysteries: 'mystery',

  // Persian
  اکشن: 'action',
  ماجراجویی: 'adventure',
  کمدی: 'comedy',
  طنز: 'comedy',
  درام: 'drama',
  ترسناک: 'horror',
  وحشت: 'horror',
  عاشقانه: 'romance',
  رمانتیک: 'romance',
  'علمی تخیلی': 'sci-fi',
  'علمی‌تخیلی': 'sci-fi',
  تخیلی: 'sci-fi',
  تریلر: 'thriller',
  مهیج: 'thriller',
  انیمیشن: 'animation',
  مستند: 'documentary',
  فانتزی: 'fantasy',
  جنایی: 'crime',
  تاریخی: 'historical',
  خانوادگی: 'family',
  معمایی: 'mystery',
  رازآلود: 'mystery',

  // Arabic
  أكشن: 'action',
  اكشن: 'action',
  مغامرة: 'adventure',
  مغامرات: 'adventure',
  كوميديا: 'comedy',
  كوميدي: 'comedy',
  دراما: 'drama',
  درامي: 'drama',
  رعب: 'horror',
  مخيف: 'horror',
  رومانسي: 'romance',
  رومانسية: 'romance',
  'خيال علمي': 'sci-fi',
  إثارة: 'thriller',
  تشويق: 'thriller',
  'رسوم متحركة': 'animation',
  أنمي: 'animation',
  وثائقي: 'documentary',
  فانتازيا: 'fantasy',
  خيال: 'fantasy',
  جريمة: 'crime',
  جرائم: 'crime',
  تاريخي: 'historical',
  عائلي: 'family',
  عائلية: 'family',
  غموض: 'mystery',
  غامض: 'mystery',
};

const EXCLUSION_KEYWORDS = [
  'without',
  'not',
  'no ',
  'exclude',
  'except',
  'avoid',
  'بدون',
  'به‌جز',
  'به جز',
  'نباشد',
  'نباشه',
  'منهای',
  'غير',
  'بلا',
  'دون',
  'لا أريد',
  'لا اريد',
  'ليست',
];

const MOOD_ALIASES: Record<string, MoodId> = {
  adrenaline: 'action_adrenaline',
  intense: 'dark_intense',
  dark: 'dark_intense',
  gritty: 'dark_intense',
  suspense: 'mystery_suspense',
  tense: 'mystery_suspense',
  psychological: 'mind_bending',
  'mind-bending': 'mind_bending',
  mindbending: 'mind_bending',
  complex: 'mind_bending',
  cerebral: 'mind_bending',
  emotional: 'emotional_stories',
  moving: 'emotional_stories',
  touching: 'emotional_stories',
  uplifting: 'relax_enjoy',
  relax: 'relax_enjoy',
  warm: 'relax_enjoy',
  fun: 'comedy_fun',
  epic: 'adventure',
  // Persian
  روانشناختی: 'mind_bending',
  روان‌شناختی: 'mind_bending',
  پیچیده: 'mind_bending',
  ذهنی: 'mind_bending',
  تاریک: 'dark_intense',
  پرتنش: 'dark_intense',
  احساسی: 'emotional_stories',
  عاطفی: 'emotional_stories',
  دلنشین: 'relax_enjoy',
  آرام: 'relax_enjoy',
  هیجان: 'action_adrenaline',
  تعلیق: 'mystery_suspense',
  // Arabic
  نفسي: 'mind_bending',
  معقد: 'mind_bending',
  مظلم: 'dark_intense',
  داكن: 'dark_intense',
  عاطفي: 'emotional_stories',
  مؤثر: 'emotional_stories',
  ممتع: 'relax_enjoy',
  حماسي: 'action_adrenaline',
};

const STORY_CHARACTERISTIC_ALIASES: Record<string, StoryCharacteristic> = {
  'unexpected ending': 'unexpected_ending',
  'twist ending': 'unexpected_ending',
  twist: 'unexpected_ending',
  surprising: 'unexpected_ending',
  'slow burn': 'slow_burn',
  'slow-burn': 'slow_burn',
  ensemble: 'ensemble_cast',
  'true story': 'based_on_true_story',
  'real events': 'based_on_true_story',
  nonlinear: 'nonlinear_timeline',
  'non-linear': 'nonlinear_timeline',
  dystopian: 'dystopian',
  dystopia: 'dystopian',
  'character driven': 'character_driven',
  'character-driven': 'character_driven',
  'high stakes': 'high_stakes',
  complex: 'nonlinear_timeline',
  // Persian
  'پایان غیرمنتظره': 'unexpected_ending',
  'پایان غافلگیرکننده': 'unexpected_ending',
  غافلگیرکننده: 'unexpected_ending',
  'تعلیق آرام': 'slow_burn',
  'داستان واقعی': 'based_on_true_story',
  دیستوپیایی: 'dystopian',
  پادآرمان‌شهری: 'dystopian',
  پرتنش: 'high_stakes',
  // Arabic
  'نهاية غير متوقعة': 'unexpected_ending',
  'نهاية مفاجئة': 'unexpected_ending',
  'قصة حقيقية': 'based_on_true_story',
  'أحداث حقيقية': 'based_on_true_story',
  ديستوبيا: 'dystopian',
};

const LANGUAGE_COUNTRY_HINTS: Array<{
  keywords: string[];
  language?: string;
  country?: string;
}> = [
  { keywords: ['iran', 'iranian', 'persian', 'farsi', 'ایران', 'ایرانی', 'فارسی', 'إيران', 'إيراني', 'فارسية'], language: 'Persian', country: 'Iran' },
  { keywords: ['arab', 'arabic', 'عربی', 'عربي', 'عربية'], language: 'Arabic' },
  { keywords: ['lebanon', 'lebanese', 'لبنان', 'لبنانی', 'لبناني'], language: 'Arabic', country: 'Lebanon' },
  { keywords: ['jordan', 'jordanian', 'اردن', 'الأردن'], language: 'Arabic', country: 'Jordan' },
  { keywords: ['syria', 'syrian', 'سوریه', 'سوريا'], language: 'Arabic', country: 'Syria' },
  { keywords: ['korea', 'korean', 'کره', 'کره‌ای', 'كوريا', 'كوري'], language: 'Korean', country: 'South Korea' },
  { keywords: ['japan', 'japanese', 'ژاپن', 'ژاپنی', 'اليابان', 'ياباني'], language: 'Japanese', country: 'Japan' },
  { keywords: ['english', 'american', 'hollywood', 'انگلیسی', 'آمریکایی', 'إنجليزي', 'أمريكي'], language: 'English', country: 'United States' },
  { keywords: ['british', 'uk', 'england', 'بریتانیا', 'انگلیس', 'بريطاني'], language: 'English', country: 'United Kingdom' },
  { keywords: ['france', 'french', 'فرانسه', 'فرنسا'], country: 'France' },
];

/**
 * Known external cinema touchstones mapped strictly to query-intent hints (genres/moods/story)
 * when the user asks "similar to Inception" without fabricating external catalog records.
 */
const KNOWN_REFERENCE_HINTS: Record<
  string,
  {
    genres: GenreId[];
    moods: MoodId[];
    storyCharacteristics: StoryCharacteristic[];
  }
> = {
  inception: {
    genres: ['sci-fi', 'thriller', 'mystery', 'action'],
    moods: ['mind_bending', 'dark_intense'],
    storyCharacteristics: ['nonlinear_timeline', 'high_stakes', 'unexpected_ending'],
  },
  تلقین: {
    genres: ['sci-fi', 'thriller', 'mystery', 'action'],
    moods: ['mind_bending', 'dark_intense'],
    storyCharacteristics: ['nonlinear_timeline', 'high_stakes', 'unexpected_ending'],
  },
  memento: {
    genres: ['mystery', 'thriller'],
    moods: ['mind_bending', 'mystery_suspense'],
    storyCharacteristics: ['nonlinear_timeline', 'unexpected_ending'],
  },
  se7en: {
    genres: ['crime', 'mystery', 'thriller'],
    moods: ['dark_intense', 'mystery_suspense'],
    storyCharacteristics: ['unexpected_ending', 'slow_burn'],
  },
  seven: {
    genres: ['crime', 'mystery', 'thriller'],
    moods: ['dark_intense', 'mystery_suspense'],
    storyCharacteristics: ['unexpected_ending', 'slow_burn'],
  },
  zodiac: {
    genres: ['crime', 'mystery', 'drama'],
    moods: ['mystery_suspense', 'dark_intense'],
    storyCharacteristics: ['slow_burn', 'based_on_true_story'],
  },
};

export function analyzeUserIntent(query: string, catalog: MediaItem[] = []): UserSearchIntent {
  const cleanQuery = query.trim().toLowerCase();

  // Detect language
  let detectedLanguage: 'en' | 'ar' | 'fa' = 'en';
  const rtlRegex = /[\u0600-\u06FF]/;
  const persianChars = /[پچژگکی]/;
  const arabicSpecific = /[ةأإؤئ]/;
  if (rtlRegex.test(query)) {
    if (persianChars.test(query) && !arabicSpecific.test(query)) {
      detectedLanguage = 'fa';
    } else if (arabicSpecific.test(query)) {
      detectedLanguage = 'ar';
    } else {
      detectedLanguage = 'fa';
    }
  }

  const genres: GenreId[] = [];
  const excludedGenres: GenreId[] = [];
  const moods: MoodId[] = [];
  const storyCharacteristics: StoryCharacteristic[] = [];
  const languages: string[] = [];
  const countries: string[] = [];
  const actors: string[] = [];
  const directors: string[] = [];
  const similarTo: string[] = [];
  const similarHintGenres: GenreId[] = [];
  const similarHintMoods: MoodId[] = [];
  const similarHintCharacteristics: StoryCharacteristic[] = [];
  let contentType: MediaType | null = null;
  let excludedContentType: MediaType | null = null;
  let releaseYear: number | null = null;
  let releaseYearOperator: 'eq' | 'min' | 'max' | undefined;
  let familyFriendly = false;

  // Content type detection (and exclusions like "not a series")
  const checkTypeTerm = (terms: string[], targetType: MediaType) => {
    for (const term of terms) {
      const idx = cleanQuery.indexOf(term);
      if (idx === -1) continue;
      const before = cleanQuery.slice(Math.max(0, idx - 16), idx);
      if (EXCLUSION_KEYWORDS.some((ex) => before.includes(ex))) {
        excludedContentType = targetType;
      } else if (!contentType) {
        contentType = targetType;
      }
    }
  };
  checkTypeTerm(['series', 'tv show', 'tv series', 'مسلسل', 'سریال'], 'series');
  checkTypeTerm(['movie', 'film', 'cinema', 'فیلم', 'فيلم'], 'movie');

  // Family-friendly detection
  if (
    cleanQuery.includes('family-friendly') ||
    cleanQuery.includes('family friendly') ||
    cleanQuery.includes('with kids') ||
    cleanQuery.includes('خانوادگی') ||
    cleanQuery.includes('مناسب خانواده') ||
    cleanQuery.includes('عائلي')
  ) {
    familyFriendly = true;
    if (!genres.includes('family')) genres.push('family');
  }

  // Genre detection & exclusion
  for (const [alias, genreId] of Object.entries(GENRE_ALIASES)) {
    const idx = cleanQuery.indexOf(alias);
    if (idx !== -1) {
      const precedingText = cleanQuery.slice(Math.max(0, idx - 18), idx);
      const isExcluded = EXCLUSION_KEYWORDS.some((ex) => precedingText.includes(ex));
      if (isExcluded) {
        if (!excludedGenres.includes(genreId)) excludedGenres.push(genreId);
      } else {
        if (!genres.includes(genreId)) genres.push(genreId);
      }
    }
  }

  // Mood detection
  for (const [alias, moodId] of Object.entries(MOOD_ALIASES)) {
    if (cleanQuery.includes(alias) && !moods.includes(moodId)) {
      moods.push(moodId);
    }
  }

  // Story characteristic detection
  for (const [alias, charId] of Object.entries(STORY_CHARACTERISTIC_ALIASES)) {
    if (cleanQuery.includes(alias) && !storyCharacteristics.includes(charId)) {
      storyCharacteristics.push(charId);
    }
  }

  // Release year & operator ("after 2020", "before 2015", "2024")
  const yearMatch = cleanQuery.match(/\b(19\d{2}|20\d{2})\b/);
  if (yearMatch) {
    releaseYear = Number.parseInt(yearMatch[1], 10);
    const idx = cleanQuery.indexOf(yearMatch[1]);
    const before = cleanQuery.slice(Math.max(0, idx - 18), idx);
    if (
      before.includes('after') ||
      before.includes('since') ||
      before.includes('from') ||
      before.includes('بعد از') ||
      before.includes('از سال') ||
      before.includes('بعد') ||
      before.includes('منذ')
    ) {
      releaseYearOperator = 'min';
    } else if (
      before.includes('before') ||
      before.includes('older than') ||
      before.includes('قبل از') ||
      before.includes('قبل')
    ) {
      releaseYearOperator = 'max';
    } else {
      releaseYearOperator = 'eq';
    }
  }

  // Language & country hints
  for (const hint of LANGUAGE_COUNTRY_HINTS) {
    if (hint.keywords.some((kw) => cleanQuery.includes(kw))) {
      if (hint.language && !languages.includes(hint.language)) languages.push(hint.language);
      if (hint.country && !countries.includes(hint.country)) countries.push(hint.country);
    }
  }

  // Recognize actors, directors, and similar-to catalog titles dynamically
  const hasSimilarTrigger =
    cleanQuery.includes('similar') ||
    cleanQuery.includes('like ') ||
    cleanQuery.includes('مشابه') ||
    cleanQuery.includes('شبیه') ||
    cleanQuery.includes('شبيه') ||
    cleanQuery.includes('مثل');

  for (const item of catalog) {
    const titleVariants = [
      item.title.en.toLowerCase(),
      item.title.ar.toLowerCase(),
      item.title.fa?.toLowerCase() ?? '',
      item.originalTitle.toLowerCase(),
    ].filter((v) => v.length >= 3);

    if (titleVariants.some((t) => cleanQuery.includes(t))) {
      if (!similarTo.includes(item.id) && hasSimilarTrigger) {
        similarTo.push(item.id);
      } else if (!similarTo.includes(item.id) && cleanQuery.length > item.title.en.length + 6) {
        similarTo.push(item.id);
      }
    }

    const dirNames = [
      item.director.en.toLowerCase(),
      item.director.ar.toLowerCase(),
      item.director.fa?.toLowerCase() ?? '',
    ].filter((v) => v.length >= 4);

    if (
      dirNames.some(
        (d) =>
          cleanQuery.includes(d) ||
          d.split(/\s+/).some((part) => part.length >= 5 && cleanQuery.includes(part))
      )
    ) {
      if (!directors.includes(item.director.en)) directors.push(item.director.en);
    }

    for (const member of item.cast) {
      const castNames = [
        member.name.en.toLowerCase(),
        member.name.ar.toLowerCase(),
        member.name.fa?.toLowerCase() ?? '',
      ].filter((v) => v.length >= 4);

      if (
        castNames.some(
          (n) =>
            cleanQuery.includes(n) ||
            n.split(/\s+/).some((part) => part.length >= 5 && cleanQuery.includes(part))
        )
      ) {
        if (!actors.includes(member.name.en)) actors.push(member.name.en);
      }
    }
  }

  // Known external reference touchstones (e.g., "similar to Inception")
  for (const [refKey, refHints] of Object.entries(KNOWN_REFERENCE_HINTS)) {
    if (cleanQuery.includes(refKey)) {
      if (!similarTo.includes(refKey)) similarTo.push(refKey);
      for (const g of refHints.genres) {
        if (!similarHintGenres.includes(g)) similarHintGenres.push(g);
      }
      for (const m of refHints.moods) {
        if (!similarHintMoods.includes(m)) similarHintMoods.push(m);
      }
      for (const s of refHints.storyCharacteristics) {
        if (!similarHintCharacteristics.includes(s)) similarHintCharacteristics.push(s);
      }
    }
  }

  const stopWords = new Set([
    'find', 'show', 'want', 'movie', 'movies', 'film', 'films', 'series', 'with',
    'like', 'similar', 'something', 'recommend', 'story', 'stories', 'about', 'for',
    'the', 'and', 'ending', 'unexpected', 'good', 'best', 'فیلم', 'سریال', 'یک',
    'یه', 'با', 'و', 'که', 'مشابه', 'برای', 'پیشنهاد', 'بده', 'میخوام', 'فیلمی',
    'فيلم', 'مسلسل', 'أريد', 'اريد', 'مشابهة', 'مثل', 'عن', 'مع', 'من', 'في',
  ]);

  const freeKeywords = cleanQuery
    .replace(/[.,!?؟،]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !stopWords.has(w));

  return {
    rawQuery: query,
    detectedLanguage,
    genres,
    moods,
    storyCharacteristics,
    releaseYear,
    releaseYearOperator,
    languages,
    countries,
    contentType,
    actors,
    directors,
    excludedGenres,
    excludedContentType,
    similarTo,
    similarHintGenres,
    similarHintMoods,
    similarHintCharacteristics,
    familyFriendly,
    freeKeywords,
  };
}
