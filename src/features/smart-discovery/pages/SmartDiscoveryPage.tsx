import React, { useEffect, useState } from 'react';
import { CarouselRowSkeleton, HeroSkeleton, useDelayedLoading } from '../../../components/Skeleton';
import { Language, MediaItem, tText, UserAccount, WatchProgress } from '../../../types/streaming';
import { GENRE_LABELS } from '../../../i18n/translations';
import { DISCOVERY_COPY } from '../data/copy';
import { useSmartDiscovery } from '../hooks/useSmartDiscovery';
import { ActivityActionType, ScoredRecommendation } from '../types';
import { MoodDiscoverySection } from '../components/MoodDiscoverySection';
import { RecommendationSectionRow } from '../components/RecommendationSectionRow';
import { SimilarMoviesDrawer } from '../components/SimilarMoviesDrawer';
import { SmartDiscoveryHero } from '../components/SmartDiscoveryHero';
import { TasteOnboardingModal } from '../components/TasteOnboardingModal';
import { TasteProfilePanel } from '../components/TasteProfilePanel';
import { isMediaRestrictedForMinor } from '../../auth/utils/ageRestriction';

interface SmartDiscoveryPageProps {
  language: Language;
  account: UserAccount;
  watchlist: string[];
  progressMap: Record<string, WatchProgress>;
  restrictAdultContent?: boolean;
  onOpenDetails: (item: MediaItem) => void;
  onPlay: (item: MediaItem) => void;
  onToggleWatchlist: (id: string) => void;
  onShowToast: (msg: string) => void;
  onRecordGlobalActivity?: (movieId: string, actionType: ActivityActionType) => void;
}

