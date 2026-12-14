import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Bookmark,
  ChevronDown,
  ChevronRight,
  Clapperboard,
  Crown,
  Home,
  Search,
  Sparkles,
  User,
} from 'lucide-react';
import { RatingSystemId } from '../features/content-rating/models/contentRatingModel';
import {
  EpisodeNotification,
  SeriesFollowState,
} from '../features/notifications/models/notificationModel';
import { Profile } from '../features/profiles/models/profileModel';
import { ResolvedTheme, ThemePreference } from '../features/theme/models/themeModel';
import { UI_COPY } from '../i18n/translations';
import { Language, MediaItem, ScreenView, tText, UserAccount } from '../types/streaming';
import { FenzoWordmark } from './FenzoWordmark';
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
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'home', label: navCopy.home, icon: Home },
    { id: 'fenzo-ai', label: 'FENZO AI', icon: Sparkles },
    { id: 'clips', label: navCopy.clips, icon: Clapperboard },
    { id: 'watchlist', label: navCopy.watchlist, icon: Bookmark },
    { id: 'profile', label: navCopy.profile, icon: User },
  ];

  const surfaceClass = useHeroOverlay
    ? 'bg-transparent border-b border-transparent'
    : activeMegaMenu
    ? 'bg-[#F5F5F7]/90 dark:bg-[#101114]/90 backdrop-blur-2xl border-b border-[#9D9FA8]/25 shadow-[var(--fenzo-nav-shadow)]'
    : scrolled
    ? 'bg-[var(--fenzo-nav-bg-scrolled)] backdrop-blur-xl border-b border-[#9D9FA8]/22 shadow-[var(--fenzo-nav-shadow)]'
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

          <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2 sm:gap-4 lg:gap-6 min-w-0">

              <button
                type="button"
                onClick={() => handleScreenRoute('home')}
                aria-label="FENZO Home"
                className="group relative flex items-center min-h-[42px] px-1 rounded-[10px] whitespace-nowrap shrink-0 cursor-pointer transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D9FA8]"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-1.5 rounded-xl bg-[radial-gradient(circle_at_35%_50%,rgba(157,159,168,0.28),transparent_70%)] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                />
                <FenzoWordmark
                  variant="mark"
                  size={scrolled ? 'sm' : 'md'}
                  className="relative transition-transform duration-200"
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
                        className={`group relative inline-flex items-center gap-2 h-10 px-3 xl:px-3.5 text-[13px] xl:text-sm whitespace-nowrap shrink-0 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#70E000] ${
                          active
                            ? 'text-[#F5F5F7] font-bold'
                            : 'text-[#A0A4AB] font-medium'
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
                            <Sparkles className="h-3.5 w-3.5 text-[#70E000] drop-shadow-[0_0_6px_rgba(112,224,0,0.7)]" />
                          </motion.div>
                        )}

                        <span>{tText(link.label, language)}</span>

                        {link.isAi && (
                          <span className="relative hidden xl:inline-flex items-center px-1.5 py-0.5 rounded-[5px] bg-[#191A1F] text-[#70E000] border border-[#70E000]/40 text-[10px] font-bold tracking-wide leading-none shadow-[0_0_8px_rgba(112,224,0,0.25)]">
                            AI
                          </span>
                        )}

                        {link.megaMenu && (
                          <ChevronDown
                            className={`h-3 w-3 shrink-0 transition-transform duration-200 ${
                              megaOpen ? 'rotate-180 text-[#70E000]' : 'text-[#A0A4AB]/70'
                            }`}
                          />
                        )}

                        {/* Active Underline with Continuous Laser Sweep Animation (no hover needed) */}
                        {active && (
                          <motion.div
                            layoutId="fenzo-navbar-active-underline"
                            transition={
                              prefersReducedMotion
                                ? { duration: 0.01 }
                                : { type: 'spring', stiffness: 420, damping: 34 }
                            }
                            className="absolute inset-x-2.5 bottom-0.5 h-[2.5px] rounded-full overflow-hidden bg-[#70E000] shadow-[0_0_12px_rgba(112,224,0,0.95)] z-20"
                          >
                            {!prefersReducedMotion && (
                              <motion.span
                                animate={{
                                  x: ['-100%', '200%'],
                                }}
                                transition={{
                                  repeat: Infinity,
                                  duration: 2.4,
                                  ease: 'easeInOut',
                                  repeatDelay: 1.2,
                                }}
                                className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white to-transparent opacity-90 blur-[0.5px]"
                              />
                            )}
                          </motion.div>
                        )}
                      </button>
                    </div>
                  );
                })}
              </nav>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
              <div className="relative flex items-center">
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
                  <Search className="h-4 w-4 shrink-0" />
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
                className={`fenzo-btn fenzo-btn-primary hidden sm:inline-flex h-10 px-3.5 gap-2 text-xs lg:text-sm font-bold ${
                  activeScreen === 'subscription' || activeScreen === 'membership'
                    ? 'ring-2 ring-[#101114]/35 dark:ring-[#70E000]/65'
                    : ''
                }`}
              >
                <Crown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {hasActiveSubscription
                    ? language === 'fa'
                      ? 'مرکز عضویت'
                      : language === 'ar'
                      ? 'مركز العضوية'
                      : 'Membership'
                    : navCopy.subscribe}
                </span>
                <ChevronRight className="fenzo-btn-arrow h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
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

      {/* Mobile Fixed Bottom Navigation Dock */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 h-16 bg-[#F5F5F7]/95 dark:bg-[#101114]/96 backdrop-blur-2xl border-t border-[#9D9FA8]/25 pb-safe shadow-[0_-12px_34px_rgba(16,17,20,0.16)] dark:shadow-[0_-12px_36px_rgba(16,17,20,0.94)]"
      >
        <div className="grid h-full grid-cols-5 items-center px-1.5">
          {mobileTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive =
              activeScreen === tab.id || (tab.id === 'profile' && activeScreen === 'settings');
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleScreenRoute(tab.id)}
                className={`relative flex flex-col items-center justify-center min-h-[46px] py-1 rounded-[10px] transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#F5F5F7]'
                    : 'text-[#191A1F] dark:text-[#9D9FA8] hover:text-[#101114] dark:hover:text-[#F5F5F7]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="fenzo-mobile-tab-indicator"
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : { type: 'spring', stiffness: 420, damping: 32 }
                    }
                    className="absolute inset-x-1.5 inset-y-1 rounded-[10px] bg-[#191A1F] ring-1 ring-[#70E000]/65"
                  />
                )}
                <Icon
                  className={`relative z-10 h-5 w-5 transition-transform ${
                    isActive ? 'text-[#70E000] scale-105' : ''
                  }`}
                />
                <span
                  className={`relative z-10 mt-1 text-[10px] font-semibold tracking-tight whitespace-nowrap truncate max-w-[64px] ${
                    isActive ? 'text-[#F5F5F7]' : ''
                  }`}
                >
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
