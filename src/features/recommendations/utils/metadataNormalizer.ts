import { GenreId, LocalizedText, MediaItem } from '../../../types/streaming';
import { MoodId, StoryCharacteristic } from '../../catalog/models/movieModel';
import { MOVIE_METADATA_INDEX } from '../../smart-discovery/data/movieMetadata';
import { RichMovieRecord } from '../models/recommendationModel';

/**
 * Curated story themes and moods mapped strictly from verified catalog tag/synopsis attributes.
 * Unknown or unindexed titles keep empty arrays instead of inventing fabricated traits.
 */
const VERIFIED_THEMES_AND_MOODS: Record<
  string,
  { moods: MoodId[]; storyCharacteristics: StoryCharacteristic[] }
> = {
  'dune-part-two': {
    moods: ['adventure', 'dark_intense'],
    storyCharacteristics: ['high_stakes', 'dystopian'],
  },
  severance: {
    moods: ['mystery_suspense', 'mind_bending', 'dark_intense'],
    storyCharacteristics: ['slow_burn', 'dystopian', 'unexpected_ending'],
  },
  interstellar: {
    moods: ['adventure', 'emotional_stories', 'mind_bending'],
    storyCharacteristics: ['nonlinear_timeline', 'character_driven', 'high_stakes'],
  },
  'the-dark-knight': {
    moods: ['action_adrenaline', 'dark_intense'],
    storyCharacteristics: ['high_stakes', 'character_driven'],
  },
  oppenheimer: {
    moods: ['dark_intense', 'emotional_stories'],
    storyCharacteristics: ['based_on_true_story', 'nonlinear_timeline', 'character_driven'],
  },
  'a-separation': {
    moods: ['emotional_stories', 'mystery_suspense'],
    storyCharacteristics: ['character_driven', 'ensemble_cast'],
  },
  'the-salesman': {
    moods: ['mystery_suspense', 'dark_intense'],
    storyCharacteristics: ['slow_burn', 'character_driven'],
  },
  'about-elly': {
    moods: ['mystery_suspense', 'dark_intense'],
    storyCharacteristics: ['slow_burn', 'ensemble_cast', 'unexpected_ending'],
  },
  'children-of-heaven': {
    moods: ['emotional_stories', 'relax_enjoy'],
    storyCharacteristics: ['character_driven'],
  },
  capernaum: {
    moods: ['emotional_stories'],
    storyCharacteristics: ['character_driven'],
  },
  theeb: {
    moods: ['adventure', 'mystery_suspense'],
    storyCharacteristics: ['slow_burn', 'character_driven'],
  },
  'al-hayba': {
    moods: ['action_adrenaline', 'dark_intense'],
    storyCharacteristics: ['high_stakes', 'ensemble_cast'],
  },
  parasite: {
    moods: ['mystery_suspense', 'dark_intense'],
    storyCharacteristics: ['unexpected_ending', 'ensemble_cast'],
  },
  'spirited-away': {
    moods: ['adventure', 'relax_enjoy'],
    storyCharacteristics: ['character_driven'],
  },
  'shutter-island': {
    moods: ['mystery_suspense', 'mind_bending', 'dark_intense'],
    storyCharacteristics: ['unexpected_ending', 'nonlinear_timeline'],
  },
  'breaking-bad': {
    moods: ['dark_intense', 'mystery_suspense'],
    storyCharacteristics: ['character_driven', 'high_stakes'],
  },
  'the-bear': {
    moods: ['emotional_stories', 'comedy_fun'],
    storyCharacteristics: ['ensemble_cast', 'character_driven'],
  },
  'free-solo': {
    moods: ['action_adrenaline', 'adventure'],
    storyCharacteristics: ['based_on_true_story', 'high_stakes'],
  },
  'la-la-land': {
    moods: ['emotional_stories', 'relax_enjoy'],
    storyCharacteristics: ['character_driven'],
  },
  'lotr-fellowship': {
    moods: ['adventure'],
    storyCharacteristics: ['ensemble_cast', 'high_stakes'],
  },
  'get-out': {
    moods: ['mystery_suspense', 'dark_intense'],
    storyCharacteristics: ['unexpected_ending'],
  },
};

