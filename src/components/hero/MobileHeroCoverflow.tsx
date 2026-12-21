import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AppIcon } from '../icons';
import { MediaImage } from '../MediaImage';
import { GENRE_LABELS } from '../../i18n/translations';
import { isRtlLanguage, Language, MediaItem, tText } from '../../types/streaming';
import { HeroEntry } from './heroScheduleData';

interface MobileHeroCoverflowProps {
  entries: HeroEntry[];
  activeIndex: number;
  catalog: MediaItem[];
  language: Language;
  watchlist?: string[];
  prefersReducedMotion: boolean | null;
  onSelectIndex: (index: number) => void;
  onPrev: () => void;
  onNext: () => void;
  onPlay: (item: MediaItem) => void;
  onOpenDetails: (item: MediaItem) => void;
  onToggleWatchlist?: (id: string) => void;
}

const MOBILE_HERO_COPY: Record<
  Language,
  {
    detail: string;
    watchNow: string;
    addList: string;
    inList: string;
    movie: string;
    series: string;
    trendingToday: string;
    moviesTab: string;
    seriesTab: string;
    share: string;
  }
> = {
  fa: {
    detail: 'جزئیات',
    watchNow: 'تماشا کنید',
    addList: 'لیست من',
    inList: 'در لیست',
    movie: 'فیلم سینمایی',
    series: 'سریال',
    trendingToday: 'پرطرفدار امروز',
    moviesTab: 'فیلم‌ها',
    seriesTab: 'سریال‌ها',
    share: 'اشتراک‌گذاری',
  },
  ar: {
    detail: 'التفاصيل',
    watchNow: 'شاهد الآن',
    addList: 'قائمتي',
    inList: 'في القائمة',
    movie: 'فيلم',
    series: 'مسلسل',
    trendingToday: 'الأكثر رواجاً اليوم',
    moviesTab: 'أفلام',
    seriesTab: 'مسلسلات',
    share: 'مشاركة',
  },
  en: {
    detail: 'Detail',
    watchNow: 'WATCH NOW',
    addList: 'Add List',
    inList: 'In List',
    movie: 'Movie',
    series: 'TV Series',
    trendingToday: 'Trending Today',
    moviesTab: 'Movies',
    seriesTab: 'TV Series',
    share: 'Share',
  },
};

