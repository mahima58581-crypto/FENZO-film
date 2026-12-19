import { Language, MediaItem, tText, WatchProgress } from '../../../types/streaming';
import {
  RecommendationSectionsBundle,
  RecommendedMovieItem,
} from '../../recommendations/models/recommendationModel';
import {
  categoryDiscoveryService,
} from '../../categories/services/categoryDiscoveryService';
import { CategoryDefinition } from '../../categories/models/categoryModel';
import { RatingSystemId } from '../../content-rating/models/contentRatingModel';

export interface ContinueWatchingEntry {
  item: MediaItem;
  progress: WatchProgress;
  progressPercent: number;
  remainingMinutes: number;
  episodeLabel: string | null;
}

export interface BecauseYouWatchedModel {
  anchor: MediaItem;
  items: MediaItem[];
  reasonLabel: string | null;
}

export interface CuratedHomepageData {
  continueItems: ContinueWatchingEntry[];
  personalizedItems: RecommendedMovieItem[];
  fallbackDiscoveryItems: MediaItem[];
  trendingItems: MediaItem[];
  trendingMovies: MediaItem[];
  trendingSeries: MediaItem[];
  classicMovies: MediaItem[];
  newReleasesItems: MediaItem[];
  exclusiveItems: MediaItem[];
  popularMovies: MediaItem[];
  popularSeries: MediaItem[];
  becauseWatched: BecauseYouWatchedModel | null;
  genreCategories: CategoryDefinition[];
  topRatedItems: MediaItem[];
  hiddenGemsItems: MediaItem[];
  curatedCollections: CategoryDefinition[];
}

function parseScore(item: MediaItem): number {
  const n = Number.parseFloat(item.imdbScore || '0');
  return Number.isFinite(n) ? n : 0;
}

function getPopularityMetric(item: MediaItem): number {
  const base = parseScore(item) * 10;
  return (
    base +
    (item.trending ? 12 : 0) +
    (item.featured ? 8 : 0) +
    (item.awardWinning ? 5 : 0) +
    (item.recentlyAdded ? 4 : 0)
  );
}

export function buildContinueWatchingEntries(
  catalog: MediaItem[],
  progressMap: Record<string, WatchProgress>
): ContinueWatchingEntry[] {
  const entries: ContinueWatchingEntry[] = [];

  for (const item of catalog) {
    const progress = progressMap[item.id];
    if (!progress) continue;

    const progressPercent = Math.max(4, Math.min(98, Math.round(progress.progressPercent || 0)));
    const remainingSeconds = Math.max(
      0,
      (progress.durationSeconds || item.durationMinutes * 60) - (progress.positionSeconds || 0)
    );
    const remainingMinutes = Math.max(1, Math.round(remainingSeconds / 60));

    let episodeLabel: string | null = null;
    if (item.type === 'series' && item.seasons) {
      for (const season of item.seasons) {
        const ep = season.episodes.find((e) => e.id === progress.episodeId);
        if (ep) {
          episodeLabel = `S${season.seasonNumber} · E${ep.number}`;
          break;
        }
      }
      if (!episodeLabel && progress.seasonNumber) {
        episodeLabel = `S${progress.seasonNumber}`;
      }
    }

    entries.push({
      item,
      progress,
      progressPercent,
      remainingMinutes,
      episodeLabel,
    });
  }

  return entries.sort((a, b) => (b.progress.updatedAt || 0) - (a.progress.updatedAt || 0));
}

