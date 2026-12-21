/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppIcon } from './components/icons';
import { CinematicPageTransition, NavigationDirection } from './components/transitions';
import {
  FenzoConnectionStatus,
  FenzoOfflineError,
  FenzoRouteErrorBoundary,
} from './components/errors';
import {
  NetworkStatusProvider,
  useNetworkStatus,
} from './hooks/useNetworkStatus';
import {
  Episode,
  GenreId,
  isRtlLanguage,
  Language,
  MediaItem,
  PlaybackSession,
  ScreenView,
  tText,
  UserAccount,
  UserPreferences,
  WatchProgress,
} from './types/streaming';
import { CATALOG } from './data/catalog';
import { UI_COPY } from './i18n/translations';
import { SplashScreen } from './components/SplashScreen';
import { CinematicBackground } from './components/CinematicBackground';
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
import { authApiService } from './features/auth/services/authApiService';
import {
  filterCatalogForViewer,
  isMediaRestrictedForMinor,
} from './features/auth/utils/ageRestriction';
import { LegalTopic } from './features/auth/types/authTypes';
import { LegalDocumentModal } from './features/auth/components/LegalDocumentModal';
import { TermsReminderBanner } from './features/auth/components/TermsReminderBanner';
import { AgeRestrictedGate } from './features/auth/components/AgeRestrictedGate';
import { FENZOClipsPage } from './components/FENZOClipsPage';
import { SubscriptionPage } from './components/SubscriptionPage';
import { MembershipPage } from './features/membership/pages/MembershipPage';
import { SmartDiscoveryPage } from './features/smart-discovery/pages/SmartDiscoveryPage';
import { smartDiscoveryService } from './features/smart-discovery/services/smartDiscoveryService';
import { FenzoAiAssistant } from './features/fenzo-ai/components/FenzoAiAssistant';
import { useTheme } from './features/theme/hooks/useTheme';
import { ThemePreference } from './features/theme/models/themeModel';
import { contentRatingService } from './features/content-rating/services/contentRatingService';
import { RatingSystemId } from './features/content-rating/models/contentRatingModel';
import { ContentWarningModal } from './features/content-rating/components/ContentWarningModal';
import { useNotifications } from './features/notifications/hooks/useNotifications';
import { useWatchHistory } from './features/watch-history/hooks/useWatchHistory';
import { WatchHistoryPage } from './features/watch-history/pages/WatchHistoryPage';
import { playbackProgressService } from './features/player/services/playbackProgressService';
import { useRecommendations } from './features/recommendations/hooks/useRecommendations';
import { RECOMMENDATIONS_COPY } from './features/recommendations/utils/recommendationsCopy';
import { MovieDetailPage } from './features/movie-detail/pages/MovieDetailPage';
import { buildFenzoPath, parseFenzoRoute } from './features/movie-detail/utils/routeHelper';
import { ReleaseCalendarPage } from './features/release-calendar/pages/ReleaseCalendarPage';
import { SoundtracksPage } from './features/soundtracks/pages/SoundtracksPage';
import { SoundtrackDetailPage } from './features/soundtracks/pages/SoundtrackDetailPage';
import { SoundtrackPlayer } from './features/soundtracks/components/SoundtrackPlayer';
import { SoundTrackAlbum, SoundTrackTrack } from './features/soundtracks/models/soundtrackModel';
import { FENZO_SOUNDTRACKS } from './features/soundtracks/data/soundtracksData';
import { toCategoryRouteSlug } from './features/categories/services/categoryDiscoveryService';
import { useDownloads } from './features/downloads/hooks/useDownloads';
import { useOfflineStatus } from './features/downloads/hooks/useOfflineStatus';
import { DownloadRecord } from './features/downloads/models/downloadModels';
import { DownloadsPage } from './features/downloads/pages/DownloadsPage';
import { offlinePlaybackService } from './features/downloads/services/offlinePlaybackService';
import { serviceWorkerService } from './features/downloads/services/serviceWorkerService';
import { DOWNLOADS_COPY } from './features/downloads/utils/downloadsCopy';
import { useProfiles } from './features/profiles/hooks/useProfiles';
import { ProfileSelectorScreen } from './features/profiles/components/ProfileSelectorScreen';
import { ManageProfilesModal } from './features/profiles/components/ManageProfilesModal';
import { ProfileEditModal } from './features/profiles/components/ProfileEditModal';
import { ProfileUpgradeDialog } from './features/profiles/components/ProfileUpgradeDialog';
import { ProfileLimitError, profileService } from './features/profiles/services/profileService';
import { Profile } from './features/profiles/models/profileModel';
import { WatchPartyProvider } from './features/watch-party/context/WatchPartyContext';
import { WatchPartyEntryModal } from './features/watch-party/components/WatchPartyEntryModal';
import { WatchPartyPage } from './features/watch-party/pages/WatchPartyPage';
import { useWatchParty } from './features/watch-party/hooks/useWatchParty';
import type { MovieDetailPageProps } from './features/movie-detail/pages/MovieDetailPage';
import { MagneticButton } from './components/ui/MagneticButton';
import { CastExplorerPage } from './features/cast/pages/CastExplorerPage';
import { PersonProfilePage } from './features/cast/pages/PersonProfilePage';
import { useCastExplorer } from './features/cast/hooks/useCastExplorer';
import { castService } from './features/cast/services/castService';
import { CAST_EXPLORER_COPY } from './features/cast/utils/castCopy';
import { RouteTransitionBar } from './components/loading';
import { AcademyHomeScreen } from './features/academy/pages/AcademyHomeScreen';

const WatchPartyUrlAutoJoin: React.FC<{ initialInviteInput?: string | null }> = ({
  initialInviteInput,
}) => {
  const { openJoinRoomModal, activeRoom } = useWatchParty();
  const handledRef = useRef(false);

  useEffect(() => {
    if (handledRef.current || activeRoom || !initialInviteInput) return;
    handledRef.current = true;
    openJoinRoomModal(initialInviteInput);
  }, [initialInviteInput, openJoinRoomModal, activeRoom]);

  return null;
};

const MovieDetailWithWatchParty: React.FC<Omit<MovieDetailPageProps, 'onWatchTogether'>> = (
  props
) => {
  const { openWatchTogetherForMedia } = useWatchParty();
  return <MovieDetailPage {...props} onWatchTogether={openWatchTogetherForMedia} />;
};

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
  name: 'Karim',
  email: 'mahima58581@gmail.com',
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

