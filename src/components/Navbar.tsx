import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Bookmark,
  Check,
  ChevronDown,
  Clapperboard,
  Compass,
  Film,
  Globe,
  Heart,
  Home,
  LogIn,
  LogOut,
  Menu,
  PlayCircle,
  Search,
  Settings,
  Sparkles,
  Tv,
  User,
  X,
} from 'lucide-react';
import { Language, ScreenView, UserAccount } from '../types/streaming';
import { UI_COPY } from '../i18n/translations';
import { USER_AVATAR_URL } from '../data/catalog';
import { FenzoWordmark } from './FenzoWordmark';
import { MediaImage } from './MediaImage';

interface NavbarProps {
  activeScreen: ScreenView;
  language: Language;
  account: UserAccount;
  isHomeHero?: boolean;
  onNavigate: (screen: ScreenView) => void;
  onNavigateHomeSection: (sectionId: string) => void;
  onOpenAuth: (mode: 'signin' | 'register') => void;
  onSignOut?: () => void;
  onQuickSearch?: (query: string) => void;
  onToggleLanguage?: (lang: Language) => void;
}

const LANGUAGE_OPTIONS: { code: Language; nativeLabel: string; shortCode: string }[] = [
  { code: 'en', nativeLabel: 'English', shortCode: 'EN' },
  { code: 'ar', nativeLabel: 'العربية', shortCode: 'AR' },
  { code: 'fa', nativeLabel: 'فارسی', shortCode: 'FA' },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeScreen,
  language,
  account,
  isHomeHero = false,
  onNavigate,
  onNavigateHomeSection,
  onOpenAuth,
  onSignOut,
  onQuickSearch,
  onToggleLanguage,
}) => {
  const copy = UI_COPY[language].nav;
  const prefersReducedMotion = useReducedMotion();

  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchExpanded, setSearchExpanded] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const searchBoxRef = useRef<HTMLDivElement | null>(null);
  const langDropdownRef = useRef<HTMLDivElement | null>(null);
  const profileDropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (searchExpanded) {
      const id = window.setTimeout(() => searchInputRef.current?.focus(), 60);
      return () => window.clearTimeout(id);
    }
  }, [searchExpanded]);

  // Close dropdowns and inline search on outside pointer down or Escape
  useEffect(() => {
    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (langDropdownRef.current && !langDropdownRef.current.contains(target)) {
        setLangMenuOpen(false);
      }
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(target)) {
        setProfileMenuOpen(false);
      }
      if (
        searchExpanded &&
        searchBoxRef.current &&
        !searchBoxRef.current.contains(target) &&
        !searchValue.trim()
      ) {
        setSearchExpanded(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLangMenuOpen(false);
        setProfileMenuOpen(false);
        setSearchExpanded(false);
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [searchExpanded, searchValue]);

  const navItems: {
    id: ScreenView;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    isActive: boolean;
  }[] = [
    {
      id: 'home',
      label: copy.home,
      icon: Home,
      isActive: activeScreen === 'home',
    },
    {
      id: 'discovery',
      label: copy.discovery,
      icon: Sparkles,
      isActive: activeScreen === 'discovery',
    },
    {
      id: 'movies',
      label: copy.movies,
      icon: Film,
      isActive: activeScreen === 'movies',
    },
    {
      id: 'series',
      label: copy.series,
      icon: Tv,
      isActive: activeScreen === 'series',
    },
    {
      id: 'categories',
      label: copy.categories,
      icon: Compass,
      isActive: activeScreen === 'categories',
    },
    {
      id: 'clips',
      label: copy.clips,
      icon: Clapperboard,
      isActive: activeScreen === 'clips',
    },
    {
      id: 'watchlist',
      label: copy.watchlist,
      icon: Bookmark,
      isActive: activeScreen === 'watchlist',
    },
    {
      id: 'fenzo-ai',
      label: 'FENZO AI',
      icon: Sparkles,
      isActive: activeScreen === 'fenzo-ai',
    },
  ];

  const mobileTabs: {
    id: ScreenView;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'home', label: copy.home, icon: Home },
    { id: 'discovery', label: copy.discovery, icon: Sparkles },
    { id: 'clips', label: copy.clips, icon: Clapperboard },
    { id: 'watchlist', label: copy.watchlist, icon: Bookmark },
    { id: 'profile', label: copy.profile, icon: User },
  ];

  const currentLangOption =
    LANGUAGE_OPTIONS.find((opt) => opt.code === language) || LANGUAGE_OPTIONS[0];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchValue.trim();
    if (onQuickSearch) {
      onQuickSearch(trimmed);
    } else {
      onNavigate('search');
    }
    setSearchExpanded(false);
    setMobileMenuOpen(false);
  };

  const floatingShellClass = scrolled
    ? 'h-13 md:h-[58px] bg-[#050B16]/90 backdrop-blur-2xl border border-[#FFD000]/30 shadow-[0_20px_48px_-14px_rgba(5,11,22,0.96),0_0_26px_-12px_rgba(255,208,0,0.24)]'
    : isHomeHero
    ? 'h-14 md:h-[64px] bg-[#081A38]/42 backdrop-blur-md border border-[#12366A]/65 shadow-[0_14px_38px_-14px_rgba(5,11,22,0.75)]'
    : 'h-14 md:h-[64px] bg-[#081A38]/76 backdrop-blur-xl border border-[#12366A]/85 shadow-[0_16px_42px_-14px_rgba(5,11,22,0.9)]';

  return (
    <>
      <header className="sticky top-0 z-40 px-2.5 sm:px-5 lg:px-8 pt-2 sm:pt-2.5 transition-all duration-300">
        <div
          className={`relative mx-auto flex max-w-[1440px] items-center justify-between gap-2 sm:gap-3 rounded-2xl px-3 sm:px-4 lg:px-5 transition-all duration-300 ${floatingShellClass}`}
        >
          {/* Specular Top Edge Highlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-[#FFEB38]/45 to-transparent"
          />

          {/* Brand Section + Primary Navigation */}
          <div className="flex items-center gap-2 lg:gap-4 xl:gap-6 min-w-0">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigate('home');
              }}
              aria-label="FENZO Home"
              className="group relative flex items-center min-h-[42px] px-1.5 rounded-xl whitespace-nowrap shrink-0 cursor-pointer transition-transform duration-200 hover:scale-[1.03] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD000]"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -inset-1 rounded-xl bg-[radial-gradient(circle_at_30%_50%,rgba(255,208,0,0.18),transparent_70%)] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              />
              <FenzoWordmark variant="mark" size="md" className="relative" />
            </button>

            {/* Desktop & Tablet Primary Navigation with Shared Animated Indicator */}
            <nav
              className="hidden md:flex items-center gap-0.5 lg:gap-1"
              aria-label="Primary Navigation"
            >
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setLangMenuOpen(false);
                      setProfileMenuOpen(false);
                      onNavigate(item.id);
                    }}
                    className={`group relative inline-flex items-center gap-1.5 px-2 lg:px-2.5 xl:px-3 py-2 rounded-xl text-xs xl:text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD000] ${
                      item.isActive
                        ? 'text-[#F8FAFC]'
                        : 'text-[#A9B6CA] hover:text-[#F8FAFC] hover:bg-[#12366A]/35'
                    }`}
                  >
                    {item.isActive && (
                      <motion.span
                        layoutId="fenzo-navbar-active-indicator"
                        transition={
                          prefersReducedMotion
                            ? { duration: 0.01 }
                            : { type: 'spring', stiffness: 380, damping: 32 }
                        }
                        className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#FFD000]/22 via-[#FFEB38]/14 to-[#FFD000]/22 ring-1 ring-[#FFD000]/60 shadow-[0_0_20px_-4px_rgba(255,208,0,0.45)]"
                      >
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-3.5 bottom-0 h-[2px] rounded-full bg-gradient-to-r from-[#FFD000] to-[#FFEB38]"
                        />
                      </motion.span>
                    )}
                    <Icon
                      className={`relative z-10 h-4 w-4 shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 ${
                        item.isActive
                          ? 'text-[#FFD000] scale-105'
                          : 'text-[#A9B6CA] group-hover:text-[#FFD000]'
                      }`}
                    />
                    <span
                      className={`relative z-10 ${
                        searchExpanded ? 'hidden xl:inline' : 'hidden lg:inline'
                      } ${item.isActive ? 'text-[#F8FAFC] font-semibold' : ''}`}
                    >
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Right/End Utility Cluster: Expandable Search + Language + Subscribe + User Profile */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Expandable Inline Search */}
            <div ref={searchBoxRef} className="relative flex items-center">
              <AnimatePresence initial={false} mode="wait">
                {searchExpanded ? (
                  <motion.form
                    key="expanded-search"
                    onSubmit={handleSearchSubmit}
                    initial={prefersReducedMotion ? { opacity: 1 } : { width: 42, opacity: 0.5 }}
                    animate={{ width: 'auto', opacity: 1 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { width: 42, opacity: 0 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="flex items-center h-10 w-44 sm:w-56 md:w-60 rounded-xl bg-[#050B16]/90 px-2.5 ring-1 ring-[#FFD000]/75 shadow-[0_0_18px_-4px_rgba(255,208,0,0.35)]"
                  >
                    <Search className="h-4 w-4 text-[#FFD000] shrink-0" />
                    <input
                      ref={searchInputRef}
                      type="text"
                      value={searchValue}
                      onChange={(e) => setSearchValue(e.target.value)}
                      placeholder={copy.searchPlaceholder}
                      aria-label={copy.search}
                      className="min-w-0 flex-1 bg-transparent px-2 text-xs sm:text-sm text-[#F8FAFC] placeholder-[#A9B6CA]/80 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setSearchValue('');
                        setSearchExpanded(false);
                      }}
                      aria-label="Close search"
                      className="flex h-6 w-6 items-center justify-center rounded-lg text-[#A9B6CA] hover:bg-[#12366A] hover:text-[#FFD000] transition-colors cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </motion.form>
                ) : (
                  <motion.button
                    key="collapsed-search"
                    type="button"
                    onClick={() => {
                      setLangMenuOpen(false);
                      setProfileMenuOpen(false);
                      setSearchExpanded(true);
                    }}
                    aria-label={copy.search}
                    className={`flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD000] ${
                      activeScreen === 'search'
                        ? 'bg-[#FFD000] text-[#081A38] shadow-[0_6px_18px_rgba(255,208,0,0.35)]'
                        : 'bg-[#0A1020]/55 text-[#A9B6CA] hover:text-[#FFD000] hover:bg-[#12366A]/65 ring-1 ring-[#12366A]/90'
                    }`}
                  >
                    <Search className="h-4 w-4" />
                  </motion.button>
                )}
              </AnimatePresence>
            </div>

            {/* Compact Glass-Navy Language Dropdown */}
            {onToggleLanguage && (
              <div ref={langDropdownRef} className="relative hidden sm:block">
                <button
                  type="button"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    setLangMenuOpen((prev) => !prev);
                  }}
                  aria-expanded={langMenuOpen}
                  aria-label="Switch language"
                  className={`inline-flex items-center gap-1.5 h-10 px-2.5 lg:px-3 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD000] ${
                    langMenuOpen
                      ? 'bg-[#12366A]/85 text-[#FFD000] ring-1 ring-[#FFD000]/65'
                      : 'bg-[#0A1020]/55 hover:bg-[#12366A]/65 text-[#F8FAFC] ring-1 ring-[#12366A]/90 hover:ring-[#FFD000]/40'
                  }`}
                >
                  <Globe className="h-3.5 w-3.5 text-[#FFD000]" />
                  <span>{currentLangOption.shortCode}</span>
                  <ChevronDown
                    className={`h-3 w-3 text-[#A9B6CA] transition-transform duration-200 ${
                      langMenuOpen ? 'rotate-180 text-[#FFD000]' : ''
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {langMenuOpen && (
                    <motion.div
                      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.96 }}
                      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute end-0 top-full mt-2 w-44 overflow-hidden rounded-2xl bg-[#050B16]/95 backdrop-blur-2xl p-1.5 ring-1 ring-[#12366A] shadow-[0_24px_48px_-12px_rgba(5,11,22,0.95)]"
                    >
                      {LANGUAGE_OPTIONS.map((opt) => {
                        const selected = opt.code === language;
                        return (
                          <button
                            key={opt.code}
                            type="button"
                            onClick={() => {
                              onToggleLanguage(opt.code);
                              setLangMenuOpen(false);
                            }}
                            className={`flex w-full items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                              selected
                                ? 'bg-[#12366A]/80 text-[#FFD000]'
                                : 'text-[#A9B6CA] hover:bg-[#12366A]/45 hover:text-[#F8FAFC]'
                            }`}
                          >
                            <span>{opt.nativeLabel}</span>
                            {selected ? (
                              <Check className="h-3.5 w-3.5 text-[#FFD000]" />
                            ) : (
                              <span className="text-[10px] font-mono-tabular text-[#A9B6CA]/70">
                                {opt.shortCode}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* Distinctive Electric-Yellow Glossy Subscribe CTA */}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setLangMenuOpen(false);
                setProfileMenuOpen(false);
                onNavigate('subscription');
              }}
              aria-current={activeScreen === 'subscription' ? 'page' : undefined}
              className={`group relative hidden sm:inline-flex items-center gap-1.5 h-10 px-3.5 lg:px-4 rounded-xl overflow-hidden bg-gradient-to-r from-[#FFD000] via-[#FFEB38] to-[#FFD000] hover:brightness-105 active:scale-[0.97] text-xs lg:text-sm font-bold text-[#081A38] ring-1 transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8FAFC] ${
                activeScreen === 'subscription'
                  ? 'ring-[#F8FAFC] shadow-[0_10px_28px_-4px_rgba(255,208,0,0.75)]'
                  : 'ring-[#FFEB38]/75 shadow-[0_8px_24px_-6px_rgba(255,208,0,0.55)] hover:shadow-[0_10px_28px_-4px_rgba(255,208,0,0.72)]'
              }`}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-2 top-0 h-px bg-white/60"
              />
              <Sparkles className="h-3.5 w-3.5 transition-transform duration-200 group-hover:rotate-12" />
              <span>{copy.subscribe}</span>
            </button>

            {/* Premium User Profile Control & Dropdown */}
            {account.isSignedIn ? (
              <div ref={profileDropdownRef} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setLangMenuOpen(false);
                    setProfileMenuOpen((prev) => !prev);
                  }}
                  aria-expanded={profileMenuOpen}
                  aria-label={copy.profile}
                  className={`flex items-center gap-2 h-10 px-1.5 sm:px-2.5 rounded-xl transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD000] ${
                    profileMenuOpen || activeScreen === 'profile' || activeScreen === 'settings'
                      ? 'bg-[#12366A]/85 text-[#FFD000] ring-1 ring-[#FFD000]/65'
                      : 'bg-[#0A1020]/65 hover:bg-[#12366A]/70 text-[#F8FAFC] ring-1 ring-[#12366A]/90 hover:ring-[#FFD000]/40'
                  }`}
                >
                  <MediaImage
                    src={USER_AVATAR_URL}
                    alt={account.name}
                    className="h-7 w-7 rounded-lg ring-1 ring-[#FFD000]/50 shrink-0"
                    loading="eager"
                  />
                  <span className="hidden xl:inline text-xs font-semibold max-w-[104px] truncate">
                    {account.name}
                  </span>
                  <ChevronDown
                    className={`hidden sm:block h-3.5 w-3.5 text-[#A9B6CA] transition-transform duration-200 ${
                      profileMenuOpen ? 'rotate-180 text-[#FFD000]' : ''
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {profileMenuOpen && (
                    <motion.div
                      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.96 }}
                      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute end-0 top-full mt-2 w-60 overflow-hidden rounded-2xl bg-[#050B16]/96 backdrop-blur-2xl p-2 ring-1 ring-[#12366A] shadow-[0_24px_54px_-12px_rgba(5,11,22,0.98)]"
                    >
                      <div className="flex items-center gap-2.5 px-2.5 py-2 border-b border-[#12366A]/80 mb-1.5">
                        <MediaImage
                          src={USER_AVATAR_URL}
                          alt={account.name}
                          className="h-9 w-9 rounded-xl ring-1 ring-[#FFD000]/45 shrink-0"
                          loading="eager"
                        />
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-semibold text-[#F8FAFC] truncate">
                            {account.name}
                          </p>
                          <p className="text-[11px] text-[#A9B6CA] truncate">{account.email}</p>
                        </div>
                      </div>

                      <div className="space-y-0.5">
                        <button
                          type="button"
                          onClick={() => {
                            setProfileMenuOpen(false);
                            onNavigate('profile');
                          }}
                          className="flex w-full items-center gap-2.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium text-[#F8FAFC] hover:bg-[#12366A]/70 hover:text-[#FFD000] transition-colors cursor-pointer"
                        >
                          <User className="h-4 w-4 text-[#FFD000]" />
                          <span>{copy.myAccount}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setProfileMenuOpen(false);
                            onNavigate('watchlist');
                          }}
                          className="flex w-full items-center gap-2.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium text-[#F8FAFC] hover:bg-[#12366A]/70 hover:text-[#FFD000] transition-colors cursor-pointer"
                        >
                          <Heart className="h-4 w-4 text-[#FFD000]" />
                          <span>{copy.myFavorites}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setProfileMenuOpen(false);
                            onNavigateHomeSection('section-continue-watching');
                          }}
                          className="flex w-full items-center gap-2.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium text-[#F8FAFC] hover:bg-[#12366A]/70 hover:text-[#FFD000] transition-colors cursor-pointer"
                        >
                          <PlayCircle className="h-4 w-4 text-[#FFD000]" />
                          <span>{copy.continueWatching}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setProfileMenuOpen(false);
                            onNavigate('settings');
                          }}
                          className="flex w-full items-center gap-2.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium text-[#F8FAFC] hover:bg-[#12366A]/70 hover:text-[#FFD000] transition-colors cursor-pointer"
                        >
                          <Settings className="h-4 w-4 text-[#FFD000]" />
                          <span>{copy.settings}</span>
                        </button>
                      </div>

                      <div className="mt-1.5 pt-1.5 border-t border-[#12366A]/80">
                        <button
                          type="button"
                          onClick={() => {
                            setProfileMenuOpen(false);
                            onSignOut?.();
                          }}
                          className="flex w-full items-center gap-2.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium text-[#A9B6CA] hover:bg-[#12366A]/65 hover:text-[#FFD000] transition-colors cursor-pointer"
                        >
                          <LogOut className="h-4 w-4" />
                          <span>{copy.signOut}</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAuth('signin');
                }}
                className="inline-flex items-center gap-1.5 h-10 px-3 sm:px-4 rounded-xl bg-[#0A1020]/75 hover:bg-[#12366A] text-xs sm:text-sm font-medium text-[#F8FAFC] ring-1 ring-[#12366A] hover:ring-[#FFD000]/50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogIn className="h-3.5 w-3.5 text-[#FFD000]" />
                <span>{copy.login}</span>
              </button>
            )}

            {/* Mobile Drawer Menu Trigger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={copy.menu}
              className="md:hidden flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1020]/65 text-[#A9B6CA] hover:text-[#FFD000] hover:bg-[#12366A]/65 ring-1 ring-[#12366A]/90 transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Floating Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="md:hidden mt-2 mx-auto max-w-[1440px] rounded-2xl border border-[#FFD000]/25 bg-[#050B16]/96 backdrop-blur-2xl p-4 shadow-2xl"
            >
              <div className="grid grid-cols-2 gap-2">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onNavigate(item.id);
                      }}
                      className={`flex items-center gap-2 min-h-[44px] px-3.5 rounded-xl text-start text-sm font-medium transition-colors cursor-pointer ${
                        item.isActive
                          ? 'bg-gradient-to-r from-[#FFD000] to-[#FFEB38] text-[#081A38] font-bold'
                          : 'bg-[#081A38] text-[#A9B6CA] hover:text-[#F8FAFC] hover:bg-[#12366A] ring-1 ring-[#12366A]'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 pt-3 border-t border-[#12366A] flex flex-wrap items-center gap-2">
                {onToggleLanguage && (
                  <div className="flex items-center gap-1 rounded-xl bg-[#081A38] p-1 ring-1 ring-[#12366A]">
                    {LANGUAGE_OPTIONS.map((opt) => (
                      <button
                        key={opt.code}
                        type="button"
                        onClick={() => onToggleLanguage(opt.code)}
                        className={`min-h-[36px] px-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          opt.code === language
                            ? 'bg-[#FFD000] text-[#081A38]'
                            : 'text-[#A9B6CA] hover:text-[#F8FAFC]'
                        }`}
                      >
                        {opt.nativeLabel}
                      </button>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigate('subscription');
                  }}
                  className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 rounded-xl bg-gradient-to-r from-[#FFD000] to-[#FFEB38] text-sm font-bold text-[#081A38] cursor-pointer"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>{copy.subscribe}</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile Fixed Bottom Navigation Bar with Shared Animated Yellow Active Indicator */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 h-16 bg-[#050B16]/94 backdrop-blur-2xl border-t border-[#12366A] pb-safe shadow-[0_-10px_32px_rgba(5,11,22,0.85)]"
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
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigate(tab.id);
                }}
                className={`relative flex flex-col items-center justify-center min-h-[46px] py-1 rounded-xl transition-colors cursor-pointer ${
                  isActive ? 'text-[#FFD000]' : 'text-[#A9B6CA] hover:text-[#F8FAFC]'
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
                    className="absolute inset-x-1.5 inset-y-1 rounded-xl bg-[#FFD000]/14 ring-1 ring-[#FFD000]/45"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-3 -top-1 h-[2.5px] rounded-full bg-gradient-to-r from-[#FFD000] to-[#FFEB38] shadow-[0_0_10px_rgba(255,208,0,0.85)]"
                    />
                  </motion.span>
                )}
                <Icon className={`relative z-10 h-5 w-5 transition-transform ${isActive ? 'text-[#FFD000] scale-105' : ''}`} />
                <span className="relative z-10 mt-1 text-[10px] font-medium tracking-tight whitespace-nowrap truncate max-w-[64px]">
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
