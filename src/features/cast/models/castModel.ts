import { GenreId, LocalizedText, MediaType } from '../../../types/streaming';

export type PersonDepartment =
  | 'Acting'
  | 'Directing'
  | 'Writing'
  | 'Producing'
  | 'Composing';

export type CastSectionKey =
  | 'featuredActors'
  | 'popularActors'
  | 'famousDirectors'
  | 'trendingPeople'
  | 'recentlyAdded'
  | 'mostRecognizedArtists'
  | 'recommendedForYou';

export type FilmographyFilter =
  | 'all'
  | 'movies'
  | 'series'
  | 'acting'
  | 'directing'
  | 'writing'
  | 'producing'
  | 'composing';

export type FilmographySort = 'latest' | 'oldest' | 'highest-rated' | 'most-popular';

export interface PersonAward {
  id: string;
  awardName: LocalizedText;
  organization: LocalizedText;
  category: LocalizedText;
  year: number;
  workTitle?: LocalizedText;
  movieId?: string;
  status: 'won' | 'nominated';
}

export interface FilmographyCredit {
  movieId: string;
  title: LocalizedText;
  poster: string;
  backdrop: string;
  year: number;
  mediaType: MediaType;
  genres: GenreId[];
  imdbScore: string;
  rating: string;
  character?: LocalizedText;
  job?: LocalizedText;
  department: PersonDepartment;
  creditType: 'cast' | 'crew';
  popularityScore: number;
  isKnownFor?: boolean;
}

export interface Person {
  id: string;
  name: LocalizedText;
  originalName: string | null;
  alternateNames?: string[];
  biography: LocalizedText | null;
  careerSummary?: LocalizedText | null;
  profileImage: string | null;
  heroBackdrop?: string | null;
  knownForDepartment: PersonDepartment | string;
  secondaryDepartments?: PersonDepartment[];
  nationality?: LocalizedText | null;
  birthDate?: string | null;
  birthPlace?: LocalizedText | null;
  knownForMovieIds?: string[];
  awards?: PersonAward[];
  popularityScore?: number;
  isFeatured?: boolean;
  isTrending?: boolean;
  isRecentlyAdded?: boolean;
  addedOrder?: number;
  filmography: FilmographyCredit[];
}

export interface MovieCreditMember {
  personId: string;
  name: LocalizedText;
  role: LocalizedText;
  department: PersonDepartment;
  creditType: 'cast' | 'crew';
  profileImage: string | null;
  nationality?: LocalizedText | null;
  worksCount: number;
  order: number;
}

export interface MovieFullCredits {
  leadCast: MovieCreditMember[];
  supportingCast: MovieCreditMember[];
  directors: MovieCreditMember[];
  writers: MovieCreditMember[];
  producers: MovieCreditMember[];
  composers: MovieCreditMember[];
}

export interface CastExplorerSections {
  featuredActors: Person[];
  popularActors: Person[];
  famousDirectors: Person[];
  trendingPeople: Person[];
  recentlyAdded: Person[];
  mostRecognizedArtists: Person[];
  recommendedForYou: Person[];
}

export interface MovieCredit {
  id: string;
  movieId: string;
  personId: string;
  department: string;
  job: string | null;
  character: string | null;
  creditType: 'cast' | 'crew';
  order: number | null;
}
