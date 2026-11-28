import { GenreId, MediaType } from '../../../types/streaming';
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
  similarTo: string[];
}

const GENRE_ALIASES: Record<string, GenreId> = {
  // English
  action: 'action',
  comedy: 'comedy',
  drama: 'drama',
  horror: 'horror',
  romance: 'romance',
  adventure: 'adventure',
  'sci-fi': 'sci-fi',
  scifi: 'sci-fi',
  'science fiction': 'sci-fi',
  thriller: 'thriller',
  animation: 'animation',
  documentary: 'documentary',
  fantasy: 'fantasy',
  crime: 'crime',
  historical: 'historical',
  family: 'family',
  mystery: 'mystery',

  // Persian
  اکشن: 'action',
  کمدی: 'comedy',
  درام: 'drama',
  ترسناک: 'horror',
  عاشقانه: 'romance',
  ماجراجویی: 'adventure',
  'علمی تخیلی': 'sci-fi',
  تخیلی: 'sci-fi',
  تریلر: 'thriller',
  انیمیشن: 'animation',
  مستند: 'documentary',
  فانتزی: 'fantasy',
  جنایی: 'crime',
  تاریخی: 'historical',
  خانوادگی: 'family',
  معمایی: 'mystery',

  // Arabic
  أكشن: 'action',
  كوميديا: 'comedy',
  دراما: 'drama',
  رعب: 'horror',
  رومانسي: 'romance',
  مغامرة: 'adventure',
  'خيال علمي': 'sci-fi',
  إثارة: 'thriller',
  'رسوم متحركة': 'animation',
  وثائقي: 'documentary',
  خسارة: 'fantasy',
  جريمة: 'crime',
  تاريخي: 'historical',
  عائلي: 'family',
  غموض: 'mystery',
};

const EXCLUSION_KEYWORDS = ['بدون', 'غير', 'نه', 'not', 'no', 'without', 'غير', 'لا'];

const MOOD_ALIASES: Record<string, MoodId> = {
  adrenaline: 'action_adrenaline',
  suspense: 'mystery_suspense',
  emotional: 'emotional_stories',
  relax: 'relax_enjoy',
  dark: 'dark_intense',
  'mind-bending': 'mind_bending',
  fun: 'comedy_fun',
};

const STORY_CHARACTERISTIC_ALIASES: Record<string, StoryCharacteristic> = {
  'unexpected ending': 'unexpected_ending',
  'پایان غیرمنتظره': 'unexpected_ending',
  'نهاية غير متوقعة': 'unexpected_ending',
  'slow burn': 'slow_burn',
  'دوراهی اخلاقی': 'high_stakes',
  'based on true story': 'based_on_true_story',
  'بر اساس داستان واقعی': 'based_on_true_story',
  dystopian: 'dystopian',
  دیستوپیایی: 'dystopian',
};

export function analyzeUserIntent(query: string): UserSearchIntent {
  const cleanQuery = query.trim().toLowerCase();

  // Detect language
  let detectedLanguage: 'en' | 'ar' | 'fa' = 'en';
  const persianRegex = /[\u0600-\u06FF]/;
  const arabicSpecific = /[ةإأآؤئى]/;
  if (persianRegex.test(query)) {
    detectedLanguage = arabicSpecific.test(query) ? 'ar' : 'fa';
  }

  const genres: GenreId[] = [];
  const excludedGenres: GenreId[] = [];
  const moods: MoodId[] = [];
  const storyCharacteristics: StoryCharacteristic[] = [];
  const languages: string[] = [];
  const countries: string[] = [];
  let contentType: MediaType | null = null;
  let releaseYear: number | null = null;

  // Content type detection
  if (
    cleanQuery.includes('series') ||
    cleanQuery.includes('tv') ||
    cleanQuery.includes('مسلسل') ||
    cleanQuery.includes('سریال')
  ) {
    contentType = 'series';
  } else if (
    cleanQuery.includes('movie') ||
    cleanQuery.includes('film') ||
    cleanQuery.includes('فیلم') ||
    cleanQuery.includes('فيلم')
  ) {
    contentType = 'movie';
  }

  // Genre detection & exclusion
  for (const [alias, genreId] of Object.entries(GENRE_ALIASES)) {
    if (cleanQuery.includes(alias)) {
      // Check if preceded by exclusion
      const aliasIdx = cleanQuery.indexOf(alias);
      const precedingText = cleanQuery.slice(Math.max(0, aliasIdx - 15), aliasIdx);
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
    if (cleanQuery.includes(alias)) {
      if (!moods.includes(moodId)) moods.push(moodId);
    }
  }

  // Story characteristic detection
  for (const [alias, charId] of Object.entries(STORY_CHARACTERISTIC_ALIASES)) {
    if (cleanQuery.includes(alias)) {
      if (!storyCharacteristics.includes(charId)) storyCharacteristics.push(charId);
    }
  }

  // Year detection (4 digit year e.g. 2023 or 2024)
  const yearMatch = query.match(/\b(19\d{2}|20\d{2})\b/);
  if (yearMatch) {
    releaseYear = Number.parseInt(yearMatch[1], 10);
  }

  // Language / Country hints
  if (cleanQuery.includes('iran') || cleanQuery.includes('ایران') || cleanQuery.includes('فارسی')) {
    languages.push('Persian');
    countries.push('Iran');
  }
  if (cleanQuery.includes('arabic') || cleanQuery.includes('عربي') || cleanQuery.includes('عربی')) {
    languages.push('Arabic');
  }

  return {
    rawQuery: query,
    detectedLanguage,
    genres,
    moods,
    storyCharacteristics,
    releaseYear,
    releaseYearOperator: releaseYear ? 'eq' : undefined,
    languages,
    countries,
    contentType,
    actors: [],
    directors: [],
    excludedGenres,
    similarTo: [],
  };
}
