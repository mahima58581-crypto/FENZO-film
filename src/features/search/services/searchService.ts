import { ALL_GENRES } from '../../../data/catalog';
import { GENRE_LABELS } from '../../../i18n/translations';
import { GenreId, Language, LocalizedText, MediaItem, tText } from '../../../types/streaming';
import { EnrichedDiscoveryItem } from '../../categories/models/categoryModel';
import { categoryDiscoveryService } from '../../categories/services/categoryDiscoveryService';
import {
  NormalizedAgeTier,
  RatingSystemId,
} from '../../content-rating/models/contentRatingModel';
import {
  COUNTRY_LABELS,
  LANGUAGE_LABELS,
  TAG_LABELS,
} from '../../smart-discovery/data/movieMetadata';
import {
  SearchAvailableMetadata,
  SearchFilterState,
  SearchResultItem,
  SearchServiceInterface,
  SearchSortOption,
  SearchSuggestionItem,
} from '../models/searchModel';

export const DEFAULT_SEARCH_FILTERS: SearchFilterState = {
  query: '',
  contentType: 'all',
  genres: [],
  yearExact: 'all',
  yearFrom: null,
  yearTo: null,
  country: 'all',
  language: 'all',
  audioLanguage: 'all',
  subtitleLanguage: 'all',
  minRating: null,
  ageTier: 'all',
  runtime: 'all',
  releaseStatus: 'all',
};

export interface SearchHistoryStorageAdapter {
  getAll(): string[];
  add(term: string): string[];
  remove(term: string): string[];
  clear(): string[];
}

const SEARCH_HISTORY_FALLBACK_KEY = 'fenzo_search_history_v2';

export const localSearchHistoryAdapter: SearchHistoryStorageAdapter = {
  getAll() {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(SEARCH_HISTORY_FALLBACK_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.filter((x): x is string => typeof x === 'string')
        : [];
    } catch {
      return [];
    }
  },
  add(term: string) {
    const clean = term.trim();
    if (!clean) return this.getAll();
    const next = [clean, ...this.getAll().filter((t) => t !== clean)].slice(0, 10);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(SEARCH_HISTORY_FALLBACK_KEY, JSON.stringify(next));
      } catch {
        // Ignore quota errors
      }
    }
    return next;
  },
  remove(term: string) {
    const next = this.getAll().filter((t) => t !== term);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(SEARCH_HISTORY_FALLBACK_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
    }
    return next;
  },
  clear() {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(SEARCH_HISTORY_FALLBACK_KEY, JSON.stringify([]));
      } catch {
        // Ignore
      }
    }
    return [];
  },
};

function matchesAnyLocale(text: LocalizedText, q: string): boolean {
  return (
    text.en.toLowerCase().includes(q) ||
    text.ar.toLowerCase().includes(q) ||
    (text.fa?.toLowerCase().includes(q) ?? false)
  );
}

export class LocalCatalogSearchService implements SearchServiceInterface {
  enrichForSearch(
    catalog: MediaItem[],
    ratingSystem: RatingSystemId
  ): EnrichedDiscoveryItem[] {
    return categoryDiscoveryService.enrichCatalog(catalog, ratingSystem);
  }

  getAvailableMetadata(items: EnrichedDiscoveryItem[]): SearchAvailableMetadata {
    const base = categoryDiscoveryService.getAvailableFilterMetadata(items);

    // Note: Per-title audioLanguages / subtitleLanguages / releaseStatus are checked dynamically;
    // when absent on catalog records, arrays remain empty so unsupported filters stay hidden.
    return {
      countries: base.countries,
      languages: base.languages,
      audioLanguages: [],
      subtitleLanguages: [],
      releaseStatuses: [],
      years: base.years,
      minYear: base.minYear,
      maxYear: base.maxYear,
      ageTiers: base.ageTiers,
      hasImdbScores: base.hasImdbScores,
    };
  }

