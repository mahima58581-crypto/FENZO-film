import { CATALOG } from '../../../data/catalog';
import { FENZO_CLIPS } from '../../../data/clips';
import { Language, MediaItem } from '../../../types/streaming';
import { castService } from '../../cast/services/castService';
import { contentRatingService } from '../../content-rating/services/contentRatingService';
import { RatingSystemId } from '../../content-rating/models/contentRatingModel';
import { resolvePlaybackManifest } from '../../player/data/testVideo';
import { ratingsReviewsService } from '../../ratings-reviews/services/ratingsReviewsService';
import { normalizeCatalogToRichMovies } from '../../recommendations/utils/metadataNormalizer';
import {
  MovieDetailFetchResult,
  MovieDetailRecord,
  MovieDetailServiceInterface,
  MovieTechnicalDetails,
} from '../models/movieDetailModel';

function toSlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function findMediaByIdOrSlug(idOrSlug: string, catalog: MediaItem[]): MediaItem | null {
  const normalized = idOrSlug.trim().toLowerCase();
  if (!normalized) return null;

  const exactId = catalog.find((item) => item.id.toLowerCase() === normalized);
  if (exactId) return exactId;

  const bySlug = catalog.find(
    (item) =>
      toSlug(item.id) === normalized ||
      toSlug(item.originalTitle) === normalized ||
      toSlug(item.title.en) === normalized
  );
  return bySlug ?? null;
}

function resolveVerifiedTrailerUrl(mediaId: string): string | null {
  const trailerClip = FENZO_CLIPS.find(
    (c) =>
      c.mediaId === mediaId &&
      c.clipKind === 'trailer' &&
      !c.isDemoContent &&
      typeof c.videoUrl === 'string' &&
      c.videoUrl.trim().length > 0
  );
  return trailerClip ? trailerClip.videoUrl.trim() : null;
}

function buildConfirmedTechnicalDetails(
  media: MediaItem,
  language: Language
): MovieTechnicalDetails | null {
  const manifest = resolvePlaybackManifest({ media, isTrailer: false });
  if (!manifest.sourceUrl) {
    return null;
  }

  const resolutions = Array.from(
    new Set(
      manifest.qualities
        .filter((q) => q.available && !q.isAuto)
        .map((q) => `${q.resolution} (${q.label})`)
    )
  );

  const audioFormats = Array.from(
    new Set(
      manifest.audioTracks
        .filter((t) => t.available && t.channelNote)
        .map((t) => `${t.label[language] || t.label.en}`)
    )
  );

  const audioLanguages = Array.from(
    new Set(
      manifest.audioTracks
        .filter((t) => t.available)
        .map((t) => t.label[language] || t.label.en)
    )
  );

  const subtitles = manifest.subtitles
    .filter((s) => s.available && s.id !== 'off' && Boolean(s.src))
    .map((s) => s.label[language] || s.label.en);

  return {
    resolutions,
    // Actual HTML5 test MP4 is SDR; never report unconfirmed HDR/Dolby Vision specs.
    hdrSupported: manifest.isTestSource ? false : null,
    audioFormats,
    audioLanguages,
    subtitles,
    aspectRatio: null,
    isTestSource: manifest.isTestSource,
  };
}

/**
 * Local implementation of MovieDetailServiceInterface.
 * Aggregates verified data from existing catalog, metadata, cast, content-rating,
 * playback manifest, and ratings-reviews modules without inventing missing facts.
 * Designed for drop-in replacement by a NestJS GET /movies/:slug API service.
 */
export class LocalMovieDetailService implements MovieDetailServiceInterface {
  private readonly catalog: MediaItem[];

  constructor(catalog: MediaItem[] = CATALOG) {
    this.catalog = catalog;
  }

  async getMovieDetail(
    idOrSlug: string,
    options?: {
      ratingSystem?: RatingSystemId;
      language?: Language;
    }
  ): Promise<MovieDetailFetchResult> {
    const language = options?.language ?? 'en';
    const media = findMediaByIdOrSlug(idOrSlug, this.catalog);
    if (!media) {
      return { status: 'not_found' };
    }

    const rich = normalizeCatalogToRichMovies([media])[0];
    const [ratingSummary, reviews] = await Promise.all([
      ratingsReviewsService.getRatingSummary(media.id),
      ratingsReviewsService.getReviewsForMovie(media.id, 'newest'),
    ]);

    const contentInfo = contentRatingService.getMediaContentInfo(media, options?.ratingSystem);
    const cast = castService.getCastForMovie(media.id);
    const crew = castService.getCrewForMovie(media.id);
    const trailerUrl = resolveVerifiedTrailerUrl(media.id);
    const technicalDetails = buildConfirmedTechnicalDetails(media, language);

    const record: MovieDetailRecord = {
      id: media.id,
      slug: toSlug(media.id),
      type: media.type,
      region: media.region,
      title: media.title,
      originalTitle: media.originalTitle?.trim() ? media.originalTitle.trim() : null,
      tagline: media.tagline?.en?.trim() ? media.tagline : null,
      synopsis: media.synopsis?.en?.trim() ? media.synopsis : null,
      releaseDate: media.year ? String(media.year) : null,
      year: media.year || null,
      runtime: media.type === 'movie' && media.durationMinutes > 0 ? media.durationMinutes : null,
      episodeRuntime: media.type === 'series' && media.durationMinutes > 0 ? media.durationMinutes : null,
      genres: Array.isArray(media.genres) ? media.genres : [],
      countries: rich?.countries ?? [],
      languages: rich?.languages ?? [],
      productionCompany: null,
      ageRating: contentInfo.ageRating,
      rawAgeRating: media.rating?.trim() ? media.rating.trim() : null,
      contentWarnings: contentInfo.warnings,
      poster: media.poster?.trim() ? media.poster : null,
      backdrop: media.backdrop?.trim() ? media.backdrop : null,
      logo: null,
      trailerUrl,
      cast,
      crew,
      rating: ratingSummary,
      imdbScore: media.imdbScore?.trim() ? media.imdbScore.trim() : null,
      reviews,
      availability: rich?.availability ?? null,
      technicalDetails,
      storyThemes: rich?.storyCharacteristics ?? [],
      moods: rich?.moods ?? [],
      seasons: media.seasons ?? [],
      sourceMedia: media,
    };

    return { status: 'ok', movie: record };
  }
}

export const movieDetailService = new LocalMovieDetailService(CATALOG);
