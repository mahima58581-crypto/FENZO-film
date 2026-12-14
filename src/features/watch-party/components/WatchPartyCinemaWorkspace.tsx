import React, { useCallback, useRef, useState } from 'react';
import {
  Info,
  LogOut,
  MessageSquare,
  RefreshCw,
  Users,
  Wifi,
} from 'lucide-react';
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
import { InvitationPanel } from './InvitationPanel';
import { LiveChat } from './LiveChat';
import { ParticipantAvatar } from './ParticipantAvatar';
import { ParticipantList } from './ParticipantList';
import { ReactionBar } from './ReactionBar';
import { RoomHeader } from './RoomHeader';
import { RoomSettings } from './RoomSettings';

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

  const {
    viewer,
    setActiveRoomState,
    leaveActiveRoom,
    onShowToast,
  } = useWatchParty();

  const [chatCollapsed, setChatCollapsed] = useState(false);
  const [sidebarTab, setSidebarTab] = useState<'chat' | 'participants' | 'info'>('chat');
  const [inviteOpen, setInviteOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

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

  const handleQuickReaction = (emoji: QuickReactionEmoji) => {
    chat.sendFloatingReaction(emoji);
  };

  return (
    <section className="min-h-[calc(100vh-76px)] bg-[#101114] text-[#F5F5F7] flex flex-col">
      {/* 1. Cinema Header */}
      <RoomHeader
        room={room}
        language={language}
        diagnostics={sync.diagnostics}
        isReconnecting={sync.isReconnecting}
        chatCollapsed={chatCollapsed}
        onToggleChatCollapsed={() => setChatCollapsed((v) => !v)}
        onOpenInvite={() => setInviteOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      {/* 2. Main Theater Stage + Integrated Sidebar */}
      <div className="flex-1 mx-auto w-full max-w-[1600px] px-3 sm:px-5 py-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left/Main Video Player & Bottom Cinema Strip */}
        <div
          className={`${
            chatCollapsed ? 'lg:col-span-12' : 'lg:col-span-8 xl:col-span-9'
          } space-y-3 min-w-0`}
        >
          <CinemaPlayer
            room={room}
            media={media}
            language={language}
            preferences={preferences}
            videoRef={videoRef}
            isController={sync.isController}
            isReconnecting={sync.isReconnecting}
            floatingReactions={chat.floatingReactions}
            onPlayPause={handlePlayPause}
            onSeek={handleSeek}
            onEpisodeChange={handleEpisodeChange}
            onPlaybackEnded={handlePlaybackEnded}
            onMetadataLoaded={handleMetadataLoaded}
          />

          {/* Bottom Cinema Status & Participant Avatar Strip */}
          <div className="fenzo-wp-panel px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 min-w-0">
              <div className="flex items-center -space-x-2 rtl:space-x-reverse">
                {room.participants.slice(0, 6).map((p) => (
                  <ParticipantAvatar
                    key={p.id}
                    name={p.name}
                    avatarUrl={p.avatarUrl}
                    isHost={p.role === 'host'}
                    isOnline={p.isOnline}
                    size="sm"
                  />
                ))}
              </div>
              <div className="text-xs min-w-0">
                <p className="font-bold text-[#F5F5F7] truncate">
                  {tText(media.title, language)} ·{' '}
                  <span className="text-[#70E000]">
                    {commonCopy.hostBadge}: {room.hostName}
                  </span>
                </p>
                <p className="text-[11px] text-[#9D9FA8] flex items-center gap-1.5">
                  <Wifi className="h-3 w-3 text-[#C4C8D0]" />
                  <span>
                    {sync.isReconnecting ? copy.reconnectingLabel : copy.liveSyncLabel}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">
                    {copy.driftLabel}: {Math.round(Math.abs(sync.diagnostics.driftSeconds) * 1000)}ms
                  </span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void sync.resyncNow()}
                className="fenzo-btn fenzo-btn-secondary fenzo-btn-on-dark min-h-[36px] px-3 text-[11px]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>{copy.syncPlaybackNow}</span>
              </button>

              <button
                type="button"
                onClick={() => void sync.triggerSimulatedDropAndRecover()}
                className="fenzo-btn fenzo-btn-outline fenzo-btn-on-dark min-h-[36px] px-3 text-[11px]"
              >
                <span>{copy.simulateDrop}</span>
              </button>

              <button
                type="button"
                onClick={() => void leaveActiveRoom()}
                className="fenzo-btn fenzo-btn-destructive min-h-[36px] px-3 text-[11px]"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>{copy.leaveRoom}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Collapsible Sidebar (Desktop) / Tabbed Panel (Mobile & Tablet) */}
        {!chatCollapsed && (
          <aside className="lg:col-span-4 xl:col-span-3 fenzo-wp-panel flex flex-col h-[500px] lg:h-[calc(100vh-148px)] lg:min-h-[520px] overflow-hidden">
            {/* Tab Switcher */}
            <div className="grid grid-cols-3 lg:grid-cols-2 gap-1 p-2 border-b border-[#9D9FA8]/20 bg-[#101114]/70">
              <button
                type="button"
                onClick={() => setSidebarTab('chat')}
                className={`fenzo-btn fenzo-btn-chip fenzo-btn-on-dark min-h-[36px] px-2 text-xs ${
                  sidebarTab === 'chat' ? 'is-active' : ''
                }`}
              >
                <MessageSquare className="h-3.5 w-3.5" />
                <span>{copy.tabChat}</span>
              </button>

              <button
                type="button"
                onClick={() => setSidebarTab('participants')}
                className={`fenzo-btn fenzo-btn-chip fenzo-btn-on-dark min-h-[36px] px-2 text-xs ${
                  sidebarTab === 'participants' ? 'is-active' : ''
                }`}
              >
                <Users className="h-3.5 w-3.5" />
                <span>
                  {copy.tabParticipants} ({room.participants.length})
                </span>
              </button>

              <button
                type="button"
                onClick={() => setSidebarTab('info')}
                className={`lg:hidden fenzo-btn fenzo-btn-chip fenzo-btn-on-dark min-h-[36px] px-2 text-xs ${
                  sidebarTab === 'info' ? 'is-active' : ''
                }`}
              >
                <Info className="h-3.5 w-3.5" />
                <span>{copy.tabInfo}</span>
              </button>
            </div>

            {/* Reactions Quick Bar */}
            <div className="p-2.5 border-b border-[#9D9FA8]/18 bg-[#101114]/50">
              <ReactionBar
                language={language}
                rateLimited={chat.reactionRateLimited}
                onReact={handleQuickReaction}
              />
            </div>

            {/* Active Panel Body */}
            <div className="flex-1 min-h-0 p-3">
              {sidebarTab === 'chat' && (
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
              )}

              {sidebarTab === 'participants' && (
                <ParticipantList
                  language={language}
                  viewerId={viewer.userId}
                  restrictNewJoins={room.settings.restrictNewJoins}
                />
              )}

              {sidebarTab === 'info' && (
                <div className="space-y-3 text-xs text-[#9D9FA8]">
                  <p className="font-bold text-[#F5F5F7]">{room.name}</p>
                  <p>{tText(media.synopsis, language)}</p>
                  <p className="rounded-[4px] bg-[#101114] border border-[#9D9FA8]/25 p-2.5 text-[11px] text-[#9D9FA8]">
                    {commonCopy.demoNoticeDetail}
                  </p>
                </div>
              )}
            </div>
          </aside>
        )}
      </div>

      <InvitationPanel
        isOpen={inviteOpen}
        room={room}
        language={language}
        onClose={() => setInviteOpen(false)}
      />

      <RoomSettings
        isOpen={settingsOpen}
        room={room}
        language={language}
        onClose={() => setSettingsOpen(false)}
      />
    </section>
  );
};
