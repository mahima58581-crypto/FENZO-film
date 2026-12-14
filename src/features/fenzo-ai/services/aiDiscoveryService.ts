import { GenreId, Language, LocalizedText, MediaItem, tText } from '../../../types/streaming';
import { GENRE_LABELS } from '../../../i18n/translations';
import {
  MOOD_LABELS,
  normalizeCatalogToRichMovies,
  STORY_CHARACTERISTIC_LABELS,
} from '../../recommendations/utils/metadataNormalizer';
import { recommendationService } from '../../recommendations/services/recommendationService';
import { RichMovieRecord } from '../../recommendations/models/recommendationModel';
import { analyzeUserIntent, UserSearchIntent } from '../engine/intentAnalyzer';

export interface AiDiscoveryMatch {
  movie: MediaItem;
  richRecord: RichMovieRecord;
  matchScore: number;
  reasons: LocalizedText[];
}

export interface AiDiscoveryResult {
  intent: UserSearchIntent;
  matches: AiDiscoveryMatch[];
  providerLabel: LocalizedText;
  isDeterministicLocal: true;
  anchorTitles: LocalizedText[];
}

export interface AiDiscoveryServiceInterface {
  getProviderMetadata(): {
    mode: 'deterministic-local' | 'nestjs-llm-api';
    label: LocalizedText;
  };
  discoverByPrompt(params: {
    prompt: string;
    catalog: MediaItem[];
    userId: string;
    watchlistIds: string[];
    watchHistoryIds: string[];
    overrideIntent?: Partial<UserSearchIntent>;
  }): Promise<AiDiscoveryResult>;
}

function mergeIntents(
  base: UserSearchIntent,
  override?: Partial<UserSearchIntent>
): UserSearchIntent {
  if (!override) return base;
  return {
    ...base,
    ...override,
    genres: override.genres ?? base.genres,
    excludedGenres: override.excludedGenres ?? base.excludedGenres,
    moods: override.moods ?? base.moods,
    storyCharacteristics: override.storyCharacteristics ?? base.storyCharacteristics,
    languages: override.languages ?? base.languages,
    countries: override.countries ?? base.countries,
    actors: override.actors ?? base.actors,
    directors: override.directors ?? base.directors,
    similarTo: override.similarTo ?? base.similarTo,
  };
}

/**
 * Deterministic local natural-language discovery provider.
 * Clearly isolated behind AiDiscoveryServiceInterface so a future NestJS LLM
 * service can replace it cleanly without modifying UI components.
 */
export class DeterministicLocalAiDiscoveryService implements AiDiscoveryServiceInterface {
  getProviderMetadata() {
    return {
      mode: 'deterministic-local' as const,
      label: {
        en: 'Deterministic Intent Analyzer (Frontend Prototype)',
        ar: 'محلل النوايا الحتمي (نموذج محلي بدون خادم)',
        fa: 'تحلیل‌گر قطعی نیت جستجو (نسخه محلی کلاینت)',
      },
    };
  }

