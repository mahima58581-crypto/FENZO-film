import { GenreId, Language, LocalizedText, MediaItem, WatchProgress } from '../../types/streaming';

export type ActivityActionType =
  | 'details_opened'
  | 'favorite_added'
  | 'watchlist_added'
  | 'watchlist_removed'
  | 'completed'
  | 'skipped'
  | 'rated_positive'
  | 'rated_negative'
  | 'not_interested'
  | 'watch_progress';

export interface UserActivity {
  id: string;
  userId: string;
  movieId: string;
  actionType: ActivityActionType;
  timestamp: number;
  metadata?: {
    progressPercent?: number;
    source?: string;
    moodId?: MoodId;
  };
}

export interface DiscoveryPreferences {
  userId: string;
  favoriteGenres: GenreId[];
  favoriteActors: string[];
  preferredLanguages: string[];
  onboardingCompleted: boolean;
  onboardingSkipped: boolean;
  updatedAt: number;
}

export interface RecommendationWeights {
  genreSimilarity: number;
  actorSimilarity: number;
  directorSimilarity: number;
  tagSimilarity: number;
  countryLanguageSimilarity: number;
  popularityFreshness: number;
}

export type BehaviorWeights = Record<ActivityActionType, number>;

export type MoodId =
  | 'action-adrenaline'
  | 'mystery-suspense'
  | 'emotional-stories'
  | 'relax-enjoy'
  | 'adventure'
  | 'dark-intense'
  | 'mind-bending'
  | 'comedy-fun';

export interface MoodDefinition {
  id: MoodId;
  title: LocalizedText;
  subtitle: LocalizedText;
  artwork: string;
  genres: GenreId[];
  tags: string[];
  accentHue: string;
}

export interface EnrichedMovieMetadata {
  movieId: string;
  countries: string[];
  languages: string[];
  tags: string[];
  popularityScore: number; // 0..1 normalized catalog popularity
}

export interface EnrichedMovie extends MediaItem {
  countries: string[];
  languages: string[];
  tags: string[];
  popularityScore: number;
}

export interface AffinityEntry {
  id: string;
  label: LocalizedText;
  rawScore: number;
  normalizedStrength: number; // 0..1 relative to user's strongest signal in category
}

export interface UserTasteProfile {
  userId: string;
  signalCount: number;
  hasSufficientActivity: boolean;
  onboardingCompleted: boolean;
  topGenres: AffinityEntry[];
  topActors: AffinityEntry[];
  topDirectors: AffinityEntry[];
  preferredLanguages: AffinityEntry[];
  preferredCountries: AffinityEntry[];
  topTags: AffinityEntry[];
  recentInterests: AffinityEntry[];
  genreWeights: Record<string, number>;
  actorWeights: Record<string, number>;
  directorWeights: Record<string, number>;
  tagWeights: Record<string, number>;
  languageWeights: Record<string, number>;
  countryWeights: Record<string, number>;
  completedMovieIds: string[];
  dislikedMovieIds: string[];
  notInterestedMovieIds: string[];
  skippedMovieIds: string[];
  likedMovieIds: string[];
  positiveAnchorIds: string[];
}

export interface ScoreBreakdown {
  genre: number;
  actor: number;
  director: number;
  tag: number;
  countryLanguage: number;
  popularityFreshness: number;
  total: number;
  matchedGenres: GenreId[];
  matchedActors: string[];
  matchedDirectors: string[];
  matchedTags: string[];
  matchedLanguages: string[];
}

export interface ScoredRecommendation {
  movie: EnrichedMovie;
  score: number;
  breakdown: ScoreBreakdown;
  explanation: LocalizedText;
  anchorMovie?: EnrichedMovie;
}

export interface DiscoverySectionsResult {
  pickedForYou: ScoredRecommendation[];
  becauseYouWatched: {
    anchorMovie: EnrichedMovie | null;
    items: ScoredRecommendation[];
  };
  hiddenGems: ScoredRecommendation[];
  favoriteGenres: {
    genres: GenreId[];
    items: ScoredRecommendation[];
  };
  trendingForYou: ScoredRecommendation[];
  newForYourTaste: ScoredRecommendation[];
  discoverSomethingDifferent: ScoredRecommendation[];
}

export interface DemoUserProfileOption {
  userId: string;
  label: LocalizedText;
  description: LocalizedText;
}

export interface DiscoveryContextInput {
  watchlistIds?: string[];
  progressMap?: Record<string, WatchProgress>;
  watchHistoryIds?: string[];
  language?: Language;
}

export interface SmartDiscoveryService {
  getMovies(): Promise<EnrichedMovie[]>;
  getUserActivities(userId: string): Promise<UserActivity[]>;
  recordActivity(
    userId: string,
    activity: Omit<UserActivity, 'id' | 'userId' | 'timestamp'> & { timestamp?: number }
  ): Promise<UserActivity[]>;
  getUserPreferences(userId: string): Promise<DiscoveryPreferences>;
  updateUserPreferences(
    userId: string,
    patch: Partial<Omit<DiscoveryPreferences, 'userId'>>
  ): Promise<DiscoveryPreferences>;
  getUserTasteProfile(userId: string, context?: DiscoveryContextInput): Promise<UserTasteProfile>;
  getRecommendations(
    userId: string,
    context?: DiscoveryContextInput
  ): Promise<{
    profile: UserTasteProfile;
    sections: DiscoverySectionsResult;
  }>;
  getMoodRecommendations(
    userId: string,
    moodId: MoodId,
    filterType?: 'all' | 'movie' | 'series',
    context?: DiscoveryContextInput
  ): Promise<ScoredRecommendation[]>;
  getSimilarMovies(
    movieId: string,
    userId?: string,
    context?: DiscoveryContextInput
  ): Promise<ScoredRecommendation[]>;
  clearUserDiscoveryData(userId: string): Promise<void>;
}
