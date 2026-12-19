import React, { useEffect, useState } from 'react';
import { AppIcon } from '../../../components/icons';
import { Episode, Language, MediaItem, tText } from '../../../types/streaming';
import { MediaImage } from '../../../components/MediaImage';
import { useDelayedLoading, WatchHistorySkeleton } from '../../../components/Skeleton';
import { WatchHistoryEntry, WatchHistoryFilter } from '../models/watchHistoryModel';
import { formatWatchedDateTime } from '../services/watchHistoryService';
import { MagneticButton } from '../../../components/ui/MagneticButton';

interface WatchHistoryPageProps {
  catalog: MediaItem[];
  language: Language;
  entries: WatchHistoryEntry[];
  filter: WatchHistoryFilter;
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  onChangeFilter: (filter: WatchHistoryFilter) => void;
  onResume: (item: MediaItem, episode?: Episode, seasonNumber?: number) => void;
  onOpenDetails: (item: MediaItem) => void;
  onRemoveEntry: (key: string) => void;
  onClearAll: () => void;
  onExploreCatalog: () => void;
}

const COPY: Record<
  Language,
  {
    kicker: string;
    title: string;
    subtitle: string;
    filterAll: string;
    filterMovies: string;
    filterSeries: string;
    clearAll: string;
    confirmTitle: string;
    confirmBody: string;
    confirmAction: string;
    cancel: string;
    emptyTitle: string;
    emptyBody: string;
    exploreCta: string;
    resume: string;
    watchAgain: string;
    completed: string;
    details: string;
    remove: string;
    lastWatched: string;
    movieLabel: string;
    seriesLabel: string;
  }
> = {
  en: {
    kicker: 'Playback Log',
    title: 'Watch History',
    subtitle: 'Pick up right where you left off across films and series episodes.',
    filterAll: 'All',
    filterMovies: 'Movies',
    filterSeries: 'Series',
    clearAll: 'Clear History',
    confirmTitle: 'Clear entire watch history?',
    confirmBody:
      'All recorded movies, episode progress positions, and timestamps will be permanently removed from this device.',
    confirmAction: 'Yes, Clear All',
    cancel: 'Cancel',
    emptyTitle: 'Your watch history is empty',
    emptyBody: 'Start watching any film or series on FENZO and your playback progress will appear here.',
    exploreCta: 'Explore Catalog',
    resume: 'Resume',
    watchAgain: 'Watch Again',
    completed: 'Completed',
    details: 'Details',
    remove: 'Remove from history',
    lastWatched: 'Last watched',
    movieLabel: 'Movie',
    seriesLabel: 'Series',
  },
  ar: {
    kicker: 'سجل المشاهدة',
    title: 'سجلّك السينمائي',
    subtitle: 'استأنف المشاهدة من اللحظة التي توقفت عندها للأفلام والمسلسلات.',
    filterAll: 'الكل',
    filterMovies: 'الأفلام',
    filterSeries: 'المسلسلات',
    clearAll: 'مسح السجل',
    confirmTitle: 'هل تريد مسح سجل المشاهدة بالكامل؟',
    confirmBody: 'سيتم حذف جميع الأفلام والحلقات ونِسَب التقدم المحفوظة من هذا الجهاز نهائياً.',
    confirmAction: 'نعم، امسح الكل',
    cancel: 'إلغاء',
    emptyTitle: 'سجل المشاهدة فارغ',
    emptyBody: 'ابدأ بمشاهدة أي فيلم أو مسلسل على FENZO ليظهر تقدمك هنا.',
    exploreCta: 'استكشاف المكتبة',
    resume: 'استئناف',
    watchAgain: 'مشاهدة مجدداً',
    completed: 'مكتمل',
    details: 'التفاصيل',
    remove: 'حذف من السجل',
    lastWatched: 'آخر مشاهدة',
    movieLabel: 'فيلم',
    seriesLabel: 'مسلسل',
  },
  fa: {
    kicker: 'گزارش پخش',
    title: 'تاریخچه تماشا',
    subtitle: 'ادامه تماشای فیلم‌ها و قسمت‌های سریال دقیقاً از لحظه‌ای که متوقف شدید.',
    filterAll: 'همه',
    filterMovies: 'فیلم‌ها',
    filterSeries: 'سریال‌ها',
    clearAll: 'پاک کردن تاریخچه',
    confirmTitle: 'تمام تاریخچه تماشا پاک شود؟',
    confirmBody:
      'تمامی فیلم‌ها، قسمت‌ها و زمان توقف ذخیره‌شده به‌صورت دائمی از این دستگاه حذف خواهند شد.',
    confirmAction: 'بله، همه را پاک کن',
    cancel: 'انصراف',
    emptyTitle: 'تاریخچه تماشای شما خالی است',
    emptyBody: 'با پخش هر فیلم یا سریال در FENZO، پیشرفت پخش شما اینجا ثبت می‌شود.',
    exploreCta: 'مرور کاتالوگ',
    resume: 'ادامه پخش',
    watchAgain: 'تماشای مجدد',
    completed: 'تکمیل‌شده',
    details: 'جزئیات',
    remove: 'حذف از تاریخچه',
    lastWatched: 'آخرین تماشا',
    movieLabel: 'فیلم',
    seriesLabel: 'سریال',
  },
};

