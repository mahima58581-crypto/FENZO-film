import {
  GenreId,
  Language,
  LocalizedText,
  MediaItem,
  MediaType,
  Season,
} from '../../../types/streaming';
import { MoodId, StoryCharacteristic } from '../../catalog/models/movieModel';
import {
  ContentWarningItem,
  RatingSystemId,
  ResolvedAgeRating,
} from '../../content-rating/models/contentRatingModel';
import { MovieReviewRecord, RatingSummary } from '../../ratings-reviews/models/ratingReviewModel';

export interface MovieCastCreditItem {
  personId: string;
  name: LocalizedText;
  role: LocalizedText;
  profileImage: string;
  order: number;
}

export interface MovieCrewCreditItem {
  personId: string;
  department: string;
  job: string;
  name: LocalizedText;
}

export interface MovieTechnicalDetails {
  resolutions: string[];
  hdrSupported: boolean | null;
  audioFormats: string[];
  audioLanguages: string[];
  subtitles: string[];
  aspectRatio: string | null;
  isTestSource: boolean;
}

export interface MovieAvailabilityInfo {
  streamable: boolean;
  regions: string[];
}

export interface MovieDetailRecord {
  id: string;
  slug: string;
  type: MediaType;
  region: MediaItem['region'];
  title: LocalizedText;
  originalTitle: string | null;
  tagline: LocalizedText | null;
  synopsis: LocalizedText | null;
  releaseDate: string | null;
  year: number | null;
  runtime: number | null;
  episodeRuntime: number | null;
  genres: GenreId[];
  countries: string[];
  languages: string[];
  productionCompany: string | null;
  ageRating: ResolvedAgeRating | null;
  rawAgeRating: string | null;
  contentWarnings: ContentWarningItem[];
  poster: string | null;
  backdrop: string | null;
  logo: string | null;
  trailerUrl: string | null;
  cast: MovieCastCreditItem[];
  crew: MovieCrewCreditItem[];
  rating: RatingSummary | null;
  imdbScore: string | null;
  reviews: MovieReviewRecord[];
  availability: MovieAvailabilityInfo | null;
  technicalDetails: MovieTechnicalDetails | null;
  storyThemes: StoryCharacteristic[];
  moods: MoodId[];
  seasons: Season[];
  sourceMedia: MediaItem;
}

export type MovieDetailFetchResult =
  | { status: 'ok'; movie: MovieDetailRecord }
  | { status: 'not_found' };

export interface MovieDetailServiceInterface {
  getMovieDetail(
    idOrSlug: string,
    options?: {
      ratingSystem?: RatingSystemId;
      language?: Language;
    }
  ): Promise<MovieDetailFetchResult>;
}
