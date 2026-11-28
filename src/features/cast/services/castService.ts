import { CATALOG } from '../../../data/catalog';
import { LocalizedText } from '../../../types/streaming';
import { MovieCredit, Person } from '../models/castModel';

// Verified biographical database for real catalog creators and cast members
const VERIFIED_PEOPLE_INDEX: Record<string, {
  name: LocalizedText;
  originalName: string;
  biography: LocalizedText;
  profileImage: string;
  knownForDepartment: string;
}> = {
  'denis-villeneuve': {
    name: {
      en: 'Denis Villeneuve',
      ar: 'دينيس فيلنوف',
      fa: 'دنی ویلنوو',
    },
    originalName: 'Denis Villeneuve',
    biography: {
      en: 'Acclaimed French-Canadian filmmaker known for monumental sci-fi epics including Dune, Arrival, and Blade Runner 2049.',
      ar: 'مخرج سينمائي فرنسي كندي بارز اشتهر بأعمال الخيال العلمي الملحمية مثل "كثيب" و"الوصول".',
      fa: 'فیلمساز برجسته فرانسوی-کانادایی شناخته‌شده برای آثار حماسی علمی‌تخیلی نظیر تل‌ماسه و ورود.',
    },
    profileImage: '/images/movies/dune-part-two-backdrop.jpg',
    knownForDepartment: 'Directing',
  },
  'christopher-nolan': {
    name: {
      en: 'Christopher Nolan',
      ar: 'كريستوفر نولان',
      fa: 'کریستوفر نولان',
    },
    originalName: 'Christopher Nolan',
    biography: {
      en: 'British-American filmmaker renowned for nonlinear storytelling, practical special effects, and cinematic masterpieces like The Dark Knight and Oppenheimer.',
      ar: 'مخرج بريطاني أمريكي مشهور بأسلوبه السردي غير الخطي وأعماله السينمائية الضخمة مثل أوبنهايمر.',
      fa: 'فیلمساز برجسته بریتانیایی-آمریکایی شهرت‌یافته برای داستان‌سرایی غیرخطی و شاهکارهایی چون اپنهایمر و شوالیه تاریکی.',
    },
    profileImage: '/images/movies/oppenheimer-backdrop.jpg',
    knownForDepartment: 'Directing',
  },
  'asghar-farhadi': {
    name: {
      en: 'Asghar Farhadi',
      ar: 'أصغر فرهادي',
      fa: 'اصغر فرهادی',
    },
    originalName: 'اصغر فرهادی',
    biography: {
      en: 'Award-winning Iranian film director and screenwriter whose works explore complex human ethics and social relationships, winning two Academy Awards for Best Foreign Language Film.',
      ar: 'مخرج وسيناريست إيراني حائز على جائزتي أوسكار، تُعنى أعماله باستكشاف التعقيدات الأخلاقية والعلاقات الإنسانية.',
      fa: 'کارگردان و فیلمنامه‌نویس برجسته ایرانی و برنده دو جایزه اسکار، کاوشگر عمیق روابط انسانی و چالش‌های اخلاقی.',
    },
    profileImage: '/images/movies/a-separation-backdrop.jpg',
    knownForDepartment: 'Directing',
  },
  'timothee-chalamet': {
    name: {
      en: 'Timothée Chalamet',
      ar: 'تيموثي شالاميه',
      fa: 'تیموتی شالامی',
    },
    originalName: 'Timothée Chalamet',
    biography: {
      en: 'Academy Award-nominated actor recognized for his magnetic performances in Dune, Call Me By Your Name, and Little Women.',
      ar: 'ممثل مرشح لجائزة الأوسكار اشتهر بأدائه المميز في ملحمة "كثيب" وأفلام أخرى.',
      fa: 'بازیگر نامزد جایزه اسکار شناخته‌شده برای بازی‌های تاثیرگذار در فیلم‌های تل‌ماسه و زنان کوچک.',
    },
    profileImage: '/images/movies/dune-part-two-poster.jpg',
    knownForDepartment: 'Acting',
  },
  'payman-maadi': {
    name: {
      en: 'Payman Maadi',
      ar: 'بيمان معادي',
      fa: 'پیمان معادی',
    },
    originalName: 'پیمان معادی',
    biography: {
      en: 'Internationally acclaimed Iranian-American actor and filmmaker, celebrated for his intense performances in A Separation and About Elly.',
      ar: 'ممثل ومخرج إيراني أمريكي ذو صيت عالمي، عُرف بأدائه القوي في فيلمي "فصل" و"عن إلي".',
      fa: 'بازیگر و فیلمساز برجسته ایرانی-آمریکایی، درخشان در آثار ماندگار سینمای ایران و جهان.',
    },
    profileImage: '/images/movies/a-separation-poster.jpg',
    knownForDepartment: 'Acting',
  },
  'leila-hatami': {
    name: {
      en: 'Leila Hatami',
      ar: 'ليلى حاتمي',
      fa: 'لیلا حاتمی',
    },
    originalName: 'لیلا حاتمی',
    biography: {
      en: 'Celebrated Iranian actress known globally for her nuanced, deeply moving portrayal in A Separation and numerous international film festivals.',
      ar: 'ممثلة إيرانية شهيرة عالمياً بأدائها الراقي والمؤثر في فيلم "فصل" والمهرجانات الدولية.',
      fa: 'بازیگر برجسته ایرانی و چهره شناخته‌شده جهانی با نقش‌آفرینی‌های درخشان و تحسین‌شده در سطح بین‌المللی.',
    },
    profileImage: '/images/movies/a-separation-backdrop.jpg',
    knownForDepartment: 'Acting',
  },
};

