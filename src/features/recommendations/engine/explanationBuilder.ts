import { LocalizedText, tText } from '../../../types/streaming';
import { GENRE_LABELS } from '../../../i18n/translations';
import { TAG_LABELS } from '../../smart-discovery/data/movieMetadata';
import {
  MatchedRecommendationFactors,
  RecommendationExplanation,
  RichMovieRecord,
} from '../models/recommendationModel';
import { MOOD_LABELS, STORY_CHARACTERISTIC_LABELS } from '../utils/metadataNormalizer';

function joinList(items: string[], conj: string): string {
  if (items.length === 0) return '';
  if (items.length === 1) return items[0];
  return `${items.slice(0, -1).join(', ')} ${conj} ${items[items.length - 1]}`;
}

/**
 * Generates strictly data-grounded recommendation explanations.
 * Never claims a shared genre, director, cast member, theme, or preference
 * that is not actually present in `matchedFactors`.
 */
export function buildFactualExplanation(
  movie: RichMovieRecord,
  matchedFactors: MatchedRecommendationFactors,
  options?: {
    anchorMovie?: RichMovieRecord;
    isFallbackDiscovery?: boolean;
  }
): RecommendationExplanation {
  const anchor = options?.anchorMovie;
  const isFallback = Boolean(options?.isFallbackDiscovery);

  if (isFallback && !anchor) {
    const firstGenre = movie.genres[0] ? GENRE_LABELS[movie.genres[0]] : null;
    const genreEn = firstGenre ? firstGenre.en.toLowerCase() : 'featured';
    const genreAr = firstGenre ? firstGenre.ar : 'مختار';
    const genreFa = firstGenre ? firstGenre.fa : 'منتخب';
    const imdb = movie.imdbScore ? ` · ${movie.imdbScore} IMDb` : '';

    return {
      primary: {
        en: `Catalog highlight in ${genreEn}${imdb}`,
        ar: `عمل بارز في تصنيف ${genreAr}${imdb}`,
        fa: `اثر برگزیده کاتالوگ در ژانر ${genreFa}${imdb}`,
      },
      matchedFactors,
    };
  }

  // 1. Same director
  if (matchedFactors.directors.length > 0) {
    const dirEn = movie.director.en;
    const dirAr = movie.director.ar;
    const dirFa = movie.director.fa || movie.director.en;
    if (anchor) {
      return {
        primary: {
          en: `Same director (${dirEn}) as ${anchor.title.en}`,
          ar: `من نفس المخرج (${dirAr}) مثل ${anchor.title.ar}`,
          fa: `از همان کارگردان (${dirFa}) مانند ${tText(anchor.title, 'fa')}`,
        },
        matchedFactors,
      };
    }
    return {
      primary: {
        en: `Same director you enjoy: ${dirEn}`,
        ar: `من أعمال المخرج المفضل لديك: ${dirAr}`,
        fa: `ساخته کارگردان محبوب شما: ${dirFa}`,
      },
      matchedFactors,
    };
  }

  // 2. Shared cast members
  if (matchedFactors.actors.length > 0) {
    const matchedCastObj = movie.cast.find(
      (c) => c.name.en.toLowerCase() === matchedFactors.actors[0].toLowerCase()
    );
    const actorEn = matchedCastObj?.name.en || matchedFactors.actors[0];
    const actorAr = matchedCastObj?.name.ar || actorEn;
    const actorFa = matchedCastObj?.name.fa || actorEn;

    if (anchor) {
      return {
        primary: {
          en: `Shared cast (${actorEn}) with ${anchor.title.en}`,
          ar: `يضم ${actorAr} المشترك مع ${anchor.title.ar}`,
          fa: `بازیگر مشترک (${actorFa}) با ${tText(anchor.title, 'fa')}`,
        },
        matchedFactors,
      };
    }
    return {
      primary: {
        en: `Features ${actorEn} from your cast preferences`,
        ar: `بمشاركة ${actorAr} ضمن تفضيلاتك`,
        fa: `با بازی ${actorFa} بر اساس علاقه شما`,
      },
      matchedFactors,
    };
  }

  // 3. Similar story themes or moods
  if (matchedFactors.themes.length > 0) {
    const themeId = matchedFactors.themes[0];
    const label = STORY_CHARACTERISTIC_LABELS[themeId];
    return {
      primary: {
        en: `Similar story themes: ${label.en.toLowerCase()}`,
        ar: `ثيمات قصصية متقاربة: ${label.ar}`,
        fa: `مضمون داستانی مشابه: ${label.fa}`,
      },
      matchedFactors,
    };
  }

  if (matchedFactors.moods.length > 0) {
    const moodId = matchedFactors.moods[0];
    const label = MOOD_LABELS[moodId];
    return {
      primary: {
        en: `Similar mood: ${label.en.toLowerCase()}`,
        ar: `مزاج متقارب: ${label.ar}`,
        fa: `حال‌وهوای مشابه: ${label.fa}`,
      },
      matchedFactors,
    };
  }

  // 4. Similar or preferred genres
  if (matchedFactors.genres.length > 0) {
    const topGenres = matchedFactors.genres.slice(0, 2);
    const enText = joinList(
      topGenres.map((g) => GENRE_LABELS[g].en.toLowerCase()),
      'and'
    );
    const arText = topGenres.map((g) => GENRE_LABELS[g].ar).join(' و');
    const faText = topGenres.map((g) => GENRE_LABELS[g].fa).join(' و ');

    if (anchor) {
      return {
        primary: {
          en: `Similar ${enText} genre to ${anchor.title.en}`,
          ar: `نوع ${arText} مشابه لـ ${anchor.title.ar}`,
          fa: `ژانر مشابه ${faText} با ${tText(anchor.title, 'fa')}`,
        },
        matchedFactors,
      };
    }
    return {
      primary: {
        en: `Matches your preferred ${enText} genres`,
        ar: `يتطابق مع أنواعك المفضلة: ${arText}`,
        fa: `هماهنگ با ژانرهای محبوب شما: ${faText}`,
      },
      matchedFactors,
    };
  }

  // 5. Shared tags
  if (matchedFactors.tags.length > 0) {
    const tagId = matchedFactors.tags[0];
    const tagLabel: LocalizedText = TAG_LABELS[tagId] ?? { en: tagId, ar: tagId, fa: tagId };
    return {
      primary: {
        en: `Similar storytelling focus: ${tagLabel.en.toLowerCase()}`,
        ar: `طابع سردي متشابه: ${tagLabel.ar}`,
        fa: `فضای روایی مشابه: ${tagLabel.fa || tagLabel.en}`,
      },
      matchedFactors,
    };
  }

  // 6. Language / Country match
  if (matchedFactors.languages.length > 0) {
    return {
      primary: {
        en: `Same ${matchedFactors.languages[0]} cinema tradition`,
        ar: `نفس اللغة والسينما (${matchedFactors.languages[0]})`,
        fa: `هم‌زبان با آثار منتخب شما (${matchedFactors.languages[0]})`,
      },
      matchedFactors,
    };
  }

  // 7. Honest catalog-grounded fallback if no direct metadata match triggered
  const fallbackGenre = movie.genres[0] ? GENRE_LABELS[movie.genres[0]] : null;
  return {
    primary: {
      en: fallbackGenre
        ? `${fallbackGenre.en} selection (${movie.year})`
        : `Catalog selection (${movie.year})`,
      ar: fallbackGenre ? `اختيار ${fallbackGenre.ar} (${movie.year})` : `اختيار من الدليل (${movie.year})`,
      fa: fallbackGenre ? `انتخاب ${fallbackGenre.fa} (${movie.year})` : `پیشنهاد کاتالوگ (${movie.year})`,
    },
    matchedFactors,
  };
}
