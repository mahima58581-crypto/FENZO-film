import React, { useState } from 'react';
import { motion } from 'motion/react';
import { AppIcon } from '../icons';
import { USER_AVATAR_URL } from '../../data/catalog';
import { Profile } from '../../features/profiles/models/profileModel';
import { ResolvedTheme, ThemePreference } from '../../features/theme/models/themeModel';
import { GENRE_LABELS } from '../../i18n/translations';
import { isRtlLanguage, Language, ScreenView, tText, UserAccount } from '../../types/streaming';
import { FenzoWordmark } from '../FenzoWordmark';
import { MediaImage } from '../MediaImage';
import {
  COLLECTIONS_MEGA_MENU_ITEMS,
  MegaMenuId,
  MOVIE_MEGA_MENU_GENRES,
  NAVBAR_COPY,
  PRIMARY_NAV_LINKS,
  SERIES_MEGA_MENU_SHELVES,
} from './navConfig';

interface NavbarMobileDrawerProps {
  language: Language;
  account: UserAccount;
  activeProfile?: Profile | null;
  activeScreen: ScreenView;
  activeCategorySlug: string | null;
  resolvedTheme: ResolvedTheme;
  downloadsBadgeCount: number;
  prefersReducedMotion: boolean | null;
  onClose: () => void;
  onNavigate: (screen: ScreenView) => void;
  onNavigateCategory: (slug: string) => void;
  onQuickSearch: (query: string) => void;
  onOpenAuth: (mode: 'signin' | 'register') => void;
  onSignOut?: () => void;
  onOpenProfiles?: () => void;
  onOpenManageProfiles?: () => void;
  onToggleLanguage?: (lang: Language) => void;
  onChangeThemePreference: (pref: ThemePreference) => void;
}

const LANGUAGE_OPTIONS: { code: Language; nativeLabel: string }[] = [
  { code: 'fa', nativeLabel: 'فارسی' },
  { code: 'ar', nativeLabel: 'العربية' },
  { code: 'en', nativeLabel: 'English' },
];

