import React, { useEffect, useMemo, useState } from 'react';
import { AppIcon } from '../../../components/icons';
import { CATALOG } from '../../../data/catalog';
import { MediaImage } from '../../../components/MediaImage';
import { Language, MediaItem, tText, UserPreferences } from '../../../types/streaming';
import { WatchPartyCinemaWorkspace } from '../components/WatchPartyCinemaWorkspace';
import { WatchPartyLobby } from '../components/WatchPartyLobby';
import { useWatchParty } from '../hooks/useWatchParty';
import { HostControlMode, RoomPrivacy, WatchPartyInvitation } from '../types/watchParty';
import { getDefaultRoomName } from '../utils/roomHelpers';
import { WATCH_PARTY_COPY } from '../utils/watchPartyCopy';

interface WatchPartyPageProps {
  language: Language;
  preferences: UserPreferences;
  onExploreCatalog: () => void;
}

export const WatchPartyPage: React.FC<WatchPartyPageProps> = ({
  language,
  preferences,
  onExploreCatalog,
}) => {
  const {
    activeRoom,
    invitations,
    history,
    createRoom,
    openJoinRoomModal,
    acceptInvitation,
    declineInvitation,
    onShowToast,
  } = useWatchParty();

  const copy = WATCH_PARTY_COPY[language];
  const hubCopy = copy.hub;
  const createCopy = copy.create;
  const cinemaCopy = copy.cinema;

  const [mediaFilter, setMediaFilter] = useState<'all' | 'movie' | 'series'>('all');
  const [mediaQuery, setMediaQuery] = useState('');
  const [selectedMedia, setSelectedMedia] = useState<MediaItem>(CATALOG[0]);
  const [selectedSeasonNum, setSelectedSeasonNum] = useState<number | undefined>(
    CATALOG[0].seasons?.[0]?.seasonNumber
  );
  const [selectedEpisodeId, setSelectedEpisodeId] = useState<string | undefined>(
    CATALOG[0].seasons?.[0]?.episodes?.[0]?.id
  );
  const [roomName, setRoomName] = useState<string>(() => getDefaultRoomName(CATALOG[0], language));
  const [roomNameEdited, setRoomNameEdited] = useState(false);

  const [controlMode, setControlMode] = useState<HostControlMode>('host-only');
  const [privacy, setPrivacy] = useState<RoomPrivacy>('private');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!roomNameEdited && selectedMedia) {
      setRoomName(getDefaultRoomName(selectedMedia, language));
    }
  }, [selectedMedia, language, roomNameEdited]);

  const filteredCatalog = useMemo(() => {
    const q = mediaQuery.trim().toLowerCase();
    return CATALOG.filter((item) => {
      if (mediaFilter !== 'all' && item.type !== mediaFilter) return false;
      if (!q) return true;
      const en = item.title.en.toLowerCase();
      const fa = (item.title.fa ?? '').toLowerCase();
      const ar = (item.title.ar ?? '').toLowerCase();
      return en.includes(q) || fa.includes(q) || ar.includes(q);
    });
  }, [mediaFilter, mediaQuery]);

  // Active room renders Private Cinema Workspace (or minimal Lobby if waiting)
  if (activeRoom) {
    const media = CATALOG.find((m) => m.id === activeRoom.mediaId) ?? CATALOG[0];
    if (activeRoom.status === 'lobby' || activeRoom.status === 'countdown') {
      return <WatchPartyLobby room={activeRoom} media={media} language={language} />;
    }
    return (
      <WatchPartyCinemaWorkspace
        room={activeRoom}
        media={media}
        language={language}
        preferences={preferences}
      />
    );
  }

  const handleSelectMedia = (item: MediaItem) => {
    setSelectedMedia(item);
    setSelectedSeasonNum(item.seasons?.[0]?.seasonNumber);
    setSelectedEpisodeId(item.seasons?.[0]?.episodes?.[0]?.id);
  };

  const handleStartRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMedia || submitting) return;

    setSubmitting(true);
    try {
      await createRoom({
        name: roomName.trim() || getDefaultRoomName(selectedMedia, language),
        mediaId: selectedMedia.id,
        episodeId: selectedMedia.type === 'series' ? selectedEpisodeId : undefined,
        seasonNumber: selectedMedia.type === 'series' ? selectedSeasonNum : undefined,
        privacy,
        maxCapacity: 8,
        controlMode,
        chatEnabled: true,
        allowParticipantInvites: true,
        startImmediately: true,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleAcceptInvite = async (inv: WatchPartyInvitation) => {
    try {
      await acceptInvitation(inv.id, false);
    } catch (err) {
      const code = err instanceof Error ? err.message : 'not_found';
      onShowToast?.(
        copy.join.errors[code as keyof typeof copy.join.errors] ?? copy.join.errors.not_found
      );
    }
  };

  const pendingInvites = invitations.filter((inv) => inv.inviteStatus !== 'declined');

  return (
    <div className="min-h-[calc(100vh-64px)] bg-[#F4F6F5] dark:bg-[#080A09] text-[#141815] dark:text-[#F5F5F5] pb-28 md:pb-16">
      {/* Slim Minimal Header */}
      <header className="w-full h-14 px-4 sm:px-6 border-b border-[#111412]/10 dark:border-white/10 bg-[#F4F6F5] dark:bg-[#080A09] flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onExploreCatalog}
            aria-label={copy.common.back}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#555E58] dark:text-[#A0A4AB] hover:text-[#141815] dark:hover:text-[#F5F5F5] hover:bg-white dark:hover:bg-[#17191D] transition-colors cursor-pointer shrink-0"
          >
            <AppIcon name="ui.back" size="xs" className="rtl:rotate-180" />
          </button>
          <div className="flex items-center gap-2 min-w-0">
            <h1 className="text-sm sm:text-base font-semibold text-[#141815] dark:text-[#F5F5F5] truncate">
              {copy.common.watchTogether}
            </h1>
            <span className="hidden sm:inline text-xs text-[#555E58] dark:text-[#A0A4AB] truncate">
              · {copy.common.watchTogetherSubtitle}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => openJoinRoomModal()}
          className="inline-flex items-center gap-2 h-9 px-3.5 rounded-lg bg-white dark:bg-[#17191D] border border-[#111412]/10 dark:border-white/10 text-xs font-medium text-[#141815] dark:text-[#F5F5F5] hover:border-[#70E000]/60 hover:text-[#2D6200] dark:hover:text-[#70E000] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <AppIcon name="party.code" size={14} tone="active" />
          <span>{copy.common.joinRoom}</span>
        </button>
      </header>

      {/* Main Clean Cinema Entry Grid */}
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 py-7 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Primary: Private Screening Launcher */}
        <form
          onSubmit={(e) => void handleStartRoom(e)}
          className="lg:col-span-8 rounded-2xl bg-white dark:bg-[#17191D] border border-[#111412]/10 dark:border-white/10 overflow-hidden"
        >
          {/* Selected Movie Cinematic Preview */}
          <div className="relative h-52 sm:h-64 w-full bg-black overflow-hidden">
            <MediaImage
              src={selectedMedia.backdrop}
              alt={tText(selectedMedia.title, language)}
              loading="eager"
              className="h-full w-full object-cover opacity-80"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#17191D] via-black/45 to-transparent"
            />
            <div className="absolute inset-x-5 bottom-4 flex items-end justify-between gap-4">
              <div className="min-w-0 space-y-1">
                <p className="text-xs text-[#555E58] dark:text-[#A0A4AB]">
                  {selectedMedia.type === 'series' ? hubCopy.seriesBadge : hubCopy.movieBadge} ·{' '}
                  {selectedMedia.year}
                </p>
                <h2 className="text-xl sm:text-2xl font-bold text-[#141815] dark:text-[#F5F5F5] truncate">
                  {tText(selectedMedia.title, language)}
                </h2>
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-6 space-y-5">
            {/* Search & Filter Title Picker */}
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="relative flex-1">
                  <AppIcon
                    name="nav.search"
                    size={14}
                    className="text-[#555E58] dark:text-[#A0A4AB] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  />
                  <input
                    type="text"
                    value={mediaQuery}
                    onChange={(e) => setMediaQuery(e.target.value)}
                    placeholder={hubCopy.searchMediaPlaceholder}
                    className="fenzo-wp-input ps-9 pe-3 py-2 text-xs"
                  />
                </div>

                <div className="inline-flex items-center gap-1 rounded-lg bg-[#ECEFED] dark:bg-[#202329] p-1 self-start sm:self-auto">
                  {(['all', 'movie', 'series'] as const).map((filterKey) => (
                    <button
                      key={filterKey}
                      type="button"
                      onClick={() => setMediaFilter(filterKey)}
                      className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                        mediaFilter === filterKey
                          ? 'bg-[#E5E9E6] dark:bg-[#24272D] text-[#2D6200] dark:text-[#70E000]'
                          : 'text-[#555E58] dark:text-[#A0A4AB] hover:text-[#141815] dark:hover:text-[#F5F5F5]'
                      }`}
                    >
                      {filterKey === 'all'
                        ? hubCopy.allMedia
                        : filterKey === 'movie'
                        ? hubCopy.moviesOnly
                        : hubCopy.seriesOnly}
                    </button>
                  ))}
                </div>
              </div>

              {/* Clean Horizontal Movie Selector */}
              <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
                {filteredCatalog.slice(0, 12).map((item) => {
                  const active = item.id === selectedMedia.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectMedia(item)}
                      className={`group w-28 sm:w-32 shrink-0 text-start rounded-xl overflow-hidden border transition-all duration-150 cursor-pointer ${
                        active
                          ? 'border-[#70E000] bg-[#ECEFED] dark:bg-[#202329]'
                          : 'border-[#111412]/10 dark:border-white/10 bg-[#ECEFED] dark:bg-[#202329] hover:border-[#111412]/25 dark:hover:border-white/25'
                      }`}
                    >
                      <div className="relative aspect-[2/3] w-full bg-black overflow-hidden">
                        <MediaImage
                          src={item.poster}
                          alt={tText(item.title, language)}
                          className="h-full w-full object-cover"
                        />
                        {active && (
                          <span className="absolute top-2 end-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#70E000] text-[#080A09]">
                            <AppIcon name="ui.check" size={12} />
                          </span>
                        )}
                      </div>
                      <p className="px-2 py-1.5 text-[11px] font-medium text-[#141815] dark:text-[#F5F5F5] truncate">
                        {tText(item.title, language)}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Room Name, Privacy & Control Mode (Single Clean Row) */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-2 border-t border-[#111412]/10 dark:border-white/10">
              <div className="sm:col-span-5">
                <label className="block text-[11px] font-medium text-[#555E58] dark:text-[#A0A4AB] mb-1.5">
                  {createCopy.roomNameLabel}
                </label>
                <input
                  type="text"
                  value={roomName}
                  onChange={(e) => {
                    setRoomNameEdited(true);
                    setRoomName(e.target.value);
                  }}
                  placeholder={createCopy.roomNamePlaceholder}
                  className="fenzo-wp-input px-3 py-2 text-xs"
                />
              </div>

              <div className="sm:col-span-3">
                <span className="block text-[11px] font-medium text-[#555E58] dark:text-[#A0A4AB] mb-1.5">
                  {createCopy.privacyLabel}
                </span>
                <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#ECEFED] dark:bg-[#202329] p-1">
                  <button
                    type="button"
                    onClick={() => setPrivacy('private')}
                    className={`flex items-center justify-center gap-1 rounded-md py-1.5 text-[11px] font-medium cursor-pointer ${
                      privacy === 'private'
                        ? 'bg-[#E5E9E6] dark:bg-[#24272D] text-[#2D6200] dark:text-[#70E000]'
                        : 'text-[#555E58] dark:text-[#A0A4AB] hover:text-[#141815] dark:hover:text-[#F5F5F5]'
                    }`}
                  >
                    <AppIcon name="party.private" size={12} />
                    <span>{cinemaCopy.privacyLabels.private}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPrivacy('public')}
                    className={`flex items-center justify-center gap-1 rounded-md py-1.5 text-[11px] font-medium cursor-pointer ${
                      privacy === 'public'
                        ? 'bg-[#E5E9E6] dark:bg-[#24272D] text-[#2D6200] dark:text-[#70E000]'
                        : 'text-[#555E58] dark:text-[#A0A4AB] hover:text-[#141815] dark:hover:text-[#F5F5F5]'
                    }`}
                  >
                    <AppIcon name="party.public" size={12} />
                    <span>{cinemaCopy.privacyLabels.public}</span>
                  </button>
                </div>
              </div>

              <div className="sm:col-span-4">
                <span className="block text-[11px] font-medium text-[#555E58] dark:text-[#A0A4AB] mb-1.5">
                  {createCopy.controlModeLabel}
                </span>
                <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#ECEFED] dark:bg-[#202329] p-1">
                  <button
                    type="button"
                    onClick={() => setControlMode('host-only')}
                    className={`flex items-center justify-center gap-1 rounded-md py-1.5 text-[11px] font-medium cursor-pointer ${
                      controlMode === 'host-only'
                        ? 'bg-[#E5E9E6] dark:bg-[#24272D] text-[#2D6200] dark:text-[#70E000]'
                        : 'text-[#555E58] dark:text-[#A0A4AB] hover:text-[#141815] dark:hover:text-[#F5F5F5]'
                    }`}
                  >
                    <AppIcon name="party.host" size={12} />
                    <span>{createCopy.hostOnlyLabel}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setControlMode('shared')}
                    className={`flex items-center justify-center gap-1 rounded-md py-1.5 text-[11px] font-medium cursor-pointer ${
                      controlMode === 'shared'
                        ? 'bg-[#E5E9E6] dark:bg-[#24272D] text-[#2D6200] dark:text-[#70E000]'
                        : 'text-[#555E58] dark:text-[#A0A4AB] hover:text-[#141815] dark:hover:text-[#F5F5F5]'
                    }`}
                  >
                    <AppIcon name="party.participants" size={12} />
                    <span>{createCopy.sharedControlsLabel}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Series Episode Selector (only when series selected) */}
            {selectedMedia.type === 'series' && selectedMedia.seasons && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  aria-label="Season"
                  value={selectedSeasonNum ?? ''}
                  onChange={(e) => {
                    const num = Number(e.target.value);
                    setSelectedSeasonNum(num);
                    const matched = selectedMedia.seasons?.find((s) => s.seasonNumber === num);
                    if (matched?.episodes[0]) setSelectedEpisodeId(matched.episodes[0].id);
                  }}
                  className="fenzo-wp-input px-3 py-2 text-xs"
                >
                  {selectedMedia.seasons.map((s) => (
                    <option key={s.seasonNumber} value={s.seasonNumber}>
                      Season {s.seasonNumber}
                    </option>
                  ))}
                </select>
                <select
                  aria-label={createCopy.episodeLabel}
                  value={selectedEpisodeId ?? ''}
                  onChange={(e) => setSelectedEpisodeId(e.target.value)}
                  className="fenzo-wp-input px-3 py-2 text-xs"
                >
                  {selectedMedia.seasons
                    .find((s) => s.seasonNumber === selectedSeasonNum)
                    ?.episodes.map((ep) => (
                      <option key={ep.id} value={ep.id}>
                        E{ep.number} · {tText(ep.title, language)}
                      </option>
                    ))}
                </select>
              </div>
            )}

            {/* Launch Cinema CTA */}
            <div className="flex justify-end pt-1">
              <button
                type="submit"
                disabled={submitting || !selectedMedia}
                className="fenzo-wp-launch-btn w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl px-6 h-11 text-sm font-semibold cursor-pointer"
              >
                <AppIcon name="media.play" size="xs" filled stateMotion="play" />
                <span>{submitting ? createCopy.creatingCta : hubCopy.launchSoloCta}</span>
              </button>
            </div>
          </div>
        </form>

        {/* Secondary: Clean Invitations & Active Rooms List */}
        <aside className="lg:col-span-4 rounded-2xl bg-white dark:bg-[#17191D] border border-[#111412]/10 dark:border-white/10 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#141815] dark:text-[#F5F5F5]">{hubCopy.invitationsTitle}</h2>
            <span className="text-xs font-mono-tabular text-[#555E58] dark:text-[#A0A4AB]">
              {pendingInvites.length}
            </span>
          </div>

          {pendingInvites.length === 0 ? (
            <div className="py-8 text-center space-y-2">
              <AppIcon name="nav.movies" size="xl" className="text-[#555E58]/50 dark:text-[#A0A4AB]/50 mx-auto" />
              <p className="text-xs text-[#555E58] dark:text-[#A0A4AB] leading-relaxed">{hubCopy.invitationsEmpty}</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {pendingInvites.map((inv) => {
                const invMedia = CATALOG.find((m) => m.id === inv.mediaId) ?? CATALOG[0];
                return (
                  <div
                    key={inv.id}
                    className="rounded-xl bg-[#ECEFED] dark:bg-[#202329] border border-[#111412]/[0.08] dark:border-white/[0.08] p-3.5 space-y-2.5"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-9 rounded-md overflow-hidden bg-black shrink-0">
                        <MediaImage
                          src={invMedia.poster}
                          alt={tText(invMedia.title, language)}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-[#141815] dark:text-[#F5F5F5] truncate">
                          {inv.roomName}
                        </p>
                        <p className="text-[11px] text-[#555E58] dark:text-[#A0A4AB] truncate">
                          {inv.hostName} · {inv.participantCount}/{inv.maxCapacity}{' '}
                          {cinemaCopy.membersLabel}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleAcceptInvite(inv)}
                        className="flex-1 h-8 rounded-lg bg-[#70E000] text-[#080A09] text-xs font-semibold hover:bg-[#7ef20c] transition-colors cursor-pointer"
                      >
                        {hubCopy.acceptAndWatch}
                      </button>
                      <button
                        type="button"
                        onClick={() => void declineInvitation(inv.id)}
                        className="h-8 px-3 rounded-lg bg-white dark:bg-[#17191D] border border-[#111412]/10 dark:border-white/10 text-xs text-[#555E58] dark:text-[#A0A4AB] hover:text-[#141815] dark:hover:text-[#F5F5F5] transition-colors cursor-pointer"
                      >
                        {hubCopy.declineInvite}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Recent Rooms (if any) */}
          {history.length > 0 && (
            <div className="pt-3 border-t border-[#111412]/10 dark:border-white/10 space-y-2">
              <p className="text-xs font-medium text-[#555E58] dark:text-[#A0A4AB]">{hubCopy.recentRoomsTitle}</p>
              <div className="space-y-1.5">
                {history.slice(0, 3).map((item) => (
                  <button
                    key={item.roomId}
                    type="button"
                    onClick={() => openJoinRoomModal(item.code)}
                    className="w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-start hover:bg-[#ECEFED] dark:hover:bg-[#202329] transition-colors cursor-pointer"
                  >
                    <span className="text-xs text-[#141815] dark:text-[#F5F5F5] truncate">{item.roomName}</span>
                    <span className="text-[11px] font-mono-tabular text-[#2D6200] dark:text-[#70E000] shrink-0">
                      {item.code}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
