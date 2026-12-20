import { ScreenView } from '../../../types/streaming';

export interface ParsedFenzoRoute {
  screen: ScreenView;
  movieSlug: string | null;
  categorySlug?: string | null;
  watchPartyCode?: string | null;
  personSlug?: string | null;
}

const SCREEN_PATHS: Record<
  Exclude<ScreenView, 'home' | 'details' | 'cast-profile'>,
  string
> = {
  discovery: '/discovery',
  'release-calendar': '/release-calendar',
  movies: '/movies',
  series: '/series',
  categories: '/categories',
  clips: '/clips',
  subscription: '/subscription',
  search: '/search',
  watchlist: '/watchlist',
  history: '/history',
  profile: '/profile',
  settings: '/settings',
  'fenzo-ai': '/fenzo-ai',
  membership: '/membership',
  downloads: '/downloads',
  profiles: '/profiles',
  'watch-party': '/watch-party',
  soundtracks: '/soundtracks',
  'soundtrack-detail': '/soundtrack-detail',
  'cast-explorer': '/cast',
  academy: '/academy',
};

function safeDecodeSegment(raw: string): string {
  try {
    return decodeURIComponent(raw).trim();
  } catch {
    return raw.trim();
  }
}

export function parseFenzoRoute(pathname: string): ParsedFenzoRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';

  if (clean === '/movie') {
    return { screen: 'details', movieSlug: '', categorySlug: null };
  }

  if (clean.startsWith('/movie/')) {
    const rawSlug = clean.slice('/movie/'.length).split('/')[0] ?? '';
    const decoded = safeDecodeSegment(rawSlug);
    if (decoded) {
      return { screen: 'details', movieSlug: decoded, categorySlug: null };
    }
  }

  if (clean === '/cast') {
    return { screen: 'cast-explorer', movieSlug: null, categorySlug: null, personSlug: null };
  }

  if (clean.startsWith('/cast/')) {
    const rawPerson = clean.slice('/cast/'.length).split('/')[0] ?? '';
    const decoded = safeDecodeSegment(rawPerson).toLowerCase();
    if (decoded) {
      return {
        screen: 'cast-profile',
        movieSlug: null,
        categorySlug: null,
        personSlug: decoded,
      };
    }
    return { screen: 'cast-explorer', movieSlug: null, categorySlug: null, personSlug: null };
  }

  if (clean === '/watch-party') {
    return { screen: 'watch-party', movieSlug: null, categorySlug: null, watchPartyCode: null };
  }

  if (clean.startsWith('/watch-party/')) {
    const rawCode = clean.slice('/watch-party/'.length).split('/')[0] ?? '';
    const decoded = safeDecodeSegment(rawCode).toUpperCase();
    return {
      screen: 'watch-party',
      movieSlug: null,
      categorySlug: null,
      watchPartyCode: decoded || null,
    };
  }

  if (clean === '/categories') {
    return { screen: 'categories', movieSlug: null, categorySlug: null };
  }

  if (clean.startsWith('/categories/')) {
    const rawCat = clean.slice('/categories/'.length).split('/')[0] ?? '';
    const decoded = safeDecodeSegment(rawCat).toLowerCase();
    return {
      screen: 'categories',
      movieSlug: null,
      categorySlug: decoded || null,
    };
  }

  if (clean === '/explore') {
    return {
      screen: 'clips',
      movieSlug: null,
      categorySlug: null,
    };
  }

  for (const [screen, path] of Object.entries(SCREEN_PATHS)) {
    if (clean === path) {
      return {
        screen: screen as ScreenView,
        movieSlug: null,
        categorySlug: null,
      };
    }
  }

  return { screen: 'home', movieSlug: null, categorySlug: null };
}

export function buildFenzoPath(
  screen: ScreenView,
  movieSlug?: string | null,
  categorySlug?: string | null,
  personSlug?: string | null
): string {
  if (screen === 'home') return '/';
  if (screen === 'details') {
    const safeSlug = (movieSlug || '').trim();
    return safeSlug ? `/movie/${encodeURIComponent(safeSlug)}` : '/';
  }
  if (screen === 'cast-profile') {
    const safePerson = (personSlug || '').trim().toLowerCase();
    return safePerson ? `/cast/${encodeURIComponent(safePerson)}` : '/cast';
  }
  if (screen === 'categories' && categorySlug) {
    const safeCat = categorySlug.trim().toLowerCase();
    return safeCat ? `/categories/${encodeURIComponent(safeCat)}` : '/categories';
  }
  return SCREEN_PATHS[screen];
}