function generatePersonIdFromName(nameStr: string): string {
  return nameStr
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export const castService = {
  getCastForMovie(movieId: string): { personId: string; name: LocalizedText; role: LocalizedText; profileImage: string; order: number }[] {
    const movie = CATALOG.find((m) => m.id === movieId);
    if (!movie || !movie.cast) return [];

    return movie.cast.map((actor, idx) => {
      const pId = generatePersonIdFromName(actor.name.en);
      const verified = VERIFIED_PEOPLE_INDEX[pId];
      return {
        personId: pId,
        name: actor.name,
        role: actor.role,
        profileImage: verified?.profileImage || movie.poster,
        order: idx + 1,
      };
    });
  },

  getCrewForMovie(movieId: string): { department: string; job: string; name: LocalizedText; personId: string }[] {
    const movie = CATALOG.find((m) => m.id === movieId);
    if (!movie) return [];

    const crewList: { department: string; job: string; name: LocalizedText; personId: string }[] = [];

    if (movie.director) {
      const pId = generatePersonIdFromName(movie.director.en);
      crewList.push({
        department: 'Directing',
        job: 'Director',
        name: movie.director,
        personId: pId,
      });
    }

    // Add standard supporting verified crew categories based on movie credits where applicable
    if (movie.id === 'dune-part-two') {
      crewList.push(
        { department: 'Writing', job: 'Screenplay', name: { en: 'Jon Spaihts', ar: 'جون سبايتس', fa: 'جان اسپایتس' }, personId: 'jon-spaihts' },
        { department: 'Composer', job: 'Original Music', name: { en: 'Hans Zimmer', ar: 'هانز زيمر', fa: 'هانس زیمر' }, personId: 'hans-zimmer' }
      );
    } else if (movie.id === 'oppenheimer' || movie.id === 'the-dark-knight') {
      crewList.push(
        { department: 'Composer', job: 'Original Music', name: { en: 'Ludwig Göransson', ar: 'لودفيغ غورانسون', fa: 'لودویگ گورانسون' }, personId: 'ludwig-goransson' }
      );
    } else if (movie.id === 'a-separation' || movie.id === 'about-elly') {
      crewList.push(
        { department: 'Writing', job: 'Screenplay & Writer', name: movie.director, personId: generatePersonIdFromName(movie.director.en) }
      );
    }

    return crewList;
  },

  getPersonById(personId: string): Person | null {
    const verified = VERIFIED_PEOPLE_INDEX[personId];
    // Search catalog for any matching actor or director
    const filmography: Person['filmography'] = [];

    for (const m of CATALOG) {
      const isDirector = m.director && generatePersonIdFromName(m.director.en) === personId;
      const matchedCast = m.cast.find((c) => generatePersonIdFromName(c.name.en) === personId);

      if (isDirector) {
        filmography.push({
          movieId: m.id,
          title: m.title,
          poster: m.poster,
          year: m.year,
          job: 'Director',
          creditType: 'crew',
        });
      }

      if (matchedCast) {
        filmography.push({
          movieId: m.id,
          title: m.title,
          poster: m.poster,
          year: m.year,
          character: matchedCast.role.en,
          creditType: 'cast',
        });
      }
    }

    if (!verified && filmography.length === 0) {
      return null;
    }

    const fallbackName = filmography.length > 0 ? { en: personId.replace(/-/g, ' '), ar: personId, fa: personId } : { en: 'Unknown', ar: 'غير معروف', fa: 'ناشناس' };

    return {
      id: personId,
      name: verified ? verified.name : fallbackName,
      originalName: verified ? verified.originalName : null,
      biography: verified ? verified.biography : null,
      profileImage: verified ? verified.profileImage : (filmography[0]?.poster || null),
      knownForDepartment: verified ? verified.knownForDepartment : (filmography.some((f) => f.creditType === 'cast') ? 'Acting' : 'Directing'),
      filmography,
    };
  },
};
