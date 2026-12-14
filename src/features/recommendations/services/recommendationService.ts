import { CATALOG } from '../../../data/catalog';
import { GenreId, MediaItem } from '../../../types/streaming';
import { ratingsReviewsService } from '../../ratings-reviews/services/ratingsReviewsService';
import {
  ExplicitTastePreferences,
  RecommendationSectionsBundle,
  RecommendationServiceInterface,
  RecommendationSignalInput,
  RecommendedMovieItem,
  UserTasteProfileModel,
} from '../models/recommendationModel';
import { normalizeCatalogToRichMovies } from '../utils/metadataNormalizer';
import { buildUserTasteProfileModel } from '../engine/tasteProfileBuilder';
import {
  buildRecommendationSections,
  getSimilarMoviesForAnchor,
} from '../engine/recommendationEngine';

const TASTE_PREFS_STORAGE_KEY = 'fenzo_user_taste_prefs_v1';

function createDefaultPrefs(userId: string): ExplicitTastePreferences {
  return {
    userId,
    favoriteGenres: [],
    favoriteMovieIds: [],
    preferredActors: [],
    preferredDirectors: [],
    excludedGenres: [],
    excludedMovieIds: [],
    updatedAt: Date.now(),
  };
}

function readAllPrefs(): Record<string, ExplicitTastePreferences> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(TASTE_PREFS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object'
      ? (parsed as Record<string, ExplicitTastePreferences>)
      : {};
  } catch {
    return {};
  }
}

function writeAllPrefs(map: Record<string, ExplicitTastePreferences>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(TASTE_PREFS_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * LocalStorage-backed implementation of RecommendationServiceInterface.
 * Connects explicit taste preferences, 1–10 movie ratings, watchlist,
 * and watch history signals; designed for clean drop-in replacement by a
 * NestJS + PostgreSQL recommendation API later.
 */
export class LocalRecommendationService implements RecommendationServiceInterface {
  async getExplicitPreferences(userId: string): Promise<ExplicitTastePreferences> {
    const all = readAllPrefs();
    return all[userId] ?? createDefaultPrefs(userId);
  }

  async updateExplicitPreferences(
    userId: string,
    patch: Partial<Omit<ExplicitTastePreferences, 'userId'>>
  ): Promise<ExplicitTastePreferences> {
    const all = readAllPrefs();
    const current = all[userId] ?? createDefaultPrefs(userId);
    const next: ExplicitTastePreferences = {
      ...current,
      ...patch,
      userId,
      updatedAt: Date.now(),
    };
    all[userId] = next;
    writeAllPrefs(all);
    return next;
  }

  async toggleFavoriteGenre(
    userId: string,
    genreId: GenreId
  ): Promise<ExplicitTastePreferences> {
    const current = await this.getExplicitPreferences(userId);
    const exists = current.favoriteGenres.includes(genreId);
    const nextGenres = exists
      ? current.favoriteGenres.filter((g) => g !== genreId)
      : [...current.favoriteGenres, genreId];
    return this.updateExplicitPreferences(userId, {
      favoriteGenres: nextGenres,
      excludedGenres: current.excludedGenres.filter((g) => g !== genreId),
    });
  }

  async toggleFavoriteMovie(
    userId: string,
    movieId: string
  ): Promise<ExplicitTastePreferences> {
    const current = await this.getExplicitPreferences(userId);
    const exists = current.favoriteMovieIds.includes(movieId);
    const nextIds = exists
      ? current.favoriteMovieIds.filter((id) => id !== movieId)
      : [movieId, ...current.favoriteMovieIds];
    return this.updateExplicitPreferences(userId, {
      favoriteMovieIds: nextIds,
      excludedMovieIds: current.excludedMovieIds.filter((id) => id !== movieId),
    });
  }

  async excludeMovie(userId: string, movieId: string): Promise<ExplicitTastePreferences> {
    const current = await this.getExplicitPreferences(userId);
    if (current.excludedMovieIds.includes(movieId)) return current;
    return this.updateExplicitPreferences(userId, {
      excludedMovieIds: [movieId, ...current.excludedMovieIds],
      favoriteMovieIds: current.favoriteMovieIds.filter((id) => id !== movieId),
    });
  }

  async removeMovieExclusion(
    userId: string,
    movieId: string
  ): Promise<ExplicitTastePreferences> {
    const current = await this.getExplicitPreferences(userId);
    return this.updateExplicitPreferences(userId, {
      excludedMovieIds: current.excludedMovieIds.filter((id) => id !== movieId),
    });
  }

  async clearPreferences(userId: string): Promise<void> {
    const all = readAllPrefs();
    delete all[userId];
    writeAllPrefs(all);
  }

  private async buildSignalInput(
    userId: string,
    signals: Omit<RecommendationSignalInput, 'userId' | 'explicitPreferences'>
  ): Promise<RecommendationSignalInput> {
    const explicitPreferences = await this.getExplicitPreferences(userId);
    const storedRatings = await ratingsReviewsService.getAllUserRatings(userId);
    return {
      ...signals,
      userRatings: { ...storedRatings, ...signals.userRatings },
      userId,
      explicitPreferences,
    };
  }

  async getUserTasteProfile(
    userId: string,
    signals: Omit<RecommendationSignalInput, 'userId' | 'explicitPreferences'>,
    catalogOverride?: MediaItem[]
  ): Promise<UserTasteProfileModel> {
    const richMovies = normalizeCatalogToRichMovies(catalogOverride ?? CATALOG);
    const fullSignals = await this.buildSignalInput(userId, signals);
    return buildUserTasteProfileModel(richMovies, fullSignals);
  }

  async getSimilarMovies(
    anchorMovieId: string,
    userId: string,
    signals: Omit<RecommendationSignalInput, 'userId' | 'explicitPreferences'>,
    limit = 8,
    catalogOverride?: MediaItem[]
  ): Promise<RecommendedMovieItem[]> {
    const richMovies = normalizeCatalogToRichMovies(catalogOverride ?? CATALOG);
    const fullSignals = await this.buildSignalInput(userId, signals);
    const profile = buildUserTasteProfileModel(richMovies, fullSignals);
    return getSimilarMoviesForAnchor(richMovies, anchorMovieId, profile, limit);
  }

  async getRecommendationBundle(
    userId: string,
    signals: Omit<RecommendationSignalInput, 'userId' | 'explicitPreferences'>,
    anchorMovieId?: string,
    catalogOverride?: MediaItem[]
  ): Promise<{
    profile: UserTasteProfileModel;
    sections: RecommendationSectionsBundle;
  }> {
    const richMovies = normalizeCatalogToRichMovies(catalogOverride ?? CATALOG);
    const fullSignals = await this.buildSignalInput(userId, signals);
    const profile = buildUserTasteProfileModel(richMovies, fullSignals);
    const sections = buildRecommendationSections(richMovies, profile, anchorMovieId);
    return { profile, sections };
  }
}

export const recommendationService = new LocalRecommendationService();
