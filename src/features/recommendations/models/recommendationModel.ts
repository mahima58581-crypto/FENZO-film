import { GenreId, LocalizedText, MediaItem, WatchProgress } from '../../../types/streaming';
import { MetadataStatus, MoodId, StoryCharacteristic } from '../../catalog/models/movieModel';
import { RatingScore } from '../../ratings-reviews/models/ratingReviewModel';

export interface RichMovieRecord extends MediaItem {
  countries: string[];
  languages: string[];
  tags: string[];
  moods: MoodId[];
  storyCharacteristics: StoryCharacteristic[];
  availability: {
    streamable: boolean;
    regions: string[];
  };
  metadataStatus: MetadataStatus;
  hasRequiredMetadata: boolean;
}

export interface ExplicitTastePreferences {
  userId: string;
  favoriteGenres: GenreId[];
  favoriteMovieIds: string[];
  preferredActors: string[];
  preferredDirectors: string[];
  excludedGenres: GenreId[];
  excludedMovieIds: string[];
  updatedAt: number;
}

export interface RecommendationSignalInput {
  userId: string;
  watchlistIds: string[];
  watchHistoryIds: string[];
  progressMap: Record<string, WatchProgress>;
  userRatings: Record<string, RatingScore>;
  browsedMovieIds?: string[];
  dislikedMovieIds?: string[];
  explicitPreferences: ExplicitTastePreferences;
}

export interface RankedTasteItem {
  id: string;
  label: LocalizedText;
  score: number;
  strength: number; // 0..1 normalized
}

export interface RatedTitleSummary {
  movieId: string;
  score: RatingScore;
}

export interface UserTasteProfileModel {
  userId: string;
  signalCount: number;
  hasPreferences: boolean;
  preferredGenres: RankedTasteItem[];
  favoriteMovieIds: string[];
  positiveRatings: RatedTitleSummary[];
  negativeRatings: RatedTitleSummary[];
  neutralRatings: RatedTitleSummary[];
  preferredActors: RankedTasteItem[];
  preferredDirectors: RankedTasteItem[];
  preferredThemes: RankedTasteItem[];
  preferredMoods: RankedTasteItem[];
  completedMovieIds: string[];
  partiallyWatchedIds: string[];
  watchHistoryCount: number;
  excludedMovieIds: string[];
  excludedGenres: GenreId[];
  genreWeights: Record<string, number>;
  actorWeights: Record<string, number>;
  directorWeights: Record<string, number>;
  themeWeights: Record<string, number>;
  moodWeights: Record<string, number>;
  tagWeights: Record<string, number>;
  languageWeights: Record<string, number>;
  countryWeights: Record<string, number>;
  positiveAnchorIds: string[];
  dislikedMovieIds: string[];
}

export interface MatchedRecommendationFactors {
  genres: GenreId[];
  themes: StoryCharacteristic[];
  moods: MoodId[];
  tags: string[];
  actors: string[];
  directors: string[];
  languages: string[];
  countries: string[];
}

export interface RecommendationExplanation {
  primary: LocalizedText;
  matchedFactors: MatchedRecommendationFactors;
}

export interface RecommendedMovieItem {
  movie: RichMovieRecord;
  score: number;
  explanation: RecommendationExplanation;
  anchorMovie?: RichMovieRecord;
  isFallbackDiscovery: boolean;
}

export interface RecommendationSectionsBundle {
  pickedForYou: RecommendedMovieItem[];
  similarMovies: RecommendedMovieItem[];
  becauseYouWatched: {
    anchorMovie: RichMovieRecord | null;
    items: RecommendedMovieItem[];
  };
  basedOnFavoriteGenres: {
    genres: GenreId[];
    items: RecommendedMovieItem[];
  };
  moreLikeYourFavorites: {
    anchorMovies: RichMovieRecord[];
    items: RecommendedMovieItem[];
  };
  discoverSomethingNew: RecommendedMovieItem[];
}

export interface RecommendationServiceInterface {
  getExplicitPreferences(userId: string): Promise<ExplicitTastePreferences>;
  updateExplicitPreferences(
    userId: string,
    patch: Partial<Omit<ExplicitTastePreferences, 'userId'>>
  ): Promise<ExplicitTastePreferences>;
  toggleFavoriteGenre(userId: string, genreId: GenreId): Promise<ExplicitTastePreferences>;
  toggleFavoriteMovie(userId: string, movieId: string): Promise<ExplicitTastePreferences>;
  excludeMovie(userId: string, movieId: string): Promise<ExplicitTastePreferences>;
  removeMovieExclusion(userId: string, movieId: string): Promise<ExplicitTastePreferences>;
  clearPreferences(userId: string): Promise<void>;

  getUserTasteProfile(
    userId: string,
    signals: Omit<RecommendationSignalInput, 'userId' | 'explicitPreferences'>,
    catalogOverride?: MediaItem[]
  ): Promise<UserTasteProfileModel>;

  getSimilarMovies(
    anchorMovieId: string,
    userId: string,
    signals: Omit<RecommendationSignalInput, 'userId' | 'explicitPreferences'>,
    limit?: number,
    catalogOverride?: MediaItem[]
  ): Promise<RecommendedMovieItem[]>;

  getRecommendationBundle(
    userId: string,
    signals: Omit<RecommendationSignalInput, 'userId' | 'explicitPreferences'>,
    anchorMovieId?: string,
    catalogOverride?: MediaItem[]
  ): Promise<{
    profile: UserTasteProfileModel;
    sections: RecommendationSectionsBundle;
  }>;
}
