import React from 'react';
import { Star } from 'lucide-react';
import { GENRE_LABELS } from '../../i18n/translations';
import { Language, MediaItem, tText } from '../../types/streaming';
import { contentRatingService } from '../../features/content-rating/services/contentRatingService';
import { RatingSystemId } from '../../features/content-rating/models/contentRatingModel';

export type MovieCardVariant = 'standard' | 'series' | 'featured' | 'compact' | 'continue';

export const CARD_COPY: Record<
  Language,
  {
    watchOnline: string;
    addWatchlist: string;
    inWatchlist: string;
    details: string;
    film: string;
    series: string;
    seasonSingular: string;
    seasonsPlural: string;
    episodeShort: string;
    minutesShort: string;
    hoursShort: string;
    closePreview: string;
    tapHint: string;
  }
> = {
  fa: {
    watchOnline: 'پخش فیلم',
    addWatchlist: 'افزودن به لیست تماشا',
    inWatchlist: 'در لیست تماشا',
    details: 'جزئیات اثر',
    film: 'فیلم',
    series: 'سریال',
    seasonSingular: 'فصل',
    seasonsPlural: 'فصل',
    episodeShort: 'قسمت',
    minutesShort: 'دقیقه',
    hoursShort: 'ساعت',
    closePreview: 'بستن پیش‌نمایش',
    tapHint: 'لمس برای اطلاعات',
  },
  ar: {
    watchOnline: 'مشاهدة الآن',
    addWatchlist: 'أضف إلى قائمتي',
    inWatchlist: 'في قائمتي',
    details: 'تفاصيل العمل',
    film: 'فيلم',
    series: 'مسلسل',
    seasonSingular: 'موسم',
    seasonsPlural: 'مواسم',
    episodeShort: 'حلقة',
    minutesShort: 'د',
    hoursShort: 'س',
    closePreview: 'إغلاق المعاينة',
    tapHint: 'اضغط للتفاصيل',
  },
  en: {
    watchOnline: 'Watch Now',
    addWatchlist: 'Add to Watchlist',
    inWatchlist: 'In Watchlist',
    details: 'More Info',
    film: 'Movie',
    series: 'Series',
    seasonSingular: 'Season',
    seasonsPlural: 'Seasons',
    episodeShort: 'Ep',
    minutesShort: 'm',
    hoursShort: 'h',
    closePreview: 'Close preview',
    tapHint: 'Tap for info',
  },
};

export function formatCardDuration(minutes: number, language: Language): string | null {
  if (!Number.isFinite(minutes) || minutes <= 0) return null;
  const hrs = Math.floor(minutes / 60);
  const mins = Math.round(minutes % 60);
  const copy = CARD_COPY[language];
  if (language === 'fa') {
    if (hrs > 0 && mins > 0) return `${hrs} ${copy.hoursShort} ${mins} ${copy.minutesShort}`;
    if (hrs > 0) return `${hrs} ${copy.hoursShort}`;
    return `${mins} ${copy.minutesShort}`;
  }
  if (language === 'ar') {
    if (hrs > 0 && mins > 0) return `${hrs}${copy.hoursShort} ${mins}${copy.minutesShort}`;
    if (hrs > 0) return `${hrs}${copy.hoursShort}`;
    return `${mins}${copy.minutesShort}`;
  }
  if (hrs > 0 && mins > 0) return `${hrs}h ${mins}m`;
  if (hrs > 0) return `${hrs}h`;
  return `${mins}m`;
}

export function getSeriesCounts(item: MediaItem): { seasons: number; episodes: number } | null {
  if (item.type !== 'series' || !item.seasons || item.seasons.length === 0) return null;
  const seasons = item.seasons.length;
  const episodes = item.seasons.reduce((acc, s) => acc + (s.episodes?.length || 0), 0);
  return { seasons, episodes };
}

interface MovieCardMetadataProps {
  item: MediaItem;
  language: Language;
  ratingSystem?: RatingSystemId;
  variant: MovieCardVariant;
  layout?: 'portrait' | 'landscape';
  onOpenDetails: (item: MediaItem) => void;
}