export const STORY_CHARACTERISTIC_LABELS: Record<StoryCharacteristic, LocalizedText> = {
  unexpected_ending: {
    en: 'Unexpected Ending',
    ar: 'نهاية مفاجئة',
    fa: 'پایان غافلگیرکننده',
  },
  slow_burn: {
    en: 'Slow-Burn Tension',
    ar: 'تشويق متصاعد',
    fa: 'تعلیق آرام و عمیق',
  },
  ensemble_cast: {
    en: 'Ensemble Cast',
    ar: 'بطولة جماعية',
    fa: 'بازیگری گروهی',
  },
  based_on_true_story: {
    en: 'Based on Real Events',
    ar: 'مبني على أحداث حقيقية',
    fa: 'بر اساس رویدادهای واقعی',
  },
  nonlinear_timeline: {
    en: 'Nonlinear Timeline',
    ar: 'سرد غير خطي',
    fa: 'روایت غیرخطی',
  },
  dystopian: {
    en: 'Dystopian World',
    ar: 'عالم بائس',
    fa: 'فضای پادآرمان‌شهری',
  },
  character_driven: {
    en: 'Character-Driven',
    ar: 'دراما شخصيات',
    fa: 'شخصیت‌محور',
  },
  high_stakes: {
    en: 'High Stakes',
    ar: 'رهانات كبرى',
    fa: 'پرتنش و پرخطر',
  },
};

export const MOOD_LABELS: Record<MoodId, LocalizedText> = {
  action_adrenaline: { en: 'Adrenaline', ar: 'أدرينالين', fa: 'هیجان و آدرنالین' },
  mystery_suspense: { en: 'Mystery & Suspense', ar: 'غموض وتشويق', fa: 'معما و تعلیق' },
  emotional_stories: { en: 'Emotional Depth', ar: 'عمق عاطفي', fa: 'داستان‌های احساسی' },
  relax_enjoy: { en: 'Warm & Uplifting', ar: 'أجواء دافئة', fa: 'آرام و دل‌نشین' },
  adventure: { en: 'Epic Adventure', ar: 'مغامرة ملحمية', fa: 'ماجراجویی حماسی' },
  dark_intense: { en: 'Dark & Intense', ar: 'داكن ومكثف', fa: 'تاریک و پرتنش' },
  mind_bending: { en: 'Mind-Bending', ar: 'محير للعقل', fa: 'ذهن‌برگردان' },
  comedy_fun: { en: 'Wit & Humor', ar: 'كوميديا', fa: 'طنز و شوخ‌طبعی' },
};

export function validateRequiredMovieMetadata(item: Partial<MediaItem> & { metadataStatus?: string }): boolean {
  if (!item || typeof item.id !== 'string' || item.id.trim() === '') return false;
  if (!item.title || typeof item.title.en !== 'string' || item.title.en.trim() === '') return false;
  if (!Array.isArray(item.genres) || item.genres.length === 0) return false;
  if (item.metadataStatus === 'stub') return false;
  return true;
}

export function normalizeCatalogToRichMovies(
  catalog: MediaItem[],
  availabilityOverrides?: Record<string, { streamable: boolean; regions: string[] }>,
  metadataStatusOverrides?: Record<string, 'verified' | 'partial' | 'stub'>
): RichMovieRecord[] {
  if (!Array.isArray(catalog) || catalog.length === 0) return [];

  const seenIds = new Set<string>();
  const normalized: RichMovieRecord[] = [];

  for (const item of catalog) {
    if (!item || typeof item.id !== 'string' || seenIds.has(item.id)) continue;
    seenIds.add(item.id);

    const ext = MOVIE_METADATA_INDEX[item.id];
    const themeMeta = VERIFIED_THEMES_AND_MOODS[item.id];
    const availability = availabilityOverrides?.[item.id] ?? {
      streamable: true,
      regions: ['GLOBAL'],
    };
    const metadataStatus = metadataStatusOverrides?.[item.id] ?? (ext ? 'verified' : 'partial');
    const hasRequiredMetadata = validateRequiredMovieMetadata({ ...item, metadataStatus });

    const fallbackLanguages =
      item.region === 'iranian'
        ? ['Persian']
        : item.region === 'arabic'
        ? ['Arabic']
        : item.region === 'international'
        ? ['English']
        : [];
    const fallbackCountries =
      item.region === 'iranian'
        ? ['Iran']
        : item.region === 'arabic'
        ? ['Lebanon']
        : item.region === 'international'
        ? ['United States']
        : [];

    const cleanGenres: GenreId[] = Array.isArray(item.genres) ? item.genres : [];

    normalized.push({
      ...item,
      genres: cleanGenres,
      countries: ext?.countries ?? fallbackCountries,
      languages: ext?.languages ?? fallbackLanguages,
      tags: ext?.tags ?? [],
      moods: themeMeta?.moods ?? [],
      storyCharacteristics: themeMeta?.storyCharacteristics ?? [],
      availability,
      metadataStatus,
      hasRequiredMetadata,
    });
  }

  return normalized;
}

export function isEligibleRecommendationCandidate(movie: RichMovieRecord): boolean {
  return movie.hasRequiredMetadata && movie.availability.streamable !== false;
}
