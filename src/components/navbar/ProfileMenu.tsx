import React, { useState } from 'react';
import { AppIcon, FenzoIconName } from '../icons';
import './ProfileMenu.css';

export interface ProfileMenuUser {
  name: string;
  email: string;
  avatar: string;
  plan?: string;
}

export interface ProfileMenuProps {
  user?: ProfileMenuUser;
  onNavigate?: (page: string) => void;
  onLogout?: () => void;
  theme?: 'dark' | 'light';
  onThemeChange?: (theme: 'dark' | 'light') => void;
  notificationsCount?: number;
  recentNotifications?: Array<{ id: string; title: string; message: string; read?: boolean }>;
  onMarkAllNotificationsRead?: () => void;
  onNotificationClick?: (id: string) => void;
  language?: string;
  className?: string;
}

export const ProfileMenu: React.FC<ProfileMenuProps> = ({
  user = {
    name: 'Karim',
    email: 'mahima58581@gmail.com',
    avatar: '/src/assets/images/avatar_user_profile_1795534610721.jpg',
    plan: 'ویژه سالانه',
  },
  onNavigate = () => {},
  onLogout = () => {},
  theme: initialTheme = 'dark',
  onThemeChange,
  notificationsCount = 0,
  recentNotifications = [],
  onMarkAllNotificationsRead,
  onNotificationClick,
  language = 'fa',
  className = '',
}) => {
  const [theme, setTheme] = useState<'dark' | 'light'>(initialTheme);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  // Keep internal theme in sync if parent changes
  React.useEffect(() => {
    setTheme(initialTheme);
  }, [initialTheme]);

  const changeTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    onThemeChange?.(next);
  };

  const isRtl = language === 'fa' || language === 'ar';
  const arrowIconName: FenzoIconName = isRtl ? 'ui.upLeft' : 'ui.upRight';

  const labels =
    language === 'fa'
      ? {
          accountSection: 'حساب کاربری',
          preferencesSection: 'ترجیحات',
          myProfile: 'پروفایل من',
          watchlist: 'فهرست تماشا',
          history: 'تاریخچه تماشا',
          downloads: 'دانلودها',
          mySubscription: 'اشتراک من',
          premiumTitle: 'FENZO PREMIUM',
          premiumSubtitle: 'تجربه‌ای فراتر از تماشا',
          notifications: 'اعلان‌ها',
          notificationsEmpty: 'اعلان‌های جدید فیلم‌ها و قسمت‌های تازه',
          viewAllNotifications: 'مشاهده همه اعلان‌ها',
          markAllRead: 'علامت‌گذاری همه به عنوان خوانده‌شده',
          appearance: 'حالت نمایش',
          settings: 'تنظیمات',
          logout: 'خروج از حساب',
          vip: 'VIP',
        }
      : language === 'ar'
      ? {
          accountSection: 'حساب المستخدم',
          preferencesSection: 'التفضيلات',
          myProfile: 'ملفي الشخصي',
          watchlist: 'قائمة المشاهدة',
          history: 'سجل المشاهدة',
          downloads: 'التنزيلات',
          mySubscription: 'اشتراكي',
          premiumTitle: 'FENZO PREMIUM',
          premiumSubtitle: 'تجربة سينمائية لا مثيل لها',
          notifications: 'الإشعارات',
          notificationsEmpty: 'إشعارات الأفلام والحلقات الجديدة',
          viewAllNotifications: 'عرض جميع الإشعارات',
          markAllRead: 'تحديد الكل كمقروء',
          appearance: 'المظهر',
          settings: 'الإعدادات',
          logout: 'تسجيل الخروج',
          vip: 'VIP',
        }
      : {
          accountSection: 'Account',
          preferencesSection: 'Preferences',
          myProfile: 'My Profile',
          watchlist: 'Watchlist',
          history: 'Watch History',
          downloads: 'Downloads',
          mySubscription: 'My Subscription',
          premiumTitle: 'FENZO PREMIUM',
          premiumSubtitle: 'Beyond Cinematic Streaming',
          notifications: 'Notifications',
          notificationsEmpty: 'New movies and episode releases',
          viewAllNotifications: 'View all notifications',
          markAllRead: 'Mark all as read',
          appearance: 'Appearance',
          settings: 'Settings',
          logout: 'Sign Out',
          vip: 'VIP',
        };

  const menuItems: { label: string; iconName: FenzoIconName; action: string }[] = [
    {
      label: labels.myProfile,
      iconName: 'nav.profile',
      action: 'profile',
    },
    {
      label: labels.watchlist,
      iconName: 'profile.favorites',
      action: 'watchlist',
    },
    {
      label: labels.history,
      iconName: 'profile.history',
      action: 'history',
    },
    {
      label: labels.downloads,
      iconName: 'nav.downloads',
      action: 'downloads',
    },
  ];

  const renderItem = (item: {
    label: string;
    iconName: FenzoIconName;
    action: string;
  }) => {
    return (
      <button
        key={item.action}
        type="button"
        className="fenzo-menu-item"
        onClick={() => onNavigate(item.action)}
      >
        <span className="fenzo-item-icon">
          <AppIcon name={item.iconName} size={16} interactive />
        </span>

        <span className="fenzo-item-label">{item.label}</span>

        <AppIcon name={arrowIconName} className="fenzo-item-arrow" size={13} />
      </button>
    );
  };

  return (
    <aside
      className={`fenzo-profile-panel ${className}`}
      dir={isRtl ? 'rtl' : 'ltr'}
      aria-label={labels.myProfile}
    >
      {/* Decorative background */}
      <div className="fenzo-panel-glow" aria-hidden="true" />
      <div className="fenzo-panel-noise" aria-hidden="true" />

      {/* Profile Header */}
      <div className="fenzo-profile-header">
        <div className="fenzo-avatar-wrapper">
          <div className="fenzo-avatar-ring" aria-hidden="true" />

          <img
            src={user.avatar || '/src/assets/images/avatar_user_profile_1795534610721.jpg'}
            alt={user.name}
            className="fenzo-avatar"
          />

          <span className="fenzo-online-dot" aria-label="Online" />
        </div>

        <div className="fenzo-user-info">
          <div className="fenzo-user-name">
            <span>{user.name}</span>
            <AppIcon name="profile.security" size={13} tone="active" label="Verified Member" />
          </div>

          <div className="fenzo-user-email">{user.email}</div>

          <div className="fenzo-user-plan">
            <AppIcon name="sub.premium" size={12} />
            <span>{user.plan || 'ویژه سالانه'}</span>
          </div>
        </div>
      </div>

      {/* Subscription Card */}
      <button
        type="button"
        className="fenzo-premium-card"
        onClick={() => onNavigate('subscription')}
      >
        <div className="fenzo-premium-content">
          <div className="fenzo-premium-icon">
            <AppIcon name="sub.premium" size={18} />
          </div>

          <div>
            <strong>{labels.premiumTitle}</strong>
            <span>{labels.premiumSubtitle}</span>
          </div>
        </div>

        <div className="fenzo-premium-arrow">
          <AppIcon name={arrowIconName} size={14} />
        </div>

        <AppIcon name="ui.ai" className="fenzo-premium-sparkle" size={12} />
      </button>

      {/* Main Menu */}
      <div className="fenzo-menu-section">
        <div className="fenzo-section-title">
          <span>{labels.accountSection}</span>
          <span className="fenzo-section-line" aria-hidden="true" />
        </div>

        {menuItems.map(renderItem)}

        <button
          type="button"
          className="fenzo-menu-item fenzo-subscription-item"
          onClick={() => onNavigate('subscription')}
        >
          <span className="fenzo-item-icon">
            <AppIcon name="sub.payment" size={16} interactive />
          </span>

          <span className="fenzo-item-label">{labels.mySubscription}</span>

          <span className="fenzo-vip-mini">{labels.vip}</span>
        </button>
      </div>

      {/* Preferences */}
      <div className="fenzo-menu-section">
        <div className="fenzo-section-title">
          <span>{labels.preferencesSection}</span>
          <span className="fenzo-section-line" aria-hidden="true" />
        </div>

        <button
          type="button"
          className={`fenzo-menu-item ${notificationsOpen ? 'is-active' : ''}`}
          onClick={() => setNotificationsOpen((prev) => !prev)}
          aria-expanded={notificationsOpen}
        >
          <span className="fenzo-item-icon">
            <AppIcon
              name={notificationsCount > 0 ? 'nav.notificationsActive' : 'nav.notifications'}
              size={16}
              stateMotion={notificationsCount > 0 ? 'notify' : undefined}
              interactive
            />
          </span>

          <span className="fenzo-item-label">{labels.notifications}</span>

          {notificationsCount > 0 && <span className="fenzo-notification-dot" />}

          <AppIcon
            name="ui.chevronDown"
            size={14}
            className={`fenzo-chevron ${notificationsOpen ? 'rotated' : ''}`}
          />
        </button>

        {notificationsOpen && (
          <div className="fenzo-notification-panel">
            {recentNotifications.length > 0 ? (
              <div className="space-y-2 mb-2">
                {recentNotifications.slice(0, 3).map((item) => (
                  <div
                    key={item.id}
                    onClick={() => onNotificationClick?.(item.id)}
                    className="p-1.5 rounded bg-[#111412]/5 dark:bg-white/5 border border-[#111412]/5 dark:border-white/5 cursor-pointer text-[10.5px] text-[#141815] dark:text-[#F5F7F5] hover:border-[#70E000]/40 transition-colors"
                  >
                    <div className="font-bold text-[#2D6200] dark:text-[#70E000]">{item.title}</div>
                    <div className="text-[9.5px] text-[#555E58] dark:text-[#92999A] line-clamp-1">{item.message}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="fenzo-notification-message">
                <span className="fenzo-notification-status" aria-hidden="true" />
                <span>{labels.notificationsEmpty}</span>
              </div>
            )}

            <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#111412]/5 dark:border-white/5">
              <button
                type="button"
                onClick={() => onNavigate('notifications')}
              >
                {labels.viewAllNotifications}
              </button>

              {notificationsCount > 0 && onMarkAllNotificationsRead && (
                <button
                  type="button"
                  onClick={onMarkAllNotificationsRead}
                  className="opacity-75 hover:opacity-100"
                >
                  {labels.markAllRead}
                </button>
              )}
            </div>
          </div>
        )}

        <button
          type="button"
          className="fenzo-menu-item fenzo-theme-item"
          onClick={changeTheme}
          aria-label={labels.appearance}
        >
          <span className="fenzo-item-icon">
            <AppIcon name={theme === 'dark' ? 'ui.themeDark' : 'ui.themeLight'} size={16} interactive />
          </span>

          <span className="fenzo-item-label">{labels.appearance}</span>

          <span className="fenzo-theme-switch" aria-hidden="true">
            <span
              className="fenzo-theme-knob"
              style={{
                transform: theme === 'dark' ? 'translateX(0)' : isRtl ? 'translateX(-13px)' : 'translateX(13px)',
              }}
            >
              <AppIcon name={theme === 'dark' ? 'ui.themeDark' : 'ui.themeLight'} size={9} />
            </span>
          </span>
        </button>

        {renderItem({ label: labels.settings, iconName: 'nav.settings', action: 'settings' })}
      </div>

      {/* Logout */}
      <div className="fenzo-logout-section">
        <button
          type="button"
          className="fenzo-logout-button"
          onClick={onLogout}
        >
          <AppIcon name="profile.logout" size={16} interactive />
          <span>{labels.logout}</span>
          <AppIcon name={arrowIconName} className="fenzo-logout-arrow" size={13} />
        </button>
      </div>

      {/* Footer */}
      <div className="fenzo-panel-footer">
        <AppIcon name="nav.clips" size={13} />
        <span>FENZO</span>
        <span className="fenzo-footer-version">YOUR CINEMA WORLD</span>
      </div>
    </aside>
  );
};

export default ProfileMenu;
