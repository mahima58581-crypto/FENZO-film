import { GenreId, LocalizedText, MediaType } from '../../../types/streaming';

export type MoodId =
  | 'action_adrenaline'
  | 'mystery_suspense'
  | 'emotional_stories'
  | 'relax_enjoy'
  | 'adventure'
  | 'dark_intense'
  | 'mind_bending'
  | 'comedy_fun';

export type StoryCharacteristic =
  | 'unexpected_ending'
  | 'slow_burn'
  | 'ensemble_cast'
  | 'based_on_true_story'
  | 'nonlinear_timeline'
  | 'dystopian'
  | 'character_driven'
  | 'high_stakes';

export type MetadataStatus = 'verified' | 'partial' | 'stub';

export interface CatalogMovie {
  id: string;
  title: LocalizedText;
  originalTitle: string;
  description: LocalizedText;
  releaseYear: number;
  contentType: MediaType;
  genres: GenreId[];
  tags: string[];
  moods: MoodId[];
  storyCharacteristics: StoryCharacteristic[];
  cast: { id: string; name: LocalizedText; role: LocalizedText }[];
  directors: LocalizedText[];
  languages: string[];
  countries: string[];
  poster: string;
  backdrop: string;
  rating: string;
  durationMinutes: number;
  availability: {
    streamable: boolean;
    regions: string[];
  };
  metadataStatus: MetadataStatus;
}

export interface CatalogImportResult {
  success: boolean;
  importedCount: number;
  invalidCount: number;
  errors: { row: number; id?: string; message: string }[];
  duplicates: string[];
}

export interface CatalogStats {
  totalMovies: number;
  totalSeries: number;
  genresCount: Record<string, number>;
  languagesCount: Record<string, number>;
  verifiedCount: number;
  lastImportedAt: string | null;
}
