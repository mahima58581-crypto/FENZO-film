import {
  CreateRoomInput,
  JoinValidationResult,
  PlaybackSyncEvent,
  QuickReactionEmoji,
  WatchPartyChatMessage,
  WatchPartyHistoryEntry,
  WatchPartyInvitation,
  WatchPartyRoom,
  WatchPartyRoomSettings,
  WatchPartyViewerIdentity,
} from '../types/watchParty';

/**
 * STAGE 2 REAL-TIME BACKEND CONTRACTS (NestJS + Socket.IO + PostgreSQL + Redis)
 * -----------------------------------------------------------------------------
 * All Stage 1 frontend components communicate strictly through these interfaces
 * so the local simulation / BroadcastChannel implementation can be replaced cleanly
 * with a Socket.IO + REST NestJS adapter without touching UI components.
 *
 * Security & Streaming Principles:
 * 1. Never stream raw video frames over Socket.IO. Each authenticated user opens
 *    their own licensed stream URL / DRM session validated by entitlement & region.
 * 2. Playback state is server-authoritative (Redis Hash + monotonic sequence numbers).
 * 3. Every room command (`PLAY`, `PAUSE`, `SEEK`, `EPISODE_CHANGE`) validates host/shared
 *    authority against the JWT user identity on the NestJS Gateway before broadcast.
 */

export const WATCH_PARTY_SOCKET_EVENTS = {
  CLIENT_JOIN_ROOM: 'watch_party:join',
  CLIENT_LEAVE_ROOM: 'watch_party:leave',
  CLIENT_SET_READY: 'watch_party:set_ready',
  CLIENT_START_SCREENING: 'watch_party:start_screening',
  CLIENT_PLAYBACK_COMMAND: 'watch_party:playback_command',
  CLIENT_REQUEST_SYNC: 'watch_party:request_sync',
  CLIENT_CHAT_SEND: 'watch_party:chat_send',
  CLIENT_CHAT_DELETE: 'watch_party:chat_delete',
  CLIENT_CHAT_TYPING: 'watch_party:chat_typing',
  CLIENT_REACTION_SEND: 'watch_party:reaction_send',
  CLIENT_HOST_MODERATE: 'watch_party:host_moderate',

  SERVER_ROOM_SNAPSHOT: 'watch_party:room_snapshot',
  SERVER_PLAYBACK_EVENT: 'watch_party:playback_event',
  SERVER_PARTICIPANT_PRESENCE: 'watch_party:participant_presence',
  SERVER_CHAT_MESSAGE: 'watch_party:chat_message',
  SERVER_CHAT_TYPING: 'watch_party:chat_typing',
  SERVER_REACTION_BROADCAST: 'watch_party:reaction_broadcast',
  SERVER_ROOM_SETTINGS_UPDATED: 'watch_party:settings_updated',
  SERVER_HOST_TRANSFERRED: 'watch_party:host_transferred',
  SERVER_ROOM_ENDED: 'watch_party:room_ended',
} as const;

export interface IWatchPartyService {
  createRoom(input: CreateRoomInput, viewer: WatchPartyViewerIdentity): Promise<WatchPartyRoom>;
  validateAndPreviewInvite(
    rawCodeOrLink: string,
    viewer: WatchPartyViewerIdentity
  ): Promise<JoinValidationResult>;
  joinRoom(
    roomId: string,
    inviteToken: string | undefined,
    viewer: WatchPartyViewerIdentity
  ): Promise<WatchPartyRoom>;
  leaveRoom(roomId: string, userId: string): Promise<void>;
  getRoomById(roomId: string): Promise<WatchPartyRoom | null>;
  toggleReady(roomId: string, userId: string, ready: boolean): Promise<WatchPartyRoom>;
  startCountdownAndPlay(roomId: string, hostId: string): Promise<WatchPartyRoom>;
  beginPlaybackAfterCountdown(roomId: string, hostId: string): Promise<WatchPartyRoom>;
  updateRoomSettings(
    roomId: string,
    actorId: string,
    patch: Partial<WatchPartyRoomSettings>
  ): Promise<WatchPartyRoom>;
  muteParticipantChat(
    roomId: string,
    actorId: string,
    targetUserId: string,
    muted: boolean
  ): Promise<WatchPartyRoom>;
  removeParticipant(roomId: string, actorId: string, targetUserId: string): Promise<WatchPartyRoom>;
  transferHost(roomId: string, actorId: string, targetUserId: string): Promise<WatchPartyRoom>;
  endRoom(roomId: string, actorId: string): Promise<void>;
  sendFriendInvite(
    roomId: string,
    actorId: string,
    friendName: string
  ): Promise<WatchPartyRoom>;
  getInvitations(viewer: WatchPartyViewerIdentity): Promise<WatchPartyInvitation[]>;
  getRoomInvitations(roomId: string): Promise<WatchPartyInvitation[]>;
  acceptInvitation(
    invitationId: string,
    viewer: WatchPartyViewerIdentity,
    asRecipientDemo?: boolean
  ): Promise<WatchPartyRoom>;
  declineInvitation(invitationId: string): Promise<void>;
  changeRoomMedia(
    roomId: string,
    actorId: string,
    mediaId: string,
    episodeId?: string,
    seasonNumber?: number
  ): Promise<WatchPartyRoom>;
  getHistory(userId: string): Promise<WatchPartyHistoryEntry[]>;
  simulateHostTemporaryDisconnect(roomId: string): Promise<WatchPartyRoom>;
  reconnectSession(roomId: string, userId: string): Promise<WatchPartyRoom | null>;
}

export interface IPlaybackSyncService {
  dispatchPlaybackEvent(
    room: WatchPartyRoom,
    actorId: string,
    eventType: PlaybackSyncEvent['eventType'],
    playbackPosition: number,
    extras?: { episodeId?: string; seasonNumber?: number }
  ): Promise<{ room: WatchPartyRoom; event: PlaybackSyncEvent } | null>;
  getLatestAuthoritativeState(roomId: string): Promise<WatchPartyRoom['playback'] | null>;
  subscribeToRoomBroadcasts(
    roomId: string,
    onSyncEvent: (event: PlaybackSyncEvent) => void
  ): () => void;
}

export interface IChatService {
  getMessages(roomId: string): Promise<WatchPartyChatMessage[]>;
  sendMessage(params: {
    room: WatchPartyRoom;
    senderId: string;
    senderName: string;
    senderAvatar?: string;
    content: string;
    isSpoiler?: boolean;
    replyTo?: WatchPartyChatMessage['replyTo'];
  }): Promise<WatchPartyChatMessage>;
  deleteMessage(roomId: string, messageId: string, actorId: string, isHost: boolean): Promise<WatchPartyChatMessage[]>;
  toggleMessageReaction(
    roomId: string,
    messageId: string,
    emoji: QuickReactionEmoji,
    userId: string
  ): Promise<WatchPartyChatMessage[]>;
  reportMessage(roomId: string, messageId: string, reporterId: string): Promise<WatchPartyChatMessage[]>;
  getBlockedUserIds(viewerId: string): string[];
  blockUser(viewerId: string, targetUserId: string): string[];
  unblockAllUsers(viewerId: string): string[];
}
