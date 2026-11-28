/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Globe, Monitor, PlaySquare, Share2, Smartphone, Tv, X } from 'lucide-react';
import {
  Episode,
  GenreId,
  isRtlLanguage,
  Language,
  MediaItem,
  NotificationItem,
  PlaybackSession,
  ScreenView,
  tText,
  UserAccount,
  UserPreferences,
  WatchProgress,
} from './types/streaming';
import { CATALOG, INITIAL_NOTIFICATIONS } from './data/catalog';
import { UI_COPY } from './i18n/translations';
import { SplashScreen } from './components/SplashScreen';
import { Navbar } from './components/Navbar';
import { HomeScreen } from './components/HomeScreen';
import { DetailsScreen } from './components/DetailsScreen';
import { SearchScreen } from './components/SearchScreen';
import { CategoriesScreen } from './components/CategoriesScreen';
import { WatchlistScreen } from './components/WatchlistScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { SettingsScreen } from './components/SettingsScreen';
import { VideoPlayerModal } from './components/VideoPlayerModal';
import { AuthModal } from './components/AuthModal';
import { FenzoWordmark } from './components/FenzoWordmark';
import { FENZOClipsPage } from './components/FENZOClipsPage';
import { SubscriptionPage } from './components/SubscriptionPage';
import { SmartDiscoveryPage } from './features/smart-discovery/pages/SmartDiscoveryPage';
import { smartDiscoveryService } from './features/smart-discovery/services/smartDiscoveryService';
import { FenzoAiAssistant } from './features/fenzo-ai/components/FenzoAiAssistant';

type InfoModalTopic =
  | 'faq'
  | 'contact'
  | 'help'
  | 'terms'
  | 'privacy'
  | 'android'
  | 'ios'
  | 'tv'
  | 'desktop';

const STORAGE_KEYS = {
  prefs: 'fenzo_prefs_v1',
  account: 'fenzo_account_v1',
  watchlist: 'fenzo_watchlist_v2',
  progress: 'fenzo_progress_v2',
  watchHistory: 'fenzo_watch_history_v2',
  searchHistory: 'fenzo_search_history_v2',
  notifications: 'fenzo_notifications_v2',
};

const DEFAULT_PREFS: UserPreferences = {
  language: 'en',
  defaultQuality: '4K UHD',
  autoplayNext: true,
  defaultSpeed: 1,
  subtitleLang: 'en',
  subtitleSize: 'medium',
  audioLang: 'en',
  notifyNewReleases: true,
  notifyContinueWatching: true,
  notifyRecommendations: true,
};

const DEFAULT_ACCOUNT: UserAccount = {
  name: 'Layla Al-Mansoor',
  email: 'layla@fenzocinema.com',
  isSignedIn: true,
  planId: 'cinema',
};

