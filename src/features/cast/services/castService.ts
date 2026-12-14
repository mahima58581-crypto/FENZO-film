import { CATALOG } from '../../../data/catalog';
import { LocalizedText, MediaItem } from '../../../types/streaming';
import { FENZO_SOUNDTRACKS } from '../../soundtracks/data/soundtracksData';
import {
  SUPPLEMENTARY_MOVIE_CREW,
  VERIFIED_PEOPLE_DB,
  VerifiedPersonRecord,
} from '../data/peopleDatabase';
import {
  CastExplorerSections,
  FilmographyCredit,
  MovieCreditMember,
  MovieFullCredits,
  Person,
  PersonDepartment,
} from '../models/castModel';

export function generatePersonIdFromName(nameStr: string): string {
  return nameStr
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function getMoviePopularity(item: MediaItem): number {
  const score = Number.parseFloat(item.imdbScore || '7.5') * 10;
  const boosts =
    (item.trending ? 8 : 0) +
    (item.featured ? 7 : 0) +
    (item.awardWinning ? 6 : 0) +
    (item.recentlyAdded ? 5 : 0);
  return Math.round(score + boosts);
}

function computePersonIndex(): Map<string, Person> {
  const map = new Map<string, Person>();

  const ensurePerson = (
    personId: string,
    seed: {
      name: LocalizedText;
      department: PersonDepartment;
      fallbackImage: string;
      fallbackBackdrop: string;
      isRecentlyAdded?: boolean;
      isTrending?: boolean;
    }
  ): Person => {
    const existing = map.get(personId);
    if (existing) return existing;

    const verified: VerifiedPersonRecord | undefined = VERIFIED_PEOPLE_DB[personId];

    const created: Person = {
      id: personId,
      name: verified?.name ?? seed.name,
      originalName: verified?.originalName ?? seed.name.en,
      alternateNames: verified?.alternateNames ?? [],
      biography: verified?.biography ?? null,
      careerSummary: verified?.careerSummary ?? null,
      profileImage: verified?.profileImage ?? seed.fallbackImage,
      heroBackdrop: verified?.heroBackdrop ?? seed.fallbackBackdrop,
      knownForDepartment: verified?.knownForDepartment ?? seed.department,
      secondaryDepartments: verified?.secondaryDepartments ?? [],
      nationality: verified?.nationality ?? null,
      birthDate: verified?.birthDate ?? null,
      birthPlace: verified?.birthPlace ?? null,
      knownForMovieIds: verified?.knownForMovieIds ?? [],
      awards: verified?.awards ?? [],
      popularityScore: verified?.popularityScore ?? 74,
      isFeatured: verified?.isFeatured ?? false,
      isTrending: verified?.isTrending ?? Boolean(seed.isTrending),
      isRecentlyAdded: verified?.isRecentlyAdded ?? Boolean(seed.isRecentlyAdded),
      addedOrder: verified?.addedOrder ?? 60,
      filmography: [],
    };
    map.set(personId, created);
    return created;
  };

  // Seed all verified records first
  for (const [id, record] of Object.entries(VERIFIED_PEOPLE_DB)) {
    ensurePerson(id, {
      name: record.name,
      department: record.knownForDepartment,
      fallbackImage: record.profileImage,
      fallbackBackdrop: record.heroBackdrop,
      isRecentlyAdded: record.isRecentlyAdded,
      isTrending: record.isTrending,
    });
  }

  // Index every movie & series from CATALOG (Cast + Director + Supplementary Crew)
  for (const movie of CATALOG) {
    const moviePop = getMoviePopularity(movie);

    // 1. Director(s)
    if (movie.director?.en) {
      // Handle co-directors if separated by '&' cleanly, otherwise keep single slug
      const dirId = generatePersonIdFromName(movie.director.en);
      const director = ensurePerson(dirId, {
        name: movie.director,
        department: 'Directing',
        fallbackImage: movie.poster,
        fallbackBackdrop: movie.backdrop,
        isRecentlyAdded: movie.recentlyAdded,
        isTrending: movie.trending,
      });

      const alreadyDir = director.filmography.some(
        (f) => f.movieId === movie.id && f.department === 'Directing'
      );
      if (!alreadyDir) {
        director.filmography.push({
          movieId: movie.id,
          title: movie.title,
          poster: movie.poster,
          backdrop: movie.backdrop,
          year: movie.year,
          mediaType: movie.type,
          genres: movie.genres,
          imdbScore: movie.imdbScore,
          rating: movie.rating,
          job: { en: 'Director', ar: 'مخرج', fa: 'کارگردان' },
          department: 'Directing',
          creditType: 'crew',
          popularityScore: moviePop,
          isKnownFor: director.knownForMovieIds?.includes(movie.id),
        });
      }
    }

    // 2. Cast members
    for (const actor of movie.cast) {
      const actorId = generatePersonIdFromName(actor.name.en);
      const person = ensurePerson(actorId, {
        name: actor.name,
        department: 'Acting',
        fallbackImage: movie.poster,
        fallbackBackdrop: movie.backdrop,
        isRecentlyAdded: movie.recentlyAdded,
        isTrending: movie.trending,
      });

      const alreadyCast = person.filmography.some(
        (f) => f.movieId === movie.id && f.department === 'Acting'
      );
      if (!alreadyCast) {
        person.filmography.push({
          movieId: movie.id,
          title: movie.title,
          poster: movie.poster,
          backdrop: movie.backdrop,
          year: movie.year,
          mediaType: movie.type,
          genres: movie.genres,
          imdbScore: movie.imdbScore,
          rating: movie.rating,
          character: actor.role,
          department: 'Acting',
          creditType: 'cast',
          popularityScore: moviePop,
          isKnownFor: person.knownForMovieIds?.includes(movie.id),
        });
      }
    }

    // 3. Supplementary Writers, Producers, Composers
    const extraCrew = SUPPLEMENTARY_MOVIE_CREW[movie.id] ?? [];
    for (const crew of extraCrew) {
      const person = ensurePerson(crew.personId, {
        name: crew.name,
        department: crew.department,
        fallbackImage: movie.poster,
        fallbackBackdrop: movie.backdrop,
        isRecentlyAdded: movie.recentlyAdded,
      });

      const alreadyHas = person.filmography.some(
        (f) => f.movieId === movie.id && f.department === crew.department
      );
      if (!alreadyHas) {
        person.filmography.push({
          movieId: movie.id,
          title: movie.title,
          poster: movie.poster,
          backdrop: movie.backdrop,
          year: movie.year,
          mediaType: movie.type,
          genres: movie.genres,
          imdbScore: movie.imdbScore,
          rating: movie.rating,
          job: crew.job,
          department: crew.department,
          creditType: 'crew',
          popularityScore: moviePop,
          isKnownFor: person.knownForMovieIds?.includes(movie.id),
        });
      }
    }
  }

  // Cross-link Soundtracks composers to their catalog media
  for (const album of FENZO_SOUNDTRACKS) {
    const media = CATALOG.find((m) => m.id === album.mediaId);
    if (!media) continue;
    const composerId = generatePersonIdFromName(album.composer.en.split('&')[0].trim());
    if (!composerId) continue;

    const existingComposer = map.get(composerId);
    if (existingComposer) {
      const alreadyHas = existingComposer.filmography.some(
        (f) => f.movieId === media.id && f.department === 'Composing'
      );
      if (!alreadyHas) {
        existingComposer.filmography.push({
          movieId: media.id,
          title: media.title,
          poster: media.poster,
          backdrop: media.backdrop,
          year: media.year,
          mediaType: media.type,
          genres: media.genres,
          imdbScore: media.imdbScore,
          rating: media.rating,
          job: { en: 'Original Soundtrack Composer', ar: 'مؤلف الموسيقى التصويرية', fa: 'آهنگ‌ساز موسیقی متن' },
          department: 'Composing',
          creditType: 'crew',
          popularityScore: getMoviePopularity(media),
          isKnownFor: existingComposer.knownForMovieIds?.includes(media.id),
        });
      }
    }
  }

  // Sort each person's filmography newest-first by default and enrich popularityScore
  for (const person of map.values()) {
    person.filmography.sort((a, b) => b.year - a.year || b.popularityScore - a.popularityScore);
    if (!VERIFIED_PEOPLE_DB[person.id] && person.filmography.length > 0) {
      person.popularityScore = Math.round(
        person.filmography.reduce((acc, f) => acc + f.popularityScore, 0) / person.filmography.length
      );
    }
  }

  return map;
}

const PEOPLE_INDEX = computePersonIndex();
const ALL_PEOPLE_LIST = Array.from(PEOPLE_INDEX.values());

function getUniqueMovieCount(person: Person): number {
  return new Set(person.filmography.map((f) => f.movieId)).size;
}

function getAllDepartmentsForPerson(person: Person): PersonDepartment[] {
  const set = new Set<PersonDepartment>();
  if (
    person.knownForDepartment === 'Acting' ||
    person.knownForDepartment === 'Directing' ||
    person.knownForDepartment === 'Writing' ||
    person.knownForDepartment === 'Producing' ||
    person.knownForDepartment === 'Composing'
  ) {
    set.add(person.knownForDepartment);
  }
  person.secondaryDepartments?.forEach((d) => set.add(d));
  person.filmography.forEach((f) => set.add(f.department));
  return Array.from(set);
}

export const castService = {
  getAllPeople(): Person[] {
    return [...ALL_PEOPLE_LIST].sort((a, b) => (b.popularityScore ?? 0) - (a.popularityScore ?? 0));
  },

  getUniqueWorksCount(person: Person): number {
    return getUniqueMovieCount(person);
  },

  getPersonDepartments(person: Person): PersonDepartment[] {
    return getAllDepartmentsForPerson(person);
  },

  getPersonById(personId: string): Person | null {
    const clean = decodeURIComponent(personId).trim().toLowerCase();
    return PEOPLE_INDEX.get(clean) ?? null;
  },

  getKnownForCredits(person: Person): FilmographyCredit[] {
    const byMovie = new Map<string, FilmographyCredit>();
    for (const credit of person.filmography) {
      if (!byMovie.has(credit.movieId)) {
        byMovie.set(credit.movieId, credit);
      }
    }
    const unique = Array.from(byMovie.values());
    const explicit = unique.filter((c) => person.knownForMovieIds?.includes(c.movieId));
    const rest = unique
      .filter((c) => !person.knownForMovieIds?.includes(c.movieId))
      .sort((a, b) => Number.parseFloat(b.imdbScore) - Number.parseFloat(a.imdbScore));
    return [...explicit, ...rest].slice(0, 4);
  },

  getLatestAdditionsForPerson(person: Person): FilmographyCredit[] {
    const seen = new Set<string>();
    return [...person.filmography]
      .sort((a, b) => b.year - a.year)
      .filter((c) => {
        if (seen.has(c.movieId)) return false;
        seen.add(c.movieId);
        return true;
      })
      .slice(0, 3);
  },

  getRelatedPeople(personId: string, limit = 6): Person[] {
    const target = this.getPersonById(personId);
    if (!target) return [];

    const targetMovies = new Set(target.filmography.map((f) => f.movieId));
    const targetGenres = new Set(target.filmography.flatMap((f) => f.genres));

    const scored = ALL_PEOPLE_LIST.filter((p) => p.id !== target.id).map((candidate) => {
      let score = 0;
      const candidateMovies = candidate.filmography.map((f) => f.movieId);
      const sharedMovies = candidateMovies.filter((m) => targetMovies.has(m)).length;
      score += sharedMovies * 45;

      if (candidate.knownForDepartment === target.knownForDepartment) {
        score += 14;
      }

      const sharedGenres = candidate.filmography
        .flatMap((f) => f.genres)
        .filter((g) => targetGenres.has(g)).length;
      score += Math.min(20, sharedGenres * 4);

      if (candidate.nationality?.en && candidate.nationality.en === target.nationality?.en) {
        score += 8;
      }

      return { person: candidate, score };
    });

    return scored
      .filter((s) => s.score > 0)
      .sort((a, b) => b.score - a.score || (b.person.popularityScore ?? 0) - (a.person.popularityScore ?? 0))
      .slice(0, limit)
      .map((s) => s.person);
  },

  searchPeople(query: string, departmentFilter: PersonDepartment | 'all' = 'all'): Person[] {
    const q = query.trim().toLowerCase();

    return ALL_PEOPLE_LIST.filter((person) => {
      if (departmentFilter !== 'all') {
        const depts = getAllDepartmentsForPerson(person);
        if (!depts.includes(departmentFilter)) return false;
      }

      if (!q) return true;

      const haystack = [
        person.name.en,
        person.name.ar,
        person.name.fa ?? '',
        person.originalName ?? '',
        ...(person.alternateNames ?? []),
        person.nationality?.en ?? '',
        person.nationality?.fa ?? '',
        person.nationality?.ar ?? '',
        ...person.filmography.flatMap((f) => [
          f.title.en,
          f.title.ar,
          f.title.fa ?? '',
          f.character?.en ?? '',
          f.character?.fa ?? '',
          f.job?.en ?? '',
        ]),
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    }).sort((a, b) => (b.popularityScore ?? 0) - (a.popularityScore ?? 0));
  },

  getAutocompleteSuggestions(query: string, limit = 6): Person[] {
    const q = query.trim();
    if (!q) return [];
    return this.searchPeople(q, 'all').slice(0, limit);
  },

  getExploreSections(context: {
    watchlist: string[];
    watchHistoryIds: string[];
    favoritePersonIds: string[];
  }): CastExplorerSections {
    const actors = ALL_PEOPLE_LIST.filter(
      (p) => p.knownForDepartment === 'Acting' || p.filmography.some((f) => f.department === 'Acting')
    );

    const featuredActors = [...actors]
      .filter((p) => p.isFeatured || (p.popularityScore ?? 0) >= 92)
      .sort((a, b) => (b.popularityScore ?? 0) - (a.popularityScore ?? 0))
      .slice(0, 8);

    const popularActors = [...actors]
      .sort((a, b) => (b.popularityScore ?? 0) - (a.popularityScore ?? 0))
      .slice(0, 10);

    const famousDirectors = ALL_PEOPLE_LIST.filter(
      (p) => p.knownForDepartment === 'Directing'
    )
      .sort((a, b) => (b.popularityScore ?? 0) - (a.popularityScore ?? 0))
      .slice(0, 10);

    const trendingPeople = ALL_PEOPLE_LIST.filter((p) => p.isTrending)
      .sort((a, b) => (b.popularityScore ?? 0) - (a.popularityScore ?? 0))
      .slice(0, 10);

    const recentlyAdded = [...ALL_PEOPLE_LIST]
      .filter((p) => p.isRecentlyAdded || (p.addedOrder ?? 99) <= 16)
      .sort((a, b) => (a.addedOrder ?? 99) - (b.addedOrder ?? 99))
      .slice(0, 10);

    const mostRecognizedArtists = ALL_PEOPLE_LIST.filter((p) => (p.awards?.length ?? 0) > 0)
      .sort(
        (a, b) =>
          (b.awards?.length ?? 0) - (a.awards?.length ?? 0) ||
          (b.popularityScore ?? 0) - (a.popularityScore ?? 0)
      )
      .slice(0, 10);

    // Build personalized Recommended For You based on watchlist + watchHistory + favoritePersonIds
    const affinityMovies = new Set([...context.watchlist, ...context.watchHistoryIds]);
    const favoriteGenres = new Set<string>();
    for (const mId of affinityMovies) {
      const m = CATALOG.find((c) => c.id === mId);
      m?.genres.forEach((g) => favoriteGenres.add(g));
    }
    for (const favPersonId of context.favoritePersonIds) {
      const favPerson = this.getPersonById(favPersonId);
      favPerson?.filmography.forEach((f) => f.genres.forEach((g) => favoriteGenres.add(g)));
    }

    const recommendedScored = ALL_PEOPLE_LIST.filter(
      (p) => !context.favoritePersonIds.includes(p.id)
    ).map((person) => {
      let score = (person.popularityScore ?? 70) * 0.2;
      const inUserMovies = person.filmography.filter((f) => affinityMovies.has(f.movieId)).length;
      score += inUserMovies * 28;

      const genreMatches = person.filmography
        .flatMap((f) => f.genres)
        .filter((g) => favoriteGenres.has(g)).length;
      score += Math.min(24, genreMatches * 4);

      if ((person.awards?.length ?? 0) > 0) score += 8;
      return { person, score };
    });

    const recommendedForYou = recommendedScored
      .sort((a, b) => b.score - a.score)
      .slice(0, 10)
      .map((r) => r.person);

    return {
      featuredActors,
      popularActors,
      famousDirectors,
      trendingPeople,
      recentlyAdded,
      mostRecognizedArtists,
      recommendedForYou,
    };
  },

  getMovieFullCredits(movieId: string): MovieFullCredits {
    const movie = CATALOG.find((m) => m.id === movieId);
    if (!movie) {
      return {
        leadCast: [],
        supportingCast: [],
        directors: [],
        writers: [],
        producers: [],
        composers: [],
      };
    }

    const castMembers: MovieCreditMember[] = movie.cast.map((actor, idx) => {
      const pId = generatePersonIdFromName(actor.name.en);
      const person = this.getPersonById(pId);
      return {
        personId: pId,
        name: actor.name,
        role: actor.role,
        department: 'Acting',
        creditType: 'cast',
        profileImage: person?.profileImage ?? movie.poster,
        nationality: person?.nationality ?? null,
        worksCount: person ? getUniqueMovieCount(person) : 1,
        order: idx + 1,
      };
    });

    const leadCast = castMembers.slice(0, 2);
    const supportingCast = castMembers.slice(2);

    const directors: MovieCreditMember[] = [];
    if (movie.director?.en) {
      const dirId = generatePersonIdFromName(movie.director.en);
      const dirPerson = this.getPersonById(dirId);
      directors.push({
        personId: dirId,
        name: movie.director,
        role: { en: 'Director', ar: 'مخرج', fa: 'کارگردان' },
        department: 'Directing',
        creditType: 'crew',
        profileImage: dirPerson?.profileImage ?? movie.poster,
        nationality: dirPerson?.nationality ?? null,
        worksCount: dirPerson ? getUniqueMovieCount(dirPerson) : 1,
        order: 1,
      });
    }

    const writers: MovieCreditMember[] = [];
    const producers: MovieCreditMember[] = [];
    const composers: MovieCreditMember[] = [];

    const extraCrew = SUPPLEMENTARY_MOVIE_CREW[movie.id] ?? [];
    extraCrew.forEach((crew, idx) => {
      const person = this.getPersonById(crew.personId);
      const member: MovieCreditMember = {
        personId: crew.personId,
        name: crew.name,
        role: crew.job,
        department: crew.department,
        creditType: 'crew',
        profileImage: person?.profileImage ?? movie.poster,
        nationality: person?.nationality ?? null,
        worksCount: person ? getUniqueMovieCount(person) : 1,
        order: idx + 1,
      };

      if (crew.department === 'Writing') writers.push(member);
      else if (crew.department === 'Producing') producers.push(member);
      else if (crew.department === 'Composing') composers.push(member);
    });

    return {
      leadCast,
      supportingCast,
      directors,
      writers,
      producers,
      composers,
    };
  },

  // Preserved legacy helper signatures for compatibility
  getCastForMovie(
    movieId: string
  ): { personId: string; name: LocalizedText; role: LocalizedText; profileImage: string; order: number }[] {
    const full = this.getMovieFullCredits(movieId);
    return [...full.leadCast, ...full.supportingCast].map((c) => ({
      personId: c.personId,
      name: c.name,
      role: c.role,
      profileImage: c.profileImage || '',
      order: c.order,
    }));
  },

  getCrewForMovie(
    movieId: string
  ): { department: string; job: string; name: LocalizedText; personId: string }[] {
    const full = this.getMovieFullCredits(movieId);
    return [...full.directors, ...full.writers, ...full.producers, ...full.composers].map((c) => ({
      department: c.department,
      job: c.role.en,
      name: c.name,
      personId: c.personId,
    }));
  },
};
