import React, { useMemo } from 'react';
import { Language, MediaItem } from '../../../types/streaming';
import { ExpandableMovieCard } from '../../../components/MovieCard';
import { InfiniteCinematicCarousel } from '../../../components/InfiniteCarousel';
import { RatingSystemId } from '../../content-rating/models/contentRatingModel';
import { RecommendationSectionsBundle } from '../../recommendations/models/recommendationModel';
import { EnrichedDiscoveryItem } from '../models/categoryModel';
import { COLLECTIONS_EDITORIAL_COPY } from '../utils/collectionsArtDirection';

interface CuratedContentRowsProps {
  language: Language;
  items: EnrichedDiscoveryItem[];
  watchlist: string[];
  ratingSystem: RatingSystemId;
  recommendationBundle?: RecommendationSectionsBundle | null;
  onOpenDetails: (item: MediaItem) => void;
  onPlay: (item: MediaItem) => void;
  onToggleWatchlist: (id: string) => void;
}

interface ShelfConfig {
  id: string;
  title: string;
  subtitle: string;
  items: EnrichedDiscoveryItem[];
}

export const CuratedContentRows: React.FC<CuratedContentRowsProps> = ({
  language,
  items,
  watchlist,
  ratingSystem,
  recommendationBundle = null,
  onOpenDetails,
  onPlay,
  onToggleWatchlist,
}) => {
  const copy = COLLECTIONS_EDITORIAL_COPY[language];
  const rowsCopy = copy.rows;

  const shelves = useMemo<ShelfConfig[]>(() => {
    const byImdb = (a: EnrichedDiscoveryItem, b: EnrichedDiscoveryItem) =>
      b.numericRating - a.numericRating;

    // 1. Hidden Gems: High rating + non-mainstream / indie / festival tags or non-featured status
    const hiddenGems = [...items]
      .filter(
        (i) =>
          i.numericRating >= 7.6 &&
          (!i.featured ||
            i.tags.some((t) =>
              ['hidden-gem', 'indie', 'arthouse', 'festival', 'underrated'].includes(
                t.toLowerCase()
              )
            ))
      )
      .sort((a, b) => b.numericRating - a.numericRating || a.popularityScore - b.popularityScore)
      .slice(0, 12);

    // 2. Critics' Favorites: Highest IMDb + award / masterpiece / classic tags
    const criticsFavorites = [...items]
      .filter(
        (i) =>
          i.numericRating >= 8.2 ||
          i.tags.some((t) =>
            ['award-winner', 'oscar', 'masterpiece', 'critics-choice', 'palme-dor'].includes(
              t.toLowerCase()
            )
          )
      )
      .sort(byImdb)
      .slice(0, 12);

    // 3. Most Popular
    const mostPopular = [...items]
      .sort((a, b) => b.popularityScore - a.popularityScore || b.numericRating - a.numericRating)
      .slice(0, 12);

    // 4. Recently Added
    const recentlyAdded = [...items]
      .sort((a, b) => {
        const aRecent = a.recentlyAdded ? 1 : 0;
        const bRecent = b.recentlyAdded ? 1 : 0;
        if (aRecent !== bRecent) return bRecent - aRecent;
        if (b.year !== a.year) return b.year - a.year;
        return b.numericRating - a.numericRating;
      })
      .slice(0, 12);

    // 5. Mind-Bending Cinema
    const mindBending = [...items]
      .filter(
        (i) =>
          i.genres.includes('sci-fi') ||
          i.genres.includes('mystery') ||
          (i.genres.includes('thriller') && i.numericRating >= 7.8)
      )
      .sort(byImdb)
      .slice(0, 12);

    // 6. Legendary Series
    const legendarySeries = [...items]
      .filter((i) => i.type === 'series')
      .sort(byImdb)
      .slice(0, 12);

    // 7. FENZO Recommendations (using real RecommendationSectionsBundle when present, else featured + high-affinity catalog picks)
    const recIds = new Set<string>();
    const recFromBundle: EnrichedDiscoveryItem[] = [];
    const bundlePools = [
      ...(recommendationBundle?.pickedForYou ?? []),
      ...(recommendationBundle?.basedOnFavoriteGenres?.items ?? []),
      ...(recommendationBundle?.discoverSomethingNew ?? []),
    ];
    for (const entry of bundlePools) {
      if (recIds.has(entry.movie.id)) continue;
      const match = items.find((item) => item.id === entry.movie.id);
      if (match) {
        recIds.add(match.id);
        recFromBundle.push(match);
      }
      if (recFromBundle.length >= 12) break;
    }

    const recommendedItems =
      recFromBundle.length >= 4
        ? recFromBundle
        : [...items]
            .filter((i) => i.featured || i.isExclusive || i.numericRating >= 8.0)
            .sort((a, b) => {
              const aBoost = (a.isExclusive ? 2 : 0) + (a.featured ? 1 : 0);
              const bBoost = (b.isExclusive ? 2 : 0) + (b.featured ? 1 : 0);
              if (aBoost !== bBoost) return bBoost - aBoost;
              return b.numericRating - a.numericRating;
            })
            .slice(0, 12);

    const candidateShelves: ShelfConfig[] = [
      {
        id: 'fenzo-row-recommended',
        title: rowsCopy.recommendedTitle,
        subtitle: rowsCopy.recommendedSubtitle,
        items: recommendedItems,
      },
      {
        id: 'fenzo-row-critics',
        title: rowsCopy.criticsTitle,
        subtitle: rowsCopy.criticsSubtitle,
        items: criticsFavorites,
      },
      {
        id: 'fenzo-row-hidden-gems',
        title: rowsCopy.hiddenGemsTitle,
        subtitle: rowsCopy.hiddenGemsSubtitle,
        items: hiddenGems,
      },
      {
        id: 'fenzo-row-mind-bending',
        title: rowsCopy.mindBendingTitle,
        subtitle: rowsCopy.mindBendingSubtitle,
        items: mindBending,
      },
      {
        id: 'fenzo-row-popular',
        title: rowsCopy.popularTitle,
        subtitle: rowsCopy.popularSubtitle,
        items: mostPopular,
      },
      {
        id: 'fenzo-row-legendary-series',
        title: rowsCopy.legendarySeriesTitle,
        subtitle: rowsCopy.legendarySeriesSubtitle,
        items: legendarySeries,
      },
      {
        id: 'fenzo-row-recent',
        title: rowsCopy.recentTitle,
        subtitle: rowsCopy.recentSubtitle,
        items: recentlyAdded,
      },
    ];

    return candidateShelves.filter((shelf) => shelf.items.length >= 2);
  }, [items, recommendationBundle, rowsCopy]);

  if (shelves.length === 0) return null;

  return (
    <div className="space-y-12 pt-4 border-t border-[#111412]/[0.08] dark:border-white/[0.08]">
      <div className="flex items-center gap-2 text-xs font-bold text-[#2D6200] dark:text-[#70E000]">
        <span className="font-mono-tabular">03</span>
        <span aria-hidden="true" className="h-px w-5 bg-[#70E000]/50" />
        <span>{copy.rowsHeadingKicker}</span>
      </div>

      {shelves.map((shelf) => (
        <div key={shelf.id} className="space-y-1.5">
          <p className="text-xs sm:text-sm text-[#555E58] dark:text-[#92999A]">{shelf.subtitle}</p>
          <InfiniteCinematicCarousel
            id={shelf.id}
            title={shelf.title}
            items={shelf.items}
            language={language}
            visibleCards={{ base: 2.08, sm: 3.1, md: 4, lg: 5, xl: 5 }}
            speed={1}
            headerContainerClassName="px-0"
            trackPaddingClassName="px-0"
            getItemKey={(item) => `${shelf.id}-${item.id}`}
            onItemActivate={onOpenDetails}
            renderItem={(item) => (
              <ExpandableMovieCard
                item={item}
                language={language}
                ratingSystem={ratingSystem}
                variant={item.type === 'series' ? 'series' : 'standard'}
                fluid
                isInWatchlist={watchlist.includes(item.id)}
                onOpenDetails={onOpenDetails}
                onPlay={onPlay}
                onToggleWatchlist={onToggleWatchlist}
              />
            )}
          />
        </div>
      ))}
    </div>
  );
};
