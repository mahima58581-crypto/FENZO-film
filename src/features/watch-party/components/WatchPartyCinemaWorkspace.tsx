import React, { useCallback, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AppIcon } from '../../../components/icons';
import { FenzoHexagonLoader } from '../../../components/loading';
import {
  Episode,
  Language,
  MediaItem,
  tText,
  UserPreferences,
} from '../../../types/streaming';
import { useLiveChat } from '../hooks/useLiveChat';
import { useRoomSync } from '../hooks/useRoomSync';
import { useWatchParty } from '../hooks/useWatchParty';
import { QuickReactionEmoji, WatchPartyRoom } from '../types/watchParty';
import { WATCH_PARTY_COPY } from '../utils/watchPartyCopy';
import { CinemaPlayer } from './CinemaPlayer';
import { HostSettings, WatchPartyConfirmModal } from './HostSettings';
import { InvitationPanel } from './InvitationPanel';
import { LiveChat } from './LiveChat';
import { ParticipantList } from './ParticipantList';
import { RoomHeader } from './RoomHeader';
import { SyncStatus } from './SyncStatus';

interface WatchPartyCinemaWorkspaceProps {
  room: WatchPartyRoom;
  media: MediaItem;
  language: Language;
  preferences: UserPreferences;
}

export const WatchPartyCinemaWorkspace: React.FC<WatchPartyCinemaWorkspaceProps> = ({
  room,
  media,
  language,
  preferences,
}) => {
  const copy = WATCH_PARTY_COPY[language].cinema;
  const commonCopy = WATCH_PARTY_COPY[language].common;
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const prefersReduced = useReducedMotion();

  const {
    viewer,
    setActiveRoomState,
    leaveActiveRoom,
    endRoomForAll,
    updateSettings,
    onShowToast,
  } = useWatchParty();

  const [chatCollapsed, setChatCollapsed] = useState(false);
  const [mobilePanelOpen, setMobilePanelOpen] = useState(true);
  const [sidebarTab, setSidebarTab] = useState<'chat' | 'members'>('chat');
  const [inviteOpen, setInviteOpen] = useState(false);
  const [controlRequested, setControlRequested] = useState(false);
  const [confirmAction, setConfirmAction] = useState<'leave' | 'end' | null>(null);

  const isHost = room.hostId === viewer.userId;

  const handleRoomUpdated = useCallback(
    (nextRoom: WatchPartyRoom) => {
      setActiveRoomState(nextRoom);
    },
    [setActiveRoomState]
  );

  const handleUnauthorizedAction = useCallback(() => {
    onShowToast?.(copy.unauthorizedControlToast);
  }, [onShowToast, copy.unauthorizedControlToast]);

  const sync = useRoomSync({
    room,
    viewerId: viewer.userId,
    videoRef,
    onRoomUpdated: handleRoomUpdated,
    onUnauthorizedAction: handleUnauthorizedAction,
    onShowToast,
  });

  const chat = useLiveChat({
    room,
    viewerId: viewer.userId,
    viewerName: viewer.name,
    viewerAvatar: viewer.avatarUrl,
  });

  const handleMetadataLoaded = useCallback(() => {
    sync.applyAuthoritativeStateToVideo(room.playback);
  }, [sync, room.playback]);

  const handlePlayPause = (isCurrentlyPlaying: boolean, currentTime: number) => {
    void sync.sendPlaybackCommand(
      isCurrentlyPlaying ? 'PAUSE' : room.playback.sequenceNumber <= 1 ? 'PLAY' : 'RESUME',
      currentTime
    );
  };

  const handleSeek = (targetTime: number) => {
    void sync.sendPlaybackCommand('SEEK', targetTime);
  };

  const handleEpisodeChange = (episode: Episode, seasonNumber: number) => {
    void sync.sendPlaybackCommand('EPISODE_CHANGE', 0, {
      episodeId: episode.id,
      seasonNumber,
    });
  };

  const handlePlaybackEnded = () => {
    if (sync.isController) {
      void sync.sendPlaybackCommand('PLAYBACK_ENDED', videoRef.current?.duration || 0);
    }
  };

  const handleRequestControl = async () => {
    if (controlRequested) return;
    setControlRequested(true);
    await chat.sendMessage(copy.requestControlMessage, false);
    onShowToast?.(copy.controlRequested);
  };

  const activeEpisode =
    media.type === 'series' && media.seasons
      ? media.seasons
          .flatMap((s) => s.episodes.map((ep) => ({ ep, seasonNumber: s.seasonNumber })))
          .find((pair) => pair.ep.id === (room.playback.episodeId ?? room.episodeId))
      : undefined;

  const syncStatus = sync.diagnostics.syncStatus ?? (sync.isReconnecting ? 'reconnecting' : 'synced');

  return (
    <section className="min-h-[calc(100vh-64px)] bg-[#F4F6F5] dark:bg-[#080A09] text-[#141815] dark:text-[#F5F5F5] flex flex-col overflow-x-clip">
      {/* 1. Watch Party Header */}
      <RoomHeader
        room={room}
        language={language}
        chatCollapsed={chatCollapsed}
        onToggleChatCollapsed={() => setChatCollapsed((v) => !v)}
        onOpenInvite={() => setInviteOpen(true)}
        onRequestLeave={() => setConfirmAction('leave')}
      />

      {/* Main Theater Layout: Video ~72% + Unified Chat/Members Panel ~28% (Panel on Right in RTL) */}
      <div className="flex-1 mx-auto w-full max-w-[1680px] px-3 sm:px-6 py-4 sm:py-5 flex flex-col lg:flex-row gap-5 items-stretch">
        {/* 2 & 3. Cinematic Video Player + Compact Playback Controls */}
        <div className="flex-1 min-w-0 order-1 rtl:lg:order-2 ltr:lg:order-1 flex flex-col gap-3">
          {/* 2. Cinematic Video Player */}
          <CinemaPlayer
            room={room}
            media={media}
            language={language}
            preferences={preferences}
            videoRef={videoRef}
            isController={sync.isController}
            isReconnecting={sync.isReconnecting}
            syncStatus={syncStatus}
            floatingReactions={chat.floatingReactions as { id: string; emoji: QuickReactionEmoji; senderName: string; createdAt: number; xPercent: number }[]}
            onPlayPause={handlePlayPause}
            onSeek={handleSeek}
            onEpisodeChange={handleEpisodeChange}
            onPlaybackEnded={handlePlaybackEnded}
            onMetadataLoaded={handleMetadataLoaded}
            onResync={() => void sync.resyncNow()}
          />

          {/* Subtle Out-of-Sync Notice (only shown when out of sync) */}
          {syncStatus === 'out-of-sync' && (
            <div className="flex items-center justify-between gap-3 rounded-xl bg-white dark:bg-[#17191D] border border-amber-400/25 px-4 py-2.5 text-xs">
              <span className="text-amber-200">{copy.outOfSyncBanner}</span>
              <button
                type="button"
                onClick={() => void sync.resyncNow()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#70E000] px-3 py-1.5 text-xs font-semibold text-[#080A09] hover:bg-[#7ef20c] transition-colors cursor-pointer shrink-0"
              >
                <AppIcon name="party.sync" size={14} />
                <span>{copy.backToSyncCta}</span>
              </button>
            </div>
          )}

          {/* 3. Compact Playback Controls Bar */}
          <div className="rounded-xl bg-white dark:bg-[#17191D] border border-[#111412]/10 dark:border-white/10 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
            {/* Title, Episode & Host */}
            <div className="flex flex-wrap items-center gap-2.5 min-w-0">
              <span className="text-sm font-semibold text-[#141815] dark:text-[#F5F5F5] truncate max-w-[220px] sm:max-w-[360px]">
                {tText(media.title, language)}
              </span>

              {activeEpisode && (
                <span className="text-xs text-[#555E58] dark:text-[#A0A4AB] font-mono-tabular whitespace-nowrap">
                  S{activeEpisode.seasonNumber} · E{activeEpisode.ep.number}
                </span>
              )}

              <span aria-hidden="true" className="hidden sm:inline text-white/15">
                ·
              </span>

              <span className="hidden sm:inline text-xs text-[#555E58] dark:text-[#A0A4AB] whitespace-nowrap">
                {commonCopy.hostBadge}:{' '}
                <span className="text-[#141815] dark:text-[#F5F5F5] font-medium">{room.hostName}</span>
              </span>
            </div>

            {/* Sync, Control Policy & Host Menu */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="hidden sm:flex items-center px-2">
                <SyncStatus
                  status={syncStatus}
                  language={language}
                  onResync={() => void sync.resyncNow()}
                  compact
                />
              </div>

              <button
                type="button"
                onClick={() => void sync.resyncNow()}
                title={copy.syncPlaybackNow}
                className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg bg-[#ECEFED] dark:bg-[#202329] border border-[#111412]/10 dark:border-white/10 text-xs text-[#555E58] dark:text-[#A0A4AB] hover:text-[#141815] dark:hover:text-[#F5F5F5] hover:border-[#111412]/20 dark:hover:border-white/20 transition-colors cursor-pointer"
              >
                {sync.isReconnecting ? (
                  <FenzoHexagonLoader size="xs" speed="fast" showLabel={false} showDots={false} />
                ) : (
                  <AppIcon name="party.sync" size={14} />
                )}
                <span className="hidden sm:inline">{copy.reconnectNow}</span>
              </button>

              {/* Guest: Request Control when Host Only */}
              {!isHost && room.settings.controlMode === 'host-only' && (
                <button
                  type="button"
                  disabled={controlRequested}
                  onClick={() => void handleRequestControl()}
                  className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border text-xs font-medium transition-colors ${
                    controlRequested
                      ? 'bg-[#70E000]/10 border-[#70E000]/40 text-[#2D6200] dark:text-[#70E000]'
                      : 'bg-[#ECEFED] dark:bg-[#202329] border-[#111412]/10 dark:border-white/10 text-[#141815] dark:text-[#F5F5F5] hover:border-[#70E000]/60 hover:text-[#2D6200] dark:hover:text-[#70E000] cursor-pointer'
                  }`}
                >
                  <AppIcon name="ui.hand" size={14} />
                  <span>{controlRequested ? copy.controlRequested : copy.requestControl}</span>
                </button>
              )}

              {/* Host: Quick allow shared control if someone requested */}
              {isHost && room.settings.controlMode === 'host-only' && (
                <button
                  type="button"
                  onClick={() => void updateSettings({ controlMode: 'shared' })}
                  className="hidden xl:inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg bg-[#ECEFED] dark:bg-[#202329] border border-[#111412]/10 dark:border-white/10 text-xs text-[#555E58] dark:text-[#A0A4AB] hover:text-[#2D6200] dark:hover:text-[#70E000] hover:border-[#70E000]/40 transition-colors cursor-pointer"
                >
                  <span>{copy.grantControl}</span>
                </button>
              )}

              {/* Host Controls Menu */}
              {isHost && (
                <HostSettings
                  room={room}
                  language={language}
                  onRequestEndRoom={() => setConfirmAction('end')}
                />
              )}

              {/* Mobile Chat Sheet Toggle */}
              <button
                type="button"
                onClick={() => setMobilePanelOpen((v) => !v)}
                className="md:hidden inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#ECEFED] dark:bg-[#202329] border border-[#111412]/10 dark:border-white/10 text-xs font-medium text-[#141815] dark:text-[#F5F5F5]"
              >
                <AppIcon name="party.chat" size={14} tone="active" />
                <span>{copy.tabChat}</span>
                <AppIcon name={mobilePanelOpen ? 'ui.chevronDown' : 'ui.chevronUp'} size={14} className="text-[#555E58] dark:text-[#A0A4AB]" />
              </button>
            </div>
          </div>
        </div>

        {/* 4. Unified Chat & Members Panel (Single Panel with Chat | Members Tabs) */}
        <AnimatePresence initial={false}>
          {!chatCollapsed && (
            <motion.aside
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, x: 10 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className={`${
                mobilePanelOpen ? 'flex' : 'hidden md:flex'
              } order-2 rtl:lg:order-1 ltr:lg:order-2 w-full lg:w-[340px] xl:w-[370px] shrink-0 rounded-xl bg-white dark:bg-[#17191D] border border-[#111412]/10 dark:border-white/10 flex-col h-[460px] lg:h-[calc(100vh-112px)] lg:max-h-[760px] overflow-hidden`}
            >
              {/* Single Segmented Tab Switcher: Chat | Members */}
              <div className="p-2 border-b border-[#111412]/10 dark:border-white/10">
                <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#ECEFED] dark:bg-[#202329] p-1">
                  <button
                    type="button"
                    onClick={() => setSidebarTab('chat')}
                    className={`flex items-center justify-center gap-1.5 h-8 rounded-md text-xs font-medium transition-colors duration-150 cursor-pointer ${
                      sidebarTab === 'chat'
                        ? 'bg-[#E5E9E6] dark:bg-[#24272D] text-[#2D6200] dark:text-[#70E000] shadow-sm'
                        : 'text-[#555E58] dark:text-[#A0A4AB] hover:text-[#141815] dark:hover:text-[#F5F5F5]'
                    }`}
                  >
                    <AppIcon name="party.chat" size={14} />
                    <span>{copy.tabChat}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSidebarTab('members')}
                    className={`flex items-center justify-center gap-1.5 h-8 rounded-md text-xs font-medium transition-colors duration-150 cursor-pointer ${
                      sidebarTab === 'members'
                        ? 'bg-[#E5E9E6] dark:bg-[#24272D] text-[#2D6200] dark:text-[#70E000] shadow-sm'
                        : 'text-[#555E58] dark:text-[#A0A4AB] hover:text-[#141815] dark:hover:text-[#F5F5F5]'
                    }`}
                  >
                    <AppIcon name="party.participants" size={14} />
                    <span>
                      {copy.membersLabel} ({room.participants.length})
                    </span>
                  </button>
                </div>
              </div>

              {/* Tab Content Body */}
              <div className="flex-1 min-h-0 p-3">
                <AnimatePresence mode="wait" initial={false}>
                  {sidebarTab === 'chat' ? (
                    <motion.div
                      key="tab-chat"
                      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={prefersReduced ? { opacity: 0 } : { opacity: 0, x: 6 }}
                      transition={{ duration: 0.14 }}
                      className="h-full"
                    >
                      <LiveChat
                        room={room}
                        language={language}
                        viewerId={viewer.userId}
                        messages={chat.messages}
                        blockedCount={chat.blockedCount}
                        replyTarget={chat.replyTarget}
                        typingUsers={chat.typingUsers}
                        onSetReplyTarget={chat.setReplyTarget}
                        onSendMessage={chat.sendMessage}
                        onDeleteMessage={(id) => void chat.deleteMessage(id)}
                        onToggleReaction={(id, emoji) => void chat.toggleMessageReaction(id, emoji)}
                        onReportMessage={(id) => {
                          void chat.reportMessage(id);
                          onShowToast?.(WATCH_PARTY_COPY[language].chat.reportMessage);
                        }}
                        onBlockUser={chat.blockUser}
                        onUnblockAll={chat.unblockAll}
                      />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="tab-members"
                      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, x: 6 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={prefersReduced ? { opacity: 0 } : { opacity: 0, x: -6 }}
                      transition={{ duration: 0.14 }}
                      className="h-full"
                    >
                      <ParticipantList language={language} viewerId={viewer.userId} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>

      {/* Minimal Invite Modal */}
      <InvitationPanel
        isOpen={inviteOpen}
        room={room}
        language={language}
        onClose={() => setInviteOpen(false)}
      />

      {/* Leave / End Session Confirmation Modal */}
      <WatchPartyConfirmModal
        isOpen={confirmAction !== null}
        title={confirmAction === 'end' ? copy.endConfirmTitle : copy.leaveConfirmTitle}
        body={confirmAction === 'end' ? copy.endConfirmBody : copy.leaveConfirmBody}
        confirmLabel={confirmAction === 'end' ? copy.confirmEnd : copy.confirmLeave}
        cancelLabel={commonCopy.cancel}
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => {
          const action = confirmAction;
          setConfirmAction(null);
          if (action === 'end') {
            void endRoomForAll();
          } else {
            void leaveActiveRoom();
          }
        }}
      />
    </section>
  );
};