export const MobileHeroCoverflow: React.FC<MobileHeroCoverflowProps> = ({
  entries,
  activeIndex,
  catalog,
  language,
  watchlist = [],
  prefersReducedMotion,
  onSelectIndex,
  onPrev,
  onNext,
  onPlay,
  onOpenDetails,
  onToggleWatchlist,
}) => {
  const copy = MOBILE_HERO_COPY[language];
  const isRtl = isRtlLanguage(language);
  const [trendingTab, setTrendingTab] = useState<'movie' | 'series'>('movie');

  const count = entries.length;
  const safeIdx = count > 0 ? ((activeIndex % count) + count) % count : 0;
  const activeEntry = entries[safeIdx];
  const prevIdx = count > 1 ? (safeIdx - 1 + count) % count : safeIdx;
  const nextIdx = count > 1 ? (safeIdx + 1) % count : safeIdx;
  const prevEntry = entries[prevIdx];
  const nextEntry = entries[nextIdx];

  const trendingItems = useMemo(() => {
    const filtered = catalog.filter(
      (item) => !item.id.startsWith('notif-') && item.type === trendingTab
    );
    const prioritized = [
      ...filtered.filter((item) => item.trending || item.featured),
      ...filtered.filter((item) => !item.trending && !item.featured),
    ];
    return prioritized.slice(0, 10);
  }, [catalog, trendingTab]);

  if (!activeEntry) return null;

  const activeMedia = activeEntry.media;
  const title = tText(activeMedia.title, language);
  const isInWatchlist = watchlist.includes(activeMedia.id);
  const genresLine = activeMedia.genres
    .slice(0, 2)
    .map((g) => GENRE_LABELS[g]?.[language] ?? g)
    .join(', ');
  const typeLabel = activeMedia.type === 'series' ? copy.series : copy.movie;

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/movie/${encodeURIComponent(activeMedia.id)}`;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: `${title} — FENZO`, url: shareUrl });
      } catch {
        // User cancelled share sheet
      }
    }
  };

  return (
    <div className="md:hidden relative w-full min-h-[100dvh] flex flex-col bg-[#080B09] text-[#F5F7F4] overflow-hidden pt-[max(4rem,calc(env(safe-area-inset-top)+3.5rem))] pb-6">
      {/* Blurred Atmospheric Artwork Backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <AnimatePresence mode="sync">
          <motion.div
            key={activeMedia.id}
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 0.42 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 scale-110 blur-[36px]"
          >
            <MediaImage
              src={activeMedia.poster || activeMedia.backdrop}
              alt=""
              contentId={activeMedia.id}
              titleFallback={title}
              loading="eager"
              fetchPriority="high"
              sizes="100vw"
              className="h-full w-full"
            />
          </motion.div>
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-b from-[#080B09]/72 via-[#080B09]/56 to-[#080B09]" />
        <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#080B09] via-[#080B09]/92 to-transparent" />
      </div>

      {/* Centered Coverflow Poster Carousel */}
      <div className="relative z-10 mt-2 w-full flex items-center justify-center px-0">
        <div className="relative flex w-full items-center justify-center h-[clamp(300px,46dvh,420px)]">
          {/* Left Peeking Neighbor Poster */}
          {count > 1 && prevEntry && (
            <button
              type="button"
              onClick={() => (isRtl ? onNext() : onPrev())}
              aria-label={tText(prevEntry.media.title, language)}
              className="absolute start-[-22%] sm:start-[-14%] z-0 w-[56%] max-w-[230px] aspect-[2/3] overflow-hidden rounded-[22px] opacity-45 scale-[0.84] border border-white/10 shadow-2xl cursor-pointer transition-all duration-300 active:scale-[0.81]"
            >
              <MediaImage
                src={prevEntry.media.poster || prevEntry.media.backdrop}
                alt={tText(prevEntry.media.title, language)}
                contentId={prevEntry.media.id}
                titleFallback={tText(prevEntry.media.title, language)}
                loading="lazy"
                sizes="220px"
                className="h-full w-full"
              />
            </button>
          )}

          {/* Right Peeking Neighbor Poster */}
          {count > 1 && nextEntry && (
            <button
              type="button"
              onClick={() => (isRtl ? onPrev() : onNext())}
              aria-label={tText(nextEntry.media.title, language)}
              className="absolute end-[-22%] sm:end-[-14%] z-0 w-[56%] max-w-[230px] aspect-[2/3] overflow-hidden rounded-[22px] opacity-45 scale-[0.84] border border-white/10 shadow-2xl cursor-pointer transition-all duration-300 active:scale-[0.81]"
            >
              <MediaImage
                src={nextEntry.media.poster || nextEntry.media.backdrop}
                alt={tText(nextEntry.media.title, language)}
                contentId={nextEntry.media.id}
                titleFallback={tText(nextEntry.media.title, language)}
                loading="lazy"
                sizes="220px"
                className="h-full w-full"
              />
            </button>
          )}

          {/* Center Dominant Active Poster */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeMedia.id}
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0.4, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0.35, scale: 0.95 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              onClick={() => onOpenDetails(activeMedia)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onOpenDetails(activeMedia);
                }
              }}
              className="relative z-10 h-full aspect-[2/3] max-w-[70vw] overflow-hidden rounded-[26px] border border-white/[0.14] bg-[#111512] shadow-[0_28px_60px_-14px_rgba(0,0,0,0.88)] cursor-pointer active:scale-[0.985] transition-transform"
            >
              <MediaImage
                src={activeMedia.poster || activeMedia.backdrop}
                alt={title}
                contentId={activeMedia.id}
                titleFallback={title}
                loading="eager"
                fetchPriority="high"
                sizes="(max-width: 768px) 72vw, 320px"
                className="h-full w-full"
              />

              {/* Subtle Bottom Scrim inside poster for crisp edge */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#080B09]/70 to-transparent"
              />

              {/* Floating Top-Start Quick Bookmark + Share Capsule */}
              <div
                className="absolute top-3 start-3 z-20 flex items-center gap-1.5"
                onClick={(e) => e.stopPropagation()}
              >
                {onToggleWatchlist && (
                  <button
                    type="button"
                    onClick={() => onToggleWatchlist(activeMedia.id)}
                    aria-label={isInWatchlist ? copy.inList : copy.addList}
                    aria-pressed={isInWatchlist}
                    className={`flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-xl border transition-colors cursor-pointer ${
                      isInWatchlist
                        ? 'bg-[#70E000] text-[#080B09] border-[#70E000]'
                        : 'bg-[#080B09]/58 text-white border-white/18 hover:bg-[#080B09]/80'
                    }`}
                  >
                    <AppIcon
                      name={isInWatchlist ? 'media.watchlistAdded' : 'media.watchlist'}
                      size={16}
                      filled={isInWatchlist}
                      className={isInWatchlist ? '!text-[#080B09]' : ''}
                    />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void handleShare()}
                  aria-label={copy.share}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#080B09]/58 backdrop-blur-xl border border-white/18 text-white hover:bg-[#080B09]/80 transition-colors cursor-pointer"
                >
                  <AppIcon name="media.share" size={16} />
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Centered Editorial Title + Metadata */}
      <div className="relative z-10 mt-5 px-5 text-center">
        <h1 className="text-[clamp(1.5rem,6vw,2rem)] font-extrabold tracking-tight text-[#F5F7F4] leading-tight line-clamp-1">
          {title}
        </h1>
        <p className="mt-1.5 flex items-center justify-center flex-wrap gap-x-1.5 text-[12.5px] font-medium text-[#A9B1AC] line-clamp-1">
          <span>{typeLabel}</span>
          {genresLine && (
            <>
              <span aria-hidden="true" className="opacity-45">·</span>
              <span>{genresLine}</span>
            </>
          )}
          {activeMedia.imdbScore && (
            <>
              <span aria-hidden="true" className="opacity-45">·</span>
              <span className="inline-flex items-center gap-0.5 text-[#70E000] font-semibold tabular-nums">
                <AppIcon name="media.rating" size={12} filled className="text-[#70E000]" />
                {activeMedia.imdbScore}
              </span>
            </>
          )}
        </p>
      </div>

      {/* Signature 3-Action Thumb Row */}
      <div className="relative z-10 mt-5 px-5 flex items-center justify-center gap-3.5 max-w-[390px] w-full mx-auto">
        <button
          type="button"
          onClick={() => onOpenDetails(activeMedia)}
          className="flex flex-col items-center justify-center gap-1 min-w-[64px] min-h-[52px] rounded-2xl text-[#D8DDD9] hover:text-white active:scale-95 transition-all cursor-pointer"
        >
          <AppIcon name="ui.info" size={20} />
          <span className="text-[11px] font-medium whitespace-nowrap">{copy.detail}</span>
        </button>

        <button
          type="button"
          onClick={() => onPlay(activeMedia)}
          className="h-[52px] flex-1 max-w-[200px] inline-flex items-center justify-center gap-2 rounded-full bg-[#70E000] text-[#080B09] text-[13.5px] font-extrabold tracking-wide shadow-[0_12px_30px_-8px_rgba(112,224,0,0.55)] active:scale-[0.97] transition-transform cursor-pointer"
        >
          <AppIcon name="media.play" size={15} filled className="!text-[#080B09]" />
          <span className="whitespace-nowrap">{copy.watchNow}</span>
        </button>

        <button
          type="button"
          onClick={() =>
            onToggleWatchlist ? onToggleWatchlist(activeMedia.id) : onOpenDetails(activeMedia)
          }
          aria-pressed={isInWatchlist}
          className={`flex flex-col items-center justify-center gap-1 min-w-[64px] min-h-[52px] rounded-2xl active:scale-95 transition-all cursor-pointer ${
            isInWatchlist ? 'text-[#70E000]' : 'text-[#D8DDD9] hover:text-white'
          }`}
        >
          <AppIcon
            name={isInWatchlist ? 'media.watchlistAdded' : 'media.watchlist'}
            size={20}
            filled={isInWatchlist}
          />
          <span className="text-[11px] font-medium whitespace-nowrap">
            {isInWatchlist ? copy.inList : copy.addList}
          </span>
        </button>
      </div>

      {/* Minimal Active Slide Dots */}
      {count > 1 && (
        <div
          className="relative z-10 mt-4 flex items-center justify-center gap-1.5"
          aria-label="Hero slides"
        >
          {entries.slice(0, 7).map((entry, idx) => {
            const active = idx === safeIdx;
            return (
              <button
                key={`${entry.day}:${entry.media.id}`}
                type="button"
                onClick={() => onSelectIndex(idx)}
                aria-label={`${idx + 1}: ${tText(entry.media.title, language)}`}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  active ? 'w-5 bg-[#70E000]' : 'w-1.5 bg-white/25 hover:bg-white/45'
                }`}
              />
            );
          })}
        </div>
      )}

      {/* Trending Today Peek Strip (Matches Reference Panel 2) */}
      {trendingItems.length > 0 && (
        <div className="relative z-10 mt-7">
          <div className="flex items-center justify-between px-4 mb-3">
            <h2 className="text-[16px] font-bold tracking-tight text-[#F5F7F4]">
              {copy.trendingToday}
            </h2>
            <div className="flex items-center gap-3 text-[12.5px] font-semibold">
              <button
                type="button"
                onClick={() => setTrendingTab('movie')}
                className={`transition-colors cursor-pointer py-1 ${
                  trendingTab === 'movie'
                    ? 'text-[#70E000]'
                    : 'text-[#8F9892] hover:text-[#F5F7F4]'
                }`}
              >
                {copy.moviesTab}
              </button>
              <button
                type="button"
                onClick={() => setTrendingTab('series')}
                className={`transition-colors cursor-pointer py-1 ${
                  trendingTab === 'series'
                    ? 'text-[#70E000]'
                    : 'text-[#8F9892] hover:text-[#F5F7F4]'
                }`}
              >
                {copy.seriesTab}
              </button>
            </div>
          </div>

          <div className="flex gap-3 overflow-x-auto no-scrollbar px-4 snap-x snap-mandatory">
            {trendingItems.map((item) => {
              const itemTitle = tText(item.title, language);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onOpenDetails(item)}
                  className="snap-start shrink-0 w-[132px] text-start group cursor-pointer active:scale-[0.97] transition-transform"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-[#141816] border border-white/[0.08]">
                    <MediaImage
                      src={item.backdrop || item.poster}
                      alt={itemTitle}
                      contentId={item.id}
                      titleFallback={itemTitle}
                      loading="lazy"
                      sizes="140px"
                      className="h-full w-full"
                    />
                    {item.imdbScore && (
                      <span className="absolute bottom-1.5 end-1.5 inline-flex items-center gap-0.5 rounded-md bg-[#080B09]/78 backdrop-blur-md px-1.5 py-0.5 text-[10px] font-bold text-[#70E000] tabular-nums">
                        {item.imdbScore}
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-[12px] font-semibold text-[#E5EAE6] truncate">
                    {itemTitle}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