const INITIAL_PROGRESS: Record<string, WatchProgress> = {
  severance: {
    mediaId: 'severance',
    episodeId: 'sev-s1e2',
    seasonNumber: 1,
    progressPercent: 58,
    positionSeconds: 1710,
    durationSeconds: 2760,
    updatedAt: Date.now() - 3600_000,
  },
  'dune-part-two': {
    mediaId: 'dune-part-two',
    progressPercent: 42,
    positionSeconds: 4180,
    durationSeconds: 9960,
    updatedAt: Date.now() - 7200_000,
  },
  'al-hayba': {
    mediaId: 'al-hayba',
    episodeId: 'hb-s1e1',
    seasonNumber: 1,
    progressPercent: 71,
    positionSeconds: 1960,
    durationSeconds: 2760,
    updatedAt: Date.now() - 10800_000,
  },
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [activeScreen, setActiveScreen] = useState<ScreenView>('home');
  const [previousScreen, setPreviousScreen] = useState<ScreenView>('home');
  const [selectedCategoryGenre, setSelectedCategoryGenre] = useState<GenreId | null>(null);
  const [selectedMedia, setSelectedMedia] = useState<MediaItem>(CATALOG[0]);
  const [playerSession, setPlayerSession] = useState<PlaybackSession | null>(null);
  const [authModalMode, setAuthModalMode] = useState<'signin' | 'register' | null>(null);
  const [infoModalTopic, setInfoModalTopic] = useState<InfoModalTopic | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [quickSearchQuery, setQuickSearchQuery] = useState<string>('');

  const [preferences, setPreferences] = useState<UserPreferences>(() =>
    readStorage<UserPreferences>(STORAGE_KEYS.prefs, DEFAULT_PREFS)
  );
  const [account, setAccount] = useState<UserAccount>(() =>
    readStorage<UserAccount>(STORAGE_KEYS.account, DEFAULT_ACCOUNT)
  );
  const [watchlist, setWatchlist] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.watchlist, [
      'dune-part-two',
      'severance',
      'a-separation',
      'interstellar',
      'spirited-away',
    ])
  );
  const [progressMap, setProgressMap] = useState<Record<string, WatchProgress>>(() =>
    readStorage<Record<string, WatchProgress>>(STORAGE_KEYS.progress, INITIAL_PROGRESS)
  );
  const [watchHistoryIds, setWatchHistoryIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.watchHistory, [
      'severance',
      'dune-part-two',
      'the-dark-knight',
    ])
  );
  const [searchHistory, setSearchHistory] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.searchHistory, ['Dune: Part Two', 'Severance', 'A Separation'])
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    readStorage<NotificationItem[]>(STORAGE_KEYS.notifications, INITIAL_NOTIFICATIONS)
  );

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2800);
  }, []);

  useEffect(() => {
    const lang: Language = preferences.language;
    document.documentElement.lang = lang;
    document.documentElement.dir = isRtlLanguage(lang) ? 'rtl' : 'ltr';
  }, [preferences.language]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.prefs, JSON.stringify(preferences));
    } catch {
      // Ignore storage quota errors
    }
  }, [preferences]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.account, JSON.stringify(account));
    } catch {
      // Ignore storage quota errors
    }
  }, [account]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.watchlist, JSON.stringify(watchlist));
    } catch {
      // Ignore storage quota errors
    }
  }, [watchlist]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.progress, JSON.stringify(progressMap));
    } catch {
      // Ignore storage quota errors
    }
  }, [progressMap]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.watchHistory, JSON.stringify(watchHistoryIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [watchHistoryIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.searchHistory, JSON.stringify(searchHistory));
    } catch {
      // Ignore storage quota errors
    }
  }, [searchHistory]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.notifications, JSON.stringify(notifications));
    } catch {
      // Ignore storage quota errors
    }
  }, [notifications]);

  const navigateTo = useCallback((screen: ScreenView) => {
    if (screen !== 'details' && screen !== 'settings') {
      setPreviousScreen(screen);
    }
    if (screen !== 'categories') {
      setSelectedCategoryGenre(null);
    }
    setActiveScreen(screen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateHomeSection = useCallback(
    (sectionId: string) => {
      if (activeScreen !== 'home') {
        setPreviousScreen('home');
        setActiveScreen('home');
        window.setTimeout(() => {
          document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 240);
      } else {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    [activeScreen]
  );

  const handleSelectGenreFromHome = useCallback((genre: GenreId) => {
    setPreviousScreen('home');
    setSelectedCategoryGenre(genre);
    setActiveScreen('categories');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenDetails = useCallback(
    (item: MediaItem) => {
      if (activeScreen !== 'details') {
        setPreviousScreen(activeScreen);
      }
      const userId = account.isSignedIn ? account.email || 'active-member' : 'guest-viewer';
      void smartDiscoveryService.recordActivity(userId, {
        movieId: item.id,
        actionType: 'details_opened',
        metadata: { source: activeScreen },
      });
      setSelectedMedia(item);
      setActiveScreen('details');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [activeScreen, account.isSignedIn, account.email]
  );

  const handlePlay = useCallback(
    (item: MediaItem, episode?: Episode, seasonNumber?: number, isTrailer = false) => {
      let targetEpisode = episode;
      let targetSeason = seasonNumber;

      if (item.type === 'series' && !targetEpisode && item.seasons?.length && !isTrailer) {
        const existing = progressMap[item.id];
        if (existing?.episodeId) {
          for (const s of item.seasons) {
            const match = s.episodes.find((ep) => ep.id === existing.episodeId);
            if (match) {
              targetEpisode = match;
              targetSeason = s.seasonNumber;
              break;
            }
          }
        }
        if (!targetEpisode) {
          targetEpisode = item.seasons[0].episodes[0];
          targetSeason = item.seasons[0].seasonNumber;
        }
      }

      const saved = progressMap[item.id];
      const startSeconds =
        !isTrailer &&
        saved &&
        (!targetEpisode || saved.episodeId === targetEpisode.id)
          ? Math.min(saved.positionSeconds, Math.max(0, saved.durationSeconds - 15))
          : 0;

      if (!isTrailer) {
        setWatchHistoryIds((prev) => [item.id, ...prev.filter((id) => id !== item.id)].slice(0, 15));
      }

      setPlayerSession({
        media: item,
        episode: targetEpisode,
        seasonNumber: targetSeason,
        isTrailer,
        startSeconds,
      });
    },
    [progressMap]
  );

  const handleToggleWatchlist = useCallback(
    (id: string) => {
      const exists = watchlist.includes(id);
      const userId = account.isSignedIn ? account.email || 'active-member' : 'guest-viewer';

      setWatchlist((prev) =>
        prev.includes(id) ? prev.filter((item) => item !== id) : [id, ...prev]
      );

      void smartDiscoveryService.recordActivity(userId, {
        movieId: id,
        actionType: exists ? 'watchlist_removed' : 'watchlist_added',
        metadata: { source: activeScreen },
      });

      const media = CATALOG.find((m) => m.id === id);
      if (media) {
        const mediaTitle = tText(media.title, preferences.language);
        const msg = exists
          ? `${mediaTitle} · ${UI_COPY[preferences.language].watchlist.remove}`
          : `${mediaTitle} · ${UI_COPY[preferences.language].home.inWatchlist}`;
        showToast(msg);
      }
    },
    [watchlist, account.isSignedIn, account.email, activeScreen, preferences.language, showToast]
  );

  const handleSaveProgress = useCallback(
    (
      mediaId: string,
      positionSeconds: number,
      durationSeconds: number,
      episodeId?: string,
      seasonNumber?: number
    ) => {
      if (durationSeconds <= 0) return;
      const pct = Math.min(100, Math.max(2, Math.round((positionSeconds / durationSeconds) * 100)));
      const userId = account.isSignedIn ? account.email || 'active-member' : 'guest-viewer';
      void smartDiscoveryService.recordActivity(userId, {
        movieId: mediaId,
        actionType: pct >= 90 ? 'completed' : 'watch_progress',
        metadata: { progressPercent: pct, source: 'player' },
      });
      setProgressMap((prev) => ({
        ...prev,
        [mediaId]: {
          mediaId,
          episodeId,
          seasonNumber,
          progressPercent: pct,
          positionSeconds,
          durationSeconds,
          updatedAt: Date.now(),
        },
      }));
    },
    [account.isSignedIn, account.email]
  );

  const handleAddSearchHistory = useCallback((term: string) => {
    setSearchHistory((prev) => [term, ...prev.filter((t) => t !== term)].slice(0, 8));
  }, []);

  const handleClearHistory = useCallback(() => {
    setWatchHistoryIds([]);
    setProgressMap({});
    setSearchHistory([]);
  }, []);

  const handleUpdatePreferences = useCallback((patch: Partial<UserPreferences>) => {
    setPreferences((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleActivatePlan = useCallback(
    (planId: 'standard' | 'cinema' | 'signature', planTitle?: string) => {
      setAccount((prev) => ({ ...prev, planId }));
      const planLabel =
        planTitle ||
        UI_COPY[preferences.language].subscription.plans.find((p) => p.id === planId)?.name ||
        planId;
      showToast(`${UI_COPY[preferences.language].premiumPage.checkout.previewConfirmedToast} · ${planLabel}`);
    },
    [preferences.language, showToast]
  );

  const handleSubmitAccount = useCallback(
    (nextAccount: UserAccount, mode: 'signin' | 'register') => {
      setAccount((prev) => ({ ...nextAccount, planId: prev.planId || 'cinema' }));
      setAuthModalMode(null);
      showToast(
        mode === 'register'
          ? UI_COPY[preferences.language].auth.registeredToast
          : UI_COPY[preferences.language].auth.signedInToast
      );
    },
    [preferences.language, showToast]
  );

  const handleSignOut = useCallback(() => {
    setAccount((prev) => ({ ...prev, isSignedIn: false }));
  }, []);

  const handleMarkNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const handleMarkAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const footerCopy = UI_COPY[preferences.language].footer;

  return (
    <div className="min-h-screen bg-[#081A38] text-[#F8FAFC] flex flex-col">
      {showSplash && (
        <SplashScreen
          language={preferences.language}
          onComplete={() => setShowSplash(false)}
        />
      )}

      <Navbar
        activeScreen={activeScreen}
        language={preferences.language}
        account={account}
        isHomeHero={activeScreen === 'home'}
        onNavigate={navigateTo}
        onNavigateHomeSection={navigateHomeSection}
        onOpenAuth={(mode) => setAuthModalMode(mode)}
        onSignOut={handleSignOut}
        onQuickSearch={(q) => {
          setQuickSearchQuery(q);
          if (q.trim()) {
            handleAddSearchHistory(q.trim());
          }
          navigateTo('search');
        }}
        onToggleLanguage={(lang) => handleUpdatePreferences({ language: lang })}
      />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${activeScreen}-${activeScreen === 'details' ? selectedMedia.id : 'view'}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          >
            {activeScreen === 'home' && (
              <HomeScreen
                catalog={CATALOG}
                language={preferences.language}
                watchlist={watchlist}
                progressMap={progressMap}
                account={account}
                onOpenDetails={handleOpenDetails}
                onPlay={(item) => handlePlay(item)}
                onPlayTrailer={(item) => handlePlay(item, undefined, undefined, true)}
                onToggleWatchlist={handleToggleWatchlist}
                onSelectGenre={handleSelectGenreFromHome}
                onOpenLibrary={() => navigateTo('categories')}
                onOpenSeries={() => navigateTo('series')}
                onOpenSmartDiscovery={() => navigateTo('discovery')}
              />
            )}

            {activeScreen === 'discovery' && (
              <SmartDiscoveryPage
                language={preferences.language}
                account={account}
                watchlist={watchlist}
                progressMap={progressMap}
                onOpenDetails={handleOpenDetails}
                onPlay={(item) => handlePlay(item)}
                onToggleWatchlist={handleToggleWatchlist}
                onShowToast={showToast}
              />
            )}

            {activeScreen === 'fenzo-ai' && (
              <FenzoAiAssistant
                language={preferences.language}
                onOpenDetails={handleOpenDetails}
                onPlay={(item) => handlePlay(item)}
              />
            )}

            {activeScreen === 'subscription' && (
              <SubscriptionPage
                language={preferences.language}
                account={account}
                onApplyPlan={handleActivatePlan}
              />
            )}

            {activeScreen === 'details' && (
              <DetailsScreen
                item={selectedMedia}
                catalog={CATALOG}
                language={preferences.language}
                watchlist={watchlist}
                progressMap={progressMap}
                onBack={() => setActiveScreen(previousScreen)}
                onPlay={handlePlay}
                onOpenDetails={handleOpenDetails}
                onToggleWatchlist={handleToggleWatchlist}
              />
            )}

            {activeScreen === 'search' && (
              <SearchScreen
                catalog={CATALOG}
                language={preferences.language}
                watchlist={watchlist}
                searchHistory={searchHistory}
                initialQuery={quickSearchQuery}
                onAddSearchHistory={handleAddSearchHistory}
                onClearSearchHistory={() => setSearchHistory([])}
                onOpenDetails={handleOpenDetails}
                onPlay={(item) => handlePlay(item)}
                onToggleWatchlist={handleToggleWatchlist}
              />
            )}

            {(activeScreen === 'categories' ||
              activeScreen === 'movies' ||
              activeScreen === 'series') && (
              <CategoriesScreen
                catalog={CATALOG}
                language={preferences.language}
                watchlist={watchlist}
                mode={activeScreen}
                initialGenre={activeScreen === 'categories' ? selectedCategoryGenre : null}
                onClearInitialGenre={() => setSelectedCategoryGenre(null)}
                onOpenDetails={handleOpenDetails}
                onPlay={(item) => handlePlay(item)}
                onToggleWatchlist={handleToggleWatchlist}
              />
            )}

            {activeScreen === 'clips' && (
              <FENZOClipsPage
                catalog={CATALOG}
                language={preferences.language}
                watchlist={watchlist}
                isSuspended={Boolean(playerSession || authModalMode || infoModalTopic)}
                onToggleWatchlist={handleToggleWatchlist}
                onOpenDetails={handleOpenDetails}
                onPlayFullMovie={(item) => handlePlay(item)}
                onShowToast={showToast}
              />
            )}

            {activeScreen === 'watchlist' && (
              <WatchlistScreen
                catalog={CATALOG}
                watchlist={watchlist}
                language={preferences.language}
                onOpenDetails={handleOpenDetails}
                onPlay={(item) => handlePlay(item)}
                onToggleWatchlist={handleToggleWatchlist}
                onExploreHome={() => navigateTo('home')}
              />
            )}

            {activeScreen === 'profile' && (
              <ProfileScreen
                catalog={CATALOG}
                language={preferences.language}
                account={account}
                preferences={preferences}
                watchlist={watchlist}
                watchHistoryIds={watchHistoryIds}
                progressMap={progressMap}
                notifications={notifications}
                onOpenDetails={handleOpenDetails}
                onPlay={(item) => handlePlay(item)}
                onToggleWatchlist={handleToggleWatchlist}
                onClearHistory={() => setWatchHistoryIds([])}
                onOpenSettings={() => navigateTo('settings')}
                onOpenAuth={(mode) => setAuthModalMode(mode)}
                onSignOut={handleSignOut}
                onMarkNotificationRead={handleMarkNotificationRead}
                onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
                onToggleLanguage={(lang) => handleUpdatePreferences({ language: lang })}
              />
            )}

            {activeScreen === 'settings' && (
              <SettingsScreen
                preferences={preferences}
                onUpdatePreferences={handleUpdatePreferences}
                onReplaySplash={() => setShowSplash(true)}
                onClearHistory={handleClearHistory}
                onBack={() => navigateTo('profile')}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* SECTION 16 — MULTI-COLUMN FOOTER (hidden on full-screen vertical clips feed) */}
      {activeScreen !== 'clips' && (
      <footer className="border-t border-[#FFD000]/20 bg-[#0A1020] pb-20 md:pb-0">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-12 lg:py-14">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
            {/* Column 1: Brand + Tagline + Description + Social Icons */}
            <div className="lg:col-span-5">
              <button
                type="button"
                onClick={() => navigateTo('home')}
                className="inline-flex items-center cursor-pointer"
                aria-label="FENZO Home"
              >
                <FenzoWordmark variant="mark" size="lg" />
              </button>
              <p className="mt-3 text-xs font-semibold tracking-wider uppercase text-[#FFD000]">
                {UI_COPY[preferences.language].splash.tagline}
              </p>
              <p className="mt-2.5 text-xs sm:text-sm text-[#A9B6CA] leading-relaxed max-w-sm">
                {footerCopy.brandDesc}
              </p>

              <div className="mt-5 flex items-center gap-2.5">
                {[
                  { label: 'FENZO Web', icon: Globe, action: () => setInfoModalTopic('desktop') },
                  { label: 'FENZO Cinema Channel', icon: PlaySquare, action: () => navigateTo('series') },
                  { label: 'Share FENZO', icon: Share2, action: () => setInfoModalTopic('contact') },
                ].map((social) => {
                  const Icon = social.icon;
                  return (
                    <button
                      key={social.label}
                      type="button"
                      onClick={social.action}
                      aria-label={social.label}
                      className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#081A38] text-[#A9B6CA] hover:bg-[#FFD000] hover:text-[#081A38] ring-1 ring-[#12366A] transition-colors cursor-pointer"
                    >
                      <Icon className="h-4 w-4" />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Column 2: Explore */}
            <div className="lg:col-span-2">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#FFD000]">
                {footerCopy.exploreTitle}
              </h2>
              <ul className="mt-4 space-y-2.5 text-xs sm:text-sm text-[#A9B6CA]">
                <li>
                  <button
                    type="button"
                    onClick={() => navigateTo('movies')}
                    className="hover:text-[#F8FAFC] transition-colors cursor-pointer"
                  >
                    {footerCopy.exploreLinks.movies}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateTo('series')}
                    className="hover:text-[#F8FAFC] transition-colors cursor-pointer"
                  >
                    {footerCopy.exploreLinks.series}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateTo('categories')}
                    className="hover:text-[#F8FAFC] transition-colors cursor-pointer"
                  >
                    {footerCopy.exploreLinks.genres}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateHomeSection('section-new-releases')}
                    className="hover:text-[#F8FAFC] transition-colors cursor-pointer"
                  >
                    {footerCopy.exploreLinks.newReleases}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateHomeSection('section-collections')}
                    className="hover:text-[#F8FAFC] transition-colors cursor-pointer"
                  >
                    {footerCopy.exploreLinks.collections}
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 3: Support */}
            <div className="lg:col-span-2">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#FFD000]">
                {footerCopy.supportTitle}
              </h2>
              <ul className="mt-4 space-y-2.5 text-xs sm:text-sm text-[#A9B6CA]">
                {(
                  [
                    { key: 'faq', label: footerCopy.supportLinks.faq },
                    { key: 'contact', label: footerCopy.supportLinks.contact },
                    { key: 'help', label: footerCopy.supportLinks.help },
                    { key: 'terms', label: footerCopy.supportLinks.terms },
                    { key: 'privacy', label: footerCopy.supportLinks.privacy },
                  ] as const
                ).map((item) => (
                  <li key={item.key}>
                    <button
                      type="button"
                      onClick={() => setInfoModalTopic(item.key)}
                      className="hover:text-[#F8FAFC] transition-colors cursor-pointer"
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 4: Applications */}
            <div className="lg:col-span-3">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#FFD000]">
                {footerCopy.appsTitle}
              </h2>
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                {(
                  [
                    { key: 'android', label: footerCopy.appLinks.android, icon: Smartphone },
                    { key: 'ios', label: footerCopy.appLinks.ios, icon: Smartphone },
                    { key: 'tv', label: footerCopy.appLinks.tv, icon: Tv },
                    { key: 'desktop', label: footerCopy.appLinks.desktop, icon: Monitor },
                  ] as const
                ).map((appItem) => {
                  const Icon = appItem.icon;
                  return (
                    <button
                      key={appItem.key}
                      type="button"
                      onClick={() => setInfoModalTopic(appItem.key)}
                      className="flex items-center gap-2 min-h-[42px] px-3 rounded-xl bg-[#081A38] hover:bg-[#FFD000] text-xs font-medium text-[#A9B6CA] hover:text-[#081A38] ring-1 ring-[#12366A] transition-colors text-start cursor-pointer"
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{appItem.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-[#12366A] flex flex-wrap items-center justify-between gap-4 text-xs text-[#A9B6CA]">
            <p>{footerCopy.copyright}</p>

            <div className="flex flex-wrap items-center gap-4 text-[#A9B6CA]">
              <button
                type="button"
                onClick={() => setInfoModalTopic('terms')}
                className="hover:text-[#FFD000] transition-colors cursor-pointer"
              >
                {footerCopy.terms}
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => setInfoModalTopic('privacy')}
                className="hover:text-[#FFD000] transition-colors cursor-pointer"
              >
                {footerCopy.privacy}
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => setAuthModalMode('signin')}
                className="hover:text-[#FFD000] transition-colors cursor-pointer"
              >
                {account.isSignedIn
                  ? UI_COPY[preferences.language].auth.switchAccount
                  : UI_COPY[preferences.language].auth.signInButton}
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() =>
                  handleUpdatePreferences({
                    language:
                      preferences.language === 'en'
                        ? 'ar'
                        : preferences.language === 'ar'
                        ? 'fa'
                        : 'en',
                  })
                }
                className="text-[#FFD000] hover:text-[#FFEB38] font-medium transition-colors cursor-pointer"
              >
                {preferences.language === 'en'
                  ? 'العربية'
                  : preferences.language === 'ar'
                  ? 'فارسی'
                  : 'English'}
              </button>
            </div>
          </div>
        </div>
      </footer>
      )}

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 end-4 sm:end-6 z-50 rounded-xl bg-[#0A1020] px-4 py-3 text-xs sm:text-sm font-medium text-[#F8FAFC] shadow-2xl ring-1 ring-[#FFD000]"
        >
          {toastMessage}
        </div>
      )}

      {infoModalTopic && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A1020]/88 backdrop-blur-md p-4"
          onClick={() => setInfoModalTopic(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-gradient-to-b from-[#081A38] to-[#0A1020] p-6 sm:p-7 shadow-2xl ring-1 ring-[#FFD000]/30"
          >
            <div className="flex items-center justify-between gap-4">
              <FenzoWordmark variant="mark" size="sm" />
              <button
                type="button"
                onClick={() => setInfoModalTopic(null)}
                aria-label={UI_COPY[preferences.language].player.close}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0A1020] text-[#A9B6CA] hover:bg-[#FFD000] hover:text-[#081A38] ring-1 ring-[#12366A] transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <h2 className="mt-5 text-lg sm:text-xl font-bold text-[#F8FAFC]">
              {footerCopy.supportModalDesc[infoModalTopic].title}
            </h2>
            <p className="mt-2.5 text-sm text-[#A9B6CA] leading-relaxed">
              {footerCopy.supportModalDesc[infoModalTopic].body}
            </p>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setInfoModalTopic(null)}
                className="min-h-[42px] px-5 py-2 rounded-xl bg-[#FFD000] hover:bg-[#FFEB38] text-xs sm:text-sm font-bold text-[#081A38] transition-colors cursor-pointer"
              >
                {UI_COPY[preferences.language].player.close}
              </button>
            </div>
          </div>
        </div>
      )}

      {authModalMode && (
        <AuthModal
          language={preferences.language}
          currentAccount={account}
          initialMode={authModalMode}
          onClose={() => setAuthModalMode(null)}
          onSubmitAccount={handleSubmitAccount}
        />
      )}

      {playerSession && (
        <VideoPlayerModal
          session={playerSession}
          language={preferences.language}
          preferences={preferences}
          onClose={() => setPlayerSession(null)}
          onSaveProgress={handleSaveProgress}
          onSelectEpisode={(episode, seasonNumber) =>
            setPlayerSession((prev) =>
              prev
                ? {
                    ...prev,
                    episode,
                    seasonNumber,
                    startSeconds: 0,
                    isTrailer: false,
                  }
                : null
            )
          }
        />
      )}
    </div>
  );
}