function FenzoAppShell() {
  const [initialRoute] = useState(() =>
    typeof window !== 'undefined'
      ? parseFenzoRoute(window.location.pathname)
      : { screen: 'home' as ScreenView, movieSlug: null, categorySlug: null, watchPartyCode: null }
  );
  const [initialWatchPartyInvite] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    const params = new URLSearchParams(window.location.search);
    const queryParty = params.get('watchParty') || params.get('invite');
    if (queryParty) return queryParty;
    const parsed = parseFenzoRoute(window.location.pathname);
    if (parsed.watchPartyCode) {
      const token = params.get('token');
      return token ? `${parsed.watchPartyCode}?token=${token}` : parsed.watchPartyCode;
    }
    return null;
  });
  const [showSplash, setShowSplash] = useState(false);
  const [activeScreen, setActiveScreen] = useState<ScreenView>(initialRoute.screen);
  const [previousScreen, setPreviousScreen] = useState<ScreenView>('home');
  const [navDirection, setNavDirection] = useState<NavigationDirection>('forward');
  const transitionFromRef = useRef<ScreenView>(initialRoute.screen);
  const [selectedCategorySlug, setSelectedCategorySlug] = useState<string | null>(
    initialRoute.categorySlug ?? null
  );
  const [selectedPersonId, setSelectedPersonId] = useState<string>(
    initialRoute.personSlug || 'christopher-nolan'
  );
  const [selectedMovieSlug, setSelectedMovieSlug] = useState<string>(
    initialRoute.movieSlug || CATALOG[0].id
  );
  const [selectedMedia, setSelectedMedia] = useState<MediaItem>(
    () =>
      (initialRoute.movieSlug &&
        CATALOG.find((m) => m.id.toLowerCase() === initialRoute.movieSlug?.toLowerCase())) ||
      CATALOG[0]
  );
  const [playerSession, setPlayerSession] = useState<PlaybackSession | null>(null);
  const [pendingWarningSession, setPendingWarningSession] = useState<PlaybackSession | null>(null);
  const [authModalMode, setAuthModalMode] = useState<'signin' | 'register' | null>(null);
  const [infoModalTopic, setInfoModalTopic] = useState<InfoModalTopic | null>(null);
  const [legalModalTopic, setLegalModalTopic] = useState<LegalTopic | null>(null);
  const [showTermsReminder, setShowTermsReminder] = useState(false);
  const [blockedDetailSlug, setBlockedDetailSlug] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [quickSearchQuery, setQuickSearchQuery] = useState<string>('');

  const [currentSoundtrackAlbum, setCurrentSoundtrackAlbum] = useState<SoundTrackAlbum | null>(null);
  const [currentSoundtrackTrack, setCurrentSoundtrackTrack] = useState<SoundTrackTrack | null>(null);
  const [isSoundtrackPlaying, setIsSoundtrackPlaying] = useState(false);

  const [account, setAccount] = useState<UserAccount>(() => {
    const stored = readStorage<Partial<UserAccount>>(STORAGE_KEYS.account, {});
    return {
      ...DEFAULT_ACCOUNT,
      planId: stored.planId ?? DEFAULT_ACCOUNT.planId,
      avatarUrl: stored.avatarUrl,
      coverUrl: stored.coverUrl,
      coverPosition: stored.coverPosition,
    };
  });

  const isRestrictedMinor = Boolean(
    account.isSignedIn && account.ageVerified && account.isAdult === false
  );

  const visibleCatalog = useMemo(
    () => filterCatalogForViewer(CATALOG, isRestrictedMinor),
    [isRestrictedMinor]
  );

  const {
    profiles,
    activeProfile,
    activeProfileId,
    limitSnapshot,
    upgradeDialogOpen,
    setUpgradeDialogOpen,
    profileError,
    clearProfileError,
    canCreateProfile,
    selectProfile,
    createProfile,
    updateProfile,
    deleteProfile,
    setDefaultProfile,
  } = useProfiles(account);

  const [showProfileSelector, setShowProfileSelector] = useState(false);
  const [manageProfilesOpen, setManageProfilesOpen] = useState(false);
  const [editingProfileTarget, setEditingProfileTarget] = useState<Profile | null | 'create'>(null);

  const profKey = (base: string) => profileService.getScopedStorageKey(activeProfileId || 'default', base);

  const [preferences, setPreferences] = useState<UserPreferences>(() =>
    readStorage<UserPreferences>(profKey(STORAGE_KEYS.prefs), DEFAULT_PREFS)
  );
  const [watchlist, setWatchlist] = useState<string[]>(() =>
    readStorage<string[]>(profKey(STORAGE_KEYS.watchlist), [
      'dune-part-two',
      'severance',
      'a-separation',
      'interstellar',
      'spirited-away',
    ])
  );
  const [progressMap, setProgressMap] = useState<Record<string, WatchProgress>>(() =>
    readStorage<Record<string, WatchProgress>>(profKey(STORAGE_KEYS.progress), INITIAL_PROGRESS)
  );
  const [watchHistoryIds, setWatchHistoryIds] = useState<string[]>(() =>
    readStorage<string[]>(profKey(STORAGE_KEYS.watchHistory), [
      'severance',
      'dune-part-two',
      'the-dark-knight',
    ])
  );
  const [searchHistory, setSearchHistory] = useState<string[]>(() =>
    readStorage<string[]>(profKey(STORAGE_KEYS.searchHistory), ['Dune: Part Two', 'Severance', 'A Separation'])
  );

  useEffect(() => {
    if (!activeProfileId) return;
    setPreferences(readStorage<UserPreferences>(profKey(STORAGE_KEYS.prefs), DEFAULT_PREFS));
    setWatchlist(readStorage<string[]>(profKey(STORAGE_KEYS.watchlist), ['dune-part-two', 'severance', 'a-separation']));
    setProgressMap(readStorage<Record<string, WatchProgress>>(profKey(STORAGE_KEYS.progress), INITIAL_PROGRESS));
    setWatchHistoryIds(readStorage<string[]>(profKey(STORAGE_KEYS.watchHistory), ['severance', 'dune-part-two']));
    setSearchHistory(readStorage<string[]>(profKey(STORAGE_KEYS.searchHistory), ['Dune: Part Two']));
  }, [activeProfileId]);

  useEffect(() => {
    if (!activeProfileId) return;
    try {
      window.localStorage.setItem(profKey(STORAGE_KEYS.prefs), JSON.stringify(preferences));
      window.localStorage.setItem(profKey(STORAGE_KEYS.watchlist), JSON.stringify(watchlist));
      window.localStorage.setItem(profKey(STORAGE_KEYS.progress), JSON.stringify(progressMap));
      window.localStorage.setItem(profKey(STORAGE_KEYS.watchHistory), JSON.stringify(watchHistoryIds));
      window.localStorage.setItem(profKey(STORAGE_KEYS.searchHistory), JSON.stringify(searchHistory));
    } catch {
      // Ignore
    }
  }, [activeProfileId, preferences, watchlist, progressMap, watchHistoryIds, searchHistory]);

  const [ratingSystem, setRatingSystem] = useState<RatingSystemId>(
    () => preferences.ratingSystem ?? contentRatingService.getConfiguredRatingSystem()
  );

  const {
    preference: themePreference,
    resolvedTheme,
    setThemePreference,
  } = useTheme(preferences.theme);

  const {
    followedMap: followedSeriesMap,
    notifications,
    unreadCount: unreadNotificationsCount,
    followSeries,
    unfollowSeries,
    toggleSeriesAlerts,
    markAsRead: handleMarkNotificationRead,
    markAllAsRead: handleMarkAllNotificationsRead,
    removeNotification: handleRemoveNotification,
    clearAll: handleClearAllNotifications,
    refreshNotifications,
  } = useNotifications(visibleCatalog, preferences.notifyNewReleases);

  const watchHistory = useWatchHistory(visibleCatalog, watchHistoryIds, progressMap);

  const [ratingRevision, setRatingRevision] = useState(0);
  const activeUserId = account.isSignedIn
    ? account.id || account.email || 'active-member'
    : 'guest-viewer';

  const recommendations = useRecommendations({
    userId: activeUserId,
    catalog: visibleCatalog,
    watchlistIds: watchlist,
    watchHistoryIds,
    progressMap,
    ratingRevision,
  });

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2800);
  }, []);

  const castExplorer = useCastExplorer({
    userId: activeUserId,
    watchlist,
    watchHistoryIds,
    language: preferences.language,
    onShowToast: showToast,
  });

  const network = useNetworkStatus();
  const offlineStatus = useOfflineStatus();
  const downloads = useDownloads(account, preferences.language, showToast);
  const offlineBlobRevokeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    serviceWorkerService.register();
    return () => {
      offlineBlobRevokeRef.current?.();
      offlineBlobRevokeRef.current = null;
    };
  }, []);

  useEffect(() => {
    const lang: Language = preferences.language;
    document.documentElement.lang = lang;
    document.documentElement.dir = isRtlLanguage(lang) ? 'rtl' : 'ltr';
  }, [preferences.language]);

  useEffect(() => {
    const onPopState = () => {
      const parsed = parseFenzoRoute(window.location.pathname);
      setNavDirection('back');
      setActiveScreen((current) => {
        transitionFromRef.current = current;
        return parsed.screen;
      });
      if (parsed.screen === 'details' && parsed.movieSlug) {
        setSelectedMovieSlug(parsed.movieSlug);
        const match = CATALOG.find(
          (m) => m.id.toLowerCase() === parsed.movieSlug?.toLowerCase()
        );
        if (match) setSelectedMedia(match);
      } else if (parsed.screen === 'cast-profile' && parsed.personSlug) {
        setSelectedPersonId(parsed.personSlug);
      } else if (parsed.screen === 'categories') {
        setSelectedCategorySlug(parsed.categorySlug ?? null);
      } else {
        setSelectedCategorySlug(null);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (activeScreen === 'details') {
      const match = CATALOG.find((m) => m.id.toLowerCase() === selectedMovieSlug.toLowerCase());
      document.title = match
        ? `${tText(match.title, preferences.language)} — FENZO`
        : 'FENZO — Cinema & Streaming';
    } else if (activeScreen === 'cast-explorer') {
      document.title = `${CAST_EXPLORER_COPY[preferences.language].brandTitle}`;
    } else if (activeScreen === 'cast-profile') {
      const personMatch = castService.getPersonById(selectedPersonId);
      document.title = personMatch
        ? `${tText(personMatch.name, preferences.language)} — FENZO Cast Explorer`
        : `${CAST_EXPLORER_COPY[preferences.language].brandTitle}`;
    } else if (activeScreen === 'search') {
      document.title =
        preferences.language === 'fa'
          ? 'جستجو و کشف هوشمند — FENZO'
          : preferences.language === 'ar'
          ? 'البحث والاكتشاف الذكي — FENZO'
          : 'Search & AI Discovery — FENZO';
    } else if (activeScreen === 'membership') {
      document.title =
        preferences.language === 'fa'
          ? 'مرکز عضویت سینمایی — FENZO'
          : preferences.language === 'ar'
          ? 'مركز العضوية السينمائية — FENZO'
          : 'Membership Center — FENZO';
    } else if (activeScreen === 'downloads') {
      document.title = 'FENZO DOWNLOADS — Your Cinema, Anywhere';
    } else if (activeScreen === 'watch-party') {
      document.title =
        preferences.language === 'fa'
          ? 'تماشای گروهی — FENZO Watch Party'
          : preferences.language === 'ar'
          ? 'المشاهدة الجماعية — FENZO Watch Party'
          : 'FENZO Watch Party — Watch Together';
    } else if (activeScreen === 'clips') {
      document.title =
        preferences.language === 'fa'
          ? 'کشف عمودی و کلیپ‌ها — FENZO'
          : preferences.language === 'ar'
          ? 'استكشاف ومقاطع فيديو — FENZO'
          : 'Explore & Clips — FENZO';
    } else if (activeScreen !== 'categories') {
      document.title = 'FENZO — Premium Cinema & Streaming Platform';
    }
  }, [activeScreen, selectedMovieSlug, selectedPersonId, preferences.language]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.prefs, JSON.stringify(preferences));
    } catch {
      // Ignore storage quota errors
    }
  }, [preferences]);

  useEffect(() => {
    let active = true;
    authApiService.getSession().then((res) => {
      if (!active) return;
      if (res.authenticated && res.account) {
        const srv = res.account;
        setAccount((prev) => ({
          ...prev,
          id: srv.id,
          name: srv.name,
          email: '',
          maskedPhone: srv.maskedPhone,
          isPhoneVerified: srv.isPhoneVerified,
          ageVerified: srv.ageVerified,
          isAdult: srv.isAdult,
          contentPolicy: srv.contentPolicy,
          onboardingCompleted: srv.onboardingCompleted,
          isSignedIn: true,
          planId: srv.planId ?? prev.planId,
        }));
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (activeScreen !== 'details') {
      setBlockedDetailSlug(null);
      return;
    }
    const target = CATALOG.find((m) => m.id.toLowerCase() === selectedMovieSlug.toLowerCase());
    if (isRestrictedMinor && target && isMediaRestrictedForMinor(target)) {
      setBlockedDetailSlug(selectedMovieSlug);
      return;
    }
    let active = true;
    authApiService.checkTitleAccess(selectedMovieSlug).then((res) => {
      if (!active) return;
      if (!res.allowed && res.code === 'AGE_RESTRICTED') {
        setBlockedDetailSlug(selectedMovieSlug);
      } else {
        setBlockedDetailSlug(null);
      }
    });
    return () => {
      active = false;
    };
  }, [activeScreen, selectedMovieSlug, isRestrictedMinor]);

  useEffect(() => {
    try {
      // Never persist sensitive auth details (phone, email, DOB, or tokens) in localStorage
      const safeAccountPrefs: Partial<UserAccount> = {
        planId: account.planId,
        avatarUrl: account.avatarUrl,
        coverUrl: account.coverUrl,
        coverPosition: account.coverPosition,
      };
      window.localStorage.setItem(STORAGE_KEYS.account, JSON.stringify(safeAccountPrefs));
    } catch {
      // Ignore storage quota errors
    }
  }, [account.planId, account.avatarUrl, account.coverUrl, account.coverPosition]);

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

  const handleUpdatePreferences = useCallback((patch: Partial<UserPreferences>) => {
    setPreferences((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleChangeThemePreference = useCallback(
    (nextTheme: ThemePreference) => {
      setThemePreference(nextTheme);
      handleUpdatePreferences({ theme: nextTheme });
    },
    [setThemePreference, handleUpdatePreferences]
  );

  const handleChangeRatingSystem = useCallback(
    (sys: RatingSystemId) => {
      setRatingSystem(sys);
      contentRatingService.setConfiguredRatingSystem(sys);
      handleUpdatePreferences({ ratingSystem: sys });
    },
    [handleUpdatePreferences]
  );

  const pushRouteUrl = useCallback(
    (
      screen: ScreenView,
      movieSlug?: string | null,
      categorySlug?: string | null,
      personSlug?: string | null
    ) => {
      if (typeof window === 'undefined') return;
      const nextPath = buildFenzoPath(screen, movieSlug, categorySlug, personSlug);
      if (window.location.pathname !== nextPath) {
        window.history.pushState(
          {
            screen,
            movieSlug: movieSlug ?? null,
            categorySlug: categorySlug ?? null,
            personSlug: personSlug ?? null,
          },
          '',
          nextPath
        );
      }
    },
    []
  );

  const navigateTo = useCallback(
    (screen: ScreenView, direction: NavigationDirection = 'forward') => {
      if (screen !== 'details' && screen !== 'settings' && screen !== 'cast-profile') {
        setPreviousScreen(screen);
      }
      if (screen !== 'search') {
        setQuickSearchQuery('');
      }
      transitionFromRef.current = activeScreen;
      setNavDirection(direction);
      setSelectedCategorySlug(null);
      setActiveScreen(screen);
      pushRouteUrl(
        screen,
        screen === 'details' ? selectedMovieSlug : null,
        null,
        screen === 'cast-profile' ? selectedPersonId : null
      );
    },
    [activeScreen, pushRouteUrl, selectedMovieSlug, selectedPersonId]
  );

  const handleOpenCastExplorer = useCallback(() => {
    if (activeScreen !== 'cast-explorer' && activeScreen !== 'cast-profile') {
      setPreviousScreen(activeScreen);
    }
    transitionFromRef.current = activeScreen;
    setNavDirection('forward');
    setActiveScreen('cast-explorer');
    pushRouteUrl('cast-explorer');
  }, [activeScreen, pushRouteUrl]);

  const handleOpenPersonProfile = useCallback(
    (personId: string) => {
      if (activeScreen !== 'cast-profile') {
        setPreviousScreen(activeScreen);
      }
      transitionFromRef.current = activeScreen;
      setNavDirection('forward');
      setSelectedPersonId(personId);
      setActiveScreen('cast-profile');
      pushRouteUrl('cast-profile', null, null, personId);
    },
    [activeScreen, pushRouteUrl]
  );

  const navigateHomeSection = useCallback(
    (sectionId: string) => {
      if (activeScreen !== 'home') {
        setPreviousScreen('home');
        setActiveScreen('home');
        pushRouteUrl('home');
        window.setTimeout(() => {
          document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 240);
      } else {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    [activeScreen, pushRouteUrl]
  );

  const handleSelectGenreFromHome = useCallback(
    (genre: GenreId) => {
      const routeSlug = toCategoryRouteSlug(genre);
      setPreviousScreen('home');
      transitionFromRef.current = activeScreen;
      setNavDirection('forward');
      setSelectedCategorySlug(routeSlug);
      setActiveScreen('categories');
      pushRouteUrl('categories', null, routeSlug);
    },
    [activeScreen, pushRouteUrl]
  );

  const handleOpenDetails = useCallback(
    (item: MediaItem) => {
      if (activeScreen !== 'details') {
        setPreviousScreen(activeScreen);
      }
      transitionFromRef.current = activeScreen;
      setNavDirection('forward');
      if (isRestrictedMinor && isMediaRestrictedForMinor(item)) {
        setBlockedDetailSlug(item.id);
        setSelectedMovieSlug(item.id);
        setActiveScreen('details');
        pushRouteUrl('details', item.id);
        return;
      }
      setBlockedDetailSlug(null);
      const userId = account.isSignedIn
        ? account.id || account.email || 'active-member'
        : 'guest-viewer';
      void smartDiscoveryService.recordActivity(userId, {
        movieId: item.id,
        actionType: 'details_opened',
        metadata: { source: activeScreen },
      });
      setSelectedMedia(item);
      setSelectedMovieSlug(item.id);
      setActiveScreen('details');
      pushRouteUrl('details', item.id);
    },
    [activeScreen, account.isSignedIn, account.id, account.email, isRestrictedMinor, pushRouteUrl]
  );

  const commitAndOpenPlayer = useCallback(
    (session: PlaybackSession) => {
      if (!session.isTrailer) {
        setWatchHistoryIds((prev) =>
          [session.media.id, ...prev.filter((id) => id !== session.media.id)].slice(0, 15)
        );
        const durationSec = session.episode
          ? Math.max(1, session.episode.durationMinutes * 60)
          : Math.max(1, session.media.durationMinutes * 60);
        watchHistory.recordPlayback({
          mediaId: session.media.id,
          mediaType: session.media.type,
          episodeId: session.episode?.id,
          seasonNumber: session.seasonNumber,
          episodeNumber: session.episode?.number,
          episodeTitle: session.episode?.title,
          positionSeconds: session.startSeconds ?? 0,
          durationSeconds: durationSec,
        });
      }
      setPlayerSession(session);
    },
    [watchHistory]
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

      const session: PlaybackSession = {
        media: item,
        episode: targetEpisode,
        seasonNumber: targetSeason,
        isTrailer,
        startSeconds,
      };

      if (contentRatingService.shouldShowPrePlaybackWarning(item, isTrailer, ratingSystem)) {
        setPendingWarningSession(session);
        return;
      }

      commitAndOpenPlayer(session);
    },
    [progressMap, ratingSystem, commitAndOpenPlayer]
  );

  const handleClosePlayer = useCallback(() => {
    setPlayerSession(null);
    if (offlineBlobRevokeRef.current) {
      offlineBlobRevokeRef.current();
      offlineBlobRevokeRef.current = null;
    }
  }, []);

  const handlePlayOffline = useCallback(
    async (record: DownloadRecord) => {
      const dlCopy = DOWNLOADS_COPY[preferences.language];
      const prep = await offlinePlaybackService.prepareOfflinePlayback(record, account);

      if (!prep.allowed) {
        const msg =
          prep.reasonCode === 'expired_license'
            ? dlCopy.library.playbackBlockedExpired
            : prep.reasonCode === 'missing_blob'
            ? dlCopy.library.playbackBlockedMissing
            : dlCopy.library.playbackBlockedUnauthorized;
        showToast(msg);
        return;
      }

      if (offlineBlobRevokeRef.current) {
        offlineBlobRevokeRef.current();
      }
      offlineBlobRevokeRef.current = prep.revoke;

      const media =
        CATALOG.find((m) => m.id === record.mediaId) ||
        ({
          id: record.mediaId,
          type: record.mediaType,
          region: 'international',
          originalTitle: record.title.en,
          title: record.title,
          tagline: { en: '', ar: '', fa: '' },
          synopsis: { en: '', ar: '', fa: '' },
          year: new Date(record.createdAt).getFullYear(),
          durationMinutes: record.durationMinutes,
          rating: 'PG-13',
          imdbScore: '',
          quality: 'HD',
          genres: [],
          poster: record.posterUrl,
          backdrop: record.backdropUrl,
          director: { en: '', ar: '', fa: '' },
          cast: [],
          accentHue: '#3E414A',
        } as MediaItem);

      let targetEpisode: Episode | undefined;
      if (record.episodeId && media.seasons) {
        for (const s of media.seasons) {
          const found = s.episodes.find((ep) => ep.id === record.episodeId);
          if (found) {
            targetEpisode = found;
            break;
          }
        }
      }
      if (!targetEpisode && record.episodeId) {
        targetEpisode = {
          id: record.episodeId,
          number: record.episodeNumber ?? 1,
          title: record.episodeTitle ?? record.title,
          description: { en: '', ar: '', fa: '' },
          durationMinutes: record.durationMinutes,
          thumbnail: record.posterUrl,
        };
      }

      const saved = progressMap[media.id];
      const startSeconds =
        saved && (!targetEpisode || saved.episodeId === targetEpisode.id)
          ? Math.min(saved.positionSeconds, Math.max(0, saved.durationSeconds - 15))
          : 0;

      commitAndOpenPlayer({
        media,
        episode: targetEpisode,
        seasonNumber: record.seasonNumber,
        isTrailer: false,
        startSeconds,
        offlineBundle: prep.bundle,
      });
    },
    [account, commitAndOpenPlayer, preferences.language, progressMap, showToast]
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

      const media = CATALOG.find((m) => m.id === mediaId);
      if (media) {
        let matchedEpisode: Episode | undefined;
        let resolvedSeason = seasonNumber;
        if (episodeId && media.seasons) {
          for (const season of media.seasons) {
            const ep = season.episodes.find((e) => e.id === episodeId);
            if (ep) {
              matchedEpisode = ep;
              resolvedSeason = season.seasonNumber;
              break;
            }
          }
        }
        watchHistory.recordPlayback({
          mediaId: media.id,
          mediaType: media.type,
          episodeId: matchedEpisode?.id ?? episodeId,
          seasonNumber: resolvedSeason,
          episodeNumber: matchedEpisode?.number,
          episodeTitle: matchedEpisode?.title,
          positionSeconds,
          durationSeconds,
        });
      }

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
    [account.isSignedIn, account.email, watchHistory]
  );

  const handleAddSearchHistory = useCallback((term: string) => {
    setSearchHistory((prev) => [term, ...prev.filter((t) => t !== term)].slice(0, 8));
  }, []);

  const handleRemoveSearchHistory = useCallback((term: string) => {
    setSearchHistory((prev) => prev.filter((t) => t !== term));
  }, []);

  const handleRemoveHistoryEntry = useCallback(
    (key: string) => {
      const target = watchHistory.entries.find((e) => e.key === key);
      watchHistory.removeEntry(key);
      if (target) {
        playbackProgressService.clearProgress(target.mediaId, target.episodeId);
        const remainingForMedia = watchHistory.entries.filter(
          (e) => e.mediaId === target.mediaId && e.key !== key
        );
        if (remainingForMedia.length === 0) {
          setWatchHistoryIds((prev) => prev.filter((id) => id !== target.mediaId));
        }
        setProgressMap((prev) => {
          const existing = prev[target.mediaId];
          if (!existing) return prev;
          if (target.episodeId && existing.episodeId && existing.episodeId !== target.episodeId) {
            return prev;
          }
          const next = { ...prev };
          delete next[target.mediaId];
          return next;
        });
      }
    },
    [watchHistory]
  );

  const handleClearHistory = useCallback(() => {
    watchHistory.clearHistory();
    playbackProgressService.clearAll();
    setWatchHistoryIds([]);
    setProgressMap({});
    setSearchHistory([]);
  }, [watchHistory]);

  const handleRemoveFromProgress = useCallback((mediaId: string) => {
    playbackProgressService.clearProgress(mediaId);
    setProgressMap((prev) => {
      if (!prev[mediaId]) return prev;
      const next = { ...prev };
      delete next[mediaId];
      return next;
    });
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
    (
      nextAccount: UserAccount,
      mode: 'signin' | 'register',
      options?: { isNewRegistration?: boolean }
    ) => {
      setAccount((prev) => ({
        ...nextAccount,
        planId: nextAccount.planId ?? prev.planId ?? 'cinema',
        avatarUrl: nextAccount.avatarUrl ?? prev.avatarUrl,
        coverUrl: nextAccount.coverUrl ?? prev.coverUrl,
        coverPosition: nextAccount.coverPosition ?? prev.coverPosition,
      }));
      setAuthModalMode(null);
      if (options?.isNewRegistration) {
        setShowTermsReminder(true);
      }
      showToast(
        mode === 'register'
          ? UI_COPY[preferences.language].auth.registeredToast
          : UI_COPY[preferences.language].auth.signedInToast
      );
    },
    [preferences.language, showToast]
  );

  const handleUpdateAccount = useCallback((patch: Partial<UserAccount>) => {
    setAccount((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleSignOut = useCallback(() => {
    void authApiService.logout();
    setAccount((prev) => ({
      ...prev,
      isSignedIn: false,
      id: undefined,
      maskedPhone: undefined,
      isPhoneVerified: false,
      ageVerified: undefined,
      isAdult: undefined,
      contentPolicy: undefined,
      onboardingCompleted: undefined,
    }));
    setBlockedDetailSlug(null);
  }, []);

  const handleRatingChanged = useCallback(
    (movieId: string, score: number | null) => {
      setRatingRevision((prev) => prev + 1);
      if (score !== null && (score >= 7 || score <= 4)) {
        void smartDiscoveryService.recordActivity(activeUserId, {
          movieId,
          actionType: score >= 7 ? 'rated_positive' : 'rated_negative',
          metadata: { source: 'ratings-reviews' },
        });
      }
    },
    [activeUserId]
  );

  const handleToggleFavoriteMovie = useCallback(
    (movieId: string) => {
      const wasFavorite = recommendations.explicitPrefs?.favoriteMovieIds.includes(movieId) ?? false;
      void recommendations.toggleFavoriteMovie(movieId);
      const media = CATALOG.find((m) => m.id === movieId);
      if (media) {
        const mediaTitle = tText(media.title, preferences.language);
        const recCopy = RECOMMENDATIONS_COPY[preferences.language].actions;
        showToast(`${mediaTitle} · ${wasFavorite ? recCopy.favoriteMovie : recCopy.favoritedMovie}`);
      }
    },
    [recommendations, preferences.language, showToast]
  );

  const handleExcludeMovie = useCallback(
    (movieId: string) => {
      void recommendations.excludeMovie(movieId);
      const media = CATALOG.find((m) => m.id === movieId);
      if (media) {
        const mediaTitle = tText(media.title, preferences.language);
        showToast(`${mediaTitle} · ${RECOMMENDATIONS_COPY[preferences.language].actions.notForMe}`);
      }
    },
    [recommendations, preferences.language, showToast]
  );

  const handleToggleFavoriteGenre = useCallback(
    (genreId: GenreId) => {
      void recommendations.toggleFavoriteGenre(genreId);
    },
    [recommendations]
  );

  const handleRemoveMovieExclusion = useCallback(
    (movieId: string) => {
      void recommendations.removeExclusion(movieId);
      const media = CATALOG.find((m) => m.id === movieId);
      if (media) {
        const mediaTitle = tText(media.title, preferences.language);
        showToast(`${mediaTitle} · ${RECOMMENDATIONS_COPY[preferences.language].actions.restoreExcluded}`);
      }
    },
    [recommendations, preferences.language, showToast]
  );

  const footerCopy = UI_COPY[preferences.language].footer;

  const watchPartyViewer = {
    userId: account.isSignedIn ? account.email || 'active-member' : 'guest-viewer',
    name: activeProfile?.name || account.name || 'FENZO Guest',
    avatarUrl: activeProfile?.avatarUrl || account.avatarUrl,
    isSignedIn: account.isSignedIn,
    language: preferences.language,
  };

  return (
    <WatchPartyProvider
      viewer={watchPartyViewer}
      onNavigateToWatchPartyScreen={() => navigateTo('watch-party')}
      onShowToast={showToast}
    >
      <WatchPartyUrlAutoJoin initialInviteInput={initialWatchPartyInvite} />
      <div className="relative min-h-screen bg-[#F4F6F5] dark:bg-[#101114] text-[#141815] dark:text-[#F5F5F7] flex flex-col">
      <CinematicBackground resolvedTheme={resolvedTheme} />
      {showSplash && (
        <SplashScreen
          language={preferences.language}
          onComplete={() => setShowSplash(false)}
        />
      )}

      <div className="relative z-10 flex-1 flex flex-col">
      <RouteTransitionBar
        routeKey={`${activeScreen}-${selectedMovieSlug}-${selectedCategorySlug || ''}-${selectedPersonId}`}
      />

      <Navbar
        activeScreen={activeScreen}
        activeCategorySlug={selectedCategorySlug}
        language={preferences.language}
        account={account}
        activeProfile={activeProfile}
        ratingSystem={ratingSystem}
        isHomeHero={activeScreen === 'home' || activeScreen === 'details'}
        themePreference={themePreference}
        resolvedTheme={resolvedTheme}
        onChangeThemePreference={handleChangeThemePreference}
        catalog={visibleCatalog}
        notifications={notifications}
        unreadNotificationsCount={unreadNotificationsCount}
        followedSeriesMap={followedSeriesMap}
        onOpenNotificationSeries={handleOpenDetails}
        onMarkNotificationRead={handleMarkNotificationRead}
        onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
        onRemoveNotification={handleRemoveNotification}
        onClearAllNotifications={handleClearAllNotifications}
        onNavigate={navigateTo}
        onNavigateCategory={(slug) => {
          setPreviousScreen(activeScreen);
          setSelectedCategorySlug(slug);
          setActiveScreen('categories');
          pushRouteUrl('categories', null, slug);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenDetails={handleOpenDetails}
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
        downloadsBadgeCount={downloads.activeDownloads.length + downloads.completedDownloads.length}
        onOpenProfiles={() => setShowProfileSelector(true)}
        onOpenManageProfiles={() => setManageProfilesOpen(true)}
      />

      <main className="flex-1">
        <FenzoRouteErrorBoundary
          language={preferences.language}
          routeKey={`${activeScreen}-${selectedMovieSlug}-${selectedCategorySlug || 'all'}`}
          onBackToHome={() => navigateTo('home')}
          onOpenSearch={() => navigateTo('search')}
        >
        {network.isOffline && !playerSession && activeScreen !== 'downloads' && (
          <FenzoOfflineError
            language={preferences.language}
            variant="page"
            fullHeight
            isChecking={network.isChecking}
            onReconnect={network.checkConnection}
            onBackToHome={() => navigateTo('home')}
          />
        )}
        <div
          className={
            network.isOffline && !playerSession && activeScreen !== 'downloads'
              ? 'hidden'
              : undefined
          }
          aria-hidden={
            network.isOffline && !playerSession && activeScreen !== 'downloads'
              ? true
              : undefined
          }
        >
        <CinematicPageTransition
          routeKey={`${activeScreen}-${
            activeScreen === 'details'
              ? selectedMovieSlug
              : activeScreen === 'cast-profile'
              ? selectedPersonId
              : activeScreen === 'categories'
              ? selectedCategorySlug || 'all'
              : activeScreen === 'soundtrack-detail'
              ? currentSoundtrackAlbum?.id || 'album'
              : 'view'
          }`}
          activeScreen={activeScreen}
          fromScreen={transitionFromRef.current}
          direction={navDirection}
          isRtl={isRtlLanguage(preferences.language)}
        >
            {activeScreen === 'home' && (
              <HomeScreen
                catalog={visibleCatalog}
                language={preferences.language}
                watchlist={watchlist}
                progressMap={progressMap}
                account={account}
                ratingSystem={ratingSystem}
                recommendationBundle={recommendations.sections}
                hasTastePreferences={recommendations.profile?.hasPreferences ?? false}
                favoriteMovieIds={recommendations.explicitPrefs?.favoriteMovieIds ?? []}
                followedSeriesMap={followedSeriesMap}
                recommendationsLoading={recommendations.loading}
                recommendationsError={recommendations.error}
                recommendationsErrorStatus={recommendations.errorStatus}
                onRetryRecommendations={() => void recommendations.refresh()}
                onOpenDetails={handleOpenDetails}
                onPlay={(item) => handleOpenDetails(item)}
                onPlayTrailer={(item) => handleOpenDetails(item)}
                onToggleWatchlist={handleToggleWatchlist}
                onToggleFavoriteMovie={handleToggleFavoriteMovie}
                onExcludeMovie={handleExcludeMovie}
                onRemoveFromProgress={handleRemoveFromProgress}
                onFollowSeries={followSeries}
                onUnfollowSeries={unfollowSeries}
                onSelectGenre={handleSelectGenreFromHome}
                onSelectCollection={(routeSlug) => {
                  setPreviousScreen('home');
                  setSelectedCategorySlug(routeSlug);
                  setActiveScreen('categories');
                  pushRouteUrl('categories', null, routeSlug);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onOpenLibrary={() => navigateTo('categories')}
                onOpenMovies={() => navigateTo('movies')}
                onOpenSeries={() => navigateTo('series')}
                onOpenSmartDiscovery={() => navigateTo('discovery')}
                onOpenExplore={() => navigateTo('clips')}
                onOpenCastExplorer={handleOpenCastExplorer}
                onOpenPersonProfile={handleOpenPersonProfile}
                onOpenReleaseCalendar={() => navigateTo('release-calendar')}
              />
            )}

            {activeScreen === 'discovery' && (
              <SmartDiscoveryPage
                language={preferences.language}
                account={account}
                watchlist={watchlist}
                progressMap={progressMap}
                restrictAdultContent={isRestrictedMinor}
                onOpenDetails={handleOpenDetails}
                onPlay={(item) => handleOpenDetails(item)}
                onToggleWatchlist={handleToggleWatchlist}
                onShowToast={showToast}
              />
            )}

            {activeScreen === 'release-calendar' && (
              <ReleaseCalendarPage
                catalog={visibleCatalog}
                language={preferences.language}
                watchlist={watchlist}
                followedSeriesMap={followedSeriesMap}
                ratingSystem={ratingSystem}
                onFollowSeries={followSeries}
                onUnfollowSeries={unfollowSeries}
                onToggleSeriesAlerts={toggleSeriesAlerts}
                onOpenDetails={handleOpenDetails}
                onToggleWatchlist={handleToggleWatchlist}
                onRefreshNotifications={refreshNotifications}
                onShowToast={showToast}
              />
            )}

            {activeScreen === 'fenzo-ai' && (
              <FenzoAiAssistant
                language={preferences.language}
                onOpenDetails={handleOpenDetails}
                onPlay={(item) => handleOpenDetails(item)}
              />
            )}

            {activeScreen === 'subscription' && (
              <SubscriptionPage
                language={preferences.language}
                account={account}
                onApplyPlan={handleActivatePlan}
                onNavigateToMembership={() => navigateTo('membership')}
                onBackToHome={() => navigateTo('home')}
              />
            )}

            {activeScreen === 'membership' && (
              <MembershipPage
                language={preferences.language}
                account={account}
                onApplyPlan={handleActivatePlan}
                onNavigateToPlans={() => navigateTo('subscription')}
                onBackToHome={() => navigateTo('home')}
                showToast={showToast}
              />
            )}

            {activeScreen === 'details' && blockedDetailSlug === selectedMovieSlug ? (
              <AgeRestrictedGate
                language={preferences.language}
                onGoHome={() => {
                  setBlockedDetailSlug(null);
                  navigateTo('home');
                }}
                onBrowseSafe={() => {
                  setBlockedDetailSlug(null);
                  navigateTo('categories');
                }}
              />
            ) : (
              activeScreen === 'details' && (
              <MovieDetailWithWatchParty
                movieIdOrSlug={selectedMovieSlug}
                catalog={visibleCatalog}
                language={preferences.language}
                account={account}
                watchlist={watchlist}
                watchHistoryIds={watchHistoryIds}
                progressMap={progressMap}
                ratingSystem={ratingSystem}
                ratingRevision={ratingRevision}
                isFavoriteMovie={
                  recommendations.explicitPrefs?.favoriteMovieIds.includes(selectedMovieSlug) ??
                  false
                }
                seriesFollowState={followedSeriesMap[selectedMovieSlug]}
                onChangeRatingSystem={handleChangeRatingSystem}
                onFollowSeries={followSeries}
                onUnfollowSeries={unfollowSeries}
                onToggleSeriesAlerts={toggleSeriesAlerts}
                onToggleFavoriteMovie={handleToggleFavoriteMovie}
                onExcludeMovie={handleExcludeMovie}
                onRatingChanged={handleRatingChanged}
                onBack={() => navigateTo(previousScreen, 'back')}
                onGoHome={() => navigateTo('home')}
                onOpenSearch={() => navigateTo('search')}
                onPlay={handlePlay}
                onOpenDetails={handleOpenDetails}
                onToggleWatchlist={handleToggleWatchlist}
                onShowToast={showToast}
                downloadRecords={downloads.records}
                downloadMetricsMap={downloads.metricsMap}
                onStartDownload={downloads.startDownload}
                onStartSeasonDownload={downloads.startSeasonDownload}
                onPauseDownload={downloads.pauseDownload}
                onResumeDownload={downloads.resumeDownload}
                onCancelDownload={downloads.cancelDownload}
                onCancelMultipleDownloads={downloads.cancelMultipleDownloads}
                onRetryDownload={downloads.retryDownload}
                onDeleteDownload={downloads.deleteDownload}
                onPlayOffline={(rec) => void handlePlayOffline(rec)}
                onOpenDownloadsPage={() => navigateTo('downloads')}
                onOpenMembershipPage={() =>
                  navigateTo(account.isSignedIn && account.planId ? 'membership' : 'subscription')
                }
                onOpenSoundtrackAlbum={(album) => {
                  setCurrentSoundtrackAlbum(album);
                  setActiveScreen('soundtrack-detail');
                }}
                onPlaySoundtrackTrack={(album, track) => {
                  setCurrentSoundtrackAlbum(album);
                  setCurrentSoundtrackTrack(track);
                  setIsSoundtrackPlaying(true);
                }}
                onSelectPerson={handleOpenPersonProfile}
                onOpenCastExplorer={handleOpenCastExplorer}
              />
              )
            )}

            {activeScreen === 'cast-explorer' && (
              <CastExplorerPage
                language={preferences.language}
                sections={castExplorer.sections}
                favoritePersonIds={castExplorer.favoritePersonIds}
                onSelectPerson={handleOpenPersonProfile}
                onToggleFavoritePerson={castExplorer.toggleFavoritePerson}
              />
            )}

            {activeScreen === 'cast-profile' && (
              <PersonProfilePage
                personId={selectedPersonId}
                language={preferences.language}
                favoritePersonIds={castExplorer.favoritePersonIds}
                followedPersonIds={castExplorer.followedPersonIds}
                onBack={() =>
                  navigateTo(
                    previousScreen === 'cast-profile' ? 'cast-explorer' : previousScreen,
                    'back'
                  )
                }
                onOpenCastExplorer={handleOpenCastExplorer}
                onSelectPerson={handleOpenPersonProfile}
                onOpenDetails={handleOpenDetails}
                onToggleFavoritePerson={castExplorer.toggleFavoritePerson}
                onToggleFollowPerson={castExplorer.toggleFollowPerson}
                onShowToast={showToast}
              />
            )}

            {activeScreen === 'search' && (
              <SearchScreen
                catalog={visibleCatalog}
                language={preferences.language}
                watchlist={watchlist}
                searchHistory={searchHistory}
                initialQuery={quickSearchQuery}
                ratingSystem={ratingSystem}
                userId={activeUserId}
                watchHistoryIds={watchHistoryIds}
                recommendationBundle={recommendations.sections}
                tasteProfile={recommendations.profile}
                onAddSearchHistory={handleAddSearchHistory}
                onRemoveSearchHistory={handleRemoveSearchHistory}
                onClearSearchHistory={() => setSearchHistory([])}
                onSelectCategoryRoute={(routeSlug) => {
                  setPreviousScreen('search');
                  setSelectedCategorySlug(routeSlug);
                  setActiveScreen('categories');
                  pushRouteUrl('categories', null, routeSlug);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onBackToHome={() => navigateTo('home')}
                onOpenDetails={handleOpenDetails}
                onPlay={(item) => handleOpenDetails(item)}
                onToggleWatchlist={handleToggleWatchlist}
              />
            )}

            {(activeScreen === 'categories' ||
              activeScreen === 'movies' ||
              activeScreen === 'series') && (
              <CategoriesScreen
                catalog={visibleCatalog}
                language={preferences.language}
                watchlist={watchlist}
                ratingSystem={ratingSystem}
                mode={activeScreen}
                initialCategorySlug={activeScreen === 'categories' ? selectedCategorySlug : null}
                recommendationBundle={recommendations.sections}
                tasteProfile={recommendations.profile}
                onCategoryRouteChange={(slug) => {
                  setSelectedCategorySlug(slug);
                  pushRouteUrl('categories', null, slug);
                }}
                onClearInitialGenre={() => setSelectedCategorySlug(null)}
                onBackToHome={() => navigateTo('home')}
                onOpenDetails={handleOpenDetails}
                onPlay={(item) => handleOpenDetails(item)}
                onToggleWatchlist={handleToggleWatchlist}
              />
            )}

            {activeScreen === 'clips' && (
              <FENZOClipsPage
                catalog={visibleCatalog}
                language={preferences.language}
                account={account}
                watchlist={watchlist}
                isSuspended={Boolean(
                  playerSession ||
                    pendingWarningSession ||
                    authModalMode ||
                    infoModalTopic ||
                    network.isOffline
                )}
                onToggleWatchlist={handleToggleWatchlist}
                onOpenDetails={handleOpenDetails}
                onPlayFullMovie={(item) => handleOpenDetails(item)}
                onShowToast={showToast}
              />
            )}

            {activeScreen === 'academy' && <AcademyHomeScreen />}

            {activeScreen === 'soundtracks' && (
              <SoundtracksPage
                catalog={visibleCatalog}
                language={preferences.language}
                watchlist={watchlist}
                currentAlbum={currentSoundtrackAlbum}
                currentTrack={currentSoundtrackTrack}
                isAudioPlaying={isSoundtrackPlaying}
                onOpenDetails={handleOpenDetails}
                onToggleWatchlist={handleToggleWatchlist}
                onSelectAlbum={(album) => {
                  setCurrentSoundtrackAlbum(album);
                  setActiveScreen('soundtrack-detail');
                }}
                onPlayTrack={(album, track) => {
                  setCurrentSoundtrackAlbum(album);
                  setCurrentSoundtrackTrack(track);
                  setIsSoundtrackPlaying(true);
                }}
                onTogglePlay={() => setIsSoundtrackPlaying((prev) => !prev)}
                onOpenComposerProfile={(personId) => handleOpenPersonProfile(personId)}
                onShowToast={showToast}
              />
            )}

            {activeScreen === 'soundtrack-detail' && currentSoundtrackAlbum && (
              <SoundtrackDetailPage
                album={currentSoundtrackAlbum}
                catalog={visibleCatalog}
                language={preferences.language}
                watchlist={watchlist}
                currentTrack={currentSoundtrackTrack}
                isPlaying={isSoundtrackPlaying}
                onBack={() => setActiveScreen('soundtracks')}
                onOpenDetails={handleOpenDetails}
                onToggleWatchlist={handleToggleWatchlist}
                onPlayTrack={(album, track) => {
                  setCurrentSoundtrackAlbum(album);
                  setCurrentSoundtrackTrack(track);
                  setIsSoundtrackPlaying(true);
                }}
                onTogglePlay={() => setIsSoundtrackPlaying((prev) => !prev)}
                onSelectAlbum={(album) => setCurrentSoundtrackAlbum(album)}
                onOpenComposerProfile={(personId) => handleOpenPersonProfile(personId)}
                onShowToast={showToast}
              />
            )}

            {activeScreen === 'watchlist' && (
              <WatchlistScreen
                catalog={visibleCatalog}
                watchlist={watchlist}
                language={preferences.language}
                ratingSystem={ratingSystem}
                onOpenDetails={handleOpenDetails}
                onPlay={(item) => handleOpenDetails(item)}
                onToggleWatchlist={handleToggleWatchlist}
                onExploreHome={() => navigateTo('home')}
              />
            )}

            {activeScreen === 'history' && (
              <WatchHistoryPage
                catalog={visibleCatalog}
                language={preferences.language}
                entries={watchHistory.entries}
                filter={watchHistory.filter}
                onChangeFilter={watchHistory.setFilter}
                onResume={(item) => handleOpenDetails(item)}
                onOpenDetails={handleOpenDetails}
                onRemoveEntry={handleRemoveHistoryEntry}
                onClearAll={handleClearHistory}
                onExploreCatalog={() => navigateTo('home')}
              />
            )}

            {activeScreen === 'profile' && (
              <ProfileScreen
                catalog={visibleCatalog}
                language={preferences.language}
                account={account}
                preferences={preferences}
                ratingSystem={ratingSystem}
                watchlist={watchlist}
                watchHistoryIds={watchHistoryIds}
                progressMap={progressMap}
                notifications={notifications}
                tasteProfile={recommendations.profile}
                explicitFavoriteGenres={recommendations.explicitPrefs?.favoriteGenres ?? []}
                isLoading={recommendations.loading && !recommendations.profile}
                error={recommendations.error}
                errorStatus={recommendations.errorStatus}
                onRetry={() => void recommendations.refresh()}
                onBackToHome={() => navigateTo('home')}
                onToggleFavoriteGenre={handleToggleFavoriteGenre}
                onToggleFavoriteMovie={handleToggleFavoriteMovie}
                onRemoveMovieExclusion={handleRemoveMovieExclusion}
                onOpenDetails={handleOpenDetails}
                onPlay={(item) => handleOpenDetails(item)}
                onToggleWatchlist={handleToggleWatchlist}
                onClearHistory={handleClearHistory}
                onOpenHistoryPage={() => navigateTo('history')}
                onOpenSettings={() => navigateTo('settings')}
                onOpenAuth={(mode) => setAuthModalMode(mode)}
                onSignOut={handleSignOut}
                onMarkNotificationRead={handleMarkNotificationRead}
                onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
                onClearAllNotifications={handleClearAllNotifications}
                onToggleLanguage={(lang) => handleUpdatePreferences({ language: lang })}
                onUpdateAccount={handleUpdateAccount}
                onShowToast={showToast}
                onNavigateToMembership={() => navigateTo('membership')}
                onOpenProfiles={() => setShowProfileSelector(true)}
                profiles={profiles}
                activeProfileId={activeProfileId}
                limitSnapshot={limitSnapshot}
                onSelectProfile={(id, pin) => selectProfile(id, pin)}
                onOpenCreateProfile={() => {
                  const check = canCreateProfile();
                  if (!check.allowed && check.snapshot.shouldPromptUpgrade) {
                    setUpgradeDialogOpen(true);
                    return;
                  }
                  if (!check.allowed) {
                    const msg = check.message;
                    if (msg) {
                      showToast(
                        preferences.language === 'fa'
                          ? msg.fa
                          : preferences.language === 'ar'
                          ? msg.ar
                          : msg.en
                      );
                    }
                    return;
                  }
                  clearProfileError();
                  setEditingProfileTarget('create');
                }}
                onLimitReached={(snap) => {
                  if (snap.shouldPromptUpgrade) {
                    setUpgradeDialogOpen(true);
                  } else {
                    showToast(
                      preferences.language === 'fa'
                        ? 'به حداکثر ۱۰ پروفایل مجاز در پلن Premium رسیده‌اید.'
                        : preferences.language === 'ar'
                        ? 'وصلت إلى الحد الأقصى للملفات الشخصية (10/10) في خطة Premium.'
                        : 'You have reached the maximum of 10 profiles on the Premium plan.'
                    );
                  }
                }}
                onOpenEditProfile={(p) => {
                  clearProfileError();
                  setEditingProfileTarget(p);
                }}
              />
            )}

            {activeScreen === 'settings' && (
              <SettingsScreen
                preferences={preferences}
                themePreference={themePreference}
                resolvedTheme={resolvedTheme}
                ratingSystem={ratingSystem}
                onChangeThemePreference={handleChangeThemePreference}
                onChangeRatingSystem={handleChangeRatingSystem}
                onUpdatePreferences={handleUpdatePreferences}
                onReplaySplash={() => setShowSplash(true)}
                onClearHistory={handleClearHistory}
                onOpenReleaseCalendar={() => navigateTo('release-calendar')}
                onBack={() => navigateTo('profile', 'back')}
              />
            )}

            {activeScreen === 'downloads' && (
              <DownloadsPage
                language={preferences.language}
                isOffline={offlineStatus.isOffline}
                canInstallPwa={offlineStatus.canInstallPwa}
                onInstallPwa={offlineStatus.promptInstall}
                activeDownloads={downloads.activeDownloads}
                completedDownloads={downloads.completedDownloads}
                failedDownloads={downloads.failedDownloads}
                metricsMap={downloads.metricsMap}
                storageSummary={downloads.storageSummary}
                devices={downloads.devices}
                currentDeviceId={downloads.currentDeviceId}
                onPause={downloads.pauseDownload}
                onResume={downloads.resumeDownload}
                onCancel={downloads.cancelDownload}
                onRetry={downloads.retryDownload}
                onDelete={downloads.deleteDownload}
                onDeleteMany={downloads.deleteMultipleDownloads}
                onDeleteAll={downloads.deleteAllDownloads}
                onRevokeDevice={downloads.revokeDevice}
                onPlayOffline={(rec) => void handlePlayOffline(rec)}
                onOpenDetails={(mediaId) => {
                  const found = CATALOG.find((m) => m.id === mediaId);
                  if (found) handleOpenDetails(found);
                }}
                onExploreCatalog={() => navigateTo('home')}
              />
            )}

            {activeScreen === 'watch-party' && (
              <WatchPartyPage
                language={preferences.language}
                preferences={preferences}
                onExploreCatalog={() => navigateTo('home')}
              />
            )}
        </CinematicPageTransition>
        </div>
        </FenzoRouteErrorBoundary>
      </main>

      <SoundtrackPlayer
        currentAlbum={currentSoundtrackAlbum}
        currentTrack={currentSoundtrackTrack}
        isPlaying={isSoundtrackPlaying}
        language={preferences.language}
        onTogglePlay={() => setIsSoundtrackPlaying((prev) => !prev)}
        onNextTrack={() => {
          if (!currentSoundtrackAlbum || !currentSoundtrackTrack) return;
          const tracks = currentSoundtrackAlbum.tracks;
          const idx = tracks.findIndex((t) => t.id === currentSoundtrackTrack.id);
          if (idx >= 0 && idx < tracks.length - 1) {
            setCurrentSoundtrackTrack(tracks[idx + 1]);
            setIsSoundtrackPlaying(true);
          }
        }}
        onPrevTrack={() => {
          if (!currentSoundtrackAlbum || !currentSoundtrackTrack) return;
          const tracks = currentSoundtrackAlbum.tracks;
          const idx = tracks.findIndex((t) => t.id === currentSoundtrackTrack.id);
          if (idx > 0) {
            setCurrentSoundtrackTrack(tracks[idx - 1]);
            setIsSoundtrackPlaying(true);
          }
        }}
        onSelectTrack={(album, track) => {
          setCurrentSoundtrackAlbum(album);
          setCurrentSoundtrackTrack(track);
          setIsSoundtrackPlaying(true);
        }}
        onClosePlayer={() => {
          setIsSoundtrackPlaying(false);
          setCurrentSoundtrackTrack(null);
        }}
        onOpenAlbum={(album) => {
          setCurrentSoundtrackAlbum(album);
          setActiveScreen('soundtrack-detail');
        }}
      />

      {/* SECTION 16 — COMPACT FOOTER BAR (hidden on full-screen vertical clips feed) */}
      {activeScreen !== 'clips' && (
        <footer className="border-t border-[#111412]/10 dark:border-[#9D9FA8]/25 bg-white/90 dark:bg-[#101114]/82 backdrop-blur-md pb-[calc(6rem+env(safe-area-inset-bottom))] md:pb-0">
          <div className="fenzo-shell py-6">
            <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-[#555E58] dark:text-[#9D9FA8]">
              <div className="flex items-center gap-3">
                <FenzoWordmark variant="mark" size="sm" />
                <span aria-hidden="true" className="text-[#9D9FA8]/50">·</span>
                <p>{footerCopy.copyright}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-[#555E58] dark:text-[#9D9FA8]">
                <MagneticButton
                  type="button"
                  variant="custom"
                  magneticStrength="subtle"
                  maxOffset={3}
                  onClick={handleOpenCastExplorer}
                  className="fenzo-btn fenzo-btn-ghost min-h-[30px] px-2 py-1 text-xs font-semibold hover:text-[#2D6200] dark:hover:text-[#70E000]"
                >
                  {CAST_EXPLORER_COPY[preferences.language].backToCastExplorer}
                </MagneticButton>
                <span aria-hidden="true">·</span>
                <MagneticButton
                  type="button"
                  variant="custom"
                  magneticStrength="subtle"
                  maxOffset={3}
                  onClick={() => setLegalModalTopic('terms')}
                  className="fenzo-btn fenzo-btn-ghost min-h-[30px] px-2 py-1 text-xs"
                >
                  {footerCopy.terms}
                </MagneticButton>
                <span aria-hidden="true">·</span>
                <MagneticButton
                  type="button"
                  variant="custom"
                  magneticStrength="subtle"
                  maxOffset={3}
                  onClick={() => setLegalModalTopic('privacy')}
                  className="fenzo-btn fenzo-btn-ghost min-h-[30px] px-2 py-1 text-xs"
                >
                  {footerCopy.privacy}
                </MagneticButton>
                <span aria-hidden="true">·</span>
                <MagneticButton
                  type="button"
                  variant="custom"
                  magneticStrength="subtle"
                  maxOffset={3}
                  onClick={() => setAuthModalMode('signin')}
                  className="fenzo-btn fenzo-btn-ghost min-h-[30px] px-2 py-1 text-xs"
                >
                  {account.isSignedIn
                    ? UI_COPY[preferences.language].auth.switchAccount
                    : UI_COPY[preferences.language].auth.signInButton}
                </MagneticButton>
                <span aria-hidden="true">·</span>
                <MagneticButton
                  type="button"
                  variant="custom"
                  magneticStrength="subtle"
                  maxOffset={3}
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
                  className="fenzo-btn fenzo-btn-chip min-h-[30px] px-2.5 py-1 text-xs"
                >
                  {preferences.language === 'en'
                    ? 'العربية'
                    : preferences.language === 'ar'
                    ? 'فارسی'
                    : 'English'}
                </MagneticButton>
              </div>
            </div>
          </div>
        </footer>
      )}

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fenzo-glass fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom))] md:bottom-6 end-4 sm:end-6 z-50 rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold text-[#141815] dark:text-[#F5F5F7] shadow-[0_14px_34px_-10px_rgba(17,20,18,0.18)] dark:shadow-2xl ring-1 ring-[#111412]/10 dark:ring-[#9D9FA8]/55"
        >
          {toastMessage}
        </div>
      )}

      {infoModalTopic && (
        <div
          role="dialog"
          aria-modal="true"
          className="fenzo-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={() => setInfoModalTopic(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="fenzo-modal-panel relative w-full max-w-md rounded-3xl p-6 sm:p-7"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#9D9FA8]/70 to-transparent"
            />
            <div className="flex items-center justify-between gap-4">
              <FenzoWordmark variant="mark" size="sm" />
              <MagneticButton
                type="button"
                variant="custom"
                magneticStrength="subtle"
                onClick={() => setInfoModalTopic(null)}
                aria-label={UI_COPY[preferences.language].player.close}
                className="fenzo-btn fenzo-btn-icon h-9 w-9"
              >
                <AppIcon name="ui.close" size="xs" />
              </MagneticButton>
            </div>
            <h2 className="mt-5 text-lg sm:text-xl font-bold text-[#141815] dark:text-[#F5F5F7]">
              {footerCopy.supportModalDesc[infoModalTopic].title}
            </h2>
            <p className="mt-2.5 text-sm text-[#555E58] dark:text-[#9D9FA8] leading-relaxed">
              {footerCopy.supportModalDesc[infoModalTopic].body}
            </p>
            <div className="mt-6 flex justify-end">
              <MagneticButton
                type="button"
                variant="custom"
                magneticStrength="strong"
                onClick={() => setInfoModalTopic(null)}
                className="fenzo-btn fenzo-btn-primary min-h-[42px] px-5 py-2 text-xs sm:text-sm"
              >
                {UI_COPY[preferences.language].player.close}
              </MagneticButton>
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
          onChangeLanguage={(lang) => handleUpdatePreferences({ language: lang })}
          onSubmitAccount={handleSubmitAccount}
        />
      )}

      <TermsReminderBanner
        visible={showTermsReminder}
        language={preferences.language}
        durationMs={10_000}
        onDismiss={() => setShowTermsReminder(false)}
        onOpenLegal={(topic) => setLegalModalTopic(topic)}
      />

      <LegalDocumentModal
        topic={legalModalTopic}
        language={preferences.language}
        onClose={() => setLegalModalTopic(null)}
        onSwitchTopic={(next) => setLegalModalTopic(next)}
      />

      {pendingWarningSession && (
        <ContentWarningModal
          media={pendingWarningSession.media}
          language={preferences.language}
          ratingSystem={ratingSystem}
          onCancel={() => setPendingWarningSession(null)}
          onConfirm={(dontAskAgain) => {
            const session = pendingWarningSession;
            if (dontAskAgain) {
              contentRatingService.acknowledgeMediaWarning(session.media.id);
            }
            setPendingWarningSession(null);
            commitAndOpenPlayer(session);
          }}
        />
      )}

      {playerSession && (
        <VideoPlayerModal
          session={playerSession}
          language={preferences.language}
          preferences={preferences}
          onClose={handleClosePlayer}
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
                    offlineBundle: undefined,
                  }
                : null
            )
          }
        />
      )}

      {(showProfileSelector || activeScreen === 'profiles') && (
        <ProfileSelectorScreen
          profiles={profiles}
          activeProfileId={activeProfileId}
          language={preferences.language}
          limitSnapshot={limitSnapshot}
          error={profileError}
          onBackToHome={() => {
            setShowProfileSelector(false);
            navigateTo('home');
          }}
          onSelectProfile={(id, pin) => {
            const ok = selectProfile(id, pin);
            if (ok) {
              setShowProfileSelector(false);
              if (activeScreen === 'profiles') {
                navigateTo('profile');
              }
            }
            return ok;
          }}
          onOpenManageProfiles={() => {
            setShowProfileSelector(false);
            if (activeScreen === 'profiles') navigateTo('profile');
            setManageProfilesOpen(true);
          }}
          onOpenCreateProfile={() => {
            const check = canCreateProfile();
            if (!check.allowed && check.snapshot.shouldPromptUpgrade) {
              setShowProfileSelector(false);
              if (activeScreen === 'profiles') navigateTo('profile');
              setUpgradeDialogOpen(true);
              return;
            }
            if (!check.allowed) {
              const msg = check.message;
              if (msg) {
                showToast(
                  preferences.language === 'fa'
                    ? msg.fa
                    : preferences.language === 'ar'
                    ? msg.ar
                    : msg.en
                );
              }
              return;
            }
            clearProfileError();
            setShowProfileSelector(false);
            if (activeScreen === 'profiles') navigateTo('profile');
            setEditingProfileTarget('create');
          }}
          onLimitReached={(snap) => {
            if (snap.shouldPromptUpgrade) {
              setShowProfileSelector(false);
              if (activeScreen === 'profiles') navigateTo('profile');
              setUpgradeDialogOpen(true);
            } else {
              showToast(
                preferences.language === 'fa'
                  ? 'به حداکثر ۱۰ پروفایل مجاز در پلن Premium رسیده‌اید.'
                  : preferences.language === 'ar'
                  ? 'وصلت إلى الحد الأقصى للملفات الشخصية (10/10) في خطة Premium.'
                  : 'You have reached the maximum of 10 profiles on the Premium plan.'
              );
            }
          }}
          onOpenEditProfile={(p) => {
            clearProfileError();
            setShowProfileSelector(false);
            if (activeScreen === 'profiles') navigateTo('profile');
            setEditingProfileTarget(p);
          }}
          onClose={() => {
            clearProfileError();
            setShowProfileSelector(false);
            if (activeScreen === 'profiles') navigateTo('home', 'back');
          }}
        />
      )}

      {manageProfilesOpen && (
        <ManageProfilesModal
          profiles={profiles}
          language={preferences.language}
          limitSnapshot={limitSnapshot}
          onClose={() => setManageProfilesOpen(false)}
          onOpenCreate={() => {
            const check = canCreateProfile();
            if (!check.allowed && check.snapshot.shouldPromptUpgrade) {
              setUpgradeDialogOpen(true);
              return;
            }
            if (!check.allowed) {
              const msg = check.message;
              if (msg) {
                showToast(
                  preferences.language === 'fa'
                    ? msg.fa
                    : preferences.language === 'ar'
                    ? msg.ar
                    : msg.en
                );
              }
              return;
            }
            clearProfileError();
            setEditingProfileTarget('create');
          }}
          onLimitReached={(snap) => {
            if (snap.shouldPromptUpgrade) {
              setUpgradeDialogOpen(true);
            } else {
              showToast(
                preferences.language === 'fa'
                  ? 'به حداکثر ۱۰ پروفایل مجاز در پلن Premium رسیده‌اید.'
                  : preferences.language === 'ar'
                  ? 'وصلت إلى الحد الأقصى للملفات الشخصية (10/10) في خطة Premium.'
                  : 'You have reached the maximum of 10 profiles on the Premium plan.'
              );
            }
          }}
          onOpenEdit={(p) => {
            clearProfileError();
            setEditingProfileTarget(p);
          }}
          onDeleteProfile={(profileId) => {
            const ok = deleteProfile(profileId);
            if (!ok) {
              showToast(
                preferences.language === 'fa'
                  ? 'پروفایل مالک اصلی حساب قابل حذف نیست.'
                  : preferences.language === 'ar'
                  ? 'لا يمكن حذف الملف الشخصي الأساسي لمالك الحساب.'
                  : 'The primary account-owner profile cannot be deleted.'
              );
            } else {
              showToast(
                preferences.language === 'fa'
                  ? 'پروفایل حذف شد و ظرفیت به‌روزرسانی شد'
                  : preferences.language === 'ar'
                  ? 'تم حذف الملف الشخصي وتحديث السعة المتاحة'
                  : 'Profile deleted and capacity updated'
              );
            }
            return ok;
          }}
          onSetDefault={setDefaultProfile}
        />
      )}

      {editingProfileTarget !== null && (
        <ProfileEditModal
          language={preferences.language}
          editingProfile={typeof editingProfileTarget === 'object' ? editingProfileTarget : null}
          onClose={() => {
            clearProfileError();
            setEditingProfileTarget(null);
          }}
          onValidateName={(candidate) => {
            if (editingProfileTarget === 'create') {
              const check = canCreateProfile(candidate);
              if (!check.allowed) {
                const msg = check.message;
                if (!msg) return null;
                return preferences.language === 'fa'
                  ? msg.fa
                  : preferences.language === 'ar'
                  ? msg.ar
                  : msg.en;
              }
              return null;
            }
            const normalized = candidate.trim().toLowerCase();
            const isDuplicate = profiles.some(
              (p) =>
                p.id !== editingProfileTarget.id &&
                p.name.trim().toLowerCase() === normalized
            );
            if (isDuplicate) {
              return preferences.language === 'fa'
                ? 'پروفایلی با این نام قبلاً وجود دارد.'
                : preferences.language === 'ar'
                ? 'يوجد ملف شخصي بهذا الاسم بالفعل.'
                : 'A profile with this name already exists.';
            }
            return null;
          }}
          onSave={(input) => {
            try {
              if (editingProfileTarget === 'create') {
                createProfile(input);
                showToast(
                  preferences.language === 'fa'
                    ? 'پروفایل جدید ساخته شد'
                    : preferences.language === 'ar'
                    ? 'تم إنشاء الملف الشخصي بنجاح'
                    : 'Profile created successfully'
                );
              } else if (editingProfileTarget) {
                updateProfile({ id: editingProfileTarget.id, ...input });
                showToast(
                  preferences.language === 'fa'
                    ? 'پروفایل به‌روزرسانی شد'
                    : preferences.language === 'ar'
                    ? 'تم تحديث الملف الشخصي بنجاح'
                    : 'Profile updated successfully'
                );
              }
              return true;
            } catch (err) {
              if (err instanceof ProfileLimitError) {
                showToast(
                  preferences.language === 'fa'
                    ? err.localizedMessage.fa
                    : preferences.language === 'ar'
                    ? err.localizedMessage.ar
                    : err.localizedMessage.en
                );
                if (err.code === 'limit_reached' && limitSnapshot.isFreePlan) {
                  setEditingProfileTarget(null);
                  setUpgradeDialogOpen(true);
                }
                return false;
              }
              throw err;
            }
          }}
        />
      )}

      <ProfileUpgradeDialog
        open={upgradeDialogOpen}
        snapshot={limitSnapshot}
        language={preferences.language}
        onClose={() => setUpgradeDialogOpen(false)}
        onUpgrade={() => {
          setUpgradeDialogOpen(false);
          navigateTo('subscription');
        }}
        onManageProfiles={() => {
          setUpgradeDialogOpen(false);
          setManageProfilesOpen(true);
        }}
      />

      <FenzoConnectionStatus
        language={preferences.language}
        visible={
          network.isChecking ||
          network.justRestored ||
          (network.isOffline &&
            (activeScreen === 'downloads' || Boolean(playerSession?.offlineBundle)))
        }
        onReconnect={network.checkConnection}
      />

      <WatchPartyEntryModal language={preferences.language} />
      </div>
      </div>
    </WatchPartyProvider>
  );
}

export default function App() {
  return (
    <NetworkStatusProvider>
      <FenzoAppShell />
    </NetworkStatusProvider>
  );
}