export const WatchHistoryPage: React.FC<WatchHistoryPageProps> = ({
  catalog,
  language,
  entries,
  filter,
  isLoading = false,
  error = null,
  onRetry,
  onChangeFilter,
  onResume,
  onOpenDetails,
  onRemoveEntry,
  onClearAll,
  onExploreCatalog,
}) => {
  const copy = COPY[language];
  const [confirmOpen, setConfirmOpen] = useState(false);
  const showSkeleton = useDelayedLoading(Boolean(isLoading) && entries.length === 0, 100);

  useEffect(() => {
    if (!confirmOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setConfirmOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmOpen]);

  if (showSkeleton) {
    return <WatchHistorySkeleton />;
  }

  if (isLoading && entries.length === 0) {
    return <div className="min-h-[60vh]" aria-busy="true" />;
  }

  if (error && entries.length === 0) {
    const errorTitle =
      language === 'fa'
        ? 'خطا در بارگذاری تاریخچه تماشا'
        : language === 'ar'
        ? 'تعذر تحميل سجل المشاهدة'
        : 'Unable to load watch history';
    const retryLabel =
      language === 'fa' ? 'تلاش مجدد' : language === 'ar' ? 'إعادة المحاولة' : 'Try Again';

    return (
      <div className="fenzo-shell py-20">
        <div className="fenzo-surface mx-auto max-w-lg rounded-3xl p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#3E414A]/15 dark:bg-[#202329] text-[#2D6200] dark:text-[#70E000] ring-1 ring-[#111412]/10 dark:ring-white/10">
            <AppIcon name="ui.error" size="xl" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-[#101114] dark:text-[#F5F5F7]">{errorTitle}</h2>
          <p className="mt-2 text-sm text-[#191A1F]/75 dark:text-[#9D9FA8]">{error}</p>
          {onRetry && (
            <MagneticButton
              type="button"
              variant="custom"
              magneticStrength="strong"
              onClick={onRetry}
              className="fenzo-btn fenzo-btn-primary mt-6 min-h-[42px] px-5 text-xs sm:text-sm"
            >
              <AppIcon name="ui.reset" size="xs" />
              <span>{retryLabel}</span>
            </MagneticButton>
          )}
        </div>
      </div>
    );
  }

  const remainingUnit =
    language === 'fa' ? 'دقیقه مانده' : language === 'ar' ? 'د متبقية' : 'm left';

  const visibleEntries =
    filter === 'all' ? entries : entries.filter((e) => e.mediaType === filter);

  const findTargetEpisode = (media: MediaItem, entry: WatchHistoryEntry): Episode | undefined => {
    if (!entry.episodeId || !media.seasons) return undefined;
    for (const season of media.seasons) {
      const ep = season.episodes.find((e) => e.id === entry.episodeId);
      if (ep) return ep;
    }
    return undefined;
  };

  return (
    <div className="fenzo-shell pt-8 pb-28 md:pb-16 fenzo-loaded-reveal">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#9D9FA8]/25 dark:border-[#9D9FA8]/20 pb-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#3E414A] dark:text-[#70E000]">
            {copy.kicker}
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#101114] dark:text-[#F5F5F7]">
            {copy.title}
          </h1>
          <p className="mt-1.5 text-sm text-[#555E58] dark:text-[#9D9FA8]">{copy.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-1 rounded-[6px] bg-[#111412]/8 dark:bg-[#101114] p-1 border border-[#9D9FA8]/25 dark:border-[#9D9FA8]/25">
            {(
              [
                { id: 'all', label: copy.filterAll },
                { id: 'movie', label: copy.filterMovies },
                { id: 'series', label: copy.filterSeries },
              ] as { id: WatchHistoryFilter; label: string }[]
            ).map((tab) => (
              <MagneticButton
                key={tab.id}
                type="button"
                variant="custom"
                magneticStrength="subtle"
                maxOffset={3}
                aria-pressed={filter === tab.id}
                onClick={() => onChangeFilter(tab.id)}
                className={`fenzo-btn fenzo-btn-chip min-h-[38px] px-3.5 text-xs ${
                  filter === tab.id
                    ? 'is-active'
                    : 'border-transparent bg-transparent'
                }`}
              >
                {tab.label}
              </MagneticButton>
            ))}
          </div>

          {entries.length > 0 && (
            <MagneticButton
              type="button"
              variant="custom"
              magneticStrength="subtle"
              onClick={() => setConfirmOpen(true)}
              className="fenzo-btn fenzo-btn-secondary min-h-[42px] px-4 text-xs"
            >
              <AppIcon name="ui.trash" size={14} />
              <span>{copy.clearAll}</span>
            </MagneticButton>
          )}
        </div>
      </div>

      {visibleEntries.length === 0 ? (
        <div className="fenzo-surface mt-14 mx-auto max-w-md rounded-3xl p-8 sm:p-10 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#3E414A]/12 dark:bg-[#191A1F] text-[#3E414A] dark:text-[#70E000] ring-1 ring-[#9D9FA8]/25">
            <AppIcon name="profile.history" size="xl" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-[#101114] dark:text-[#F5F5F7]">
            {copy.emptyTitle}
          </h2>
          <p className="mt-2 text-sm text-[#555E58] dark:text-[#9D9FA8] leading-relaxed">
            {copy.emptyBody}
          </p>
          <MagneticButton
            type="button"
            variant="custom"
            magneticStrength="strong"
            onClick={onExploreCatalog}
            className="fenzo-btn fenzo-btn-primary mt-6 min-h-[44px] px-6 text-sm"
          >
            {copy.exploreCta}
          </MagneticButton>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-4">
          {visibleEntries.map((entry) => {
            const media = catalog.find((m) => m.id === entry.mediaId);
            if (!media) return null;

            const episode = findTargetEpisode(media, entry);
            const title = tText(media.title, language);
            const thumb = episode?.thumbnail || media.backdrop;
            const remainingMin =
              entry.durationSeconds > entry.positionSeconds
                ? Math.max(1, Math.round((entry.durationSeconds - entry.positionSeconds) / 60))
                : 0;

            return (
              <article
                key={entry.key}
                className="fenzo-surface fenzo-surface-interactive group flex flex-col sm:flex-row gap-4 rounded-2xl p-3.5 sm:p-4"
              >
                <button
                  type="button"
                  onClick={() => onResume(media, episode, entry.seasonNumber)}
                  className="relative w-full sm:w-48 aspect-video shrink-0 overflow-hidden rounded-xl bg-[#F4F6F5] dark:bg-[#101114] cursor-pointer"
                >
                  <MediaImage
                    src={thumb}
                    alt={title}
                    titleFallback={title}
                    className="h-full w-full transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-[#F4F6F5]/40 dark:bg-[#101114]/40 flex items-center justify-center">
                    <span className="fenzo-player-play-chamber flex h-10 w-10 items-center justify-center">
                      <AppIcon name="media.play" size="xs" filled stateMotion="play" className="ms-0.5" />
                    </span>
                  </div>
                  <div className="absolute inset-x-0 bottom-0 h-1.5 bg-white/90 dark:bg-[#191A1F]/90">
                    <div
                      className="h-full bg-gradient-to-r from-[#9D9FA8] to-[#70E000]"
                      style={{ width: `${Math.max(4, Math.min(100, entry.progressPercent))}%` }}
                    />
                  </div>
                </button>

                <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#555E58] dark:text-[#9D9FA8]">
                          <span className="inline-flex items-center gap-1 font-semibold text-[#3E414A] dark:text-[#70E000]">
                            {media.type === 'series' ? (
                              <AppIcon name="nav.series" size={12} />
                            ) : (
                              <AppIcon name="nav.movies" size={12} />
                            )}
                            {media.type === 'series' ? copy.seriesLabel : copy.movieLabel}
                          </span>
                          {entry.seasonNumber && entry.episodeNumber && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono-tabular font-semibold text-[#101114] dark:text-[#F5F5F7]">
                                S{entry.seasonNumber} E{entry.episodeNumber}
                              </span>
                            </>
                          )}
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 font-mono-tabular">
                            <AppIcon name="media.duration" size={12} />
                            {formatWatchedDateTime(entry.lastWatchedAt, language)}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => onOpenDetails(media)}
                          className="mt-1 block text-start text-base font-bold text-[#101114] dark:text-[#F5F5F7] hover:text-[#3E414A] dark:hover:text-[#70E000] transition-colors truncate cursor-pointer"
                        >
                          {title}
                        </button>

                        {entry.episodeTitle && (
                          <p className="mt-0.5 text-xs text-[#555E58] dark:text-[#9D9FA8] truncate">
                            {tText(entry.episodeTitle, language)}
                          </p>
                        )}
                      </div>

                      <MagneticButton
                        type="button"
                        variant="custom"
                        magneticStrength="subtle"
                        onClick={() => onRemoveEntry(entry.key)}
                        aria-label={`${copy.remove} ${title}`}
                        title={copy.remove}
                        className="fenzo-btn fenzo-btn-icon h-8 w-8 shrink-0"
                      >
                        <AppIcon name="ui.close" size="xs" />
                      </MagneticButton>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs font-mono-tabular">
                      {entry.completed ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#3E414A] dark:text-[#70E000]">
                          <AppIcon name="ui.success" size={14} />
                          {copy.completed}
                        </span>
                      ) : (
                        <span className="text-[#555E58] dark:text-[#9D9FA8]">
                          {entry.progressPercent}% · {remainingMin} {remainingUnit}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <MagneticButton
                        type="button"
                        variant="custom"
                        magneticStrength="subtle"
                        onClick={() => onOpenDetails(media)}
                        className="fenzo-btn fenzo-btn-secondary min-h-[38px] px-3 text-xs font-semibold"
                      >
                        {copy.details}
                      </MagneticButton>
                      <MagneticButton
                        type="button"
                        variant="custom"
                        magneticStrength="medium"
                        onClick={() => onResume(media, episode, entry.seasonNumber)}
                        className="fenzo-btn fenzo-btn-play min-h-[38px] px-3.5 text-xs"
                      >
                        <AppIcon name="media.play" size={14} filled stateMotion="play" />
                        <span>{entry.completed ? copy.watchAgain : copy.resume}</span>
                      </MagneticButton>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {confirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="clear-history-confirm-title"
          className="fenzo-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={() => setConfirmOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="fenzo-modal-panel w-full max-w-md rounded-3xl p-6"
          >
            <h2
              id="clear-history-confirm-title"
              className="text-lg font-bold text-[#101114] dark:text-[#F5F5F7]"
            >
              {copy.confirmTitle}
            </h2>
            <p className="mt-2 text-sm text-[#555E58] dark:text-[#9D9FA8] leading-relaxed">
              {copy.confirmBody}
            </p>
            <div className="mt-6 flex items-center justify-end gap-2.5">
              <MagneticButton
                type="button"
                variant="custom"
                magneticStrength="medium"
                onClick={() => setConfirmOpen(false)}
                className="fenzo-btn fenzo-btn-secondary min-h-[42px] px-4 text-xs sm:text-sm"
              >
                {copy.cancel}
              </MagneticButton>
              <MagneticButton
                type="button"
                variant="custom"
                magneticStrength="strong"
                onClick={() => {
                  onClearAll();
                  setConfirmOpen(false);
                }}
                className="fenzo-btn fenzo-btn-primary min-h-[42px] px-5 text-xs sm:text-sm"
              >
                {copy.confirmAction}
              </MagneticButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
