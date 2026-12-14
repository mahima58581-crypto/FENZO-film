import { Language, tText } from '../../../types/streaming';
import { ReleaseFilterState, ReleaseRecord } from '../models/releaseModel';
import { parseIsoDateParts } from './timezoneUtils';

export const DEFAULT_RELEASE_FILTERS: ReleaseFilterState = {
  query: '',
  contentType: 'all',
  releaseType: 'all',
  status: 'all',
  genre: 'all',
  country: 'all',
  month: 'all',
  year: 'all',
  followedOnly: false,
};

export function extractReleaseFilterOptions(releases: ReleaseRecord[]): {
  genres: string[];
  countries: string[];
  years: number[];
} {
  const genreSet = new Set<string>();
  const countrySet = new Set<string>();
  const yearSet = new Set<number>();

  for (const r of releases) {
    for (const g of r.genres) genreSet.add(g);
    if (r.country) countrySet.add(r.country);
    const parts = parseIsoDateParts(r.releaseDate);
    if (parts) {
      yearSet.add(parts.year);
    } else if (r.releaseYear) {
      yearSet.add(r.releaseYear);
    }
  }

  return {
    genres: Array.from(genreSet).sort(),
    countries: Array.from(countrySet).sort(),
    years: Array.from(yearSet).sort((a, b) => b - a),
  };
}

export function filterAndSearchReleases(
  releases: ReleaseRecord[],
  filters: ReleaseFilterState,
  followedIds: Set<string> = new Set(),
  language: Language = 'en'
): ReleaseRecord[] {
  const q = filters.query.trim().toLowerCase();

  return releases.filter((item) => {
    if (filters.contentType !== 'all' && item.contentType !== filters.contentType) {
      return false;
    }
    if (filters.releaseType !== 'all' && item.releaseType !== filters.releaseType) {
      return false;
    }
    if (filters.status !== 'all' && item.status !== filters.status) {
      return false;
    }
    if (filters.genre !== 'all' && !item.genres.includes(filters.genre)) {
      return false;
    }
    if (filters.country !== 'all' && item.country !== filters.country) {
      return false;
    }
    if (filters.followedOnly && !followedIds.has(item.contentId)) {
      return false;
    }

    const parts = parseIsoDateParts(item.releaseDate);
    if (filters.month !== 'all') {
      if (!parts || parts.month !== filters.month) {
        return false;
      }
    }
    if (filters.year !== 'all') {
      const effectiveYear = parts?.year ?? item.releaseYear;
      if (effectiveYear !== filters.year) {
        return false;
      }
    }

    if (q) {
      const titleEn = item.localizedTitle.en.toLowerCase();
      const titleLocal = tText(item.localizedTitle, language).toLowerCase();
      const origTitle = item.title.toLowerCase();
      const epTitle =
        typeof item.episodeTitle === 'string'
          ? item.episodeTitle.toLowerCase()
          : item.episodeTitle
          ? `${item.episodeTitle.en} ${item.episodeTitle.ar} ${item.episodeTitle.fa ?? ''}`.toLowerCase()
          : '';

      if (
        !titleEn.includes(q) &&
        !titleLocal.includes(q) &&
        !origTitle.includes(q) &&
        !epTitle.includes(q)
      ) {
        return false;
      }
    }

    return true;
  });
}
