import { CatalogMovie } from '../../catalog/models/movieModel';
import { UserSearchIntent } from './intentAnalyzer';

export interface CatalogMatchResult {
  movie: CatalogMovie;
  matchScore: number;
  matchedCriteria: string[];
}

export function matchCatalogRecords(
  catalog: CatalogMovie[],
  intent: UserSearchIntent
): CatalogMatchResult[] {
  if (!catalog || catalog.length === 0) {
    return [];
  }

  const results: CatalogMatchResult[] = [];

  for (const movie of catalog) {
    let score = 0;
    const criteria: string[] = [];

    // 1. Excluded genres hard check
    if (intent.excludedGenres.length > 0) {
      const violatesExclusion = movie.genres.some((g) => intent.excludedGenres.includes(g));
      if (violatesExclusion) {
        continue; // Exclude entirely
      }
    }

    // 2. Content type match
    if (intent.contentType) {
      if (movie.contentType === intent.contentType) {
        score += 20;
        criteria.push(`Content Type: ${intent.contentType}`);
      } else {
        score -= 40; // Penalty for mismatch
      }
    }

    // 3. Genre matches
    if (intent.genres.length > 0) {
      const matchingGenres = movie.genres.filter((g) => intent.genres.includes(g));
      if (matchingGenres.length > 0) {
        score += matchingGenres.length * 30;
        criteria.push(`Genres: ${matchingGenres.join(', ')}`);
      } else if (intent.contentType) {
        score -= 15;
      }
    }

    // 4. Mood matches
    if (intent.moods.length > 0) {
      const matchingMoods = movie.moods.filter((m) => intent.moods.includes(m));
      if (matchingMoods.length > 0) {
        score += matchingMoods.length * 25;
        criteria.push(`Moods matched`);
      }
    }

    // 5. Story characteristics matches
    if (intent.storyCharacteristics.length > 0) {
      const matchingStories = movie.storyCharacteristics.filter((s) =>
        intent.storyCharacteristics.includes(s)
      );
      if (matchingStories.length > 0) {
        score += matchingStories.length * 35;
        criteria.push(`Story features matched`);
      }
    }

    // 6. Release year
    if (intent.releaseYear !== null) {
      if (movie.releaseYear === intent.releaseYear) {
        score += 25;
        criteria.push(`Release Year: ${intent.releaseYear}`);
      }
    }

    // 7. Languages / Countries
    if (intent.languages.length > 0) {
      const langMatch = movie.languages.some((l) =>
        intent.languages.some((il) => l.toLowerCase().includes(il.toLowerCase()))
      );
      if (langMatch) {
        score += 20;
        criteria.push(`Language match`);
      }
    }

    if (score > 0) {
      results.push({
        movie,
        matchScore: score,
        matchedCriteria: criteria,
      });
    }
  }

  // Sort by match score descending
  return results.sort((a, b) => b.matchScore - a.matchScore);
}
