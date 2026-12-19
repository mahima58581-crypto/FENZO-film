import { ALL_GENRES, CATALOG, SPECIAL_COLLECTIONS } from '../../../data/catalog';
import { GENRE_LABELS } from '../../../i18n/translations';
import {
  GenreId,
  Language,
  LocalizedText,
  MediaItem,
  tText,
} from '../../../types/streaming';
import {
  NormalizedAgeTier,
  RatingSystemId,
} from '../../content-rating/models/contentRatingModel';
import { contentRatingService } from '../../content-rating/services/contentRatingService';
import { MovieRatingRecord } from '../../ratings-reviews/models/ratingReviewModel';
import { RATINGS_STORAGE_KEY } from '../../ratings-reviews/services/ratingsReviewsService';
import { computeRatingSummary } from '../../ratings-reviews/utils/ratingReviewValidation';
import { MOVIE_METADATA_INDEX } from '../../smart-discovery/data/movieMetadata';
import {
  AvailableFilterMetadata,
  CategoryDefinition,
  CategoryDiscoveryServiceInterface,
  CuratedCollectionSlug,
  DiscoveryFilterState,
  DiscoverySortOption,
  EnrichedDiscoveryItem,
} from '../models/categoryModel';

export const DEFAULT_DISCOVERY_FILTERS: DiscoveryFilterState = {
  query: '',
  contentType: 'all',
  genres: [],
  country: 'all',
  yearExact: 'all',
  yearFrom: null,
  yearTo: null,
  minRating: null,
  minUserRating: null,
  ageTier: 'all',
  language: 'all',
  runtime: 'all',
};

/**
 * Distinct real hero backdrops per genre matching items in CATALOG.
 * Never assigns identical artwork to two different genres when distinct titles exist.
 */
const DISTINCT_GENRE_BACKDROPS: Record<GenreId, string> = {
  action: '/images/movies/the-dark-knight-backdrop.jpg',
  adventure: '/images/movies/theeb-backdrop.jpg',
  comedy: '/images/movies/the-bear-backdrop.jpg',
  drama: '/images/movies/a-separation-backdrop.jpg',
  mystery: '/images/movies/shutter-island-backdrop.jpg',
  thriller: '/images/movies/severance-backdrop.jpg',
  crime: '/images/movies/breaking-bad-backdrop.jpg',
  horror: '/images/movies/get-out-backdrop.jpg',
  'sci-fi': '/images/movies/interstellar-backdrop.jpg',
  fantasy: '/images/movies/lotr-fellowship-backdrop.jpg',
  romance: '/images/movies/la-la-land-backdrop.jpg',
  animation: '/images/movies/spirited-away-backdrop.jpg',
  documentary: '/images/movies/free-solo-backdrop.jpg',
  historical: '/images/movies/oppenheimer-backdrop.jpg',
  family: '/images/movies/children-of-heaven-backdrop.jpg',
  war: '/images/movies/band-of-brothers-backdrop.jpg',
};

/**
 * Canonical URL route slug mapping (supports /categories/science-fiction and /categories/history cleanly).
 */
const GENRE_TO_ROUTE_SLUG: Record<GenreId, string> = {
  action: 'action',
  adventure: 'adventure',
  comedy: 'comedy',
  drama: 'drama',
  mystery: 'mystery',
  thriller: 'thriller',
  crime: 'crime',
  horror: 'horror',
  'sci-fi': 'science-fiction',
  fantasy: 'fantasy',
  romance: 'romance',
  animation: 'animation',
  documentary: 'documentary',
  historical: 'history',
  family: 'family',
  war: 'war',
};

const ROUTE_SLUG_ALIASES: Record<string, GenreId> = {
  'sci-fi': 'sci-fi',
  'science-fiction': 'sci-fi',
  historical: 'historical',
  history: 'historical',
  war: 'war',
};

