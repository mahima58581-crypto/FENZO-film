import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CATALOG } from '../../../data/catalog';
import { Language, MediaItem, tText, UserPreferences } from '../../../types/streaming';
import { WatchPartyCinemaWorkspace } from '../components/WatchPartyCinemaWorkspace';
import { WatchPartyHistory } from '../components/WatchPartyHistory';
import { WatchPartyLobby } from '../components/WatchPartyLobby';
import { WatchPartyDiscovery } from '../components/hub/WatchPartyDiscovery';
import { WatchPartyHero } from '../components/hub/WatchPartyHero';
import { WatchPartyInviteSection } from '../components/hub/WatchPartyInviteSection';
import { WatchPartyRoomConfig } from '../components/hub/WatchPartyRoomConfig';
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
    viewer,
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

  const builderRef = useRef<HTMLFormElement | null>(null);
  const sessionsRef = useRef<HTMLDivElement | null>(null);

  const [mediaFilter, setMediaFilter] = useState<'all' | 'movie' | 'series'>('all');
  const [mediaQuery, setMediaQuery] = useState('');
  const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(CATALOG[0]);
  const [selectedSeasonNum, setSelectedSeasonNum] = useState<number | undefined>(
    CATALOG[0].seasons?.[0]?.seasonNumber
  );
  const [selectedEpisodeId, setSelectedEpisodeId] = useState<string | undefined>(
    CATALOG[0].seasons?.[0]?.episodes?.[0]?.id
  );
  const [roomName, setRoomName] = useState<string>(() => getDefaultRoomName(CATALOG[0], language));
  const [roomNameEdited, setRoomNameEdited] = useState(false);

  const [controlMode, setControlMode] = useState<HostControlMode>('shared');
  const [privacy, setPrivacy] = useState<RoomPrivacy>('private');
  const [maxCapacity, setMaxCapacity] = useState<number>(8);
  const [chatEnabled, setChatEnabled] = useState<boolean>(true);
  const [allowParticipantInvites, setAllowParticipantInvites] = useState<boolean>(true);

  const [inviteIdInput, setInviteIdInput] = useState('');
  const [invitedIds, setInvitedIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [copiedViewerId, setCopiedViewerId] = useState(false);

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

  // If the user is currently in an active room, render either Lobby (+ countdown) or Synchronized Cinema Workspace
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

  const handleClearSelectedMedia = () => {
    setSelectedMedia(null);
    setSelectedSeasonNum(undefined);
    setSelectedEpisodeId(undefined);
    if (!roomNameEdited) {
      setRoomName('');
    }
  };

  const handleSelectSeason = (seasonNumber: number) => {
    setSelectedSeasonNum(seasonNumber);
    const matched = selectedMedia?.seasons?.find((s) => s.seasonNumber === seasonNumber);
    if (matched?.episodes[0]) {
      setSelectedEpisodeId(matched.episodes[0].id);
    }
  };

  const addInviteIdsFromText = (raw: string) => {
    const parts = raw
      .split(/[,،\s]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length === 0) return;
    setInvitedIds((prev) => {
      const next = [...prev];
      parts.forEach((id) => {
        if (!next.some((existing) => existing.toLowerCase() === id.toLowerCase())) {
          next.push(id);
        }
      });
      return next;
    });
    setInviteIdInput('');
  };

  const toggleQuickFriendId = (handle: string) => {
    setInvitedIds((prev) =>
      prev.some((id) => id.toLowerCase() === handle.toLowerCase())
        ? prev.filter((id) => id.toLowerCase() !== handle.toLowerCase())
        : [...prev, handle]
    );
  };

  const handleCreateQuickRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMedia) return;

    const pendingParts = inviteIdInput
      .split(/[,،\s]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const finalInviteIds = Array.from(new Set([...invitedIds, ...pendingParts]));

    setSubmitting(true);
    try {
      await createRoom({
        name: roomName.trim() || getDefaultRoomName(selectedMedia, language),
        mediaId: selectedMedia.id,
        episodeId: selectedMedia.type === 'series' ? selectedEpisodeId : undefined,
        seasonNumber: selectedMedia.type === 'series' ? selectedSeasonNum : undefined,
        privacy,
        maxCapacity: Math.max(maxCapacity, finalInviteIds.length + 2),
        controlMode,
        chatEnabled,
        allowParticipantInvites,
        invitedUserIds: finalInviteIds,
      });
      if (finalInviteIds.length > 0) {
        onShowToast?.(`${copy.invite.inviteSent}: ${finalInviteIds.join(' · ')}`);
      }
      setInviteIdInput('');
      setInvitedIds([]);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyViewerId = async () => {
    try {
      await navigator.clipboard?.writeText(viewer.userId);
      setCopiedViewerId(true);
      onShowToast?.(hubCopy.idCopied);
      window.setTimeout(() => setCopiedViewerId(false), 1800);
    } catch {
      onShowToast?.(viewer.userId);
    }
  };

  const handleAcceptInvite = async (inv: WatchPartyInvitation) => {
    try {
      await acceptInvitation(inv.id, false);
      onShowToast?.(
        tText(CATALOG.find((m) => m.id === inv.mediaId)?.title ?? CATALOG[0].title, language)
      );
    } catch (err) {
      const code = err instanceof Error ? err.message : 'not_found';
      onShowToast?.(
        copy.join.errors[code as keyof typeof copy.join.errors] ?? copy.join.errors.not_found
      );
    }
  };

  const scrollToElement = (el: HTMLElement | null) => {
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const totalInvitesReady =
    invitedIds.length +
    inviteIdInput
      .split(/[,،\s]+/)
      .map((s) => s.trim())
      .filter(Boolean).length;

  return (
    <div className="fenzo-wp-canvas min-h-[85vh] pb-20">
      <WatchPartyHero
        language={language}
        viewer={viewer}
        featuredMedia={selectedMedia ?? CATALOG[0]}
        activeInvitesCount={invitations.length}
        copiedViewerId={copiedViewerId}
        onCopyViewerId={() => void handleCopyViewerId()}
        onCreatePartyClick={() => scrollToElement(builderRef.current)}
        onExploreSessionsClick={() => scrollToElement(sessionsRef.current)}
        onJoinRoomClick={() => openJoinRoomModal()}
        onBackClick={onExploreCatalog}
      />

      {/* Two-Column Social Screening Workspace (RTL-aligned: Builder on Right, Sessions on Left) */}
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-8 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Right in RTL (First in DOM): Discovery + Friends + Room Settings + Launch CTA */}
        <form
          ref={builderRef}
          onSubmit={(e) => void handleCreateQuickRoom(e)}
          className="lg:col-span-7 fenzo-wp-panel-gold overflow-hidden scroll-mt-24"
        >
          <div aria-hidden="true" className="h-[2px] w-full fenzo-wp-metallic-line" />

          <div className="p-5 sm:p-7 space-y-6">
            <WatchPartyDiscovery
              language={language}
              mediaFilter={mediaFilter}
              mediaQuery={mediaQuery}
              filteredCatalog={filteredCatalog}
              selectedMedia={selectedMedia}
              selectedSeasonNum={selectedSeasonNum}
              selectedEpisodeId={selectedEpisodeId}
              onMediaFilterChange={setMediaFilter}
              onMediaQueryChange={setMediaQuery}
              onSelectMedia={handleSelectMedia}
              onClearSelectedMedia={handleClearSelectedMedia}
              onSelectSeason={handleSelectSeason}
              onSelectEpisode={setSelectedEpisodeId}
            />

            <WatchPartyInviteSection
              language={language}
              inviteIdInput={inviteIdInput}
              invitedIds={invitedIds}
              onInviteInputChange={setInviteIdInput}
              onAddInviteIds={addInviteIdsFromText}
              onToggleFriendId={toggleQuickFriendId}
              onRemoveInvitedId={(id) =>
                setInvitedIds((prev) => prev.filter((item) => item !== id))
              }
            />

            <WatchPartyRoomConfig
              language={language}
              roomName={roomName}
              controlMode={controlMode}
              privacy={privacy}
              maxCapacity={maxCapacity}
              chatEnabled={chatEnabled}
              allowParticipantInvites={allowParticipantInvites}
              totalInvitesReady={totalInvitesReady}
              canLaunch={Boolean(selectedMedia)}
              submitting={submitting}
              onRoomNameChange={(val) => {
                setRoomNameEdited(true);
                setRoomName(val);
              }}
              onControlModeChange={setControlMode}
              onPrivacyChange={setPrivacy}
              onMaxCapacityChange={setMaxCapacity}
              onToggleChat={() => setChatEnabled((v) => !v)}
              onToggleParticipantInvites={() => setAllowParticipantInvites((v) => !v)}
            />
          </div>
        </form>

        {/* Left in RTL (Second in DOM): Invitations, Previous Watch Parties & Recently Watched */}
        <div
          id="watch-party-sessions"
          ref={sessionsRef}
          className="lg:col-span-5 scroll-mt-24"
        >
          <WatchPartyHistory
            compact
            language={language}
            invitations={invitations}
            history={history}
            onAcceptInvite={handleAcceptInvite}
            onDeclineInvite={(id) => declineInvitation(id)}
            onPreviewInvite={(code) => openJoinRoomModal(code)}
            onRejoinRoom={(code) => openJoinRoomModal(code)}
          />
        </div>
      </div>
    </div>
  );
};
