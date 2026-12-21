import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AppIcon, FenzoIconName } from './icons';
import { RatingSystemId } from '../features/content-rating/models/contentRatingModel';
import {
  EpisodeNotification,
  SeriesFollowState,
} from '../features/notifications/models/notificationModel';
import { Profile } from '../features/profiles/models/profileModel';
import { ResolvedTheme, ThemePreference } from '../features/theme/models/themeModel';
import { UI_COPY } from '../i18n/translations';
import { Language, MediaItem, ScreenView, tText, UserAccount } from '../types/streaming';
import { FenzoNavbarBrand } from './navbar/FenzoNavbarBrand';
import {
  MegaMenuId,
  NAVBAR_COPY,
  PRIMARY_NAV_LINKS,
  PrimaryNavLinkConfig,
} from './navbar/navConfig';
import { NavbarMegaMenu } from './navbar/NavbarMegaMenu';
import { NavbarProfileMenu } from './navbar/NavbarProfileMenu';

export interface NavbarProps {
  activeScreen: ScreenView;
  activeCategorySlug?: string | null;
  language: Language;
  account: UserAccount;
  activeProfile?: Profile | null;
  ratingSystem?: RatingSystemId;
  isHomeHero?: boolean;
  themePreference: ThemePreference;
  resolvedTheme: ResolvedTheme;
  onChangeThemePreference: (pref: ThemePreference) => void;
  catalog: MediaItem[];
  notifications: EpisodeNotification[];
  unreadNotificationsCount: number;
  followedSeriesMap: Record<string, SeriesFollowState>;
  onOpenNotificationSeries: (media: MediaItem) => void;
  onMarkNotificationRead: (id: string) => void;
  onMarkAllNotificationsRead: () => void;
  onRemoveNotification: (id: string) => void;
  onClearAllNotifications: () => void;
  onNavigate: (screen: ScreenView) => void;
  onNavigateCategory?: (slug: string) => void;
  onOpenDetails?: (item: MediaItem) => void;
  onNavigateHomeSection: (sectionId: string) => void;
  onOpenAuth: (mode: 'signin' | 'register') => void;
  onSignOut?: () => void;
  onQuickSearch?: (query: string) => void;
  onToggleLanguage?: (lang: Language) => void;
  downloadsBadgeCount?: number;
  onOpenProfiles?: () => void;
  onOpenManageProfiles?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeScreen,
  activeCategorySlug = null,
  language,
  account,
  activeProfile = null,
  isHomeHero = false,
  resolvedTheme,
  onChangeThemePreference,
  catalog,
  notifications,
  unreadNotificationsCount,
  onOpenNotificationSeries,
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  onNavigate,
  onNavigateCategory,
  onOpenDetails,
  onOpenAuth,
  onSignOut,
  onQuickSearch,
  onToggleLanguage,
  downloadsBadgeCount = 0,
  onOpenProfiles,
  onOpenManageProfiles,
}) => {
  const navCopy = UI_COPY[language].nav;
  const copy = NAVBAR_COPY[language];
  const prefersReducedMotion = useReducedMotion();

  const [scrolled, setScrolled] = useState(false);
  const [activeMegaMenu, setActiveMegaMenu] = useState<MegaMenuId | null>(null);

  const navBarRef = useRef<HTMLDivElement | null>(null);
  const hoverCloseTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handlePointerDown = (e: MouseEvent) => {
      if (navBarRef.current && !navBarRef.current.contains(e.target as Node)) {
        setActiveMegaMenu(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveMegaMenu(null);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (hoverCloseTimerRef.current) {
        window.clearTimeout(hoverCloseTimerRef.current);
      }
    };
  }, []);

  const clearMegaCloseTimer = () => {
    if (hoverCloseTimerRef.current) {
      window.clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
  };

  const openMegaMenu = (id: MegaMenuId) => {
    clearMegaCloseTimer();
    setActiveMegaMenu(id);
  };

  const scheduleCloseMegaMenu = () => {
    clearMegaCloseTimer();
    hoverCloseTimerRef.current = window.setTimeout(() => {
      setActiveMegaMenu(null);
    }, 130);
  };

  const handleCategoryRoute = (slug: string) => {
    setActiveMegaMenu(null);
    if (onNavigateCategory) {
      onNavigateCategory(slug);
    } else {
      onNavigate('categories');
    }
  };

  const handleScreenRoute = (screen: ScreenView) => {
    setActiveMegaMenu(null);
    onNavigate(screen);
  };

  const handleOpenMovieDetails = (item: MediaItem) => {
    setActiveMegaMenu(null);
    if (onOpenDetails) {
      onOpenDetails(item);
    } else {
      onNavigate('details');
    }
  };

  const isLinkActive = (link: PrimaryNavLinkConfig): boolean => {
    if (link.categorySlug) {
      return activeScreen === 'categories' && activeCategorySlug === link.categorySlug;
    }
    if (link.id === 'collections') {
      return (
        activeScreen === 'categories' &&
        activeCategorySlug !== 'iranian-movies' &&
        activeCategorySlug !== 'international-movies' &&
        activeCategorySlug !== 'family'
      );
    }
    return activeScreen === link.screen;
  };

  const useHeroOverlay = isHomeHero && !scrolled && !activeMegaMenu;
  const hasActiveSubscription = Boolean(account.isSignedIn && account.planId);

  const mobileTabs: {
    id: ScreenView;
    label: string;
    iconName: FenzoIconName;
  }[] = [
    { id: 'home', label: navCopy.home, iconName: 'nav.home' },
    { id: 'search', label: copy.searchLabel, iconName: 'nav.search' },
    { id: 'clips', label: navCopy.clips, iconName: 'nav.clips' },
    { id: 'watchlist', label: navCopy.watchlist, iconName: 'nav.watchlist' },
    { id: 'profile', label: navCopy.profile, iconName: 'nav.profile' },
  ];

  const surfaceClass = useHeroOverlay
    ? 'bg-transparent border-b border-transparent'
    : activeMegaMenu
    ? 'bg-white/94 dark:bg-[#101114]/90 backdrop-blur-2xl border-b border-[#111412]/10 dark:border-[#9D9FA8]/25 shadow-[var(--fenzo-nav-shadow)]'
    : scrolled
    ? 'bg-[var(--fenzo-nav-bg-scrolled)] backdrop-blur-xl border-b border-[#111412]/10 dark:border-[#9D9FA8]/22 shadow-[var(--fenzo-nav-shadow)]'
    : 'bg-transparent border-b border-transparent';

  return (
    <>
      <header className="sticky top-0 z-40 h-14 md:h-[74px] pointer-events-none">
        <div
          ref={navBarRef}
          className={`pointer-events-auto relative w-full transition-[height,background-color,border-color,box-shadow,backdrop-filter] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            scrolled ? 'h-14 md:h-[60px]' : 'h-14 md:h-[74px]'
          } ${surfaceClass}`}
        >
          {/* Specular Top Edge */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#9D9FA8]/65 to-transparent transition-opacity duration-300 ${
              scrolled || activeMegaMenu ? 'opacity-100' : 'opacity-0'
            }`}
          />

          <div className="fenzo-shell flex h-full items-center justify-between gap-2 sm:gap-4">
            <div className="flex items-center gap-2 sm:gap-4 lg:gap-6 min-w-0">

              <button
                type="button"
                onClick={() => handleScreenRoute('home')}
                aria-label="FENZO Home"
                className="group relative flex items-center min-h-[42px] px-1 rounded-[10px] whitespace-nowrap shrink-0 cursor-pointer transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D9FA8]"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-1.5 rounded-xl bg-[radial-gradient(circle_at_28%_50%,rgba(112,224,0,0.16),transparent_68%)] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                />
                <FenzoNavbarBrand
                  size={scrolled ? 'sm' : 'md'}
                  onHeroOverlay={useHeroOverlay}
                  className="relative"
                />
              </button>

              <nav
                aria-label="Primary Navigation"
                className="hidden lg:flex items-center gap-0.5 xl:gap-1.5 min-w-0"
              >
                {PRIMARY_NAV_LINKS.map((link) => {
                  const active = isLinkActive(link);
                  const megaOpen = link.megaMenu && activeMegaMenu === link.megaMenu;

                  return (
                    <div
                      key={link.id}
                      onMouseEnter={() => {
                        if (link.megaMenu) {
                          openMegaMenu(link.megaMenu);
                        } else {
                          clearMegaCloseTimer();
                          setActiveMegaMenu(null);
                        }
                      }}
                      onMouseLeave={() => {
                        if (link.megaMenu) {
                          scheduleCloseMegaMenu();
                        }
                      }}
                      className="relative flex items-center"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          if (link.categorySlug) {
                            handleCategoryRoute(link.categorySlug);
                          } else {
                            handleScreenRoute(link.screen);
                          }
                        }}
                        aria-current={active ? 'page' : undefined}
                        aria-expanded={link.megaMenu ? Boolean(megaOpen) : undefined}
                        className={`group relative inline-flex items-center gap-2 h-10 px-3 xl:px-3.5 text-[13px] xl:text-sm whitespace-nowrap shrink-0 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#70E000] transition-all duration-180 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 ${
                          active
                            ? useHeroOverlay
                              ? 'text-[#F5F5F7] font-bold fenzo-nav-link-active'
                              : 'text-[#141815] dark:text-[#F5F5F7] font-bold fenzo-nav-link-active'
                            : useHeroOverlay
                            ? 'text-[#E4E7EB] font-medium hover:text-white'
                            : 'text-[#555E58] dark:text-[#A0A4AB] font-medium hover:text-[#141815] dark:hover:text-[#F5F5F7]'
                        }`}
                      >
                        {/* Ambient Live Glowing Beacon for the Active Link */}
                        {active && (
                          <span className="relative flex h-1.5 w-1.5 shrink-0" aria-hidden="true">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#70E000] opacity-75" />
                            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#70E000] shadow-[0_0_8px_#70E000]" />
                          </span>
                        )}

                        {/* Continuous Ambient Twinkling AI Sparkles (runs without hover) */}
                        {link.isAi && (
                          <motion.div
                            animate={
                              prefersReducedMotion
                                ? undefined
                                : {
                                    rotate: [0, 8, -6, 0],
                                    scale: [1, 1.15, 0.95, 1],
                                  }
                            }
                            transition={{
                              repeat: Infinity,
                              duration: 3.6,
                              ease: 'easeInOut',
                            }}
                            className="shrink-0"
                          >
                            <AppIcon
                              name="ui.ai"
                              size={16}
                              tone="active"
                              className="drop-shadow-[0_0_6px_rgba(112,224,0,0.7)]"
                            />
                          </motion.div>
                        )}

                        <span>{tText(link.label, language)}</span>

                        {link.isAi && (
                          <span
                            className={`relative hidden xl:inline-flex items-center px-1.5 py-0.5 rounded-[5px] text-[10px] font-bold tracking-wide leading-none ${
                              useHeroOverlay
                                ? 'bg-[#191A1F]/90 text-[#70E000] border border-[#70E000]/45 shadow-[0_0_8px_rgba(112,224,0,0.25)]'
                                : 'bg-[#70E000]/15 dark:bg-[#191A1F] text-[#2D6200] dark:text-[#70E000] border border-[#4FAD00]/35 dark:border-[#70E000]/40 dark:shadow-[0_0_8px_rgba(112,224,0,0.25)]'
                            }`}
                          >
                            AI
                          </span>
                        )}

                        {link.megaMenu && (
                          <AppIcon
                            name="ui.chevronDown"
                            size={16}
                            active={Boolean(megaOpen)}
                            className={`shrink-0 transition-transform duration-200 ${
                              megaOpen ? 'rotate-180' : 'opacity-80'
                            }`}
                          />
                        )}

                        {/* FENZO Emerald Trace Hover & Active Underline */}
                        <span aria-hidden="true" className={`fenzo-emerald-trace ${active ? 'fenzo-nav-link-active' : ''}`}>
                          <span className="fenzo-emerald-trace-dot" />
                        </span>
                      </button>
                    </div>
                  );
                })}
              </nav>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
              <div className="hidden md:flex relative items-center">
                <button
                  type="button"
                  onClick={() => handleScreenRoute('search')}
                  aria-current={activeScreen === 'search' ? 'page' : undefined}
                  aria-label={copy.searchLabel}
                  className={`fenzo-btn h-9 sm:h-10 px-2.5 sm:px-3.5 text-xs xl:text-[13px] ${
                    activeScreen === 'search'
                      ? 'fenzo-btn-primary'
                      : `fenzo-btn-secondary ${useHeroOverlay ? 'fenzo-btn-on-dark' : ''}`
                  }`}
                >
                  <AppIcon
                    name="nav.search"
                    size="md"
                    interactive
                    stateMotion={activeScreen === 'search' ? 'search' : undefined}
                    className="shrink-0"
                  />
                  <span className="hidden sm:inline">{copy.searchLabel}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() =>
                  handleScreenRoute(hasActiveSubscription ? 'membership' : 'subscription')
                }
                aria-current={
                  activeScreen === 'subscription' || activeScreen === 'membership'
                    ? 'page'
                    : undefined
                }
                className={`fenzo-btn fenzo-btn-primary hidden sm:inline-flex h-8 px-2.5 gap-1.5 text-[11px] md:h-10 md:px-3.5 md:gap-2 md:text-xs lg:text-sm font-bold ${
                  activeScreen === 'subscription' || activeScreen === 'membership'
                    ? 'ring-2 ring-[#101114]/35 dark:ring-[#70E000]/65'
                    : ''
                }`}
              >
                <AppIcon name="sub.premium" size={14} className="shrink-0 md:w-4 md:h-4" />
                <span>
                  {hasActiveSubscription
                    ? language === 'fa'
                      ? 'مرکز عضویت'
                      : language === 'ar'
                      ? 'مركز العضوية'
                      : 'Membership'
                    : navCopy.subscribe}
                </span>
                <AppIcon
                  name="ui.chevronRight"
                  size="xs"
                  className="hidden md:inline-flex fenzo-btn-arrow rtl:rotate-180"
                />
              </button>

              <NavbarProfileMenu
                language={language}
                account={account}
                activeProfile={activeProfile}
                activeScreen={activeScreen}
                useHeroOverlay={useHeroOverlay}
                resolvedTheme={resolvedTheme}
                catalog={catalog}
                notifications={notifications}
                unreadNotificationsCount={unreadNotificationsCount}
                downloadsBadgeCount={downloadsBadgeCount}
                prefersReducedMotion={prefersReducedMotion}
                onNavigate={handleScreenRoute}
                onOpenAuth={onOpenAuth}
                onSignOut={onSignOut}
                onOpenProfiles={onOpenProfiles}
                onOpenManageProfiles={onOpenManageProfiles}
                onChangeThemePreference={onChangeThemePreference}
                onOpenNotificationSeries={handleOpenMovieDetails}
                onMarkNotificationRead={onMarkNotificationRead}
                onMarkAllNotificationsRead={onMarkAllNotificationsRead}
              />
            </div>
          </div>

          <AnimatePresence>
            {activeMegaMenu && (
              <NavbarMegaMenu
                menuId={activeMegaMenu}
                language={language}
                catalog={catalog}
                activeScreen={activeScreen}
                activeCategorySlug={activeCategorySlug}
                prefersReducedMotion={prefersReducedMotion}
                onMouseEnter={clearMegaCloseTimer}
                onMouseLeave={scheduleCloseMegaMenu}
                onSelectScreen={handleScreenRoute}
                onSelectCategory={handleCategoryRoute}
                onOpenDetails={handleOpenMovieDetails}
              />
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* Mobile Floating Expanding Capsule Dock */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] inset-x-3 z-40 flex justify-center pointer-events-none"
      >
        <div className="pointer-events-auto flex w-full max-w-[420px] items-center justify-between gap-1.5 rounded-full bg-white/94 dark:bg-[#0B0E0C]/92 backdrop-blur-2xl border border-[#111412]/10 dark:border-white/[0.09] p-1.5 shadow-[0_14px_38px_rgba(17,20,18,0.16)] dark:shadow-[0_18px_48px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(255,255,255,0.06)]">
          {mobileTabs.map((tab) => {
            const isActive =
              activeScreen === tab.id ||
              (tab.id === 'profile' &&
                (activeScreen === 'settings' ||
                  activeScreen === 'membership' ||
                  activeScreen === 'subscription' ||
                  activeScreen === 'downloads'));
            return (
              <motion.button
                key={tab.id}
                type="button"
                layout={!prefersReducedMotion}
                transition={
                  prefersReducedMotion
                    ? { duration: 0.01 }
                    : { type: 'spring', stiffness: 460, damping: 34 }
                }
                onClick={() => handleScreenRoute(tab.id)}
                aria-label={tab.label}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex items-center justify-center rounded-full cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#70E000] transition-colors ${
                  isActive
                    ? 'h-[48px] flex-1 min-w-0 max-w-[152px] bg-[#111412]/[0.06] dark:bg-white/[0.07] border border-[#111412]/10 dark:border-white/[0.1] p-1 pe-3.5 gap-2.5'
                    : 'h-[48px] w-[48px] shrink-0 bg-[#111412]/[0.04] dark:bg-white/[0.05] text-[#4C554F] dark:text-[#9D9FA8] hover:text-[#111412] dark:hover:text-[#F5F5F7] hover:bg-[#111412]/[0.08] dark:hover:bg-white/[0.1]'
                }`}
              >
                <span
                  className={`flex items-center justify-center rounded-full shrink-0 transition-colors ${
                    isActive
                      ? 'h-[40px] w-[40px] bg-[#70E000] text-[#080B09] shadow-[0_0_16px_rgba(112,224,0,0.42)]'
                      : 'h-full w-full'
                  }`}
                >
                  <AppIcon
                    name={tab.iconName}
                    size={isActive ? 20 : 21}
                    filled={isActive}
                    className={isActive ? '!text-[#080B09]' : ''}
                  />
                </span>
                {isActive && (
                  <motion.span
                    initial={prefersReducedMotion ? false : { opacity: 0, x: -4 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.18 }}
                    className="text-[12.5px] font-bold tracking-tight text-[#111412] dark:text-[#F5F7F4] whitespace-nowrap truncate"
                  >
                    {tab.label}
                  </motion.span>
                )}
              </motion.button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