export function toCategoryRouteSlug(genreOrCollectionId: string): string {
  if ((ALL_GENRES as string[]).includes(genreOrCollectionId)) {
    return GENRE_TO_ROUTE_SLUG[genreOrCollectionId as GenreId];
  }
  return genreOrCollectionId;
}

export function resolveGenreFromRouteSlug(slug: string): GenreId | null {
  const clean = slug.trim().toLowerCase();
  if ((ALL_GENRES as string[]).includes(clean)) {
    return clean as GenreId;
  }
  return ROUTE_SLUG_ALIASES[clean] ?? null;
}

interface CuratedCollectionConfig {
  id: CuratedCollectionSlug;
  title: LocalizedText;
  description: LocalizedText;
  kicker: LocalizedText;
  preferredArtwork: string;
  predicate: (item: EnrichedDiscoveryItem) => boolean;
}

const EDITORIAL_COLLECTIONS: CuratedCollectionConfig[] = [
  {
    id: 'fenzo-selection',
    title: {
      en: 'FENZO Selection',
      ar: 'مختارات FENZO',
      fa: 'انتخاب ویژه FENZO',
    },
    description: {
      en: 'Flagship cinema and exclusive series spotlighted directly from the FENZO catalog.',
      ar: 'أبرز الأفلام والمسلسلات الحصرية المختارة من دليل FENZO.',
      fa: 'آثار شاخص و سریال‌های اختصاصی برگزیده در کاتالوگ FENZO.',
    },
    kicker: { en: 'Spotlight Curation', ar: 'اختيار خاص', fa: 'چینش ویژه' },
    preferredArtwork: '/images/movies/dune-part-two-backdrop.jpg',
    predicate: (item) => Boolean(item.featured || item.isExclusive),
  },
  {
    id: 'modern-masterpieces',
    title: {
      en: 'Modern Masterpieces',
      ar: 'روائع السينما الحديثة',
      fa: 'شاهکارهای سینمای مدرن',
    },
    description: {
      en: 'Titles released from 2015 onward with catalog ratings of 8.2 or higher.',
      ar: 'أعمال صادرة منذ ٢٠١٥ بتقييم موثق ٨٫٢ فأعلى.',
      fa: 'آثار منتشرشده از سال ۲۰۱۵ به بعد با امتیاز ۸٫۲ یا بالاتر.',
    },
    kicker: { en: '2015–Present · 8.2+', ar: '٢٠١٥ فصاعداً', fa: '۲۰۱۵ تا امروز' },
    preferredArtwork: '/images/movies/parasite-backdrop.jpg',
    predicate: (item) => item.year >= 2015 && item.numericRating >= 8.2,
  },
  {
    id: 'hidden-gems',
    title: {
      en: 'Hidden Gems',
      ar: 'جواهر سينمائية خفية',
      fa: 'گنجینه‌های پنهان',
    },
    description: {
      en: 'Critically acclaimed films in the catalog with high ratings and quieter mainstream exposure.',
      ar: 'أفلام نالت إشادة عالية بتقييمات مميزة بعيداً عن الصخب المعتاد.',
      fa: 'فیلم‌های تحسین‌شده با امتیاز بالا و کشف‌نشده‌تر در جریان اصلی.',
    },
    kicker: { en: 'Underrated Cinema', ar: 'اكتشافات نادرة', fa: 'آثار کمتر دیده‌شده' },
    preferredArtwork: '/images/movies/about-elly-backdrop.jpg',
    predicate: (item) => item.numericRating >= 7.7 && item.popularityScore < 0.78,
  },
  {
    id: 'award-winning',
    title: {
      en: 'Award-Winning Movies',
      ar: 'أفلام متوجة بجوائز',
      fa: 'فیلم‌های برنده جایزه',
    },
    description: {
      en: 'Catalog titles marked as official festival and academy award recipients.',
      ar: 'الأعمال الحائزة على جوائز المهرجانات العالمية والأوسكار في الدليل.',
      fa: 'آثار ثبت‌شده به‌عنوان برگزیده جشنواره‌ها و جوایز معتبر جهانی.',
    },
    kicker: { en: 'Festival Laureates', ar: 'تتويج المهرجانات', fa: 'برگزیده جشنواره‌ها' },
    preferredArtwork: '/images/movies/oppenheimer-backdrop.jpg',
    predicate: (item) => Boolean(item.awardWinning),
  },
  {
    id: 'greatest-mystery',
    title: {
      en: 'Greatest Mystery Films',
      ar: 'أبرز أفلام الغموض',
      fa: 'برترین آثار معمایی',
    },
    description: {
      en: 'Puzzles, disappearances, psychological mazes, and tension built piece by piece.',
      ar: 'ألغاز نفسية وحكايات اختفاء وتشويق متصاعد في عالم الغموض.',
      fa: 'معماهای روان‌شناختی، ناپدیدشدن‌ها و تعلیق لایه‌لایه.',
    },
    kicker: { en: 'Mystery Archive', ar: 'أرشيف الغموض', fa: 'آرشیو معمایی' },
    preferredArtwork: '/images/movies/shutter-island-backdrop.jpg',
    predicate: (item) => item.genres.includes('mystery'),
  },
  {
    id: 'essential-crime',
    title: {
      en: 'Essential Crime Stories',
      ar: 'حكايات الجريمة الأساسية',
      fa: 'داستان‌های جنایی ماندگار',
    },
    description: {
      en: 'Moral crossroads, syndicate rivalries, and high-stakes crime drama.',
      ar: 'مفترقات أخلاقية وصراعات نفوذ ودراما جريمة متقنة.',
      fa: 'دوراهی‌های اخلاقی، شبکه‌های قدرت و درام‌های جنایی.',
    },
    kicker: { en: 'Crime & Noir', ar: 'جريمة ونوار', fa: 'جنایی و نئو-نوآر' },
    preferredArtwork: '/images/movies/breaking-bad-backdrop.jpg',
    predicate: (item) => item.genres.includes('crime'),
  },
  {
    id: 'weekend-night',
    title: {
      en: 'Weekend Movie Night',
      ar: 'سهرة نهاية الأسبوع',
      fa: 'سینمای شب آخر هفته',
    },
    description: {
      en: 'Accessible feature films under 135 minutes across comedy, romance, adventure, and family cinema.',
      ar: 'أفلام ممتعة أقل من ١٣٥ دقيقة بين الكوميديا والرومانسية والمغامرة.',
      fa: 'فیلم‌های جذاب زیر ۱۳۵ دقیقه در ژانرهای کمدی، عاشقانه، خانوادگی و ماجراجویی.',
    },
    kicker: { en: 'Easy Evening Watch', ar: 'اختيار السهرة', fa: 'انتخاب امشب' },
    preferredArtwork: '/images/movies/la-la-land-backdrop.jpg',
    predicate: (item) =>
      item.type === 'movie' &&
      item.durationMinutes <= 135 &&
      item.genres.some((g) =>
        ['comedy', 'romance', 'adventure', 'family', 'animation'].includes(g)
      ),
  },
  {
    id: 'timeless-cinema',
    title: {
      en: 'Timeless Cinema',
      ar: 'سينما خالدة عبر الزمن',
      fa: 'سینمای ماندگار',
    },
    description: {
      en: 'Acclaimed movies and classics released in 2014 or earlier that endure across generations.',
      ar: 'كلاسيكيات وأعمال راسخة صدرت عام ٢٠١٤ وما قبله.',
      fa: 'آثار ماندگار و تحسین‌شده منتشرشده در سال ۲۰۱۴ و پیش از آن.',
    },
    kicker: { en: '1997–2014', ar: '١٩٩٧–٢٠١٤', fa: '۱۹۹۷ تا ۲۰۱۴' },
    preferredArtwork: '/images/movies/children-of-heaven-backdrop.jpg',
    predicate: (item) => item.year <= 2014,
  },
];