export function buildHomepageCuration(options: {
  catalog: MediaItem[];
  progressMap: Record<string, WatchProgress>;
  recommendationBundle: RecommendationSectionsBundle | null;
  ratingSystem: RatingSystemId;
  language: Language;
}): CuratedHomepageData {
  const { catalog, progressMap, recommendationBundle, ratingSystem, language } = options;

  // 1. Continue Watching
  const continueItems = buildContinueWatchingEntries(catalog, progressMap);

  // 2. Personalized / Curated Discovery
  const personalizedItems = recommendationBundle?.pickedForYou?.slice(0, 10) ?? [];
  const personalizedIds = new Set(personalizedItems.map((entry) => entry.movie.id));
  const fallbackDiscoveryItems = catalog
    .filter((item) => item.recommended || item.featured)
    .sort((a, b) => parseScore(b) - parseScore(a))
    .slice(0, 10);

  // 3. Trending Now (uses real catalog `trending` flags sorted by popularity/score)
  const allTrendingSorted = catalog
    .filter((item) => Boolean(item.trending))
    .sort((a, b) => getPopularityMetric(b) - getPopularityMetric(a));
  const trendingItems = allTrendingSorted.slice(0, 12);

  // 3b. Trending Movies & Trending Series
  const trendingMovies = catalog
    .filter((item) => item.type === 'movie' && Boolean(item.trending))
    .sort((a, b) => getPopularityMetric(b) - getPopularityMetric(a))
    .slice(0, 14);
  const trendingSeries = catalog
    .filter((item) => item.type === 'series' && Boolean(item.trending))
    .sort((a, b) => getPopularityMetric(b) - getPopularityMetric(a))
    .slice(0, 14);

  // 3c. Classic Movies (pre-2000 acclaimed feature films sorted by verified IMDb score)
  const classicMovies = catalog
    .filter((item) => item.type === 'movie' && item.year <= 1999)
    .sort((a, b) => parseScore(b) - parseScore(a))
    .slice(0, 14);

  // 4. New Releases (strictly items flagged `recentlyAdded` or released >= 2023; never labels old content new)
  const newReleasesItems = catalog
    .filter((item) => Boolean(item.recentlyAdded) || item.year >= 2023)
    .sort((a, b) => {
      if (b.year !== a.year) return b.year - a.year;
      return (b.recentlyAdded ? 1 : 0) - (a.recentlyAdded ? 1 : 0) || parseScore(b) - parseScore(a);
    })
    .slice(0, 14);
  const newReleaseIds = new Set(newReleasesItems.map((i) => i.id));

  // 5. FENZO Originals & Exclusives
  const exclusiveItems = catalog.filter((item) => Boolean(item.isExclusive));

  // 6. Popular Movies (minimize repetition of top Trending lead slots so rows stay distinct)
  const trendingLeadIds = new Set(trendingItems.slice(0, 4).map((i) => i.id));
  const allMoviesSorted = catalog
    .filter((item) => item.type === 'movie')
    .sort((a, b) => {
      const aLead = trendingLeadIds.has(a.id) ? 1 : 0;
      const bLead = trendingLeadIds.has(b.id) ? 1 : 0;
      if (aLead !== bLead) return aLead - bLead;
      return parseScore(b) - parseScore(a);
    });
  const popularMovies = allMoviesSorted.slice(0, 14);

  // 7. Popular Series
  const popularSeries = catalog
    .filter((item) => item.type === 'series')
    .sort((a, b) => getPopularityMetric(b) - getPopularityMetric(a))
    .slice(0, 14);

  // 8. Because You Watched (real recommendation bundle anchor OR direct watched history metadata match)
  let becauseWatched: BecauseYouWatchedModel | null = null;
  if (
    recommendationBundle?.becauseYouWatched?.anchorMovie &&
    recommendationBundle.becauseYouWatched.items.length > 0
  ) {
    const firstExplanation =
      recommendationBundle.becauseYouWatched.items[0]?.explanation?.primary;
    becauseWatched = {
      anchor: recommendationBundle.becauseYouWatched.anchorMovie,
      items: recommendationBundle.becauseYouWatched.items.map((entry) => entry.movie),
      reasonLabel: firstExplanation ? tText(firstExplanation, language) : null,
    };
  } else if (continueItems.length > 0) {
    const anchor = continueItems[0].item;
    const anchorGenres = new Set(anchor.genres);
    const matches = catalog
      .filter((candidate) => {
        if (candidate.id === anchor.id) return false;
        const sharedGenre = candidate.genres.some((g) => anchorGenres.has(g));
        const sameDirector =
          Boolean(anchor.director?.en) && candidate.director?.en === anchor.director?.en;
        return sharedGenre || sameDirector;
      })
      .sort((a, b) => {
        const aSameDir = anchor.director?.en && a.director?.en === anchor.director?.en ? 4 : 0;
        const bSameDir = anchor.director?.en && b.director?.en === anchor.director?.en ? 4 : 0;
        const aOverlap = a.genres.filter((g) => anchorGenres.has(g)).length + aSameDir;
        const bOverlap = b.genres.filter((g) => anchorGenres.has(g)).length + bSameDir;
        if (bOverlap !== aOverlap) return bOverlap - aOverlap;
        return parseScore(b) - parseScore(a);
      })
      .slice(0, 10);

    if (matches.length > 0) {
      becauseWatched = {
        anchor,
        items: matches,
        reasonLabel: null,
      };
    }
  }

  // 9. Genre Worlds (16 unique genres with non-repeating artwork and real counts)
  const genreCategories = categoryDiscoveryService.getGenreCategories(catalog, ratingSystem);

  // 10. Top Rated (strictly sorted by verified IMDb score; excludes empty scores)
  const topRatedItems = catalog
    .filter((item) => parseScore(item) > 0)
    .sort((a, b) => parseScore(b) - parseScore(a))
    .slice(0, 14);

  // 11. Hidden Gems (uses real categoryDiscoveryService hidden-gems predicate, preferring non-trending/non-lead)
  const curatedCollections = categoryDiscoveryService.getCuratedCollections(catalog, ratingSystem);
  const hiddenGemsCollection = curatedCollections.find((c) => c.id === 'hidden-gems');
  const hiddenGemsPool =
    hiddenGemsCollection && hiddenGemsCollection.items.length > 0
      ? hiddenGemsCollection.items
      : catalog.filter(
          (item) =>
            parseScore(item) >= 7.7 && !item.trending && !item.featured && !newReleaseIds.has(item.id)
        );
  const hiddenGemsItems = [...hiddenGemsPool]
    .sort((a, b) => {
      const aOverlap = personalizedIds.has(a.id) ? 1 : 0;
      const bOverlap = personalizedIds.has(b.id) ? 1 : 0;
      if (aOverlap !== bOverlap) return aOverlap - bOverlap;
      return parseScore(b) - parseScore(a);
    })
    .slice(0, 10);

  return {
    continueItems,
    personalizedItems,
    fallbackDiscoveryItems,
    trendingItems,
    trendingMovies,
    trendingSeries,
    classicMovies,
    newReleasesItems,
    exclusiveItems,
    popularMovies,
    popularSeries,
    becauseWatched,
    genreCategories,
    topRatedItems,
    hiddenGemsItems,
    curatedCollections,
  };
}
