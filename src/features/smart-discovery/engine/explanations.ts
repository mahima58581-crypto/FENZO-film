import { LocalizedText } from '../../../types/streaming';
import { GENRE_LABELS } from '../../../i18n/translations';
import { TAG_LABELS } from '../data/movieMetadata';
import { EnrichedMovie, ScoreBreakdown } from '../types';

function formatList(items: string[], conjunctionEn = 'and'): string {
  if (items.length === 0) return '';
  if (items.length === 1) return items[0];
  return `${items.slice(0, -1).join(', ')} ${conjunctionEn} ${items[items.length - 1]}`;
}

/**
 * Generates a factual, metadata-backed recommendation explanation.
 * Only references genres, directors, actors, or tags that genuinely matched.
 */
export function buildRecommendationExplanation(
  movie: EnrichedMovie,
  breakdown: ScoreBreakdown,
  anchorMovie?: EnrichedMovie
): LocalizedText {
  if (anchorMovie) {
    const sharedGenres = movie.genres.filter((g) => anchorMovie.genres.includes(g)).slice(0, 2);
    if (movie.director.en === anchorMovie.director.en) {
      return {
        en: `Same director (${anchorMovie.director.en}) as ${anchorMovie.title.en}.`,
        ar: `من نفس المخرج (${anchorMovie.director.ar}) مثل ${anchorMovie.title.ar}.`,
        fa: `از همان کارگردان (${anchorMovie.director.fa || anchorMovie.director.en}) مثل ${anchorMovie.title.fa || anchorMovie.title.en}.`,
      };
    }

    if (sharedGenres.length > 0) {
      const enGenres = formatList(sharedGenres.map((g) => GENRE_LABELS[g].en.toLowerCase()));
      const arGenres = sharedGenres.map((g) => GENRE_LABELS[g].ar).join(' و');
      const faGenres = sharedGenres.map((g) => GENRE_LABELS[g].fa).join(' و ');
      return {
        en: `Shares ${enGenres} DNA with ${anchorMovie.title.en}.`,
        ar: `يشترك في طابع ${arGenres} مع ${anchorMovie.title.ar}.`,
        fa: `دارای پیوند ${faGenres} با ${anchorMovie.title.fa || anchorMovie.title.en}.`,
      };
    }
  }

  // Director match
  if (breakdown.matchedDirectors.length > 0 && breakdown.director >= 0.5) {
    return {
      en: `Recommended for your interest in ${movie.director.en}’s films.`,
      ar: `مُقترح لاهتمامك بأعمال المخرج ${movie.director.ar}.`,
      fa: `پیشنهادشده به دلیل علاقه شما به آثار ${movie.director.fa || movie.director.en}.`,
    };
  }

  // Actor match
  if (breakdown.matchedActors.length > 0 && breakdown.actor >= 0.4) {
    const firstActor = movie.cast.find(
      (c) => c.name.en.toLowerCase() === breakdown.matchedActors[0].toLowerCase()
    );
    if (firstActor) {
      return {
        en: `Features ${firstActor.name.en}, aligned with your cast preferences.`,
        ar: `يضم ${firstActor.name.ar} المتوافق مع اختياراتك التمثيلية.`,
        fa: `با بازی ${firstActor.name.fa || firstActor.name.en}، هماهنگ با سلیقه شما.`,
      };
    }
  }

  // Strong genre overlap (e.g., "Recommended because you enjoy mystery and crime movies.")
  if (breakdown.matchedGenres.length > 0) {
    const topTwo = breakdown.matchedGenres.slice(0, 2);
    const enGenres = formatList(topTwo.map((g) => GENRE_LABELS[g].en.toLowerCase()));
    const arGenres = topTwo.map((g) => GENRE_LABELS[g].ar).join(' و');
    const faGenres = topTwo.map((g) => GENRE_LABELS[g].fa).join(' و ');
    const nounEn = movie.type === 'series' ? 'series' : 'movies';
    const nounAr = movie.type === 'series' ? 'مسلسلات' : 'أفلام';
    const nounFa = movie.type === 'series' ? 'سریال‌های' : 'فیلم‌های';
    return {
      en: `Recommended because you enjoy ${enGenres} ${nounEn}.`,
      ar: `مُقترح لأنك تستمتع بـ${nounAr} ${arGenres}.`,
      fa: `پیشنهادشده چون به ${nounFa} ${faGenres} علاقه دارید.`,
    };
  }

  // Thematic tag match
  if (breakdown.matchedTags.length > 0) {
    const tagId = breakdown.matchedTags[0];
    const tagLabel = TAG_LABELS[tagId] ?? { en: tagId, ar: tagId, fa: tagId };
    return {
      en: `Matches your interest in ${tagLabel.en.toLowerCase()} storytelling.`,
      ar: `يتوافق مع اهتمامك بأجواء ${tagLabel.ar}.`,
      fa: `هماهنگ با علاقه شما به حال‌وهوای ${tagLabel.fa}.`,
    };
  }

  // Fallback grounded strictly in the title's primary genre & IMDb rating
  const primaryGenre = GENRE_LABELS[movie.genres[0]];
  return {
    en: `Acclaimed ${primaryGenre.en.toLowerCase()} ${movie.type === 'series' ? 'series' : 'film'} (${movie.imdbScore} IMDb).`,
    ar: `${movie.type === 'series' ? 'مسلسل' : 'فيلم'} ${primaryGenre.ar} بتقييم ${movie.imdbScore}.`,
    fa: `${movie.type === 'series' ? 'سریال' : 'فیلم'} تحسین‌شده ${primaryGenre.fa} با امتیاز ${movie.imdbScore}.`,
  };
}