  async discoverByPrompt({
    prompt,
    catalog,
    userId,
    watchlistIds,
    watchHistoryIds,
    overrideIntent,
  }: {
    prompt: string;
    catalog: MediaItem[];
    userId: string;
    watchlistIds: string[];
    watchHistoryIds: string[];
    overrideIntent?: Partial<UserSearchIntent>;
  }): Promise<AiDiscoveryResult> {
    const providerMeta = this.getProviderMetadata();
    const rawIntent = analyzeUserIntent(prompt, catalog);
    const intent = mergeIntents(rawIntent, overrideIntent);

    if (!catalog || catalog.length === 0) {
      return {
        intent,
        matches: [],
        providerLabel: providerMeta.label,
        isDeterministicLocal: true,
        anchorTitles: [],
      };
    }

    const richRecords = normalizeCatalogToRichMovies(catalog);
    const anchorIds = intent.similarTo.filter((id) =>
      catalog.some((m) => m.id === id)
    );
    const anchorTitles: LocalizedText[] = anchorIds
      .map((id) => catalog.find((m) => m.id === id)?.title)
      .filter((t): t is LocalizedText => Boolean(t));

    // Reuse shared recommendationService similarity scores when an anchor title is found in catalog
    const similarScoreMap = new Map<string, { score: number; reason: LocalizedText }>();
    if (anchorIds.length > 0) {
      for (const anchorId of anchorIds.slice(0, 2)) {
        const sims = await recommendationService.getSimilarMovies(
          anchorId,
          userId,
          {
            watchlistIds,
            watchHistoryIds,
            userRatings: {},
            progressMap: {},
          },
          8,
          catalog
        );
        for (const sim of sims) {
          const existing = similarScoreMap.get(sim.movie.id);
          if (!existing || sim.score > existing.score) {
            similarScoreMap.set(sim.movie.id, {
              score: sim.score,
              reason: sim.explanation.primary,
            });
          }
        }
      }
    }

    const effectiveGenres: GenreId[] =
      intent.genres.length > 0 ? intent.genres : intent.similarHintGenres;
    const effectiveMoods =
      intent.moods.length > 0 ? intent.moods : intent.similarHintMoods;
    const effectiveCharacteristics =
      intent.storyCharacteristics.length > 0
        ? intent.storyCharacteristics
        : intent.similarHintCharacteristics;

    const scored: AiDiscoveryMatch[] = [];

    for (const rich of richRecords) {
      const reasons: LocalizedText[] = [];
      let score = 0;

      // Hard exclusions
      if (
        intent.excludedGenres.some((g) => rich.genres.includes(g)) ||
        (intent.excludedContentType && rich.type === intent.excludedContentType)
      ) {
        continue;
      }

      if (intent.familyFriendly) {
        const ratingCode = rich.rating.toUpperCase();
        if (
          ratingCode.includes('R') ||
          ratingCode.includes('18') ||
          ratingCode.includes('TV-MA')
        ) {
          continue;
        }
      }

      // Skip exact anchor title when looking for recommendations similar to it
      if (anchorIds.includes(rich.id) && intent.rawQuery.toLowerCase().match(/similar|like|مشابه|شبیه|شبيه|مثل/)) {
        continue;
      }

      // 1. Content type
      if (intent.contentType) {
        if (rich.type === intent.contentType) {
          score += 22;
          reasons.push(
            rich.type === 'movie'
              ? { en: 'Format: Movie', ar: 'النوع: فيلم', fa: 'قالب: فیلم سینمایی' }
              : { en: 'Format: TV Series', ar: 'النوع: مسلسل', fa: 'قالب: سریال' }
          );
        } else {
          continue;
        }
      }

      // 2. Language / country hard filter when explicitly stated
      if (intent.languages.length > 0) {
        const langMatch = rich.languages.some((l) =>
          intent.languages.some((il) => l.toLowerCase() === il.toLowerCase())
        );
        if (!langMatch) continue;
        score += 22;
        reasons.push({
          en: `Language: ${intent.languages.join(', ')}`,
          ar: `اللغة: ${intent.languages.join('، ')}`,
          fa: `زبان: ${intent.languages.join('، ')}`,
        });
      }

      if (intent.countries.length > 0 && intent.languages.length === 0) {
        const cMatch = rich.countries.some((c) =>
          intent.countries.some((ic) => c.toLowerCase() === ic.toLowerCase())
        );
        if (!cMatch) continue;
        score += 18;
      }

      // 3. Release year
      if (intent.releaseYear !== null) {
        const op = intent.releaseYearOperator ?? 'eq';
        const yearMatches =
          op === 'min'
            ? rich.year >= intent.releaseYear
            : op === 'max'
            ? rich.year <= intent.releaseYear
            : rich.year === intent.releaseYear;
        if (!yearMatches) continue;
        score += 20;
        reasons.push({
          en: `Released ${rich.year}`,
          ar: `إصدار ${rich.year}`,
          fa: `انتشار ${rich.year}`,
        });
      }

      // 4. Genres
      const matchedGenres = rich.genres.filter((g) => effectiveGenres.includes(g));
      if (matchedGenres.length > 0) {
        score += matchedGenres.length * 26;
        reasons.push({
          en: `Genre: ${matchedGenres.map((g) => GENRE_LABELS[g].en).join(', ')}`,
          ar: `التصنيف: ${matchedGenres.map((g) => GENRE_LABELS[g].ar).join('، ')}`,
          fa: `ژانر: ${matchedGenres.map((g) => GENRE_LABELS[g].fa).join('، ')}`,
        });
      }

      // 5. Moods
      const matchedMoods = rich.moods.filter((m) => effectiveMoods.includes(m));
      if (matchedMoods.length > 0) {
        score += matchedMoods.length * 20;
        reasons.push({
          en: `Tone: ${matchedMoods.map((m) => MOOD_LABELS[m].en).join(', ')}`,
          ar: `الأجواء: ${matchedMoods.map((m) => MOOD_LABELS[m].ar).join('، ')}`,
          fa: `فضا و حال‌وهوا: ${matchedMoods.map((m) => MOOD_LABELS[m].fa).join('، ')}`,
        });
      }

      // 6. Story characteristics
      const matchedStories = rich.storyCharacteristics.filter((s) =>
        effectiveCharacteristics.includes(s)
      );
      if (matchedStories.length > 0) {
        score += matchedStories.length * 24;
        reasons.push({
          en: `Story trait: ${matchedStories.map((s) => STORY_CHARACTERISTIC_LABELS[s].en).join(', ')}`,
          ar: `بنية السرد: ${matchedStories.map((s) => STORY_CHARACTERISTIC_LABELS[s].ar).join('، ')}`,
          fa: `ویژگی داستان: ${matchedStories.map((s) => STORY_CHARACTERISTIC_LABELS[s].fa).join('، ')}`,
        });
      }

      // 7. Directors & Cast
      if (
        intent.directors.some((d) =>
          rich.director.en.toLowerCase().includes(d.toLowerCase())
        )
      ) {
        score += 36;
        reasons.push({
          en: `Director: ${rich.director.en}`,
          ar: `إخراج: ${rich.director.ar}`,
          fa: `کارگردان: ${tText(rich.director, 'fa')}`,
        });
      }

      const matchedCast = rich.cast.filter((c) =>
        intent.actors.some((a) => c.name.en.toLowerCase().includes(a.toLowerCase()))
      );
      if (matchedCast.length > 0) {
        score += 32;
        reasons.push({
          en: `Cast: ${matchedCast.map((c) => c.name.en).join(', ')}`,
          ar: `التمثيل: ${matchedCast.map((c) => c.name.ar).join('، ')}`,
          fa: `بازیگر: ${matchedCast.map((c) => tText(c.name, 'fa')).join('، ')}`,
        });
      }

      // 8. Shared recommendationService similarity score when anchor exists in catalog
      const simEntry = similarScoreMap.get(rich.id);
      if (simEntry) {
        score += Math.round(simEntry.score * 0.45);
        reasons.push(simEntry.reason);
      }

      // 9. Keyword overlap against title, synopsis, and tags
      const searchableBlob = [
        rich.title.en,
        rich.title.ar,
        rich.title.fa ?? '',
        rich.originalTitle,
        rich.synopsis.en,
        rich.synopsis.ar,
        rich.synopsis.fa ?? '',
        ...rich.tags,
      ]
        .join(' ')
        .toLowerCase();

      let keywordHits = 0;
      for (const kw of intent.freeKeywords) {
        if (searchableBlob.includes(kw)) {
          keywordHits += 1;
        }
      }
      if (keywordHits > 0) {
        score += Math.min(24, keywordHits * 8);
      }

      if (score > 0) {
        // Tie-breaker from verified catalog IMDb score without overriding intent strength
        const ratingNum = Number.parseFloat(rich.imdbScore);
        if (Number.isFinite(ratingNum)) {
          score += ratingNum * 0.6;
        }
        const originalItem = catalog.find((m) => m.id === rich.id)!;
        scored.push({
          movie: originalItem,
          richRecord: rich,
          matchScore: Math.round(score),
          reasons: reasons.slice(0, 3),
        });
      }
    }

    scored.sort((a, b) => b.matchScore - a.matchScore);

    return {
      intent,
      matches: scored.slice(0, 8),
      providerLabel: providerMeta.label,
      isDeterministicLocal: true,
      anchorTitles,
    };
  }
}

export const aiDiscoveryService = new DeterministicLocalAiDiscoveryService();

export function getIntentGenreLabel(genreId: GenreId, lang: Language): string {
  return GENRE_LABELS[genreId]?.[lang] ?? genreId;
}
