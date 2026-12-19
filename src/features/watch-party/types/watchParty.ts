import { Language, LocalizedText, MediaItem } from '../../../types/streaming';

export type RoomPrivacy = 'private' | 'invite-only' | 'public';
export type HostControlMode = 'host-only' | 'shared';
export type RoomStatus = 'lobby' | 'countdown' | 'playing' | 'paused' | 'ended';
export type ConnectionQuality = 'excellent' | 'good' | 'fair' | 'reconnecting';
export type SyncConnectionStatus = 'synced' | 'connecting' | 'reconnecting' | 'out-of-sync';

export type SyncEventType =
  | 'PLAY'
  | 'PAUSE'
  | 'SEEK'
  | 'RESUME'
  | 'EPISODE_CHANGE'
  | 'PLAYBACK_ENDED'
  | 'SYNC_STATE';

export type QuickReactionEmoji = '❤️' | '😂' | '😮' | '😢' | '🔥' | '👏';

export interface AuthoritativePlaybackState {
  positionSeconds: number;
  isPlaying: boolean;
  playbackRate: number;
  episodeId?: string;
  seasonNumber?: number;
  serverTimestamp: number;
  controllerId: string;
  sequenceNumber: number;
  lastEventType: SyncEventType;
}

export interface PlaybackSyncEvent {
  roomId: string;
  eventType: SyncEventType;
  playbackPosition: number;
  serverTimestamp: number;
  controllerId: string;
  sequenceNumber: number;
  episodeId?: string;
  seasonNumber?: number;
}

export interface WatchPartyParticipant {
  id: string;
  userId: string;
  name: string;
  avatarUrl?: string;
  role: 'host' | 'participant';
  isOnline: boolean;
  connectionQuality: ConnectionQuality;
  isReady: boolean;
  isMutedInChat: boolean;
  joinedAt: number;
  statusLabel?: string;
}

export interface ChatReplyReference {
  messageId: string;
  senderName: string;
  preview: string;
}

export interface WatchPartyChatMessage {
  id: string;
  roomId: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  senderRole: 'host' | 'participant' | 'system';
  content: string;
  timestamp: number;
  replyTo?: ChatReplyReference;
  isSpoiler?: boolean;
  reactions: Record<string, string[]>;
  deleted?: boolean;
  deletedBy?: string;
  reportedBy?: string[];
}

export interface FloatingReaction {
  id: string;
  emoji: QuickReactionEmoji;
  senderName: string;
  createdAt: number;
  xPercent: number;
}

export interface RoomActivityItem {
  id: string;
  type: 'joined' | 'left' | 'ready' | 'host' | 'sync' | 'invite' | 'system';
  actorName: string;
  message: LocalizedText;
  timestamp: number;
}

export interface WatchPartyRoomSettings {
  privacy: RoomPrivacy;
  maxCapacity: number;
  controlMode: HostControlMode;
  chatEnabled: boolean;
  allowParticipantInvites: boolean;
  restrictNewJoins: boolean;
  transferHostOnPermanentLeave: boolean;
  countdownSoundEnabled: boolean;
  simulationDemoEnabled: boolean;
}

export interface WatchPartyRoom {
  id: string;
  code: string;
  inviteToken: string;
  inviteUrl: string;
  name: string;
  mediaId: string;
  episodeId?: string;
  seasonNumber?: number;
  status: RoomStatus;
  hostId: string;
  hostName: string;
  hostAvatar?: string;
  createdAt: number;
  updatedAt: number;
  expiresAt: number;
  settings: WatchPartyRoomSettings;
  playback: AuthoritativePlaybackState;
  participants: WatchPartyParticipant[];
  activityFeed: RoomActivityItem[];
  isUnavailableContent?: boolean;
}

export type WatchPartyInviteStatus = 'pending' | 'accepted' | 'declined';

export interface WatchPartyInvitation {
  id: string;
  roomId: string;
  roomName: string;
  code: string;
  inviteToken: string;
  mediaId: string;
  episodeId?: string;
  seasonNumber?: number;
  hostName: string;
  hostAvatar?: string;
  recipientId?: string;
  invitedById?: string;
  inviteStatus?: WatchPartyInviteStatus;
  participantCount: number;
  maxCapacity: number;
  status: RoomStatus;
  expiresAt: number;
  createdAt: number;
  isExpired?: boolean;
  isUnavailable?: boolean;
  isUnauthorized?: boolean;
}

export interface WatchPartyHistoryEntry {
  roomId: string;
  roomName: string;
  code: string;
  mediaId: string;
  episodeId?: string;
  seasonNumber?: number;
  hostName: string;
  joinedAt: number;
  participantCount: number;
  status: RoomStatus;
}

export type JoinRoomErrorCode =
  | 'not_found'
  | 'expired'
  | 'full'
  | 'unavailable'
  | 'unauthorized'
  | 'invalid_input';

export interface JoinRoomPreview {
  roomId: string;
  roomName: string;
  code: string;
  media: MediaItem;
  episodeId?: string;
  seasonNumber?: number;
  hostName: string;
  hostAvatar?: string;
  currentParticipants: number;
  maxCapacity: number;
  availableSeats: number;
  status: RoomStatus;
  privacy: RoomPrivacy;
  controlMode: HostControlMode;
}

export interface JoinValidationResult {
  valid: boolean;
  errorCode?: JoinRoomErrorCode;
  preview?: JoinRoomPreview;
  room?: WatchPartyRoom;
}

export interface CreateRoomInput {
  name: string;
  mediaId: string;
  episodeId?: string;
  seasonNumber?: number;
  privacy: RoomPrivacy;
  maxCapacity: number;
  controlMode: HostControlMode;
  chatEnabled: boolean;
  allowParticipantInvites: boolean;
  invitedUserIds?: string[];
  startImmediately?: boolean;
}

export interface SyncDriftDiagnostics {
  localPosition: number;
  authoritativePosition: number;
  driftSeconds: number;
  correctionApplied: 'none' | 'rate' | 'seek';
  lastSequence: number;
  connectionState: 'connected' | 'reconnecting' | 'synced';
  syncStatus?: SyncConnectionStatus;
}

export interface WatchPartyViewerIdentity {
  userId: string;
  name: string;
  avatarUrl?: string;
  isSignedIn: boolean;
  planId?: 'standard' | 'cinema' | 'signature';
  language: Language;
}
