import React, { useRef } from 'react';
import { BookmarkCheck, CalendarDays, Film, Tv } from 'lucide-react';
import { Language, MediaItem, tText } from '../../../types/streaming';
import { RatingSystemId } from '../../content-rating/models/contentRatingModel';
import { SeriesFollowState } from '../../notifications/models/notificationModel';
import { ReleaseRecord, ReleaseSectionTab } from '../models/releaseModel';
import { useReleaseCalendar } from '../hooks/useReleaseCalendar';
import { RELEASE_CALENDAR_COPY } from '../utils/releaseCalendarCopy';
import { CalendarHeader } from '../components/CalendarHeader/CalendarHeader';
import { CalendarNavigation } from '../components/CalendarNavigation/CalendarNavigation';
import { ReleaseFilters } from '../components/ReleaseFilters/ReleaseFilters';
import { MonthlyCalendar } from '../components/MonthlyCalendar/MonthlyCalendar';
import { WeeklyCalendar } from '../components/WeeklyCalendar/WeeklyCalendar';
import { DailyTimeline } from '../components/DailyTimeline/DailyTimeline';
import { UpcomingReleases } from '../components/UpcomingReleases/UpcomingReleases';
import { MoviePremiereTracker } from '../components/MoviePremiereTracker/MoviePremiereTracker';
import { SeriesEpisodeTracker } from '../components/SeriesEpisodeTracker/SeriesEpisodeTracker';
import { MyReleases } from '../components/MyReleases/MyReleases';
import { ReleaseDetailsModal } from '../components/ReleaseDetailsModal/ReleaseDetailsModal';

interface ReleaseCalendarPageProps {
  catalog: MediaItem[];
  language: Language;
  watchlist: string[];
  followedSeriesMap: Record<string, SeriesFollowState>;
  ratingSystem: RatingSystemId;
  onFollowSeries: (media: MediaItem) => void;
  onUnfollowSeries: (mediaId: string) => void;
  onToggleSeriesAlerts: (media: MediaItem) => void;
  onOpenDetails: (media: MediaItem) => void;
  onToggleWatchlist: (mediaId: string) => void;
  onRefreshNotifications: () => void;
  onShowToast: (message: string) => void;
}

