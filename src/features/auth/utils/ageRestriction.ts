import { MediaItem } from '../../../types/streaming';
import { RAW_RATING_TO_TIER } from '../../content-rating/data/ratingSystems';

/**
 * Canonical age-restriction predicate shared by BOTH the Express backend API
 * (/api/catalog, /api/catalog/:id) and the React frontend (Home, Search,
 * Categories, Smart Discovery, and direct URL guards).
 *
 * Viewers under 18 are restricted from:
 * - Adult/mature ratings (R, TV-MA, NC-17, 18, +18, R18)
 * - Uncensored/adult content or unknown ratings flagged adult
 * - Horror genre titles
 */
export function isMediaRestrictedForMinor(
  media: Pick<MediaItem, 'rating' | 'genres'>
): boolean {
  const raw = (media.rating || '').trim().toUpperCase();
  const tier = raw ? RAW_RATING_TO_TIER[raw] : undefined;

  if (tier === 'R18') return true;
  if (raw === 'NC-17' || raw === '18+' || raw === '+18' || raw === 'R18' || raw === 'TV-MA' || raw === 'R') {
    return true;
  }

  if (Array.isArray(media.genres) && media.genres.includes('horror')) {
    return true;
  }

  return false;
}

export function filterCatalogForViewer(
  catalog: MediaItem[],
  isRestrictedMinor: boolean
): MediaItem[] {
  if (!isRestrictedMinor) return catalog;
  return catalog.filter((item) => !isMediaRestrictedForMinor(item));
}
