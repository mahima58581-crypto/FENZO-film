import { CatalogMovie, CatalogImportResult, CatalogStats } from '../models/movieModel';
import { INITIAL_CATALOG } from '../data/initialCatalog';
import { validateCatalogBatch } from '../utils/catalogValidator';

const CATALOG_STORAGE_KEY = 'fenzo_catalog_records_v1';
const CATALOG_META_KEY = 'fenzo_catalog_meta_v1';

interface CatalogMeta {
  lastImportedAt: string | null;
}

function readStoredCatalog(): CatalogMovie[] {
  if (typeof window === 'undefined') return INITIAL_CATALOG;
  try {
    const raw = window.localStorage.getItem(CATALOG_STORAGE_KEY);
    if (!raw) return INITIAL_CATALOG;
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as CatalogMovie[];
    }
  } catch {
    // Fallback to initial
  }
  return INITIAL_CATALOG;
}

function writeStoredCatalog(movies: CatalogMovie[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CATALOG_STORAGE_KEY, JSON.stringify(movies));
  } catch {
    // Ignore quota errors
  }
}

function readStoredMeta(): CatalogMeta {
  if (typeof window === 'undefined') return { lastImportedAt: null };
  try {
    const raw = window.localStorage.getItem(CATALOG_META_KEY);
    if (!raw) return { lastImportedAt: null };
    const parsed = JSON.parse(raw);
    return { lastImportedAt: parsed.lastImportedAt || null };
  } catch {
    return { lastImportedAt: null };
  }
}

function writeStoredMeta(meta: CatalogMeta): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CATALOG_META_KEY, JSON.stringify(meta));
  } catch {
    // Ignore
  }
}

export interface CatalogSearchFilters {
  query?: string;
  genre?: string;
  contentType?: 'movie' | 'series';
  language?: string;
  country?: string;
  releaseYearMin?: number;
  releaseYearMax?: number;
}

export const catalogService = {
  getAllMovies(): CatalogMovie[] {
    return readStoredCatalog();
  },

  getMovieById(id: string): CatalogMovie | null {
    const movies = readStoredCatalog();
    return movies.find((m) => m.id === id) || null;
  },

  searchMovies(filters: CatalogSearchFilters): CatalogMovie[] {
    const movies = readStoredCatalog();
    return movies.filter((movie) => {
      if (filters.contentType && movie.contentType !== filters.contentType) {
        return false;
      }
      if (filters.genre && !movie.genres.includes(filters.genre as any)) {
        return false;
      }
      if (
        filters.language &&
        !movie.languages.some((l) => l.toLowerCase().includes(filters.language!.toLowerCase()))
      ) {
        return false;
      }
      if (
        filters.country &&
        !movie.countries.some((c) => c.toLowerCase().includes(filters.country!.toLowerCase()))
      ) {
        return false;
      }
      if (filters.releaseYearMin && movie.releaseYear < filters.releaseYearMin) {
        return false;
      }
      if (filters.releaseYearMax && movie.releaseYear > filters.releaseYearMax) {
        return false;
      }
      if (filters.query && filters.query.trim() !== '') {
        const q = filters.query.toLowerCase();
        const matchTitle =
          movie.title.en.toLowerCase().includes(q) ||
          movie.title.ar.toLowerCase().includes(q) ||
          (movie.title.fa && movie.title.fa.toLowerCase().includes(q)) ||
          movie.originalTitle.toLowerCase().includes(q);
        const matchTag = movie.tags.some((t) => t.toLowerCase().includes(q));
        const matchCast = movie.cast.some(
          (c) =>
            c.name.en.toLowerCase().includes(q) || c.name.ar.toLowerCase().includes(q)
        );
        const matchDirector = movie.directors.some(
          (d) => d.en.toLowerCase().includes(q) || d.ar.toLowerCase().includes(q)
        );
        if (!matchTitle && !matchTag && !matchCast && !matchDirector) {
          return false;
        }
      }
      return true;
    });
  },

  getCatalogStats(): CatalogStats {
    const movies = readStoredCatalog();
    const meta = readStoredMeta();
    const genresCount: Record<string, number> = {};
    const languagesCount: Record<string, number> = {};
    let totalSeries = 0;
    let verifiedCount = 0;

    for (const m of movies) {
      if (m.contentType === 'series') totalSeries += 1;
      if (m.metadataStatus === 'verified') verifiedCount += 1;
      for (const g of m.genres) {
        genresCount[g] = (genresCount[g] || 0) + 1;
      }
      for (const l of m.languages) {
        languagesCount[l] = (languagesCount[l] || 0) + 1;
      }
    }

    return {
      totalMovies: movies.filter((m) => m.contentType === 'movie').length,
      totalSeries,
      genresCount,
      languagesCount,
      verifiedCount,
      lastImportedAt: meta.lastImportedAt,
    };
  },

  importCatalog(rawRecords: unknown[]): CatalogImportResult {
    const existing = readStoredCatalog();
    const validationResult = validateCatalogBatch(rawRecords, existing);

    if (validationResult.importedCount > 0) {
      const validOnly = rawRecords.filter((r): r is CatalogMovie => {
        return Boolean(r && typeof r === 'object' && typeof (r as any).id === 'string');
      });
      const merged = [...existing, ...validOnly];
      writeStoredCatalog(merged);
      const nowIso = new Date().toISOString();
      writeStoredMeta({ lastImportedAt: nowIso });
    }

    return validationResult;
  },

  exportCatalogJson(): string {
    const movies = readStoredCatalog();
    return JSON.stringify(movies, null, 2);
  },

  resetCatalog(): void {
    writeStoredCatalog(INITIAL_CATALOG);
    writeStoredMeta({ lastImportedAt: null });
  },
};
