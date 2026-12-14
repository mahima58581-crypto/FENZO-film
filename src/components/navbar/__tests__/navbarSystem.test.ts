import { CATALOG } from '../../../data/catalog';
import { categoryDiscoveryService } from '../../../features/categories/services/categoryDiscoveryService';
import { catalogSearchService } from '../../../features/search/services/searchService';
import {
  COLLECTIONS_MEGA_MENU_ITEMS,
  MOVIE_MEGA_MENU_GENRES,
  NAVBAR_COPY,
  PRIMARY_NAV_LINKS,
  SERIES_MEGA_MENU_SHELVES,
} from '../navConfig';

export function runNavbarSystemTests() {
  // 1. Verify primary links exist in exact Persian order
  const expectedFaLabels = [
    'خانه',
    'فیلم‌ها',
    'سریال‌ها',
    'مجموعه‌ها',
  ];
  const actualFaLabels = PRIMARY_NAV_LINKS.map((l) => l.label.fa);
  if (JSON.stringify(actualFaLabels) !== JSON.stringify(expectedFaLabels)) {
    throw new Error(
      `Primary nav links mismatch. Expected ${expectedFaLabels.join(', ')}, got ${actualFaLabels.join(', ')}`
    );
  }

  // 2. Verify all categorySlug links & mega menu items resolve cleanly in categoryDiscoveryService
  for (const link of PRIMARY_NAV_LINKS) {
    if (link.categorySlug) {
      const resolved = categoryDiscoveryService.resolveCategoryBySlug(
        link.categorySlug,
        CATALOG,
        'US'
      );
      if (!resolved || resolved.count === 0) {
        throw new Error(`Nav link slug "${link.categorySlug}" resolved empty`);
      }
    }
  }

  for (const genreEntry of MOVIE_MEGA_MENU_GENRES) {
    const resolved = categoryDiscoveryService.resolveCategoryBySlug(
      genreEntry.routeSlug,
      CATALOG,
      'US'
    );
    if (!resolved) {
      throw new Error(`Movie Mega Menu genre slug "${genreEntry.routeSlug}" did not resolve`);
    }
  }

  for (const col of COLLECTIONS_MEGA_MENU_ITEMS) {
    const resolved = categoryDiscoveryService.resolveCategoryBySlug(col.slug, CATALOG, 'US');
    if (!resolved || resolved.count === 0) {
      throw new Error(`Collection Mega Menu slug "${col.slug}" resolved empty`);
    }
  }

  for (const shelf of SERIES_MEGA_MENU_SHELVES) {
    if (shelf.categorySlug) {
      const resolved = categoryDiscoveryService.resolveCategoryBySlug(
        shelf.categorySlug,
        CATALOG,
        'US'
      );
      if (!resolved || resolved.count === 0) {
        throw new Error(`Series shelf slug "${shelf.categorySlug}" resolved empty`);
      }
    }
  }

  // 3. Verify live search suggestions resolve title, director, and cast
  const enriched = catalogSearchService.enrichForSearch(CATALOG, 'US');
  const titleHits = catalogSearchService.getLiveSuggestions(enriched, 'Dune', 'fa', 6);
  const directorHits = catalogSearchService.getLiveSuggestions(enriched, 'اصغر فرهادی', 'fa', 6);
  const castHits = catalogSearchService.getLiveSuggestions(enriched, 'Bryan Cranston', 'fa', 6);

  if (titleHits.length === 0) throw new Error('Expected live title suggestion hits for Dune');
  if (directorHits.length === 0) throw new Error('Expected live director suggestion hits');
  if (castHits.length === 0) throw new Error('Expected live cast suggestion hits');

  // 4. Verify copy completeness across fa/ar/en
  for (const lang of ['fa', 'ar', 'en'] as const) {
    if (!NAVBAR_COPY[lang].upgradeCta || !NAVBAR_COPY[lang].myProfile) {
      throw new Error(`Incomplete navbar localization for ${lang}`);
    }
  }

  console.log('Navbar system tests passed successfully.');
}

if (typeof window === 'undefined' && typeof process !== 'undefined' && process.argv[1]?.includes('navbarSystem.test')) {
  runNavbarSystemTests();
}
