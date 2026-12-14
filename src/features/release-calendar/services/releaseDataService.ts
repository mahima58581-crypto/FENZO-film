import { CATALOG } from '../../../data/catalog';
import { Language, MediaItem } from '../../../types/streaming';
import { MOVIE_METADATA_INDEX } from '../../smart-discovery/data/movieMetadata';
import {
  ReleaseCalendarServiceInterface,
  ReleaseFilterState,
  ReleaseRecord,
  ReleaseStatus,
} from '../models/releaseModel';
import { filterAndSearchReleases } from '../utils/releaseFilterUtils';
import {
  parseIsoDateParts,
  toLocalDateKey,
  zonedDateTimeToUtcMs,
} from '../utils/timezoneUtils';

export const RELEASE_SCHEDULE_STORAGE_KEY = 'fenzo_release_schedule_v1';

function readStoredVerifiedSchedules(): ReleaseRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(RELEASE_SCHEDULE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ReleaseRecord[]) : [];
  } catch {
    return [];
  }
}

export function resolveEffectiveReleaseStatus(
  record: ReleaseRecord,
  nowMs: number = Date.now()
): ReleaseStatus {
  if (record.status === 'cancelled' || record.status === 'delayed') {
    return record.status;
  }
  if (!record.releaseDate) {
    return record.status === 'released' ? 'released' : 'unknown';
  }
  const todayKey = toLocalDateKey(new Date(nowMs));
  if (record.releaseTime && record.timezone) {
    const utcMs = zonedDateTimeToUtcMs(record.releaseDate, record.releaseTime, record.timezone);
    if (utcMs !== null) {
      if (utcMs <= nowMs) return 'released';
      if (record.releaseDate === todayKey) return 'today';
      return 'upcoming';
    }
  }
  if (record.releaseDate === todayKey) return 'today';
  if (record.releaseDate < todayKey) return 'released';
  return 'upcoming';
}

export function buildCatalogReleaseRecords(
  catalog: MediaItem[],
  nowMs: number = Date.now()
): ReleaseRecord[] {
  const currentYear = new Date(nowMs).getFullYear();
  const records: ReleaseRecord[] = [];

  for (const item of catalog) {
    const meta = MOVIE_METADATA_INDEX[item.id];
    const primaryCountry = meta?.countries?.[0] ?? null;

    if (item.type === 'movie') {
      const status: ReleaseStatus =
        item.year <= currentYear ? 'released' : 'unknown';

      records.push({
        id: `catalog-movie-${item.id}`,
        contentId: item.id,
        contentType: 'movie',
        releaseType: 'digital',
        title: item.originalTitle || item.title.en,
        localizedTitle: item.title,
        poster: item.poster || null,
        backdrop: item.backdrop || null,
        releaseDate: null, // Never fabricate YYYY-MM-DD when catalog only provides release year
        releaseTime: null,
        timezone: null,
        releaseYear: item.year || null,
        status,
        seasonNumber: null,
        episodeNumber: null,
        episodeTitle: null,
        episodeScheduleType: 'unknown',
        genres: item.genres,
        country: primaryCountry,
        source: 'FENZO Catalog',
        verified: true,
        isEstimated: false,
        theatricalDate: null,
        digitalDate: null,
        platformAvailability: 'FENZO Streaming',
        delayNote: null,
        synopsis: item.synopsis,
        rawAgeRating: item.rating || null,
        sourceMedia: item,
      });
      continue;
    }

    if (item.type === 'series') {
      if (!item.seasons || item.seasons.length === 0) {
        records.push({
          id: `catalog-series-${item.id}`,
          contentId: item.id,
          contentType: 'series',
          releaseType: 'season',
          title: item.originalTitle || item.title.en,
          localizedTitle: item.title,
          poster: item.poster || null,
          backdrop: item.backdrop || null,
          releaseDate: null,
          releaseTime: null,
          timezone: null,
          releaseYear: item.year || null,
          status: item.year <= currentYear ? 'released' : 'unknown',
          seasonNumber: null,
          episodeNumber: null,
          episodeTitle: null,
          episodeScheduleType: 'unknown',
          genres: item.genres,
          country: primaryCountry,
          source: 'FENZO Catalog',
          verified: true,
          isEstimated: false,
          platformAvailability: 'FENZO Streaming',
          delayNote: null,
          synopsis: item.synopsis,
          rawAgeRating: item.rating || null,
          sourceMedia: item,
        });
        continue;
      }

      for (const season of item.seasons) {
        for (const ep of season.episodes) {
          const epYear = season.year || item.year || null;
          records.push({
            id: `catalog-ep-${item.id}-s${season.seasonNumber}-e${ep.number}`,
            contentId: item.id,
            contentType: 'series',
            releaseType: 'episode',
            title: item.originalTitle || item.title.en,
            localizedTitle: item.title,
            poster: item.poster || null,
            backdrop: ep.thumbnail || item.backdrop || null,
            releaseDate: null, // Never fabricate exact air dates or weekly cadence
            releaseTime: null,
            timezone: null,
            releaseYear: epYear,
            status: epYear && epYear <= currentYear ? 'released' : 'unknown',
            seasonNumber: season.seasonNumber,
            episodeNumber: ep.number,
            episodeTitle: ep.title,
            episodeScheduleType: 'unknown', // Explicitly unknown unless published by verified schedule feed
            genres: item.genres,
            country: primaryCountry,
            source: 'FENZO Catalog',
            verified: true,
            isEstimated: false,
            platformAvailability: 'FENZO Streaming',
            delayNote: null,
            synopsis: ep.description || item.synopsis,
            rawAgeRating: item.rating || null,
            sourceMedia: item,
          });
        }
      }
    }
  }

  return records;
}