  getLiveSuggestions(
    items: EnrichedDiscoveryItem[],
    query: string,
    locale: Language,
    limit = 6
  ): SearchSuggestionItem[] {
    const q = query.trim().toLowerCase();
    if (!q || items.length === 0) return [];

    const out: SearchSuggestionItem[] = [];

    for (const item of items) {
      const localTitle = tText(item.title, locale);
      if (localTitle.toLowerCase().includes(q) || matchesAnyLocale(item.title, q)) {
        out.push({
          item,
          matchedBy: 'title',
          matchedDetail: `${item.year} · ${GENRE_LABELS[item.genres[0]][locale]}`,
        });
        continue;
      }

      if (item.originalTitle.toLowerCase().includes(q)) {
        out.push({
          item,
          matchedBy: 'original',
          matchedDetail: item.originalTitle,
        });
        continue;
      }

      if (matchesAnyLocale(item.director, q)) {
        out.push({
          item,
          matchedBy: 'director',
          matchedDetail: tText(item.director, locale),
        });
        continue;
      }

      const castHit = item.cast.find((c) => matchesAnyLocale(c.name, q));
      if (castHit) {
        out.push({
          item,
          matchedBy: 'cast',
          matchedDetail: tText(castHit.name, locale),
        });
        continue;
      }

      const genreHit = item.genres.find((g) => matchesAnyLocale(GENRE_LABELS[g], q));
      if (genreHit) {
        out.push({
          item,
          matchedBy: 'genre',
          matchedDetail: GENRE_LABELS[genreHit][locale],
        });
        continue;
      }

      const countryHit = item.countries.find((c) => {
        const entry = COUNTRY_LABELS[c];
        return c.toLowerCase().includes(q) || (entry && matchesAnyLocale(entry, q));
      });
      if (countryHit) {
        const entry = COUNTRY_LABELS[countryHit];
        out.push({
          item,
          matchedBy: 'country',
          matchedDetail: entry ? tText(entry, locale) : countryHit,
        });
        continue;
      }

      const tagHit = item.tags.find((t) => {
        const entry = TAG_LABELS[t];
        return t.toLowerCase().includes(q) || (entry && matchesAnyLocale(entry, q));
      });
      if (tagHit) {
        const entry = TAG_LABELS[tagHit];
        out.push({
          item,
          matchedBy: 'tag',
          matchedDetail: entry ? tText(entry, locale) : tagHit,
        });
      }
    }

    return out.slice(0, limit);
  }