export const ReleaseCalendarPage: React.FC<ReleaseCalendarPageProps> = ({
  catalog,
  language,
  watchlist,
  followedSeriesMap,
  ratingSystem,
  onFollowSeries,
  onUnfollowSeries,
  onToggleSeriesAlerts,
  onOpenDetails,
  onToggleWatchlist,
  onRefreshNotifications,
  onShowToast,
}) => {
  const copy = RELEASE_CALENDAR_COPY[language];
  const calendarSectionRef = useRef<HTMLDivElement | null>(null);

  const calendar = useReleaseCalendar({
    catalog,
    language,
    followedSeriesMap,
    onRefreshNotifications,
  });

  const handleToggleReminderWithToast = async (release: ReleaseRecord) => {
    const next = await calendar.toggleReminder(release);
    const updated = next.find((r) => r.releaseId === release.id);
    const title = tText(release.localizedTitle, language);
    if (updated?.enabled) {
      onShowToast(`${title} · ${copy.actions.reminderOn}`);
    } else {
      onShowToast(`${title} · ${copy.actions.reminderDisabled}`);
    }
  };

  const handleToggleFollowSeries = (media: MediaItem) => {
    const title = tText(media.title, language);
    if (followedSeriesMap[media.id]) {
      onUnfollowSeries(media.id);
      onShowToast(`${title} · ${copy.actions.followSeries}`);
    } else {
      onFollowSeries(media);
      onShowToast(`${title} · ${copy.actions.followingSeries}`);
    }
  };

  const sectionTabs: {
    id: ReleaseSectionTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'calendar', label: copy.tabs.calendar, icon: CalendarDays },
    { id: 'movies', label: copy.tabs.movies, icon: Film },
    { id: 'series', label: copy.tabs.series, icon: Tv },
    { id: 'my-releases', label: copy.tabs.myReleases, icon: BookmarkCheck },
  ];

  const selectedDayReleases =
    calendar.releasesByDateKey.get(calendar.selectedDateKey) ?? [];
  const filteredMovies = calendar.filteredReleases.filter(
    (r) => r.contentType === 'movie'
  );
  const filteredSeries = calendar.filteredReleases.filter(
    (r) => r.contentType === 'series'
  );

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-6 sm:py-8 space-y-6 pb-24 md:pb-12">
      {/* Cinematic Release Calendar Header */}
      <CalendarHeader
        language={language}
        userTimezone={calendar.userTimezone}
        featuredUpcoming={calendar.featuredUpcoming}
        reminder={
          calendar.featuredUpcoming
            ? calendar.reminderMap.get(calendar.featuredUpcoming.id)
            : undefined
        }
        onExploreCalendar={() => {
          calendar.setActiveTab('calendar');
          calendarSectionRef.current?.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
          });
        }}
        onToggleReminder={handleToggleReminderWithToast}
        onInspectRelease={(rel) => calendar.setSelectedModalRelease(rel)}
      />

      {/* Primary Section Tabs */}
      <div
        ref={calendarSectionRef}
        role="tablist"
        aria-label="Release Calendar Sections"
        className="flex flex-wrap items-center gap-2 border-b border-[#9D9FA8]/25 dark:border-[#9D9FA8]/20 pb-3"
      >
        {sectionTabs.map((tab) => {
          const Icon = tab.icon;
          const active = calendar.activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => calendar.setActiveTab(tab.id)}
              className={`fenzo-btn min-h-[42px] px-4 text-xs sm:text-sm ${
                active
                  ? 'fenzo-btn-primary'
                  : 'fenzo-btn-secondary'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Combined Filters (shown for Calendar, Movie Tracker, Series Tracker) */}
      {calendar.activeTab !== 'my-releases' && (
        <ReleaseFilters
          language={language}
          filters={calendar.filters}
          options={calendar.filterOptions}
          resultsCount={calendar.filteredReleases.length}
          onChangeFilter={calendar.updateFilter}
          onReset={calendar.resetFilters}
        />
      )}

      {/* Tab Content */}
      {calendar.activeTab === 'calendar' && (
        <div className="space-y-8">
          <CalendarNavigation
            language={language}
            viewMode={calendar.viewMode}
            currentMonthDate={calendar.currentMonthDate}
            selectedDateKey={calendar.selectedDateKey}
            onChangeViewMode={calendar.setViewMode}
            onPrevious={calendar.goToPreviousPeriod}
            onNext={calendar.goToNextPeriod}
            onToday={calendar.goToToday}
          />

          {calendar.viewMode === 'month' && (
            <div className="space-y-6">
              <MonthlyCalendar
                language={language}
                currentMonthDate={calendar.currentMonthDate}
                selectedDateKey={calendar.selectedDateKey}
                releasesByDateKey={calendar.releasesByDateKey}
                onSelectDate={calendar.selectDateAndInspect}
                onInspectRelease={(rel) => calendar.setSelectedModalRelease(rel)}
              />

              <DailyTimeline
                language={language}
                selectedDateKey={calendar.selectedDateKey}
                dayReleases={selectedDayReleases}
                reminderMap={calendar.reminderMap}
                watchlist={watchlist}
                followedSeriesMap={followedSeriesMap}
                onToggleReminder={handleToggleReminderWithToast}
                onInspectRelease={(rel) => calendar.setSelectedModalRelease(rel)}
                onOpenFullDetails={onOpenDetails}
                onToggleWatchlist={onToggleWatchlist}
                onToggleFollowSeries={handleToggleFollowSeries}
              />
            </div>
          )}

          {calendar.viewMode === 'week' && (
            <WeeklyCalendar
              language={language}
              selectedDateKey={calendar.selectedDateKey}
              releasesByDateKey={calendar.releasesByDateKey}
              onSelectDate={calendar.selectDateAndInspect}
              onInspectRelease={(rel) => calendar.setSelectedModalRelease(rel)}
            />
          )}

          {calendar.viewMode === 'day' && (
            <DailyTimeline
              language={language}
              selectedDateKey={calendar.selectedDateKey}
              dayReleases={selectedDayReleases}
              reminderMap={calendar.reminderMap}
              watchlist={watchlist}
              followedSeriesMap={followedSeriesMap}
              onToggleReminder={handleToggleReminderWithToast}
              onInspectRelease={(rel) => calendar.setSelectedModalRelease(rel)}
              onOpenFullDetails={onOpenDetails}
              onToggleWatchlist={onToggleWatchlist}
              onToggleFollowSeries={handleToggleFollowSeries}
            />
          )}

          <UpcomingReleases
            language={language}
            upcomingQueue={calendar.upcomingQueue}
            catalogArchive={calendar.catalogArchive}
            reminderMap={calendar.reminderMap}
            watchlist={watchlist}
            followedSeriesMap={followedSeriesMap}
            onToggleReminder={handleToggleReminderWithToast}
            onInspectRelease={(rel) => calendar.setSelectedModalRelease(rel)}
            onOpenFullDetails={onOpenDetails}
            onToggleWatchlist={onToggleWatchlist}
            onToggleFollowSeries={handleToggleFollowSeries}
          />
        </div>
      )}

      {calendar.activeTab === 'movies' && (
        <MoviePremiereTracker
          language={language}
          movies={filteredMovies}
          reminderMap={calendar.reminderMap}
          watchlist={watchlist}
          onToggleReminder={handleToggleReminderWithToast}
          onInspectRelease={(rel) => calendar.setSelectedModalRelease(rel)}
          onOpenFullDetails={onOpenDetails}
          onToggleWatchlist={onToggleWatchlist}
        />
      )}

      {calendar.activeTab === 'series' && (
        <SeriesEpisodeTracker
          language={language}
          seriesReleases={filteredSeries}
          catalog={catalog}
          followedSeriesMap={followedSeriesMap}
          reminderMap={calendar.reminderMap}
          onFollowSeries={(media) => {
            onFollowSeries(media);
            onShowToast(`${tText(media.title, language)} · ${copy.actions.followingSeries}`);
          }}
          onUnfollowSeries={onUnfollowSeries}
          onToggleSeriesAlerts={onToggleSeriesAlerts}
          onToggleReminder={handleToggleReminderWithToast}
          onInspectRelease={(rel) => calendar.setSelectedModalRelease(rel)}
          onOpenFullDetails={onOpenDetails}
        />
      )}

      {calendar.activeTab === 'my-releases' && (
        <MyReleases
          language={language}
          catalog={catalog}
          allReleases={calendar.allReleases}
          watchlist={watchlist}
          followedSeriesMap={followedSeriesMap}
          reminders={calendar.reminders}
          reminderMap={calendar.reminderMap}
          reminderPreferences={calendar.reminderPreferences}
          onToggleReminder={handleToggleReminderWithToast}
          onSetReminderEnabled={calendar.setReminderEnabled}
          onRemoveReminder={calendar.removeReminder}
          onUpdateReminderPreferences={calendar.updateReminderPreferences}
          onUnfollowSeries={onUnfollowSeries}
          onToggleSeriesAlerts={onToggleSeriesAlerts}
          onToggleWatchlist={onToggleWatchlist}
          onInspectRelease={(rel) => calendar.setSelectedModalRelease(rel)}
          onOpenFullDetails={onOpenDetails}
        />
      )}

      <ReleaseDetailsModal
        release={calendar.selectedModalRelease}
        language={language}
        ratingSystem={ratingSystem}
        reminder={
          calendar.selectedModalRelease
            ? calendar.reminderMap.get(calendar.selectedModalRelease.id)
            : undefined
        }
        onClose={() => calendar.setSelectedModalRelease(null)}
        onToggleReminder={handleToggleReminderWithToast}
        onOpenFullDetails={onOpenDetails}
      />
    </div>
  );
};
