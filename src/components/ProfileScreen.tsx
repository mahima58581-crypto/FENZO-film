import React, { useState } from 'react';
import { Bell, Captions, Check, Globe, LogIn, LogOut, Settings, Trash2, UserCheck } from 'lucide-react';
import {
  Language,
  MediaItem,
  NotificationItem,
  tText,
  UserAccount,
  UserPreferences,
  WatchProgress,
} from '../types/streaming';
import { USER_AVATAR_URL } from '../data/catalog';
import { UI_COPY } from '../i18n/translations';
import { MediaImage } from './MediaImage';
import { PosterCard } from './PosterCard';

interface ProfileScreenProps {
  catalog: MediaItem[];
  language: Language;
  account: UserAccount;
  preferences: UserPreferences;
  watchlist: string[];
  watchHistoryIds: string[];
  progressMap: Record<string, WatchProgress>;
  notifications: NotificationItem[];
  onOpenDetails: (item: MediaItem) => void;
  onPlay: (item: MediaItem) => void;
  onToggleWatchlist: (id: string) => void;
  onClearHistory: () => void;
  onOpenSettings: () => void;
  onOpenAuth: (mode: 'signin' | 'register') => void;
  onSignOut: () => void;
  onMarkNotificationRead: (id: string) => void;
  onMarkAllNotificationsRead: () => void;
  onToggleLanguage: (lang: Language) => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  catalog,
  language,
  account,
  preferences,
  watchlist,
  watchHistoryIds,
  progressMap,
  notifications,
  onOpenDetails,
  onPlay,
  onToggleWatchlist,
  onClearHistory,
  onOpenSettings,
  onOpenAuth,
  onSignOut,
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  onToggleLanguage,
}) => {
  const copy = UI_COPY[language].profile;
  const authCopy = UI_COPY[language].auth;
  const notifCopy = UI_COPY[language].notifications;
  const [activeTab, setActiveTab] = useState<'watchlist' | 'continue' | 'history' | 'notifications'>('watchlist');

  const watchlistItems = catalog.filter((item) => watchlist.includes(item.id));
  const continueItems = catalog.filter((item) => Boolean(progressMap[item.id]));
  const historyItems = watchHistoryIds
    .map((id) => catalog.find((item) => item.id === id))
    .filter((item): item is MediaItem => Boolean(item));
  const unreadCount = notifications.filter((n) => !n.read).length;

  const notificationsActive =
    preferences.notifyNewReleases ||
    preferences.notifyContinueWatching ||
    preferences.notifyRecommendations;

  const languageSummary =
    language === 'fa'
      ? 'فارسی (RTL)'
      : language === 'ar'
      ? 'العربية (RTL)'
      : 'English (LTR)';

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 pt-8 pb-28 md:pb-16">
      <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 rounded-3xl bg-gradient-to-br from-[#12366A]/65 via-[#0A1020] to-[#0A1020] p-6 sm:p-8 ring-1 ring-[#FFD000]/25">
        <div className="flex items-center gap-5">
          <MediaImage
            src={USER_AVATAR_URL}
            alt={account.name}
            loading="eager"
            className="h-20 w-20 sm:h-24 sm:w-24 rounded-2xl ring-2 ring-[#FFD000] shrink-0"
          />
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold text-[#F8FAFC] truncate">
              {account.isSignedIn ? account.name : authCopy.guestLabel}
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-[#A9B6CA] truncate">
              {account.isSignedIn ? account.email : 'guest@fenzocinema.com'}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#A9B6CA]">
              <span className="text-[#FFD000] font-semibold">{copy.tier}</span>
              <span aria-hidden="true">·</span>
              <span>{copy.memberSince}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center rounded-xl bg-[#081A38] p-1 ring-1 ring-[#12366A]">
            <button
              type="button"
              onClick={() => onToggleLanguage('en')}
              className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                language === 'en' ? 'bg-[#FFD000] text-[#081A38]' : 'text-[#A9B6CA] hover:text-[#F8FAFC]'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => onToggleLanguage('ar')}
              className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                language === 'ar' ? 'bg-[#FFD000] text-[#081A38]' : 'text-[#A9B6CA] hover:text-[#F8FAFC]'
              }`}
            >
              العربية
            </button>
            <button
              type="button"
              onClick={() => onToggleLanguage('fa')}
              className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                language === 'fa' ? 'bg-[#FFD000] text-[#081A38]' : 'text-[#A9B6CA] hover:text-[#F8FAFC]'
              }`}
            >
              فارسی
            </button>
          </div>

          {account.isSignedIn ? (
            <>
              <button
                type="button"
                onClick={() => onOpenAuth('signin')}
                className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#081A38] hover:bg-[#12366A] text-sm font-medium text-[#F8FAFC] ring-1 ring-[#12366A] transition-colors cursor-pointer"
              >
                <UserCheck className="h-4 w-4 text-[#FFD000]" />
                <span>{authCopy.switchAccount}</span>
              </button>
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#081A38] hover:bg-[#12366A] text-sm font-medium text-[#A9B6CA] hover:text-[#F8FAFC] ring-1 ring-[#12366A] transition-colors cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                <span>{authCopy.signOut}</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => onOpenAuth('signin')}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2 rounded-xl bg-[#FFD000] hover:bg-[#FFEB38] text-sm font-bold text-[#081A38] transition-colors cursor-pointer"
            >
              <LogIn className="h-4 w-4" />
              <span>{authCopy.signInButton}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#12366A] hover:bg-[#FFD000] text-sm font-medium text-[#F8FAFC] hover:text-[#081A38] ring-1 ring-[#FFD000]/30 transition-colors cursor-pointer"
          >
            <Settings className="h-4 w-4" />
            <span>{copy.openSettings}</span>
          </button>
        </div>
      </section>

      <section className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="flex items-center gap-3.5 rounded-2xl bg-[#0A1020] px-5 py-4 ring-1 ring-[#12366A]">
          <Globe className="h-5 w-5 text-[#FFD000] shrink-0" />
          <div>
            <p className="text-xs text-[#A9B6CA]">{copy.languageLabel}</p>
            <p className="text-sm font-semibold text-[#F8FAFC]">{languageSummary}</p>
          </div>
        </div>
        <div className="flex items-center gap-3.5 rounded-2xl bg-[#0A1020] px-5 py-4 ring-1 ring-[#12366A]">
          <Captions className="h-5 w-5 text-[#FFD000] shrink-0" />
          <div>
            <p className="text-xs text-[#A9B6CA]">{copy.subtitlesLabel}</p>
            <p className="text-sm font-semibold text-[#F8FAFC] uppercase">
              {preferences.subtitleLang}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setActiveTab('notifications')}
          className="flex items-center gap-3.5 rounded-2xl bg-[#0A1020] hover:bg-[#12366A]/65 px-5 py-4 text-start ring-1 ring-[#12366A] hover:ring-[#FFD000]/65 transition-all cursor-pointer"
        >
          <Bell className="h-5 w-5 text-[#FFD000] shrink-0" />
          <div>
            <p className="text-xs text-[#A9B6CA]">{copy.notificationsLabel}</p>
            <p className="text-sm font-semibold text-[#F8FAFC]">
              {notificationsActive
                ? `${copy.enabled}${unreadCount > 0 ? ` · ${unreadCount} ${notifCopy.unreadLabel}` : ''}`
                : copy.disabled}
            </p>
          </div>
        </button>
      </section>

      <section className="mt-10">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#12366A] pb-3">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {(
              [
                { id: 'watchlist', label: `${copy.watchlistTab} (${watchlistItems.length})` },
                { id: 'continue', label: `${copy.continueTab} (${continueItems.length})` },
                { id: 'history', label: `${copy.historyTab} (${historyItems.length})` },
                { id: 'notifications', label: `${notifCopy.title} (${notifications.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-[#FFD000] text-[#081A38]'
                    : 'bg-[#0A1020] text-[#A9B6CA] hover:text-[#F8FAFC] hover:bg-[#12366A] ring-1 ring-[#12366A]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === 'history' && historyItems.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#FFD000] hover:text-[#FFEB38] cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{copy.clearHistory}</span>
            </button>
          )}

          {activeTab === 'notifications' && unreadCount > 0 && (
            <button
              type="button"
              onClick={onMarkAllNotificationsRead}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#FFD000] hover:text-[#FFEB38] cursor-pointer"
            >
              <Check className="h-3.5 w-3.5" />
              <span>{notifCopy.markAllRead}</span>
            </button>
          )}
        </div>

        <div className="mt-6">
          {activeTab === 'watchlist' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
              {watchlistItems.map((item) => (
                <PosterCard
                  key={item.id}
                  item={item}
                  language={language}
                  fluid
                  isInWatchlist={true}
                  onOpenDetails={onOpenDetails}
                  onPlay={onPlay}
                  onToggleWatchlist={onToggleWatchlist}
                />
              ))}
            </div>
          )}

          {activeTab === 'continue' &&
            (continueItems.length === 0 ? (
              <p className="py-12 text-center text-sm text-[#A9B6CA]">{copy.emptyContinue}</p>
            ) : (
              <div className="flex gap-5 overflow-x-auto no-scrollbar pb-2">
                {continueItems.map((item) => (
                  <PosterCard
                    key={item.id}
                    item={item}
                    language={language}
                    variant="continue"
                    progress={progressMap[item.id]}
                    isInWatchlist={watchlist.includes(item.id)}
                    onOpenDetails={onOpenDetails}
                    onPlay={onPlay}
                    onToggleWatchlist={onToggleWatchlist}
                  />
                ))}
              </div>
            ))}

          {activeTab === 'history' &&
            (historyItems.length === 0 ? (
              <p className="py-12 text-center text-sm text-[#A9B6CA]">{copy.emptyHistory}</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
                {historyItems.map((item) => (
                  <PosterCard
                    key={item.id}
                    item={item}
                    language={language}
                    fluid
                    isInWatchlist={watchlist.includes(item.id)}
                    onOpenDetails={onOpenDetails}
                    onPlay={onPlay}
                    onToggleWatchlist={onToggleWatchlist}
                  />
                ))}
              </div>
            ))}

          {activeTab === 'notifications' && (
            <div className="space-y-3">
              {notifications.length === 0 ? (
                <p className="py-12 text-center text-sm text-[#A9B6CA]">{notifCopy.empty}</p>
              ) : (
                notifications.map((notif) => {
                  const media = catalog.find((m) => m.id === notif.mediaId);
                  return (
                    <div
                      key={notif.id}
                      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl p-4 sm:p-5 ring-1 transition-colors ${
                        notif.read
                          ? 'bg-[#0A1020]/75 ring-[#12366A]/70'
                          : 'bg-[#12366A]/45 ring-[#FFD000]/65'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs text-[#A9B6CA]">
                          <span className="font-mono-tabular">{tText(notif.timeAgo, language)}</span>
                          {!notif.read && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#FFD000] font-semibold">{notifCopy.unreadLabel}</span>
                            </>
                          )}
                        </div>
                        <h3 className="mt-1 text-sm sm:text-base font-semibold text-[#F8FAFC]">
                          {tText(notif.title, language)}
                        </h3>
                        <p className="mt-1 text-xs sm:text-sm text-[#A9B6CA]">
                          {tText(notif.message, language)}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {media && (
                          <button
                            type="button"
                            onClick={() => {
                              onMarkNotificationRead(notif.id);
                              onOpenDetails(media);
                            }}
                            className="min-h-[40px] px-4 py-2 rounded-xl bg-[#FFD000] hover:bg-[#FFEB38] text-xs font-bold text-[#081A38] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            {notifCopy.watchTitle}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