  searchCatalog(
    items: EnrichedDiscoveryItem[],
    filters: SearchFilterState,
    sortBy: SearchSortOption,
    locale: Language
  ): SearchResultItem[] {
    if (!items || items.length === 0) return [];
    const q = filters.query.trim().toLowerCase();
    const tokens = q ? q.split(/\s+/).filter(Boolean) : [];

    const matched: SearchResultItem[] = [];

    for (const item of items) {
      if (filters.contentType !== 'all' && item.type !== filters.contentType) continue;
      if (
        filters.genres.length > 0 &&
        !filters.genres.every((g) => item.genres.includes(g))
      ) {
        continue;
      }
      if (filters.country !== 'all' && !item.countries.includes(filters.country)) continue;
      if (filters.language !== 'all' && !item.languages.includes(filters.language)) continue;
      if (filters.yearExact !== 'all' && item.year !== filters.yearExact) continue;
      if (filters.yearFrom !== null && item.year < filters.yearFrom) continue;
      if (filters.yearTo !== null && item.year > filters.yearTo) continue;
      if (filters.minRating !== null && item.numericRating < filters.minRating) continue;
      if (filters.ageTier !== 'all' && item.resolvedAgeRating?.tier !== filters.ageTier) {
        continue;
      }
      if (filters.runtime !== 'all') {
        if (filters.runtime === 'short' && item.durationMinutes >= 90) continue;
        if (
          filters.runtime === 'medium' &&
          (item.durationMinutes < 90 || item.durationMinutes > 135)
        ) {
          continue;
        }
        if (filters.runtime === 'long' && item.durationMinutes <= 135) continue;
      }

      if (!q) {
        matched.push({
          item,
          relevanceScore: item.popularityScore * 100 + item.numericRating,
          matchedFields: [],
        });
        continue;
      }

      let score = 0;
      const fields: LocalizedText[] = [];

      const localTitle = tText(item.title, locale).toLowerCase();
      if (localTitle === q || item.originalTitle.toLowerCase() === q) {
        score += 120;
        fields.push({ en: 'Exact Title', ar: 'العنوان', fa: 'عنوان دقیق' });
      } else if (matchesAnyLocale(item.title, q) || item.originalTitle.toLowerCase().includes(q)) {
        score += 80;
        fields.push({ en: 'Title', ar: 'العنوان', fa: 'عنوان' });
      }

      if (matchesAnyLocale(item.director, q)) {
        score += 55;
        fields.push({
          en: `Director: ${item.director.en}`,
          ar: `المخرج: ${item.director.ar}`,
          fa: `کارگردان: ${tText(item.director, 'fa')}`,
        });
      }

      const castMatch = item.cast.find(
        (c) => matchesAnyLocale(c.name, q) || matchesAnyLocale(c.role, q)
      );
      if (castMatch) {
        score += 50;
        fields.push({
          en: `Cast: ${castMatch.name.en}`,
          ar: `التمثيل: ${castMatch.name.ar}`,
          fa: `بازیگر: ${tText(castMatch.name, 'fa')}`,
        });
      }

      const genreMatch = item.genres.find((g) => matchesAnyLocale(GENRE_LABELS[g], q));
      if (genreMatch) {
        score += 42;
        fields.push(GENRE_LABELS[genreMatch]);
      }

      const countryMatch = item.countries.find((c) => {
        const entry = COUNTRY_LABELS[c];
        return c.toLowerCase().includes(q) || (entry && matchesAnyLocale(entry, q));
      });
      if (countryMatch) {
        score += 36;
        fields.push(COUNTRY_LABELS[countryMatch] ?? { en: countryMatch, ar: countryMatch });
      }

      const langMatch = item.languages.find((l) => {
        const entry = LANGUAGE_LABELS[l];
        return l.toLowerCase().includes(q) || (entry && matchesAnyLocale(entry, q));
      });
      if (langMatch) {
        score += 36;
        fields.push(LANGUAGE_LABELS[langMatch] ?? { en: langMatch, ar: langMatch });
      }

      const tagMatch = item.tags.find((t) => {
        const entry = TAG_LABELS[t];
        return t.toLowerCase().includes(q) || (entry && matchesAnyLocale(entry, q));
      });
      if (tagMatch) {
        score += 34;
        fields.push(TAG_LABELS[tagMatch] ?? { en: tagMatch, ar: tagMatch });
      }

      if (matchesAnyLocale(item.synopsis, q) || matchesAnyLocale(item.tagline, q)) {
        score += 22;
      }

      // Multi-token partial support (e.g. "Nolan 2014" or "Persian drama")
      if (score === 0 && tokens.length > 1) {
        const corpus = [
          item.title.en,
          item.title.ar,
          item.title.fa ?? '',
          item.originalTitle,
          item.director.en,
          item.director.ar,
          item.director.fa ?? '',
          String(item.year),
          ...item.cast.map((c) => `${c.name.en} ${c.name.ar} ${c.name.fa ?? ''}`),
          ...item.genres.map((g) => `${g} ${GENRE_LABELS[g].en} ${GENRE_LABELS[g].ar} ${GENRE_LABELS[g].fa}`),
          ...item.countries.map((c) => `${c} ${COUNTRY_LABELS[c]?.ar ?? ''} ${COUNTRY_LABELS[c]?.fa ?? ''}`),
          ...item.languages.map((l) => `${l} ${LANGUAGE_LABELS[l]?.ar ?? ''} ${LANGUAGE_LABELS[l]?.fa ?? ''}`),
          ...item.tags.map((t) => `${t} ${TAG_LABELS[t]?.ar ?? ''} ${TAG_LABELS[t]?.fa ?? ''}`),
        ]
          .join(' ')
          .toLowerCase();

        if (tokens.every((tok) => corpus.includes(tok))) {
          score += 45;
        }
      }

      if (score > 0) {
        matched.push({
          item,
          relevanceScore: score + item.popularityScore * 10,
          matchedFields: fields.slice(0, 2),
        });
      }
    }

    switch (sortBy) {
      case 'newest':
        return matched.sort(
          (a, b) => b.item.year - a.item.year || b.item.numericRating - a.item.numericRating
        );
      case 'highest-rated':
        return matched.sort(
          (a, b) =>
            b.item.numericRating - a.item.numericRating ||
            b.relevanceScore - a.relevanceScore
        );
      case 'alphabetical':
        return matched.sort((a, b) =>
          tText(a.item.title, locale).localeCompare(tText(b.item.title, locale), locale)
        );
      case 'relevance':
      default:
        return matched.sort((a, b) => b.relevanceScore - a.relevanceScore);
    }
  }
}

