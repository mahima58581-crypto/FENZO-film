import { LocalizedText } from '../../../types/streaming';

export interface Person {
  id: string;
  name: LocalizedText;
  originalName: string | null;
  biography: LocalizedText | null;
  profileImage: string | null;
  knownForDepartment: string;
  filmography: {
    movieId: string;
    title: LocalizedText;
    poster: string;
    year: number;
    character?: string;
    job?: string;
    creditType: 'cast' | 'crew';
  }[];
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
