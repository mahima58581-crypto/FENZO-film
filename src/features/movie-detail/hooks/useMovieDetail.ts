import { useCallback, useEffect, useState } from 'react';
import { Language } from '../../../types/streaming';
import { RatingSystemId } from '../../content-rating/models/contentRatingModel';
import { MovieDetailRecord, MovieDetailServiceInterface } from '../models/movieDetailModel';
import { movieDetailService } from '../services/movieDetailService';

interface UseMovieDetailParams {
  movieIdOrSlug: string;
  language: Language;
  ratingSystem: RatingSystemId;
  ratingRevision?: number;
  service?: MovieDetailServiceInterface;
}

export function useMovieDetail({
  movieIdOrSlug,
  language,
  ratingSystem,
  ratingRevision = 0,
  service = movieDetailService,
}: UseMovieDetailParams) {
  const [movie, setMovie] = useState<MovieDetailRecord | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [notFound, setNotFound] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const loadMovie = useCallback(async () => {
    setLoading(true);
    setError(null);
    setNotFound(false);

    try {
      const result = await service.getMovieDetail(movieIdOrSlug, {
        ratingSystem,
        language,
      });

      if (result.status === 'not_found') {
        setMovie(null);
        setNotFound(true);
      } else {
        setMovie(result.movie);
        setNotFound(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load movie details.');
      setMovie(null);
    } finally {
      setLoading(false);
    }
  }, [movieIdOrSlug, language, ratingSystem, ratingRevision, service]);

  useEffect(() => {
    void loadMovie();
  }, [loadMovie]);

  return {
    movie,
    loading,
    notFound,
    error,
    reload: loadMovie,
  };
}