export function parseSearchQueryParams(search: string): {
  filters: SearchFilterState;
  sortBy: SearchSortOption;
} {
  const params = new URLSearchParams(search);
  const query = params.get('q') ?? '';
  const typeParam = params.get('type');
  const contentType: SearchFilterState['contentType'] =
    typeParam === 'movie' || typeParam === 'series' ? typeParam : 'all';

  const genres = (params.get('genres') ?? '')
    .split(',')
    .map((g) => g.trim().toLowerCase())
    .filter((g): g is GenreId => (ALL_GENRES as string[]).includes(g));

  const country = params.get('country') || 'all';
  const language = params.get('lang') || 'all';

  const yNum = Number(params.get('year'));
  const yearExact: SearchFilterState['yearExact'] =
    Number.isFinite(yNum) && yNum > 1900 ? yNum : 'all';

  const yfNum = Number(params.get('yfrom'));
  const yearFrom = Number.isFinite(yfNum) && yfNum > 1900 ? yfNum : null;

  const ytNum = Number(params.get('yto'));
  const yearTo = Number.isFinite(ytNum) && ytNum > 1900 ? ytNum : null;

  const mrNum = Number(params.get('rating'));
  const minRating = Number.isFinite(mrNum) && mrNum > 0 ? mrNum : null;

  const ageRaw = params.get('age');
  const validTiers: NormalizedAgeTier[] = ['G', 'PG', 'PG13', 'R16', 'R18'];
  const ageTier: SearchFilterState['ageTier'] =
    ageRaw && validTiers.includes(ageRaw as NormalizedAgeTier)
      ? (ageRaw as NormalizedAgeTier)
      : 'all';

  const rtRaw = params.get('runtime');
  const runtime: SearchFilterState['runtime'] =
    rtRaw === 'short' || rtRaw === 'medium' || rtRaw === 'long' ? rtRaw : 'all';

  const sortRaw = params.get('sort');
  const sortBy: SearchSortOption =
    sortRaw === 'newest' || sortRaw === 'highest-rated' || sortRaw === 'alphabetical'
      ? sortRaw
      : 'relevance';

  return {
    filters: {
      ...DEFAULT_SEARCH_FILTERS,
      query,
      contentType,
      genres,
      country,
      language,
      yearExact,
      yearFrom,
      yearTo,
      minRating,
      ageTier,
      runtime,
    },
    sortBy,
  };
}

export function serializeSearchQueryParams(
  filters: SearchFilterState,
  sortBy: SearchSortOption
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
  if (sortBy !== 'relevance') params.set('sort', sortBy);

  const str = params.toString();
  return str ? `?${str}` : '';
}

export const catalogSearchService = new LocalCatalogSearchService();