export const SmartDiscoveryPage: React.FC<SmartDiscoveryPageProps> = ({
  language,
  account,
  watchlist,
  progressMap,
  restrictAdultContent = false,
  onOpenDetails,
  onPlay,
  onToggleWatchlist,
  onShowToast,
  onRecordGlobalActivity,
}) => {
  const defaultAccountUserId = account.isSignedIn
    ? account.email || 'active-member'
    : 'guest-viewer';

  const [activeProfileUserId, setActiveProfileUserId] = useState<string>(defaultAccountUserId);
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [similarAnchor, setSimilarAnchor] = useState<MediaItem | null>(null);
  const [similarItems, setSimilarItems] = useState<ScoredRecommendation[]>([]);

  useEffect(() => {
    setActiveProfileUserId(defaultAccountUserId);
  }, [defaultAccountUserId]);

  const isDefaultActiveUser = activeProfileUserId === defaultAccountUserId;

  const {
    movies,
    preferences,
    profile,
    sections,
    selectedMood,
    moodFilter,
    moodResults,
    loading,
    error,
    setMoodFilter,
    selectMood,
    recordActivity,
    saveOnboarding,
    skipOnboarding,
    resetUserData,
    getSimilarForMovie,
    refreshRecommendations,
  } = useSmartDiscovery({
    userId: activeProfileUserId,
    watchlistIds: watchlist,
    progressMap,
    isDefaultActiveUser,
  });

  // Automatically surface onboarding once when a fresh demo user has insufficient activity and hasn't skipped
  useEffect(() => {
    if (
      !loading &&
      profile &&
      !profile.hasSufficientActivity &&
      !preferences.onboardingCompleted &&
      !preferences.onboardingSkipped
    ) {
      setOnboardingOpen(true);
    }
  }, [loading, profile, preferences.onboardingCompleted, preferences.onboardingSkipped]);

  const showDiscoverySkeleton = useDelayedLoading(loading && !profile, 100);
  const copy = DISCOVERY_COPY[language];

  const handleFeedback = async (
    movieId: string,
    actionType: 'rated_positive' | 'rated_negative' | 'completed' | 'not_interested'
  ) => {
    await recordActivity(movieId, actionType, { source: 'smart_discovery' });
    if (isDefaultActiveUser && onRecordGlobalActivity) {
      onRecordGlobalActivity(movieId, actionType);
    }
    const toastMap = {
      rated_positive: copy.card.feedbackToastLiked,
      rated_negative: copy.card.feedbackToastDisliked,
      completed: copy.card.feedbackToastWatched,
      not_interested: copy.card.feedbackToastNotInterested,
    };
    onShowToast(toastMap[actionType]);
  };

  const handleWatchlistAction = async (id: string) => {
    const alreadySaved = watchlist.includes(id);
    onToggleWatchlist(id);
    if (!isDefaultActiveUser) {
      await recordActivity(id, alreadySaved ? 'watchlist_removed' : 'watchlist_added', {
        source: 'smart_discovery',
      });
    } else {
      await refreshRecommendations();
    }
  };

  const handleShowSimilar = async (item: MediaItem) => {
    setSimilarAnchor(item);
    const matches = await getSimilarForMovie(item.id);
    setSimilarItems(
      restrictAdultContent
        ? matches.filter((entry) => !isMediaRestrictedForMinor(entry.movie))
        : matches
    );
    await recordActivity(item.id, 'details_opened', { source: 'similar_drawer' });
  };

  const handleOpenDetails = async (item: MediaItem) => {
    if (!isDefaultActiveUser) {
      await recordActivity(item.id, 'details_opened', { source: 'smart_discovery' });
    }
    onOpenDetails(item);
  };

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (loading && !profile) {
    if (!showDiscoverySkeleton) {
      return <div aria-busy="true" className="min-h-screen bg-[#F5F5F7] dark:bg-[#17191D]" />;
    }
    return (
      <div
        role="status"
        aria-busy="true"
        aria-live="polite"
        aria-label="Loading smart discovery"
        className="min-h-screen bg-[#F5F5F7] dark:bg-transparent pb-24"
      >
        <HeroSkeleton />
        <div className="pt-10 space-y-10">
          <CarouselRowSkeleton count={6} variant="compact" showSubtitle />
          <CarouselRowSkeleton count={6} variant="compact" showSubtitle />
        </div>
      </div>
    );
  }

  if (error || !profile || !sections) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="fenzo-surface rounded-3xl p-8">
          <p className="text-sm text-[#191A1F]/80 dark:text-[#9D9FA8]">
            {error || 'Unable to load Smart Discovery recommendations.'}
          </p>
          <button
            type="button"
            onClick={() => void refreshRecommendations()}
            className="fenzo-btn fenzo-btn-primary mt-5 min-h-[44px] px-6 py-2 text-xs"
          >
            {language === 'fa' ? 'تلاش مجدد' : language === 'ar' ? 'إعادة المحاولة' : 'Retry'}
          </button>
        </div>
      </div>
    );
  }

  const favoriteGenresLabel = sections.favoriteGenres.genres
    .map((g) => GENRE_LABELS[g][language])
    .join(' · ');

  const becauseTitle = sections.becauseYouWatched.anchorMovie
    ? `${copy.sections.becauseWatchedTitle} · ${tText(
        sections.becauseYouWatched.anchorMovie.title,
        language
      )}`
    : copy.sections.becauseWatchedTitle;

  const becauseSubtitle = sections.becauseYouWatched.anchorMovie
    ? `${copy.sections.becauseWatchedSubtitle} ${tText(
        sections.becauseYouWatched.anchorMovie.title,
        language
      )}.`
    : copy.sections.becauseWatchedSubtitle;

  const safeFilter = <T extends { movie: MediaItem }>(items: T[]): T[] =>
    restrictAdultContent ? items.filter((entry) => !isMediaRestrictedForMinor(entry.movie)) : items;

  const safePickedForYou = safeFilter(sections.pickedForYou);
  const safeBecauseItems = safeFilter(sections.becauseYouWatched.items);
  const safeHiddenGems = safeFilter(sections.hiddenGems);
  const safeMoodResults = safeFilter(moodResults);
  const safeFavoriteGenreItems = safeFilter(sections.favoriteGenres.items);
  const safeTrendingForYou = safeFilter(sections.trendingForYou);
  const safeNewForYourTaste = safeFilter(sections.newForYourTaste);
  const safeDiscoverDifferent = safeFilter(sections.discoverSomethingDifferent);

  return (
    <div className="bg-[#F5F5F7] dark:bg-transparent pb-24 md:pb-16">
      <SmartDiscoveryHero
        language={language}
        account={account}
        signalCount={profile.signalCount}
        onExplorePicks={() => scrollTo('picked-for-you-section')}
        onOpenMoods={() => scrollTo('fenzo-mood-discovery')}
        onOpenTasteSetup={() => setOnboardingOpen(true)}
      />

      <TasteProfilePanel
        language={language}
        profile={profile}
        activeUserId={activeProfileUserId}
        defaultUserId={defaultAccountUserId}
        onSelectDemoUser={(id) => setActiveProfileUserId(id)}
        onOpenOnboarding={() => setOnboardingOpen(true)}
        onResetProfile={() => void resetUserData()}
      />

      <div className="space-y-12 sm:space-y-14 pt-12 sm:pt-14">
        {/* A. PICKED FOR YOU */}
        <RecommendationSectionRow
          id="picked-for-you-section"
          title={copy.sections.pickedForYouTitle}
          subtitle={copy.sections.pickedForYouSubtitle}
          language={language}
          items={safePickedForYou}
          watchlist={watchlist}
          profile={profile}
          onOpenDetails={(item) => void handleOpenDetails(item)}
          onPlay={onPlay}
          onToggleWatchlist={(id) => void handleWatchlistAction(id)}
          onLike={(id) => void handleFeedback(id, 'rated_positive')}
          onDislike={(id) => void handleFeedback(id, 'rated_negative')}
          onMarkWatched={(id) => void handleFeedback(id, 'completed')}
          onNotInterested={(id) => void handleFeedback(id, 'not_interested')}
          onShowSimilar={(item) => void handleShowSimilar(item)}
        />

        {/* B. BECAUSE YOU WATCHED */}
        <RecommendationSectionRow
          title={becauseTitle}
          subtitle={becauseSubtitle}
          language={language}
          items={safeBecauseItems}
          watchlist={watchlist}
          profile={profile}
          onOpenDetails={(item) => void handleOpenDetails(item)}
          onPlay={onPlay}
          onToggleWatchlist={(id) => void handleWatchlistAction(id)}
          onLike={(id) => void handleFeedback(id, 'rated_positive')}
          onDislike={(id) => void handleFeedback(id, 'rated_negative')}
          onMarkWatched={(id) => void handleFeedback(id, 'completed')}
          onNotInterested={(id) => void handleFeedback(id, 'not_interested')}
          onShowSimilar={(item) => void handleShowSimilar(item)}
        />

        {/* C. HIDDEN GEMS */}
        <RecommendationSectionRow
          title={copy.sections.hiddenGemsTitle}
          subtitle={copy.sections.hiddenGemsSubtitle}
          language={language}
          items={safeHiddenGems}
          watchlist={watchlist}
          profile={profile}
          onOpenDetails={(item) => void handleOpenDetails(item)}
          onPlay={onPlay}
          onToggleWatchlist={(id) => void handleWatchlistAction(id)}
          onLike={(id) => void handleFeedback(id, 'rated_positive')}
          onDislike={(id) => void handleFeedback(id, 'rated_negative')}
          onMarkWatched={(id) => void handleFeedback(id, 'completed')}
          onNotInterested={(id) => void handleFeedback(id, 'not_interested')}
          onShowSimilar={(item) => void handleShowSimilar(item)}
        />

        {/* Interactive Mood Discovery */}
        <MoodDiscoverySection
          language={language}
          selectedMood={selectedMood}
          moodFilter={moodFilter}
          results={safeMoodResults}
          watchlist={watchlist}
          profile={profile}
          onSelectMood={selectMood}
          onChangeFilter={setMoodFilter}
          onOpenDetails={(item) => void handleOpenDetails(item)}
          onPlay={onPlay}
          onToggleWatchlist={(id) => void handleWatchlistAction(id)}
          onLike={(id) => void handleFeedback(id, 'rated_positive')}
          onDislike={(id) => void handleFeedback(id, 'rated_negative')}
          onMarkWatched={(id) => void handleFeedback(id, 'completed')}
          onNotInterested={(id) => void handleFeedback(id, 'not_interested')}
          onShowSimilar={(item) => void handleShowSimilar(item)}
        />

        {/* D. YOUR FAVORITE GENRES */}
        <RecommendationSectionRow
          title={
            favoriteGenresLabel
              ? `${copy.sections.favoriteGenresTitle} · ${favoriteGenresLabel}`
              : copy.sections.favoriteGenresTitle
          }
          subtitle={copy.sections.favoriteGenresSubtitle}
          language={language}
          items={safeFavoriteGenreItems}
          watchlist={watchlist}
          profile={profile}
          onOpenDetails={(item) => void handleOpenDetails(item)}
          onPlay={onPlay}
          onToggleWatchlist={(id) => void handleWatchlistAction(id)}
          onLike={(id) => void handleFeedback(id, 'rated_positive')}
          onDislike={(id) => void handleFeedback(id, 'rated_negative')}
          onMarkWatched={(id) => void handleFeedback(id, 'completed')}
          onNotInterested={(id) => void handleFeedback(id, 'not_interested')}
          onShowSimilar={(item) => void handleShowSimilar(item)}
        />

        {/* E. TRENDING FOR YOU */}
        <RecommendationSectionRow
          title={copy.sections.trendingTitle}
          subtitle={copy.sections.trendingSubtitle}
          language={language}
          items={safeTrendingForYou}
          watchlist={watchlist}
          profile={profile}
          onOpenDetails={(item) => void handleOpenDetails(item)}
          onPlay={onPlay}
          onToggleWatchlist={(id) => void handleWatchlistAction(id)}
          onLike={(id) => void handleFeedback(id, 'rated_positive')}
          onDislike={(id) => void handleFeedback(id, 'rated_negative')}
          onMarkWatched={(id) => void handleFeedback(id, 'completed')}
          onNotInterested={(id) => void handleFeedback(id, 'not_interested')}
          onShowSimilar={(item) => void handleShowSimilar(item)}
        />

        {/* F. NEW FOR YOUR TASTE */}
        <RecommendationSectionRow
          title={copy.sections.newForTasteTitle}
          subtitle={copy.sections.newForTasteSubtitle}
          language={language}
          items={safeNewForYourTaste}
          watchlist={watchlist}
          profile={profile}
          onOpenDetails={(item) => void handleOpenDetails(item)}
          onPlay={onPlay}
          onToggleWatchlist={(id) => void handleWatchlistAction(id)}
          onLike={(id) => void handleFeedback(id, 'rated_positive')}
          onDislike={(id) => void handleFeedback(id, 'rated_negative')}
          onMarkWatched={(id) => void handleFeedback(id, 'completed')}
          onNotInterested={(id) => void handleFeedback(id, 'not_interested')}
          onShowSimilar={(item) => void handleShowSimilar(item)}
        />

        {/* G. DISCOVER SOMETHING DIFFERENT */}
        <RecommendationSectionRow
          title={copy.sections.differentTitle}
          subtitle={copy.sections.differentSubtitle}
          language={language}
          items={safeDiscoverDifferent}
          watchlist={watchlist}
          profile={profile}
          onOpenDetails={(item) => void handleOpenDetails(item)}
          onPlay={onPlay}
          onToggleWatchlist={(id) => void handleWatchlistAction(id)}
          onLike={(id) => void handleFeedback(id, 'rated_positive')}
          onDislike={(id) => void handleFeedback(id, 'rated_negative')}
          onMarkWatched={(id) => void handleFeedback(id, 'completed')}
          onNotInterested={(id) => void handleFeedback(id, 'not_interested')}
          onShowSimilar={(item) => void handleShowSimilar(item)}
        />
      </div>

      <TasteOnboardingModal
        isOpen={onboardingOpen}
        language={language}
        movies={restrictAdultContent ? movies.filter((m) => !isMediaRestrictedForMinor(m)) : movies}
        initialPreferences={preferences}
        onSave={(input) => void saveOnboarding(input)}
        onSkip={() => void skipOnboarding()}
        onClose={() => setOnboardingOpen(false)}
      />

      <SimilarMoviesDrawer
        anchorMovie={similarAnchor}
        similarItems={similarItems}
        language={language}
        watchlist={watchlist}
        profile={profile}
        onClose={() => setSimilarAnchor(null)}
        onOpenDetails={(item) => void handleOpenDetails(item)}
        onPlay={onPlay}
        onToggleWatchlist={(id) => void handleWatchlistAction(id)}
        onLike={(id) => void handleFeedback(id, 'rated_positive')}
        onDislike={(id) => void handleFeedback(id, 'rated_negative')}
        onMarkWatched={(id) => void handleFeedback(id, 'completed')}
        onNotInterested={(id) => void handleFeedback(id, 'not_interested')}
        onShowSimilar={(item) => void handleShowSimilar(item)}
      />
    </div>
  );
};