function readRatingsStorageSafe(): MovieRatingRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(RATINGS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as MovieRatingRecord[]) : [];
  } catch {
    return [];
  }
}

function resolveCategoryArtwork(
  preferredArtwork: string | undefined,
  items: EnrichedDiscoveryItem[]
): string | null {
  if (items.length === 0) return null;
  if (preferredArtwork && items.some((i) => i.backdrop === preferredArtwork)) {
    return preferredArtwork;
  }
  return items[0].backdrop || items[0].poster || null;
}

function pickSpotlightItem(items: EnrichedDiscoveryItem[]): EnrichedDiscoveryItem | null {
  if (items.length === 0) return null;
  return [...items].sort((a, b) => {
    const featDiff = (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
    if (featDiff !== 0) return featDiff;
    const popDiff = b.popularityScore - a.popularityScore;
    if (popDiff !== 0) return popDiff;
    return b.numericRating - a.numericRating;
  })[0];
}

export class LocalCategoryDiscoveryService implements CategoryDiscoveryServiceInterface {
  enrichCatalog(
    catalog: MediaItem[],
    ratingSystem: RatingSystemId
  ): EnrichedDiscoveryItem[] {
    const allRatings = readRatingsStorageSafe();

    return catalog.map((item) => {
      const meta = MOVIE_METADATA_INDEX[item.id];
      const countries = meta?.countries ?? [];
      const languages = meta?.languages ?? [];
      const tags = meta?.tags ?? [];
      const parsedScore = Number.parseFloat(item.imdbScore);
      const numericRating = Number.isFinite(parsedScore) ? parsedScore : 0;
      const popularityScore =
        typeof meta?.popularityScore === 'number' ? meta.popularityScore : 0;
      const resolvedAgeRating = contentRatingService.resolveAgeRating(
        item.rating,
        ratingSystem
      );
      const ratingSummary = computeRatingSummary(item.id, allRatings);

      return {
        ...item,
        countries,
        languages,
        tags,
        popularityScore,
        numericRating,
        resolvedAgeRating,
        userRatingAverage: ratingSummary.averageRating,
        userRatingCount: ratingSummary.totalRatings,
      };
    });
  }

  getGenreCategories(
    catalog: MediaItem[],
    ratingSystem: RatingSystemId
  ): CategoryDefinition[] {
    const enriched = this.enrichCatalog(catalog, ratingSystem);

    return ALL_GENRES.map((genreId) => {
      const info = GENRE_LABELS[genreId];
      const matching = enriched.filter((item) => item.genres.includes(genreId));
      const artwork = resolveCategoryArtwork(DISTINCT_GENRE_BACKDROPS[genreId], matching);

      return {
        id: genreId,
        routeSlug: toCategoryRouteSlug(genreId),
        kind: 'genre',
        genreId,
        title: { en: info.en, ar: info.ar, fa: info.fa },
        description: {
          en: info.descriptionEn,
          ar: info.descriptionAr,
          fa: info.descriptionFa,
        },
        kicker: {
          en: 'Genre Universe',
          ar: 'عالم التصنيف',
          fa: 'دنیای ژانر',
        },
        artwork,
        items: matching,
        featuredItem: pickSpotlightItem(matching),
        count: matching.length,
      };
    });
  }

  getCuratedCollections(
    catalog: MediaItem[],
    ratingSystem: RatingSystemId
  ): CategoryDefinition[] {
    const enriched = this.enrichCatalog(catalog, ratingSystem);

    const editorial = EDITORIAL_COLLECTIONS.map((col) => {
      const matching = enriched.filter(col.predicate);
      return {
        id: col.id,
        routeSlug: col.id,
        kind: 'collection' as const,
        title: col.title,
        description: col.description,
        kicker: col.kicker,
        artwork: resolveCategoryArtwork(col.preferredArtwork, matching),
        items: matching,
        featuredItem: pickSpotlightItem(matching),
        count: matching.length,
      };
    });

    const existingIds = new Set(editorial.map((c) => c.id));
    const regionalExtras: CategoryDefinition[] = SPECIAL_COLLECTIONS.filter(
      (sc) => !existingIds.has(sc.id as CuratedCollectionSlug)
    ).map((sc) => {
      const matching = enriched.filter((item) => {
        switch (sc.id) {
          case 'iranian-movies':
            return item.region === 'iranian';
          case 'arabic-movies':
            return item.region === 'arabic';
          case 'international-movies':
            return item.region === 'international' && item.type === 'movie';
          case 'fenzo-originals':
            return Boolean(item.isExclusive);
          case 'popular-series':
            return item.type === 'series';
          case 'recently-added':
            return Boolean(item.recentlyAdded || item.year >= 2023);
          default:
            return true;
        }
      });

      return {
        id: sc.id,
        routeSlug: sc.id,
        kind: 'collection',
        title: sc.title,
        description: sc.subtitle,
        kicker: {
          en: 'Regional & Catalog Shelf',
          ar: 'مجموعة الدليل',
          fa: 'مجموعه کاتالوگ',
        },
        artwork: resolveCategoryArtwork(sc.artwork, matching),
        items: matching,
        featuredItem: pickSpotlightItem(matching),
        count: matching.length,
      };
    });

    return [...editorial, ...regionalExtras];
  }

  resolveCategoryBySlug(
    slug: string,
    catalog: MediaItem[],
    ratingSystem: RatingSystemId
  ): CategoryDefinition | null {
    const clean = slug.trim().toLowerCase();
    if (!clean) return null;

    const genreMatch = resolveGenreFromRouteSlug(clean);
    if (genreMatch) {
      return (
        this.getGenreCategories(catalog, ratingSystem).find(
          (g) => g.genreId === genreMatch
        ) ?? null
      );
    }

    const collections = this.getCuratedCollections(catalog, ratingSystem);
    return collections.find((c) => c.id === clean || c.routeSlug === clean) ?? null;
  }

  getAvailableFilterMetadata(
    items: EnrichedDiscoveryItem[]
  ): AvailableFilterMetadata {
    const countrySet = new Set<string>();
    const languageSet = new Set<string>();
    const yearSet = new Set<number>();
    const tierSet = new Set<NormalizedAgeTier>();
    let hasUserRatings = false;
    let hasImdbScores = false;
    let hasPopularityScores = false;

    for (const item of items) {
      for (const c of item.countries) countrySet.add(c);
      for (const l of item.languages) languageSet.add(l);
      if (item.year > 0) yearSet.add(item.year);
      if (item.resolvedAgeRating) tierSet.add(item.resolvedAgeRating.tier);
      if (item.userRatingCount > 0 && item.userRatingAverage !== null) {
        hasUserRatings = true;
      }
      if (item.numericRating > 0) hasImdbScores = true;
      if (item.popularityScore > 0) hasPopularityScores = true;
    }

    const years = Array.from(yearSet).sort((a, b) => b - a);
    const tierOrder: NormalizedAgeTier[] = ['G', 'PG', 'PG13', 'R16', 'R18'];

    return {
      countries: Array.from(countrySet).sort(),
      languages: Array.from(languageSet).sort(),
      years,
      minYear: years.length > 0 ? years[years.length - 1] : 1990,
      maxYear: years.length > 0 ? years[0] : new Date().getFullYear(),
      ageTiers: tierOrder.filter((t) => tierSet.has(t)),
      hasUserRatings,
      hasImdbScores,
      hasPopularityScores,
    };
  }

  filterItems(
    items: EnrichedDiscoveryItem[],
    filters: DiscoveryFilterState,
    locale: Language = 'en'
  ): EnrichedDiscoveryItem[] {
    const q = filters.query.trim().toLowerCase();

    return items.filter((item) => {
      if (filters.contentType !== 'all' && item.type !== filters.contentType) {
        return false;
      }

      if (
        filters.genres.length > 0 &&
        !filters.genres.every((g) => item.genres.includes(g))
      ) {
        return false;
      }

      if (filters.country !== 'all' && !item.countries.includes(filters.country)) {
        return false;
      }

      if (filters.yearExact !== 'all' && item.year !== filters.yearExact) {
        return false;
      }

      if (filters.yearFrom !== null && item.year < filters.yearFrom) {
        return false;
      }

      if (filters.yearTo !== null && item.year > filters.yearTo) {
        return false;
      }

      if (filters.minRating !== null && item.numericRating < filters.minRating) {
        return false;
      }

      if (filters.minUserRating !== null) {
        if (
          item.userRatingAverage === null ||
          item.userRatingAverage < filters.minUserRating
        ) {
          return false;
        }
      }

      if (
        filters.ageTier !== 'all' &&
        item.resolvedAgeRating?.tier !== filters.ageTier
      ) {
        return false;
      }

      if (filters.language !== 'all' && !item.languages.includes(filters.language)) {
        return false;
      }

      if (filters.runtime !== 'all') {
        if (filters.runtime === 'short' && item.durationMinutes >= 90) return false;
        if (
          filters.runtime === 'medium' &&
          (item.durationMinutes < 90 || item.durationMinutes > 135)
        ) {
          return false;
        }
        if (filters.runtime === 'long' && item.durationMinutes <= 135) return false;
      }

      if (q) {
        const localTitle = tText(item.title, locale).toLowerCase();
        const enTitle = item.title.en.toLowerCase();
        const origTitle = item.originalTitle.toLowerCase();
        const director = tText(item.director, locale).toLowerCase();
        const castMatch = item.cast.some(
          (c) =>
            tText(c.name, locale).toLowerCase().includes(q) ||
            c.name.en.toLowerCase().includes(q)
        );
        const tagMatch = item.tags.some((tag) => tag.toLowerCase().includes(q));
        if (
          !localTitle.includes(q) &&
          !enTitle.includes(q) &&
          !origTitle.includes(q) &&
          !director.includes(q) &&
          !castMatch &&
          !tagMatch
        ) {
          return false;
        }
      }

      return true;
    });
  }

  sortItems(
    items: EnrichedDiscoveryItem[],
    sortBy: DiscoverySortOption,
    locale: Language = 'en'
  ): EnrichedDiscoveryItem[] {
    const list = [...items];

    switch (sortBy) {
      case 'highest-rated':
        return list.sort(
          (a, b) =>
            b.numericRating - a.numericRating ||
            b.popularityScore - a.popularityScore
        );
      case 'recently-added':
        return list.sort((a, b) => {
          const recDiff = (b.recentlyAdded ? 1 : 0) - (a.recentlyAdded ? 1 : 0);
          if (recDiff !== 0) return recDiff;
          return b.year - a.year || b.numericRating - a.numericRating;
        });
      case 'newest':
        return list.sort(
          (a, b) => b.year - a.year || b.numericRating - a.numericRating
        );
      case 'oldest':
        return list.sort(
          (a, b) => a.year - b.year || b.numericRating - a.numericRating
        );
      case 'alphabetical':
        return list.sort((a, b) =>
          tText(a.title, locale).localeCompare(tText(b.title, locale), locale)
        );
      case 'popular':
      default:
        return list.sort(
          (a, b) =>
            b.popularityScore - a.popularityScore ||
            b.numericRating - a.numericRating
        );
    }
  }
}

export function parseDiscoveryParamsFromSearch(search: string): {
  filters: DiscoveryFilterState;
  sortBy: DiscoverySortOption;
} {
  const params = new URLSearchParams(search);
  const query = params.get('q') ?? '';
  const typeParam = params.get('type');
  const contentType: DiscoveryFilterState['contentType'] =
    typeParam === 'movie' || typeParam === 'series' ? typeParam : 'all';

  const rawGenres = (params.get('genres') ?? '')
    .split(',')
    .map((g) => g.trim().toLowerCase())
    .filter((g): g is GenreId => (ALL_GENRES as string[]).includes(g));

  const country = params.get('country') || 'all';
  const language = params.get('lang') || 'all';

  const yearRaw = params.get('year');
  const yearNum = yearRaw ? Number(yearRaw) : NaN;
  const yearExact: DiscoveryFilterState['yearExact'] =
    Number.isFinite(yearNum) && yearNum > 1900 ? yearNum : 'all';

  const yearFromRaw = params.get('yfrom');
  const yearFromNum = yearFromRaw ? Number(yearFromRaw) : NaN;
  const yearFrom =
    Number.isFinite(yearFromNum) && yearFromNum > 1900 ? yearFromNum : null;

  const yearToRaw = params.get('yto');
  const yearToNum = yearToRaw ? Number(yearToRaw) : NaN;
  const yearTo =
    Number.isFinite(yearToNum) && yearToNum > 1900 ? yearToNum : null;

  const minRatingRaw = params.get('rating');
  const minRatingNum = minRatingRaw ? Number(minRatingRaw) : NaN;
  const minRating =
    Number.isFinite(minRatingNum) && minRatingNum > 0 ? minRatingNum : null;

  const ageParam = params.get('age');
  const validTiers: NormalizedAgeTier[] = ['G', 'PG', 'PG13', 'R16', 'R18'];
  const ageTier: DiscoveryFilterState['ageTier'] =
    ageParam && validTiers.includes(ageParam as NormalizedAgeTier)
      ? (ageParam as NormalizedAgeTier)
      : 'all';

  const runtimeParam = params.get('runtime');
  const runtime: DiscoveryFilterState['runtime'] =
    runtimeParam === 'short' || runtimeParam === 'medium' || runtimeParam === 'long'
      ? runtimeParam
      : 'all';

  const sortParam = params.get('sort');
  const validSorts: DiscoverySortOption[] = [
    'popular',
    'highest-rated',
    'recently-added',
    'newest',
    'oldest',
    'alphabetical',
  ];
  const sortBy: DiscoverySortOption =
    sortParam && validSorts.includes(sortParam as DiscoverySortOption)
      ? (sortParam as DiscoverySortOption)
      : 'popular';

  return {
    filters: {
      query,
      contentType,
      genres: rawGenres,
      country,
      yearExact,
      yearFrom,
      yearTo,
      minRating,
      minUserRating: null,
      ageTier,
      language,
      runtime,
    },
    sortBy,
  };
}

export function serializeDiscoveryParamsToSearch(
  filters: DiscoveryFilterState,
  sortBy: DiscoverySortOption
): string {
  const params = new URLSearchParams();
  if (filters.query.trim()) params.set('q', filters.query.trim());
  if (filters.contentType !== 'all') params.set('type', filters.contentType);
  if (filters.genres.length > 0) params.set('genres', filters.genres.join(','));
  if (filters.country !== 'all') params.set('country', filters.country);
  if (filters.language !== 'all') params.set('lang', filters.language);
  if (filters.yearExact !== 'all') params.set('year', String(filters.yearExact));
  if (filters.yearFrom !== null) params.set('yfrom', String(filters.yearFrom));
  if (filters.yearTo !== null) params.set('yto', String(filters.yearTo));
  if (filters.minRating !== null) params.set('rating', String(filters.minRating));
  if (filters.ageTier !== 'all') params.set('age', filters.ageTier);
  if (filters.runtime !== 'all') params.set('runtime', filters.runtime);
  if (sortBy !== 'popular') params.set('sort', sortBy);

  const str = params.toString();
  return str ? `?${str}` : '';
}

export const categoryDiscoveryService = new LocalCategoryDiscoveryService();