export const NavbarMobileDrawer: React.FC<NavbarMobileDrawerProps> = ({
  language,
  account,
  activeProfile,
  activeScreen,
  activeCategorySlug,
  resolvedTheme,
  downloadsBadgeCount,
  prefersReducedMotion,
  onClose,
  onNavigate,
  onNavigateCategory,
  onQuickSearch,
  onOpenAuth,
  onSignOut,
  onOpenProfiles,
  onOpenManageProfiles,
  onToggleLanguage,
  onChangeThemePreference,
}) => {
  const copy = NAVBAR_COPY[language];
  const isRtl = isRtlLanguage(language);
  const [searchValue, setSearchValue] = useState('');
  const [expandedGroup, setExpandedGroup] = useState<MegaMenuId | null>(null);

  const displayName = activeProfile?.name || account.name;
  const displayAvatar = activeProfile?.avatarUrl || account.avatarUrl || USER_AVATAR_URL;
  const planLabel = account.isSignedIn && account.planId ? copy.plans[account.planId] : copy.plans.free;

  const isNavItemActive = (link: (typeof PRIMARY_NAV_LINKS)[number]) => {
    if (link.categorySlug) {
      return activeScreen === 'categories' && activeCategorySlug === link.categorySlug;
    }
    if (link.id === 'collections') {
      return activeScreen === 'categories' && !activeCategorySlug;
    }
    return activeScreen === link.screen;
  };

  return (
    <div className="lg:hidden fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
        onClick={onClose}
        className="fenzo-modal-backdrop fixed inset-0"
      />

      {/* Slide-over panel */}
      <motion.aside
        role="dialog"
        aria-modal="true"
        aria-label={copy.menu}
        initial={
          prefersReducedMotion ? { opacity: 1 } : { x: isRtl ? '100%' : '-100%' }
        }
        animate={{ x: 0 }}
        exit={prefersReducedMotion ? { opacity: 0 } : { x: isRtl ? '100%' : '-100%' }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 flex h-full w-[min(86vw,340px)] flex-col border-e border-[#111412]/10 dark:border-[#9D9FA8]/25 bg-white dark:bg-[#101114] shadow-2xl"
      >
        {/* Top bar */}
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-[#9D9FA8]/22">
          <FenzoWordmark variant="mark" size="sm" />
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.close}
            className="fenzo-btn fenzo-btn-icon h-9 w-9"
          >
            <AppIcon name="ui.close" size="md" interactive />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5 no-scrollbar">
          {/* Quick Search */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onClose();
              if (searchValue.trim()) {
                onQuickSearch(searchValue.trim());
              } else {
                onNavigate('search');
              }
            }}
            className="flex items-center gap-2 h-11 px-3 rounded-xl bg-[#ECEFED] dark:bg-[#191A1F] border border-[#111412]/12 dark:border-[#9D9FA8]/35 focus-within:border-[#70E000] focus-within:bg-white dark:focus-within:bg-[#191A1F]"
          >
            <AppIcon name="nav.search" size="sm" tone="default" stateMotion="search" className="shrink-0" />
            <input
              type="text"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder={copy.searchPlaceholder}
              className="w-full min-w-0 bg-transparent text-xs text-[#141815] dark:text-[#F5F5F7] placeholder:text-[#707A73] dark:placeholder:text-[#9D9FA8] focus:outline-none"
            />
            {searchValue && (
              <button
                type="button"
                onClick={() => setSearchValue('')}
                aria-label={copy.clearSearch}
                className="text-[#9D9FA8]"
              >
                <AppIcon name="ui.close" size="xs" interactive />
              </button>
            )}
          </form>

          {/* Profile & Subscription Card */}
          <div className="rounded-2xl border border-[#111412]/10 dark:border-[#9D9FA8]/28 bg-[#F4F6F5] dark:bg-[#191A1F]/90 p-3.5 space-y-3">
            {account.isSignedIn ? (
              <>
                <div className="flex items-center gap-3">
                  <MediaImage
                    src={displayAvatar}
                    alt={displayName}
                    className="h-11 w-11 rounded-xl ring-1 ring-[#9D9FA8]/70 shrink-0"
                    loading="eager"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-[#101114] dark:text-[#F5F5F7] truncate">
                      {displayName}
                    </p>
                    <p className="text-[11px] text-[#191A1F] dark:text-[#9D9FA8] truncate">
                      {planLabel} · {account.email}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {onOpenProfiles && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenProfiles();
                      }}
                      className="fenzo-btn fenzo-btn-secondary min-h-[38px] px-2.5 text-xs"
                    >
                      <AppIcon name="party.participants" size="xs" interactive />
                      <span className="truncate">{copy.switchProfile}</span>
                    </button>
                  )}
                  {onOpenManageProfiles && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenManageProfiles();
                      }}
                      className="fenzo-btn fenzo-btn-secondary min-h-[38px] px-2.5 text-xs"
                    >
                      <AppIcon name="profile.edit" size="xs" interactive />
                      <span className="truncate">{copy.manageProfiles}</span>
                    </button>
                  )}
                </div>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAuth('signin');
                }}
                className="fenzo-btn fenzo-btn-secondary w-full min-h-[42px] text-xs"
              >
                <AppIcon name="profile.login" size="sm" interactive />
                <span>{copy.signIn}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigate(account.isSignedIn && account.planId ? 'membership' : 'subscription');
              }}
              className="fenzo-btn fenzo-btn-premium w-full min-h-[42px] px-4 text-xs"
            >
              <AppIcon name="sub.premium" size="sm" className="shrink-0 text-[#101114]" />
              <span>
                {account.isSignedIn && account.planId
                  ? `${copy.activePlanPrefix} ${planLabel}`
                  : copy.upgradeCta}
              </span>
            </button>
          </div>

          {/* Primary Navigation with Expandable Mega Menu Sections */}
          <nav className="space-y-1" aria-label="Mobile Drawer Navigation">
            {PRIMARY_NAV_LINKS.map((link) => {
              const active = isNavItemActive(link);
              const isExpanded = link.megaMenu && expandedGroup === link.megaMenu;

              return (
                <div key={link.id} className="space-y-1">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        if (link.categorySlug) {
                          onNavigateCategory(link.categorySlug);
                        } else {
                          onNavigate(link.screen);
                        }
                      }}
                      className={`flex-1 flex items-center justify-between min-h-[42px] px-3.5 rounded-[10px] text-xs sm:text-sm font-semibold text-start transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#70E000]/16 dark:bg-[#3E414A] text-[#2D6200] dark:text-[#F5F5F7] ring-1 ring-[#4FAD00]/45 dark:ring-[#9D9FA8]'
                          : 'text-[#141815] dark:text-[#F5F5F7] hover:bg-[#F2F5F3] dark:hover:bg-[#191A1F]'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        {link.isAi && <AppIcon name="ui.ai" size={16} tone="active" />}
                        <span>{tText(link.label, language)}</span>
                      </span>
                    </button>

                    {link.megaMenu && (
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedGroup((prev) =>
                            prev === link.megaMenu ? null : link.megaMenu!
                          )
                        }
                        aria-expanded={Boolean(isExpanded)}
                        aria-label={tText(link.label, language)}
                        className="fenzo-btn fenzo-btn-icon h-[42px] w-10"
                      >
                        <AppIcon
                          name="ui.chevronDown"
                          size="sm"
                          active={Boolean(isExpanded)}
                          className={`transition-transform duration-200 ${
                            isExpanded ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    )}
                  </div>

                  {isExpanded && link.megaMenu === 'movies' && (
                    <div className="grid grid-cols-2 gap-1.5 ps-3 pb-2">
                      {MOVIE_MEGA_MENU_GENRES.map(({ genreId, routeSlug }) => (
                        <button
                          key={genreId}
                          type="button"
                          onClick={() => {
                            onClose();
                            onNavigateCategory(routeSlug);
                          }}
                          className="fenzo-btn fenzo-btn-chip min-h-[36px] px-3 justify-start text-start text-xs"
                        >
                          {GENRE_LABELS[genreId][language]}
                        </button>
                      ))}
                    </div>
                  )}

                  {isExpanded && link.megaMenu === 'series' && (
                    <div className="space-y-1 ps-3 pb-2">
                      {SERIES_MEGA_MENU_SHELVES.map((shelf) => (
                        <button
                          key={shelf.id}
                          type="button"
                          onClick={() => {
                            onClose();
                            if (shelf.categorySlug) {
                              onNavigateCategory(shelf.categorySlug);
                            } else {
                              onNavigate(shelf.screen);
                            }
                          }}
                          className="fenzo-btn fenzo-btn-chip w-full min-h-[36px] px-3 justify-start text-start text-xs"
                        >
                          {tText(shelf.title, language)}
                        </button>
                      ))}
                    </div>
                  )}

                  {isExpanded && link.megaMenu === 'collections' && (
                    <div className="space-y-1 ps-3 pb-2">
                      {COLLECTIONS_MEGA_MENU_ITEMS.map((col) => (
                        <button
                          key={col.slug}
                          type="button"
                          onClick={() => {
                            onClose();
                            onNavigateCategory(col.slug);
                          }}
                          className="fenzo-btn fenzo-btn-chip w-full min-h-[36px] px-3 justify-start text-start text-xs"
                        >
                          {tText(col.title, language)}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Account Library Shortcuts */}
          <div className="pt-3 border-t border-[#9D9FA8]/25 space-y-1">
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigate('profile');
              }}
              className="flex w-full items-center gap-2.5 min-h-[40px] px-3.5 rounded-[10px] text-xs font-medium text-[#101114] dark:text-[#F5F5F7] hover:bg-[#191A1F]/10 dark:hover:bg-[#191A1F] transition-colors cursor-pointer"
            >
              <AppIcon name="nav.profile" size="sm" tone="default" />
              <span>{copy.myProfile}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigate('watchlist');
              }}
              className="flex w-full items-center gap-2.5 min-h-[40px] px-3.5 rounded-[10px] text-xs font-medium text-[#101114] dark:text-[#F5F5F7] hover:bg-[#191A1F]/10 dark:hover:bg-[#191A1F] transition-colors cursor-pointer"
            >
              <AppIcon name="profile.favorites" size="sm" tone="default" />
              <span>{copy.watchlist}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigate('history');
              }}
              className="flex w-full items-center gap-2.5 min-h-[40px] px-3.5 rounded-[10px] text-xs font-medium text-[#101114] dark:text-[#F5F5F7] hover:bg-[#191A1F]/10 dark:hover:bg-[#191A1F] transition-colors cursor-pointer"
            >
              <AppIcon name="profile.history" size="sm" tone="default" />
              <span>{copy.watchHistory}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigate('downloads');
              }}
              className="flex w-full items-center justify-between gap-2.5 min-h-[40px] px-3.5 rounded-[10px] text-xs font-medium text-[#101114] dark:text-[#F5F5F7] hover:bg-[#191A1F]/10 dark:hover:bg-[#191A1F] transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                <AppIcon name="nav.downloads" size="sm" tone="default" />
                <span>{copy.downloads}</span>
              </span>
              {downloadsBadgeCount > 0 && (
                <span className="font-mono-tabular text-[11px] font-bold text-[#70E000]">
                  {downloadsBadgeCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigate('settings');
              }}
              className="flex w-full items-center gap-2.5 min-h-[40px] px-3.5 rounded-[10px] text-xs font-medium text-[#101114] dark:text-[#F5F5F7] hover:bg-[#191A1F]/10 dark:hover:bg-[#191A1F] transition-colors cursor-pointer"
            >
              <AppIcon name="nav.settings" size="sm" tone="default" />
              <span>{copy.settings}</span>
            </button>
          </div>
        </div>

        {/* Footer Preferences: Theme, Language & Sign Out */}
        <div className="p-4 border-t border-[#9D9FA8]/22 space-y-3">
          <div className="flex items-center justify-between gap-2">
            {onToggleLanguage && (
              <div className="flex items-center gap-1 rounded-[12px] bg-[#ECEFED] dark:bg-[#191A1F] p-1 border border-[#111412]/10 dark:border-[#9D9FA8]/30">
                {LANGUAGE_OPTIONS.map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => onToggleLanguage(opt.code)}
                    aria-pressed={opt.code === language}
                    className={`fenzo-btn fenzo-btn-chip min-h-[32px] px-2.5 text-[11px] ${
                      opt.code === language ? 'is-active' : ''
                    }`}
                  >
                    {opt.nativeLabel}
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() =>
                onChangeThemePreference(resolvedTheme === 'dark' ? 'light' : 'dark')
              }
              aria-label={copy.appearance}
              className="fenzo-btn fenzo-btn-icon fenzo-btn-icon-gold h-9 w-9"
            >
              <AppIcon name={resolvedTheme === 'dark' ? 'ui.themeDark' : 'ui.themeLight'} size="sm" interactive />
            </button>
          </div>

          {account.isSignedIn && onSignOut && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onSignOut();
              }}
              className="fenzo-btn fenzo-btn-outline w-full min-h-[38px] text-xs"
            >
              <AppIcon name="profile.logout" size="sm" interactive />
              <span>{copy.signOut}</span>
            </button>
          )}
        </div>
      </motion.aside>
    </div>
  );
};
