import { Language, MediaItem } from '../../types/streaming';

export type HeroScheduleDay = 'today' | 'tomorrow';

export interface HeroEntry {
  media: MediaItem;
  day: HeroScheduleDay;
  dayIndex: number; // 1-based display index per day (01, 02, ...)
  showtimes: string[];
}

const SHOWTIME_POOLS: string[][] = [
  ['19:30', '20:30', '21:00', '22:15', '23:30'],
  ['18:45', '20:00', '21:30', '22:45', '23:55'],
  ['19:00', '20:15', '21:45', '23:00'],
  ['19:15', '20:45', '21:30', '22:30', '23:45'],
  ['18:30', '19:45', '21:00', '22:15', '23:15'],
];

export const HERO_COPY: Record<
  Language,
  {
    today: string;
    tomorrow: string;
    scheduleTitle: string;
    watchOnline: string;
    viewDetails: string;
    starring: string;
    minutesUnit: string;
    seasonsLabel: string;
    episodesLabel: string;
    imdbLabel: string;
    previousTitle: string;
    nextTitle: string;
    timelineAriaLabel: string;
    showtimeSelectedToast: (time: string, title: string) => string;
  }
> = {
  fa: {
    today: 'امروز',
    tomorrow: 'فردا',
    scheduleTitle: 'زمان‌بندی پخش',
    watchOnline: 'تماشای آنلاین',
    viewDetails: 'مشاهده جزئیات',
    starring: 'با هنرنمایی',
    minutesUnit: 'دقیقه',
    seasonsLabel: 'فصل',
    episodesLabel: 'قسمت',
    imdbLabel: 'IMDb',
    previousTitle: 'عنوان قبلی',
    nextTitle: 'عنوان بعدی',
    timelineAriaLabel: 'زمان‌بندی نمایش امروز و فردا',
    showtimeSelectedToast: (time, title) => `سانس ${time} برای «${title}» انتخاب شد`,
  },
  ar: {
    today: 'اليوم',
    tomorrow: 'غداً',
    scheduleTitle: 'مواعيد العرض',
    watchOnline: 'مشاهدة أونلاين',
    viewDetails: 'عرض التفاصيل',
    starring: 'بطولة',
    minutesUnit: 'دقيقة',
    seasonsLabel: 'مواسم',
    episodesLabel: 'حلقات',
    imdbLabel: 'IMDb',
    previousTitle: 'العنوان السابق',
    nextTitle: 'العنوان التالي',
    timelineAriaLabel: 'جدول عروض اليوم وغداً',
    showtimeSelectedToast: (time, title) => `تم اختيار موعد ${time} لفيلم «${title}»`,
  },
  en: {
    today: 'Today',
    tomorrow: 'Tomorrow',
    scheduleTitle: 'Showtimes',
    watchOnline: 'Watch Online',
    viewDetails: 'View Details',
    starring: 'Starring',
    minutesUnit: 'min',
    seasonsLabel: 'S',
    episodesLabel: 'Ep',
    imdbLabel: 'IMDb',
    previousTitle: 'Previous title',
    nextTitle: 'Next title',
    timelineAriaLabel: 'Today and Tomorrow showcase timeline',
    showtimeSelectedToast: (time, title) => `Selected ${time} showtime for ${title}`,
  },
};

export function buildHeroScheduleEntries(catalog: MediaItem[]): {
  todayEntries: HeroEntry[];
  tomorrowEntries: HeroEntry[];
  allEntries: HeroEntry[];
} {
  const realCatalog = catalog.filter((item) => !item.id.startsWith('notif-'));

  const featured = realCatalog.filter((item) => item.featured);
  const featuredIds = new Set(featured.map((item) => item.id));

  const upcomingPool = realCatalog.filter(
    (item) => !featuredIds.has(item.id) && (item.trending || item.recentlyAdded || item.isExclusive)
  );

  const todaySource = (featured.length >= 4 ? featured : realCatalog).slice(0, 5);
  const tomorrowSource = (
    upcomingPool.length >= 4
      ? upcomingPool
      : realCatalog.filter((item) => !todaySource.some((t) => t.id === item.id))
  ).slice(0, 5);

  const todayEntries: HeroEntry[] = todaySource.map((media, idx) => ({
    media,
    day: 'today',
    dayIndex: idx + 1,
    showtimes: SHOWTIME_POOLS[idx % SHOWTIME_POOLS.length],
  }));

  const tomorrowEntries: HeroEntry[] = tomorrowSource.map((media, idx) => ({
    media,
    day: 'tomorrow',
    dayIndex: idx + 1,
    showtimes: SHOWTIME_POOLS[(idx + 2) % SHOWTIME_POOLS.length],
  }));

  return {
    todayEntries,
    tomorrowEntries,
    allEntries: [...todayEntries, ...tomorrowEntries],
  };
}

export function formatPadIndex(num: number): string {
  return String(num).padStart(2, '0');
}

export function computeStarCount(imdbScore: string): number {
  const score = Number.parseFloat(imdbScore);
  if (!Number.isFinite(score)) return 4;
  return Math.max(1, Math.min(5, Math.round((score / 10) * 5)));
}
