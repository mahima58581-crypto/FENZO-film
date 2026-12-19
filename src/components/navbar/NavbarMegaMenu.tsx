import React from 'react';
import { motion } from 'motion/react';
import { GENRE_LABELS } from '../../i18n/translations';
import { isRtlLanguage, Language, MediaItem, ScreenView, tText } from '../../types/streaming';
import { MediaImage } from '../MediaImage';
import { AppIcon, FenzoIconName } from '../icons';
import {
  COLLECTIONS_MEGA_MENU_ITEMS,
  MegaMenuId,
  MOVIE_MEGA_MENU_GENRES,
  NAVBAR_COPY,
  SERIES_MEGA_MENU_SHELVES,
} from './navConfig';

interface NavbarMegaMenuProps {
  menuId: MegaMenuId;
  language: Language;
  catalog: MediaItem[];
  activeScreen: ScreenView;
  activeCategorySlug: string | null;
  prefersReducedMotion: boolean | null;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onSelectScreen: (screen: ScreenView) => void;
  onSelectCategory: (slug: string) => void;
  onOpenDetails: (item: MediaItem) => void;
}

export const NavbarMegaMenu: React.FC<NavbarMegaMenuProps> = ({
  menuId,
  language,
  catalog,
  activeScreen,
  activeCategorySlug,
  prefersReducedMotion,
  onMouseEnter,
  onMouseLeave,
  onSelectScreen,
  onSelectCategory,
  onOpenDetails,
}) => {
  const copy = NAVBAR_COPY[language];
  const isRtl = isRtlLanguage(language);
  const directionalArrowName: FenzoIconName = isRtl ? 'ui.back' : 'ui.forward';

  const movieSpotlights = React.useMemo(() => {
    const preferredIds = ['dune-part-two', 'oppenheimer', 'a-separation'];
    const picked = preferredIds
      .map((id) => catalog.find((item) => item.id === id))
      .filter((item): item is MediaItem => Boolean(item));
    if (picked.length >= 2) return picked.slice(0, 2);
    return catalog.filter((m) => m.type === 'movie').slice(0, 2);
  }, [catalog]);

  const seriesSpotlights = React.useMemo(
    () => catalog.filter((m) => m.type === 'series').slice(0, 4),
    [catalog]
  );

  const collectionSpotlight = React.useMemo(
    () =>
      catalog.find((m) => m.id === 'interstellar') ||
      catalog.find((m) => m.featured) ||
      catalog[0],
    [catalog]
  );

  return (
    <motion.div
      role="region"
      aria-label={
        menuId === 'movies'
          ? copy.moviesMenuHeading
          : menuId === 'series'
          ? copy.seriesMenuHeading
          : copy.collectionsMenuHeading
      }
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -6, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.99 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      className="hidden lg:block absolute inset-x-0 top-full pt-2 z-50"
    >
      <div className="mx-auto max-w-[1160px] px-4">
        <div className="relative overflow-hidden rounded-2xl border border-[#111412]/10 dark:border-[#9D9FA8]/28 bg-white/98 dark:bg-[#191A1F]/96 backdrop-blur-2xl shadow-[0_24px_60px_-16px_rgba(17,20,18,0.18)] dark:shadow-[0_28px_72px_-14px_rgba(16,17,20,0.98)]">
          {/* Subtle top electric blue specular accent */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-[#9D9FA8]/70 to-transparent"
          />

          {menuId === 'movies' && (
            <div className="grid grid-cols-12 gap-6 p-6">
              <div className="col-span-7 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div className="flex items-center gap-2">
                      <AppIcon name="nav.movies" size="sm" tone="default" />
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#191A1F] dark:text-[#9D9FA8]">
                        {copy.moviesMenuHeading}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectScreen('movies')}
                      className="fenzo-btn fenzo-btn-ghost px-2.5 py-1 text-xs text-[#3E414A] dark:text-[#F5F5F7]"
                    >
                      <span>{copy.moviesAllCta}</span>
                      <AppIcon name={directionalArrowName} size="xs" className="fenzo-btn-arrow" />
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5">
                    {MOVIE_MEGA_MENU_GENRES.map(({ genreId, routeSlug }) => {
                      const info = GENRE_LABELS[genreId];
                      const isSelected =
                        activeScreen === 'categories' && activeCategorySlug === routeSlug;
                      return (
                        <button
                          key={genreId}
                          type="button"
                          onClick={() => onSelectCategory(routeSlug)}
                          className={`group flex items-center justify-between gap-2 px-3 py-2.5 rounded-[10px] text-start text-xs font-medium transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-[#70E000]/16 dark:bg-[#3E414A] text-[#2D6200] dark:text-[#F5F5F7] font-bold ring-1 ring-[#4FAD00]/45 dark:ring-[#9D9FA8]'
                              : 'text-[#141815] dark:text-[#F5F5F7] hover:bg-[#F2F5F3] dark:hover:bg-[#101114] hover:text-[#141815] dark:hover:text-[#F5F5F7]'
                          }`}
                        >
                          <span className="truncate">{info[language]}</span>
                          <AppIcon
                            name={directionalArrowName}
                            size={14}
                            active={isSelected}
                            className={`shrink-0 transition-opacity ${
                              isSelected
                                ? 'opacity-100'
                                : 'opacity-0 group-hover:opacity-100 text-[#3E414A] dark:text-[#C4C8D0]'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="col-span-5 border-s border-[#9D9FA8]/25 ps-6">
                <p className="text-xs font-bold uppercase tracking-wider text-[#191A1F] dark:text-[#9D9FA8] mb-3.5">
                  {copy.moviesSpotlightHeading}
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {movieSpotlights.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onOpenDetails(item)}
                      className="group relative flex flex-col overflow-hidden rounded-xl border border-[#111412]/10 dark:border-[#9D9FA8]/28 bg-[#F4F6F5] dark:bg-[#101114]/85 hover:border-[#4FAD00]/60 dark:hover:border-[#9D9FA8] transition-all text-start cursor-pointer"
                    >
                      <div className="relative aspect-[16/10] w-full overflow-hidden">
                        <MediaImage
                          src={item.backdrop}
                          alt={tText(item.title, language)}
                          className="h-full w-full transition-transform duration-300 group-hover:scale-105"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101114]/85 via-transparent to-transparent" />
                      </div>
                      <div className="p-2.5">
                        <p className="text-xs font-bold text-[#141815] dark:text-[#F5F5F7] group-hover:text-[#2D6200] dark:group-hover:text-[#70E000] truncate">
                          {tText(item.title, language)}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[#555E58] dark:text-[#9D9FA8]">
                          <span className="font-mono-tabular">{item.year}</span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-0.5 font-mono-tabular text-[#2D6200] dark:text-[#70E000]">
                            <AppIcon name="media.rating" size={11} filled />
                            {item.imdbScore}
                          </span>
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {menuId === 'series' && (
            <div className="grid grid-cols-12 gap-6 p-6">
              <div className="col-span-5">
                <div className="flex items-center gap-2 mb-4">
                  <AppIcon name="nav.series" size="sm" tone="default" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#191A1F] dark:text-[#9D9FA8]">
                    {copy.seriesMenuHeading}
                  </h3>
                </div>
                <div className="space-y-1.5">
                  {SERIES_MEGA_MENU_SHELVES.map((shelf) => {
                    const isSelected = shelf.categorySlug
                      ? activeScreen === 'categories' && activeCategorySlug === shelf.categorySlug
                      : activeScreen === shelf.screen;
                    return (
                      <button
                        key={shelf.id}
                        type="button"
                        onClick={() => {
                          if (shelf.categorySlug) {
                            onSelectCategory(shelf.categorySlug);
                          } else {
                            onSelectScreen(shelf.screen);
                          }
                        }}
                        className={`group flex w-full items-center justify-between gap-3 px-3.5 py-2.5 rounded-[10px] text-start transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#70E000]/16 dark:bg-[#3E414A] text-[#2D6200] dark:text-[#F5F5F7] ring-1 ring-[#4FAD00]/45 dark:ring-[#9D9FA8]'
                            : 'hover:bg-[#F2F5F3] dark:hover:bg-[#101114] text-[#141815] dark:text-[#F5F5F7] dark:hover:text-[#F5F5F7]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            {shelf.screen === 'release-calendar' && (
                              <AppIcon
                                name="nav.calendar"
                                size={15}
                                active={isSelected}
                                className="shrink-0"
                              />
                            )}
                            <p
                              className={`text-xs font-bold truncate ${
                                isSelected
                                  ? 'text-[#2D6200] dark:text-[#F5F5F7]'
                                  : 'group-hover:text-[#141815] dark:group-hover:text-[#F5F5F7]'
                              }`}
                            >
                              {tText(shelf.title, language)}
                            </p>
                          </div>
                          <p
                            className={`mt-0.5 text-[11px] truncate ${
                              isSelected
                                ? 'text-[#2D6200]/80 dark:text-[#F5F5F7]/80'
                                : 'text-[#555E58] dark:text-[#9D9FA8]'
                            }`}
                          >
                            {tText(shelf.subtitle, language)}
                          </p>
                        </div>
                        <AppIcon
                          name={directionalArrowName}
                          size={15}
                          active={isSelected}
                          className="shrink-0 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 group-hover:text-[#70E000]"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="col-span-7 border-s border-[#9D9FA8]/25 ps-6">
                <p className="text-xs font-bold uppercase tracking-wider text-[#191A1F] dark:text-[#9D9FA8] mb-3.5">
                  {copy.seriesSpotlightHeading}
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {seriesSpotlights.map((item) => {
                    const seasonsCount = item.seasons?.length ?? 1;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onOpenDetails(item)}
                        className="group flex items-center gap-3 p-2 rounded-xl border border-[#111412]/10 dark:border-[#9D9FA8]/28 bg-[#F4F6F5] dark:bg-[#101114]/85 hover:border-[#4FAD00]/60 dark:hover:border-[#9D9FA8] transition-all text-start cursor-pointer"
                      >
                        <MediaImage
                          src={item.poster}
                          alt={tText(item.title, language)}
                          className="h-16 w-12 rounded-lg shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-[#141815] dark:text-[#F5F5F7] group-hover:text-[#2D6200] dark:group-hover:text-[#70E000] truncate">
                            {tText(item.title, language)}
                          </p>
                          <p className="mt-1 text-[11px] text-[#555E58] dark:text-[#9D9FA8] truncate">
                            {seasonsCount}{' '}
                            {language === 'fa' ? 'فصل' : language === 'ar' ? 'موسم' : 'S'}
                            {' · '}
                            <span className="font-mono-tabular">{item.year}</span>
                            {' · '}
                            <span className="inline-flex items-center gap-1 font-mono-tabular text-[#2D6200] dark:text-[#70E000]">
                              <AppIcon name="media.rating" size={11} filled />
                              <span>{item.imdbScore}</span>
                            </span>
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {menuId === 'collections' && (
            <div className="grid grid-cols-12 gap-6 p-6">
              <div className="col-span-8">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-2">
                    <AppIcon name="media.seasons" size="sm" tone="default" />
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#191A1F] dark:text-[#9D9FA8]">
                      {copy.collectionsMenuHeading}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectScreen('categories')}
                    className="fenzo-btn fenzo-btn-ghost px-2.5 py-1 text-xs text-[#3E414A] dark:text-[#F5F5F7]"
                  >
                    <span>{copy.collectionsAllCta}</span>
                    <AppIcon name={directionalArrowName} size="xs" className="fenzo-btn-arrow" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {COLLECTIONS_MEGA_MENU_ITEMS.map((col) => {
                    const isSelected =
                      activeScreen === 'categories' && activeCategorySlug === col.slug;
                    return (
                      <button
                        key={col.slug}
                        type="button"
                        onClick={() => onSelectCategory(col.slug)}
                        className={`group flex items-center justify-between gap-3 p-3 rounded-[10px] border text-start transition-all cursor-pointer ${
                          isSelected
                            ? 'border-[#4FAD00]/50 dark:border-[#9D9FA8] bg-[#70E000]/14 dark:bg-[#3E414A] text-[#2D6200] dark:text-[#F5F5F7]'
                            : 'border-[#111412]/10 dark:border-[#9D9FA8]/28 bg-[#F4F6F5] dark:bg-[#101114]/80 hover:border-[#4FAD00]/55 dark:hover:border-[#9D9FA8] hover:bg-[#ECF1EE] dark:hover:bg-[#101114] text-[#141815] dark:text-[#F5F5F7] dark:hover:text-[#F5F5F7]'
                        }`}
                      >
                        <div className="min-w-0">
                          <p
                            className={`text-xs font-bold truncate ${
                              isSelected
                                ? 'text-[#2D6200] dark:text-[#F5F5F7]'
                                : 'group-hover:text-[#141815] dark:group-hover:text-[#F5F5F7]'
                            }`}
                          >
                            {tText(col.title, language)}
                          </p>
                          <p
                            className={`mt-0.5 text-[11px] truncate ${
                              isSelected
                                ? 'text-[#2D6200]/80 dark:text-[#F5F5F7]/85'
                                : 'text-[#555E58] dark:text-[#9D9FA8]'
                            }`}
                          >
                            {tText(col.subtitle, language)}
                          </p>
                        </div>
                        <AppIcon
                          name={directionalArrowName}
                          size={15}
                          active={isSelected}
                          className="shrink-0 group-hover:text-[#70E000]"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {collectionSpotlight && (
                <div className="col-span-4 border-s border-[#9D9FA8]/25 ps-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#191A1F] dark:text-[#9D9FA8] mb-3">
                      <AppIcon name="ui.ai" size={15} tone="active" />
                      <span>{copy.collectionsSpotlightHeading}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenDetails(collectionSpotlight)}
                      className="group relative w-full overflow-hidden rounded-xl border border-[#9D9FA8]/28 text-start cursor-pointer hover:border-[#9D9FA8] transition-colors"
                    >
                      <div className="relative aspect-[16/10] w-full overflow-hidden">
                        <MediaImage
                          src={collectionSpotlight.backdrop}
                          alt={tText(collectionSpotlight.title, language)}
                          className="h-full w-full transition-transform duration-300 group-hover:scale-105"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101114] via-[#101114]/35 to-transparent" />
                        <div className="absolute bottom-2.5 inset-x-3">
                          <p className="text-xs font-bold text-[#F5F5F7] group-hover:text-[#70E000] truncate">
                            {tText(collectionSpotlight.title, language)}
                          </p>
                          <p className="text-[11px] text-[#9D9FA8] truncate">
                            {tText(collectionSpotlight.tagline, language)}
                          </p>
                        </div>
                      </div>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};
