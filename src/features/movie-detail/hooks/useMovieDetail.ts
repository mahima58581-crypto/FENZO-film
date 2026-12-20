import { useCallback, useEffect, useRef, useState } from 'react';
import { Language } from '../../../types/streaming';
import { RatingSystemId } from '../../content-rating/models/contentRatingModel';
import { MovieDetailRecord, MovieDetailServiceInterface } from '../models/movieDetailModel';
import { movieDetailService } from '../services/movieDetailService';
import {
  extractErrorStatusCode,
  isOfflineConnectionError,
} from '../../../utils/serverError';
import { useNetworkStatus } from '../../../hooks/useNetworkStatus';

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
  const [errorStatus, setErrorStatus] = useState<number | null>(null);
  const network = useNetworkStatus();
  const prevRecoveryCountRef = useRef(network.recoveryCount);

  const loadMovie = useCallback(async () => {
    setLoading(true);
    setError(null);
    setErrorStatus(null);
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
      const status = extractErrorStatusCode(err);
      if (status === 404) {
        setNotFound(true);
        setMovie(null);
      } else {
        if (isOfflineConnectionError(err)) {
          void network.reportNetworkFailure(err);
        }
        setError(err instanceof Error ? err.message : 'Unable to load movie details.');
        setErrorStatus(status);
        setMovie(null);
      }
    } finally {
      setLoading(false);
    }
  }, [movieIdOrSlug, language, ratingSystem, ratingRevision, service]);

  useEffect(() => {
    void loadMovie();
  }, [loadMovie]);

  useEffect(() => {
    if (network.recoveryCount > prevRecoveryCountRef.current) {
      prevRecoveryCountRef.current = network.recoveryCount;
      if (error && network.isOnline) {
        void loadMovie();
      }
    }
  }, [error, loadMovie, network.isOnline, network.recoveryCount]);

  return {
    movie,
    loading,
    notFound,
    error,
    errorStatus,
    reload: loadMovie,
  };
}