export const MovieCardMetadata: React.FC<MovieCardMetadataProps> = React.memo(
  ({ item, language, ratingSystem = 'US', variant, layout = 'portrait', onOpenDetails }) => {
    const copy = CARD_COPY[language];
    const localizedTitle = tText(item.title, language);
    const localizedSynopsis = tText(item.synopsis, language) || tText(item.tagline, language);
    const resolvedAge = item.rating
      ? contentRatingService.resolveAgeRating(item.rating, ratingSystem)
      : null;

    const genresLimit = variant === 'compact' || layout === 'landscape' ? 2 : 3;
    const genresLine = (item.genres || [])
      .slice(0, genresLimit)
      .map((g) => GENRE_LABELS[g]?.[language])
      .filter(Boolean)
      .join(' · ');

    const seriesCounts = getSeriesCounts(item);
    const movieDuration =
      item.type === 'movie' ? formatCardDuration(item.durationMinutes, language) : null;
    const typeLabel = item.type === 'series' ? copy.series : copy.film;
    const hasImdb = Boolean(item.imdbScore && item.imdbScore.trim().length > 0);

    const seriesMeta = seriesCounts
      ? `${seriesCounts.seasons} ${
          seriesCounts.seasons === 1 ? copy.seasonSingular : copy.seasonsPlural
        }${seriesCounts.episodes > 0 ? ` · ${seriesCounts.episodes} ${copy.episodeShort}` : ''}`
      : null;

    const metaTokens: Array<{ key: string; node: React.ReactNode }> = [];
    if (hasImdb) {
      metaTokens.push({
        key: 'imdb',
        node: (
          <span className="inline-flex items-center gap-1 font-bold text-[#F5F7F5]">
            <Star className="h-2.5 w-2.5 fill-[#70E000] text-[#70E000]" aria-hidden="true" />
            {item.imdbScore}
          </span>
        ),
      });
    }
    if (item.year > 0) {
      metaTokens.push({ key: 'year', node: <span>{item.year}</span> });
    }
    if (movieDuration) {
      metaTokens.push({ key: 'dur', node: <span>{movieDuration}</span> });
    } else if (seriesMeta) {
      metaTokens.push({ key: 'ser', node: <span>{seriesMeta}</span> });
    }
    if (resolvedAge && layout === 'portrait' && variant !== 'compact') {
      metaTokens.push({
        key: 'age',
        node: <span className="text-[#70E000] font-semibold">{resolvedAge.code}</span>,
      });
    }

    return (
      <div className={layout === 'landscape' || variant === 'compact' ? 'space-y-1' : 'space-y-1.5'}>
        {/* Step 1: Unboxed Kicker + Crisp Title */}
        <div className="fenzo-card-reveal fenzo-card-reveal-1">
          <div className="mb-0.5 flex items-center gap-1.5 text-[10px] font-bold tracking-wide text-[#70E000]">
            <span>{typeLabel}</span>
            {item.quality && (
              <>
                <span aria-hidden="true" className="text-white/30">·</span>
                <span className="font-mono-tabular text-[#F5F7F5]/80">{item.quality}</span>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenDetails(item);
            }}
            className="text-start w-full cursor-pointer focus-visible:outline-none focus-visible:underline"
          >
            <h4
              className={`font-extrabold leading-snug text-[#F5F7F5] hover:text-[#70E000] transition-colors ${
                variant === 'featured'
                  ? 'text-sm sm:text-base line-clamp-2'
                  : 'text-xs sm:text-sm line-clamp-1'
              }`}
            >
              {localizedTitle}
            </h4>
          </button>
        </div>

        {/* Step 2: Clean Unboxed Typographic Metadata Line (Zero Pill Soup) */}
        {metaTokens.length > 0 && (
          <div className="fenzo-card-reveal fenzo-card-reveal-2 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] font-mono-tabular text-[#B6BCBE]">
            {metaTokens.map((token, idx) => (
              <React.Fragment key={token.key}>
                {idx > 0 && (
                  <span aria-hidden="true" className="text-white/30">
                    ·
                  </span>
                )}
                {token.node}
              </React.Fragment>
            ))}
          </div>
        )}

        {/* Step 3: Clean Unboxed Genres */}
        {genresLine && (
          <p className="fenzo-card-reveal fenzo-card-reveal-3 truncate text-[10.5px] font-medium text-[#92999A]">
            {genresLine}
          </p>
        )}

        {/* Step 4: Bounded Synopsis (Never Overflows Poster Bounds) */}
        {localizedSynopsis && layout !== 'landscape' && variant !== 'compact' && (
          <p className="fenzo-card-reveal fenzo-card-reveal-4 hidden sm:block text-[11px] text-[#C8CECE]/85 line-clamp-2 leading-relaxed">
            {localizedSynopsis}
          </p>
        )}
      </div>
    );
  }
);

MovieCardMetadata.displayName = 'MovieCardMetadata';