function getSortTimestamp(r: ReleaseRecord): number {
  const parts = parseIsoDateParts(r.releaseDate);
  if (parts) {
    if (r.releaseTime && r.timezone) {
      const ms = zonedDateTimeToUtcMs(r.releaseDate!, r.releaseTime, r.timezone);
      if (ms !== null) return ms;
    }
    return Date.UTC(parts.year, parts.month - 1, parts.day, 12, 0, 0);
  }
  if (r.releaseYear) {
    return Date.UTC(r.releaseYear, 0, 1, 12, 0, 0);
  }
  return Number.MAX_SAFE_INTEGER;
}

export function sortReleasesChronologically(releases: ReleaseRecord[]): ReleaseRecord[] {
  const priorityWeight: Record<ReleaseStatus, number> = {
    today: 0,
    upcoming: 1,
    delayed: 2,
    unknown: 3,
    released: 4,
    cancelled: 5,
  };

  return [...releases].sort((a, b) => {
    const wa = priorityWeight[a.status];
    const wb = priorityWeight[b.status];
    if (wa !== wb) return wa - wb;

    const ta = getSortTimestamp(a);
    const tb = getSortTimestamp(b);
    if (a.status === 'released') {
      if (tb !== ta) return tb - ta;
    } else if (ta !== tb) {
      return ta - tb;
    }
    return a.title.localeCompare(b.title);
  });
}

export function splitUpcomingAndArchiveReleases(releases: ReleaseRecord[]): {
  upcomingQueue: ReleaseRecord[];
  catalogArchive: ReleaseRecord[];
} {
  const upcomingQueue: ReleaseRecord[] = [];
  const catalogArchive: ReleaseRecord[] = [];

  for (const r of releases) {
    if (
      r.status === 'upcoming' ||
      r.status === 'today' ||
      r.status === 'delayed' ||
      r.status === 'cancelled' ||
      r.status === 'unknown'
    ) {
      upcomingQueue.push(r);
    } else {
      catalogArchive.push(r);
    }
  }

  return {
    upcomingQueue: sortReleasesChronologically(upcomingQueue),
    catalogArchive: sortReleasesChronologically(catalogArchive),
  };
}

export class LocalReleaseCalendarService implements ReleaseCalendarServiceInterface {
  private readonly catalog: MediaItem[];
  private readonly externalSchedules: ReleaseRecord[] | null;

  constructor(options?: {
    catalog?: MediaItem[];
    externalSchedules?: ReleaseRecord[];
  }) {
    this.catalog = options?.catalog ?? CATALOG;
    this.externalSchedules = options?.externalSchedules ?? null;
  }

  async getAllReleases(nowMs: number = Date.now()): Promise<ReleaseRecord[]> {
    const external = this.externalSchedules ?? readStoredVerifiedSchedules();
    const base = buildCatalogReleaseRecords(this.catalog, nowMs);

    // Deduplicate by release id (explicit verified schedules override catalog baseline if id matches)
    const map = new Map<string, ReleaseRecord>();
    for (const r of base) {
      map.set(r.id, r);
    }

    const catalogById = new Map<string, MediaItem>(this.catalog.map((m) => [m.id, m]));
    for (const ext of external) {
      const linkedMedia = ext.sourceMedia ?? catalogById.get(ext.contentId);
      const effectiveStatus = resolveEffectiveReleaseStatus(ext, nowMs);
      map.set(ext.id, {
        ...ext,
        status: effectiveStatus,
        sourceMedia: linkedMedia,
      });
    }

    return sortReleasesChronologically(Array.from(map.values()));
  }

  async searchReleases(
    query: string,
    language: Language = 'en'
  ): Promise<ReleaseRecord[]> {
    const all = await this.getAllReleases();
    return filterAndSearchReleases(
      all,
      {
        query,
        contentType: 'all',
        releaseType: 'all',
        status: 'all',
        genre: 'all',
        country: 'all',
        month: 'all',
        year: 'all',
        followedOnly: false,
      },
      new Set(),
      language
    );
  }

  async filterReleases(
    filters: ReleaseFilterState,
    followedIds: Set<string> = new Set(),
    language: Language = 'en'
  ): Promise<ReleaseRecord[]> {
    const all = await this.getAllReleases();
    return filterAndSearchReleases(all, filters, followedIds, language);
  }

  async getFeaturedUpcomingRelease(nowMs: number = Date.now()): Promise<ReleaseRecord | null> {
    const all = await this.getAllReleases(nowMs);
    const candidates = all.filter(
      (r) =>
        (r.status === 'today' || r.status === 'upcoming') &&
        Boolean(r.releaseDate)
    );
    if (candidates.length === 0) return null;
    const sorted = sortReleasesChronologically(candidates);
    return sorted[0] ?? null;
  }

  async getMoviePremieres(nowMs: number = Date.now()): Promise<ReleaseRecord[]> {
    const all = await this.getAllReleases(nowMs);
    return all.filter((r) => r.contentType === 'movie');
  }

  async getSeriesReleases(nowMs: number = Date.now()): Promise<ReleaseRecord[]> {
    const all = await this.getAllReleases(nowMs);
    return all.filter((r) => r.contentType === 'series');
  }
}

export const releaseDataService = new LocalReleaseCalendarService();
