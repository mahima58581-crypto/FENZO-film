import { CatalogMatchResult } from './catalogMatcher';
import { UserSearchIntent } from './intentAnalyzer';

export interface RankedRecommendation {
  movie: CatalogMatchResult['movie'];
  score: number;
  reasons: string[];
}

export function rankRecommendations(
  matches: CatalogMatchResult[],
  intent: UserSearchIntent
): RankedRecommendation[] {
  return matches
    .map((match) => {
      let finalScore = match.matchScore;

      // Prioritize verified metadata
      if (match.movie.metadataStatus === 'verified') {
        finalScore += 15;
      }

      // Boost IMDB score slightly if available
      const imdbNum = Number.parseFloat(match.movie.rating);
      if (!Number.isNaN(imdbNum)) {
        finalScore += imdbNum * 2;
      }

      return {
        movie: match.movie,
        score: Math.round(finalScore),
        reasons: match.matchedCriteria,
      };
    })
    .sort((a, b) => b.score - a.score);
}
