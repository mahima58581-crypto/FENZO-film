import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AppIcon } from '../icons';
import { USER_AVATAR_URL } from '../../data/catalog';
import {
  EpisodeNotification,
} from '../../features/notifications/models/notificationModel';
import { Profile } from '../../features/profiles/models/profileModel';
import { ResolvedTheme, ThemePreference } from '../../features/theme/models/themeModel';
import { Language, MediaItem, ScreenView, tText, UserAccount } from '../../types/streaming';
import { MediaImage } from '../MediaImage';
import { NAVBAR_COPY } from './navConfig';
import { ProfileMenu } from './ProfileMenu';

interface NavbarProfileMenuProps {
  language: Language;
  account: UserAccount;
  activeProfile?: Profile | null;
  activeScreen: ScreenView;
  useHeroOverlay: boolean;
  resolvedTheme: ResolvedTheme;
  catalog: MediaItem[];
  notifications: EpisodeNotification[];
  unreadNotificationsCount: number;
  downloadsBadgeCount: number;
  prefersReducedMotion: boolean | null;
  onNavigate: (screen: ScreenView) => void;
  onOpenAuth: (mode: 'signin' | 'register') => void;
  onSignOut?: () => void;
  onOpenProfiles?: () => void;
  onOpenManageProfiles?: () => void;
  onChangeThemePreference: (pref: ThemePreference) => void;
  onOpenNotificationSeries: (media: MediaItem) => void;
  onMarkNotificationRead: (id: string) => void;
  onMarkAllNotificationsRead: () => void;
}

export const NavbarProfileMenu: React.FC<NavbarProfileMenuProps> = ({
  language,
  account,
  activeProfile,
  activeScreen,
  useHeroOverlay,
  resolvedTheme,
  catalog,
  notifications,
  unreadNotificationsCount,
  downloadsBadgeCount,
  prefersReducedMotion,
  onNavigate,
  onOpenAuth,
  onSignOut,
  onChangeThemePreference,
  onOpenNotificationSeries,
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
}) => {
  const copy = NAVBAR_COPY[language];
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  if (!account.isSignedIn) {
    return (
      <button
        type="button"
        onClick={() => onOpenAuth('signin')}
        className={`fenzo-btn fenzo-btn-secondary ${
          useHeroOverlay ? 'fenzo-btn-on-dark' : ''
        } h-9 sm:h-10 px-3 sm:px-3.5 text-xs sm:text-[13px]`}
      >
        <AppIcon name="profile.login" size="sm" interactive />
        <span>{copy.signIn}</span>
      </button>
    );
  }

  const displayName = activeProfile?.name || account.name;
  const displayAvatar = activeProfile?.avatarUrl || account.avatarUrl || USER_AVATAR_URL;
  const planLabel = account.planId ? copy.plans[account.planId] : copy.plans.free;
  const isAccountScreenActive =
    menuOpen ||
    activeScreen === 'profile' ||
    activeScreen === 'settings' ||
    activeScreen === 'history' ||
    activeScreen === 'downloads' ||
    activeScreen === 'watchlist';

  return (
    <div ref={dropdownRef} className="relative">
      <button
        type="button"
        onClick={() => setMenuOpen((prev) => !prev)}
        aria-expanded={menuOpen}
        aria-label={copy.myProfile}
        className={`fenzo-btn fenzo-btn-secondary ${
          useHeroOverlay ? 'fenzo-btn-on-dark' : ''
        } h-9 sm:h-10 px-2 sm:px-2.5 ${
          isAccountScreenActive ? 'border-[#9D9FA8]' : ''
        }`}
      >
        <div className="relative shrink-0">
          <MediaImage
            src={displayAvatar}
            alt={displayName}
            className="h-7 w-7 rounded-[6px] ring-1 ring-[#9D9FA8]/75 shrink-0"
            loading="eager"
          />
          {unreadNotificationsCount > 0 && (
            <span
              aria-label={`${unreadNotificationsCount} unread`}
              className="absolute -top-0.5 -end-0.5 flex h-2.5 w-2.5 rounded-full bg-[#70E000] ring-2 ring-white dark:ring-[#101114]"
            />
          )}
        </div>
        <span className="hidden xl:inline text-xs font-semibold max-w-[96px] truncate">
          {displayName}
        </span>
        <AppIcon
          name="ui.chevronDown"
          size="xs"
          active={menuOpen}
          className={`hidden sm:block transition-transform duration-200 opacity-75 ${
            menuOpen ? 'rotate-180 opacity-100' : ''
          }`}
        />
      </button>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="absolute end-0 top-full mt-2.5 z-50 rounded-[18px] shadow-[0_22px_54px_-14px_rgba(17,20,18,0.22)] dark:shadow-[0_28px_80px_rgba(0,0,0,0.7)]"
          >
            <ProfileMenu
              user={{
                name: displayName,
                email: account.email || 'mahima58581@gmail.com',
                avatar: displayAvatar,
                plan: planLabel || 'ویژه سالانه',
              }}
              onNavigate={(page) => {
                setMenuOpen(false);
                if (page === 'profile') onNavigate('profile');
                else if (page === 'watchlist') onNavigate('watchlist');
                else if (page === 'history') onNavigate('history');
                else if (page === 'downloads') onNavigate('downloads');
                else if (page === 'subscription') {
                  onNavigate(account.planId ? 'membership' : 'subscription');
                } else if (page === 'settings') {
                  onNavigate('settings');
                } else if (page === 'notifications') {
                  onNavigate('settings');
                }
              }}
              onLogout={() => {
                setMenuOpen(false);
                onSignOut?.();
              }}
              theme={resolvedTheme}
              onThemeChange={(next) => onChangeThemePreference(next)}
              notificationsCount={unreadNotificationsCount}
              recentNotifications={notifications.slice(0, 4).map((n) => ({
                id: n.id,
                title: tText(n.title, language),
                message: tText(n.message, language),
                read: n.read,
              }))}
              onMarkAllNotificationsRead={onMarkAllNotificationsRead}
              onNotificationClick={(id) => {
                const match = catalog.find((m) => m.id === id);
                if (match) onOpenNotificationSeries(match);
                setMenuOpen(false);
              }}
              language={language}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
