import { CATALOG } from '../../../data/catalog';
import {
  INITIAL_DEMO_HISTORY,
  INITIAL_DEMO_INVITATIONS,
  INITIAL_DEMO_ROOMS,
} from '../data/watchPartyDemoData';
import {
  CreateRoomInput,
  JoinValidationResult,
  WatchPartyHistoryEntry,
  WatchPartyInvitation,
  WatchPartyParticipant,
  WatchPartyRoom,
  WatchPartyRoomSettings,
  WatchPartyViewerIdentity,
} from '../types/watchParty';
import { buildWatchPartyInviteLink, parseInviteInput } from '../utils/roomHelpers';
import { generateInviteToken, generateRoomCode } from '../utils/syncEngine';
import { IWatchPartyService } from './backendContracts';

const STORAGE_ROOMS_KEY = 'fenzo_watch_party_rooms_v1';
const STORAGE_HISTORY_KEY = 'fenzo_watch_party_history_v1';
const STORAGE_INVITES_KEY = 'fenzo_watch_party_invites_v1';
const INVITE_CHANNEL_NAME = 'fenzo_watch_party_invites_v1';

function broadcastInviteChange(): void {
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(INVITE_CHANNEL_NAME);
      ch.postMessage({ type: 'invites_updated', ts: Date.now() });
      ch.close();
    }
  } catch {
    // Ignore BroadcastChannel errors
  }
}

function readJson<T>(key: string, fallback: () => T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback();
    return JSON.parse(raw) as T;
  } catch {
    return fallback();
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota issues
  }
}

class LocalWatchPartyService implements IWatchPartyService {
  private getRooms(): WatchPartyRoom[] {
    const rooms = readJson<WatchPartyRoom[]>(STORAGE_ROOMS_KEY, INITIAL_DEMO_ROOMS);
    return rooms.length > 0 ? rooms : INITIAL_DEMO_ROOMS();
  }

  private saveRooms(rooms: WatchPartyRoom[]): void {
    writeJson(STORAGE_ROOMS_KEY, rooms);
  }

  private upsertRoom(nextRoom: WatchPartyRoom): WatchPartyRoom {
    const rooms = this.getRooms();
    const idx = rooms.findIndex((r) => r.id === nextRoom.id);
    if (idx >= 0) {
      rooms[idx] = nextRoom;
    } else {
      rooms.unshift(nextRoom);
    }
    this.saveRooms(rooms);
    return nextRoom;
  }

  private recordHistory(room: WatchPartyRoom, userId: string): void {
    const key = `${STORAGE_HISTORY_KEY}_${userId}`;
    const existing = readJson<WatchPartyHistoryEntry[]>(key, INITIAL_DEMO_HISTORY);
    const entry: WatchPartyHistoryEntry = {
      roomId: room.id,
      roomName: room.name,
      code: room.code,
      mediaId: room.mediaId,
      episodeId: room.episodeId,
      seasonNumber: room.seasonNumber,
      hostName: room.hostName,
      joinedAt: Date.now(),
      participantCount: room.participants.length,
      status: room.status,
    };
    const next = [entry, ...existing.filter((e) => e.roomId !== room.id)].slice(0, 12);
    writeJson(key, next);
  }

  async createRoom(
    input: CreateRoomInput,
    viewer: WatchPartyViewerIdentity
  ): Promise<WatchPartyRoom> {
    const now = Date.now();
    const code = generateRoomCode();
    const inviteToken = generateInviteToken();
    const roomId = `room-${code.toLowerCase()}-${now.toString(36)}`;

    const hostParticipant: WatchPartyParticipant = {
      id: `p-${viewer.userId}`,
      userId: viewer.userId,
      name: viewer.name,
      avatarUrl: viewer.avatarUrl,
      role: 'host',
      isOnline: true,
      connectionQuality: 'excellent',
      isReady: true,
      isMutedInChat: false,
      joinedAt: now,
    };

    const startNow = Boolean(input.startImmediately);

    const newRoom: WatchPartyRoom = {
      id: roomId,
      code,
      inviteToken,
      inviteUrl: buildWatchPartyInviteLink(code, inviteToken),
      name: input.name.trim(),
      mediaId: input.mediaId,
      episodeId: input.episodeId,
      seasonNumber: input.seasonNumber,
      status: startNow ? 'playing' : 'lobby',
      hostId: viewer.userId,
      hostName: viewer.name,
      hostAvatar: viewer.avatarUrl,
      createdAt: now,
      updatedAt: now,
      expiresAt: now + 12 * 3600_000,
      settings: {
        privacy: input.privacy,
        maxCapacity: input.maxCapacity,
        controlMode: input.controlMode,
        chatEnabled: input.chatEnabled,
        allowParticipantInvites: input.allowParticipantInvites,
        restrictNewJoins: false,
        transferHostOnPermanentLeave: true,
        countdownSoundEnabled: true,
        simulationDemoEnabled: true,
      },
      playback: {
        positionSeconds: 0,
        isPlaying: startNow,
        playbackRate: 1,
        episodeId: input.episodeId,
        seasonNumber: input.seasonNumber,
        serverTimestamp: now,
        controllerId: viewer.userId,
        sequenceNumber: 1,
        lastEventType: startNow ? 'PLAY' : 'SYNC_STATE',
      },
      participants: [hostParticipant],
      activityFeed: [
        {
          id: `act-${now}`,
          type: 'host',
          actorName: viewer.name,
          message: {
            en: 'Created screening room & waiting lobby',
            fa: 'سالن اکران و لابی انتظار ساخته شد',
            ar: 'تم إنشاء غرفة العرض وصالة الانتظار',
          },
          timestamp: now,
        },
      ],
    };

    this.upsertRoom(newRoom);
    this.recordHistory(newRoom, viewer.userId);

    const uniqueInviteIds = Array.from(
      new Set((input.invitedUserIds ?? []).map((id) => id.trim()).filter(Boolean))
    );
    if (uniqueInviteIds.length > 0) {
      const existingInvites = readJson<WatchPartyInvitation[]>(
        STORAGE_INVITES_KEY,
        INITIAL_DEMO_INVITATIONS
      );
      const createdInvites: WatchPartyInvitation[] = uniqueInviteIds.map((recipientId, idx) => ({
        id: `inv-${newRoom.code.toLowerCase()}-${now.toString(36)}-${idx}`,
        roomId: newRoom.id,
        roomName: newRoom.name,
        code: newRoom.code,
        inviteToken: newRoom.inviteToken,
        mediaId: newRoom.mediaId,
        episodeId: newRoom.episodeId,
        seasonNumber: newRoom.seasonNumber,
        hostName: newRoom.hostName,
        hostAvatar: newRoom.hostAvatar,
        recipientId,
        invitedById: viewer.userId,
        inviteStatus: 'pending',
        participantCount: newRoom.participants.length,
        maxCapacity: newRoom.settings.maxCapacity,
        status: newRoom.status,
        expiresAt: newRoom.expiresAt,
        createdAt: now + idx,
      }));
      writeJson(STORAGE_INVITES_KEY, [...createdInvites, ...existingInvites]);
      newRoom.activityFeed = [
        ...uniqueInviteIds.map((recipientId, idx) => ({
          id: `act-inv-${now}-${idx}`,
          type: 'invite' as const,
          actorName: recipientId,
          message: {
            en: 'Watch Together invitation sent',
            fa: 'دعوت‌نامه تماشای گروهی ارسال شد',
            ar: 'تم إرسال دعوة المشاهدة الجماعية',
          },
          timestamp: now + idx,
        })),
        ...newRoom.activityFeed,
      ].slice(0, 20);
      this.upsertRoom(newRoom);
      broadcastInviteChange();
    }

    return newRoom;
  }

  async validateAndPreviewInvite(
    rawCodeOrLink: string,
    viewer: WatchPartyViewerIdentity
  ): Promise<JoinValidationResult> {
    const parsed = parseInviteInput(rawCodeOrLink);
    if (!parsed) {
      return { valid: false, errorCode: 'invalid_input' };
    }

    // Dedicated demo keyword triggers for testing unavailable / unauthorized states cleanly
    if (parsed.code === 'FNZ-LOCK') {
      return { valid: false, errorCode: 'unavailable' };
    }
    if (parsed.code === 'FNZ-AUTH') {
      return { valid: false, errorCode: 'unauthorized' };
    }

    const rooms = this.getRooms();
    const room = rooms.find((r) => r.code.toUpperCase() === parsed.code.toUpperCase());
    if (!room) {
      return { valid: false, errorCode: 'not_found' };
    }

    if (room.expiresAt < Date.now() || room.status === 'ended') {
      return { valid: false, errorCode: 'expired' };
    }

    if (
      room.settings.privacy === 'invite-only' &&
      parsed.token &&
      parsed.token !== room.inviteToken
    ) {
      return { valid: false, errorCode: 'unauthorized' };
    }

    if (room.settings.restrictNewJoins && !room.participants.some((p) => p.userId === viewer.userId)) {
      return { valid: false, errorCode: 'unauthorized' };
    }

    const media = CATALOG.find((m) => m.id === room.mediaId);
    if (!media || room.isUnavailableContent) {
      return { valid: false, errorCode: 'unavailable' };
    }

    const alreadyMember = room.participants.some((p) => p.userId === viewer.userId);
    if (!alreadyMember && room.participants.length >= room.settings.maxCapacity) {
      return { valid: false, errorCode: 'full' };
    }

    return {
      valid: true,
      room,
      preview: {
        roomId: room.id,
        roomName: room.name,
        code: room.code,
        media,
        episodeId: room.playback.episodeId ?? room.episodeId,
        seasonNumber: room.playback.seasonNumber ?? room.seasonNumber,
        hostName: room.hostName,
        hostAvatar: room.hostAvatar,
        currentParticipants: room.participants.length,
        maxCapacity: room.settings.maxCapacity,
        availableSeats: Math.max(0, room.settings.maxCapacity - room.participants.length),
        status: room.status,
        privacy: room.settings.privacy,
        controlMode: room.settings.controlMode,
      },
    };
  }

  async joinRoom(
    roomId: string,
    inviteToken: string | undefined,
    viewer: WatchPartyViewerIdentity
  ): Promise<WatchPartyRoom> {
    const rooms = this.getRooms();
    const room = rooms.find((r) => r.id === roomId);
    if (!room) {
      throw new Error('not_found');
    }
    if (room.expiresAt < Date.now() || room.status === 'ended') {
      throw new Error('expired');
    }
    if (
      room.settings.privacy === 'invite-only' &&
      inviteToken &&
      inviteToken !== room.inviteToken
    ) {
      throw new Error('unauthorized');
    }

    const existingIdx = room.participants.findIndex((p) => p.userId === viewer.userId);
    const now = Date.now();
    let nextParticipants = [...room.participants];
    let nextActivity = [...room.activityFeed];

    if (existingIdx >= 0) {
      nextParticipants[existingIdx] = {
        ...nextParticipants[existingIdx],
        name: viewer.name,
        avatarUrl: viewer.avatarUrl,
        isOnline: true,
        connectionQuality: 'excellent',
      };
    } else {
      if (room.settings.restrictNewJoins) {
        throw new Error('unauthorized');
      }
      if (room.participants.length >= room.settings.maxCapacity) {
        throw new Error('full');
      }
      nextParticipants.push({
        id: `p-${viewer.userId}`,
        userId: viewer.userId,
        name: viewer.name,
        avatarUrl: viewer.avatarUrl,
        role: room.hostId === viewer.userId ? 'host' : 'participant',
        isOnline: true,
        connectionQuality: 'excellent',
        isReady: room.status !== 'lobby',
        isMutedInChat: false,
        joinedAt: now,
      });
      nextActivity = [
        {
          id: `act-${now}`,
          type: 'joined' as const,
          actorName: viewer.name,
          message: {
            en: 'Joined the screening room',
            fa: 'به سالن تماشا پیوست',
            ar: 'انضم إلى غرفة العرض',
          },
          timestamp: now,
        },
        ...nextActivity,
      ].slice(0, 20);
    }

    const updated: WatchPartyRoom = {
      ...room,
      updatedAt: now,
      participants: nextParticipants,
      activityFeed: nextActivity,
    };

    this.upsertRoom(updated);
    this.recordHistory(updated, viewer.userId);
    return updated;
  }

  async leaveRoom(roomId: string, userId: string): Promise<void> {
    const room = await this.getRoomById(roomId);
    if (!room) return;
    const now = Date.now();
    const departing = room.participants.find((p) => p.userId === userId);
    const remaining = room.participants.filter((p) => p.userId !== userId);

    // Host leaving permanently either transfers ownership or ends room per settings
    if (room.hostId === userId) {
      if (room.settings.transferHostOnPermanentLeave && remaining.length > 0) {
        const nextHost = remaining[0];
        const updatedParticipants = remaining.map((p, i) =>
          i === 0 ? { ...p, role: 'host' as const } : p
        );
        this.upsertRoom({
          ...room,
          hostId: nextHost.userId,
          hostName: nextHost.name,
          hostAvatar: nextHost.avatarUrl,
          participants: updatedParticipants,
          updatedAt: now,
          activityFeed: [
            {
              id: `act-${now}`,
              type: 'host' as const,
              actorName: nextHost.name,
              message: {
                en: 'Promoted to room host after previous host left',
                fa: 'پس از خروج میزبان، میزبانی به این کاربر منتقل شد',
                ar: 'تم نقل الاستضافة بعد مغادرة المضيف',
              },
              timestamp: now,
            },
            ...room.activityFeed,
          ].slice(0, 20),
        });
      } else {
        this.upsertRoom({
          ...room,
          status: 'ended',
          participants: [],
          updatedAt: now,
          playback: {
            ...room.playback,
            isPlaying: false,
            lastEventType: 'PLAYBACK_ENDED',
            serverTimestamp: now,
            sequenceNumber: room.playback.sequenceNumber + 1,
          },
        });
      }
      return;
    }

    this.upsertRoom({
      ...room,
      participants: remaining,
      updatedAt: now,
      activityFeed: departing
        ? [
            {
              id: `act-${now}`,
              type: 'left' as const,
              actorName: departing.name,
              message: {
                en: 'Left the room',
                fa: 'سالن را ترک کرد',
                ar: 'غادر الغرفة',
              },
              timestamp: now,
            },
            ...room.activityFeed,
          ].slice(0, 20)
        : room.activityFeed,
    });
  }

  async getRoomById(roomId: string): Promise<WatchPartyRoom | null> {
    return this.getRooms().find((r) => r.id === roomId) ?? null;
  }

  async toggleReady(roomId: string, userId: string, ready: boolean): Promise<WatchPartyRoom> {
    const room = await this.getRoomById(roomId);
    if (!room) throw new Error('not_found');
    const now = Date.now();
    const actor = room.participants.find((p) => p.userId === userId);
    const updated: WatchPartyRoom = {
      ...room,
      updatedAt: now,
      participants: room.participants.map((p) =>
        p.userId === userId ? { ...p, isReady: ready } : p
      ),
      activityFeed: actor
        ? [
            {
              id: `act-${now}`,
              type: 'ready' as const,
              actorName: actor.name,
              message: ready
                ? { en: 'Marked ready to watch', fa: 'آمادگی خود را اعلام کرد', ar: 'أعلن جاهزيته للمشاهدة' }
                : { en: 'Stepped back to not ready', fa: 'وضعیت را به در انتظار تغییر داد', ar: 'قيد الاستعداد' },
              timestamp: now,
            },
            ...room.activityFeed,
          ].slice(0, 20)
        : room.activityFeed,
    };
    return this.upsertRoom(updated);
  }

  async startCountdownAndPlay(roomId: string, hostId: string): Promise<WatchPartyRoom> {
    const room = await this.getRoomById(roomId);
    if (!room) throw new Error('not_found');
    if (room.hostId !== hostId) throw new Error('unauthorized');
    const now = Date.now();
    return this.upsertRoom({
      ...room,
      status: 'countdown',
      updatedAt: now,
      activityFeed: [
        {
          id: `act-${now}`,
          type: 'sync' as const,
          actorName: room.hostName,
          message: {
            en: 'Initiated synchronized screening countdown',
            fa: 'شمارش معکوس پخش هم‌زمان را آغاز کرد',
            ar: 'بدأ العد التنازلي للعرض المتزامن',
          },
          timestamp: now,
        },
        ...room.activityFeed,
      ].slice(0, 20),
    });
  }

  async beginPlaybackAfterCountdown(roomId: string, hostId: string): Promise<WatchPartyRoom> {
    const room = await this.getRoomById(roomId);
    if (!room) throw new Error('not_found');
    if (room.hostId !== hostId) throw new Error('unauthorized');
    const now = Date.now();
    return this.upsertRoom({
      ...room,
      status: 'playing',
      updatedAt: now,
      playback: {
        ...room.playback,
        positionSeconds: room.playback.positionSeconds || 0,
        isPlaying: true,
        playbackRate: 1,
        serverTimestamp: now,
        controllerId: hostId,
        sequenceNumber: room.playback.sequenceNumber + 1,
        lastEventType: 'PLAY',
      },
    });
  }

  async updateRoomSettings(
    roomId: string,
    actorId: string,
    patch: Partial<WatchPartyRoomSettings>
  ): Promise<WatchPartyRoom> {
    const room = await this.getRoomById(roomId);
    if (!room) throw new Error('not_found');
    const isExperienceOnly =
      Object.keys(patch).every(
        (k) => k === 'countdownSoundEnabled' || k === 'simulationDemoEnabled'
      );
    if (room.hostId !== actorId && !isExperienceOnly) {
      throw new Error('unauthorized');
    }
    return this.upsertRoom({
      ...room,
      updatedAt: Date.now(),
      settings: {
        ...room.settings,
        ...patch,
      },
    });
  }

  async muteParticipantChat(
    roomId: string,
    actorId: string,
    targetUserId: string,
    muted: boolean
  ): Promise<WatchPartyRoom> {
    const room = await this.getRoomById(roomId);
    if (!room) throw new Error('not_found');
    if (room.hostId !== actorId) throw new Error('unauthorized');
    const now = Date.now();
    const target = room.participants.find((p) => p.userId === targetUserId);
    return this.upsertRoom({
      ...room,
      updatedAt: now,
      participants: room.participants.map((p) =>
        p.userId === targetUserId ? { ...p, isMutedInChat: muted } : p
      ),
      activityFeed: target
        ? [
            {
              id: `act-${now}`,
              type: 'system' as const,
              actorName: target.name,
              message: muted
                ? { en: 'Muted in room chat by host', fa: 'توسط میزبان در چت بی‌صدا شد', ar: 'تم كتمه في الدردشة' }
                : { en: 'Chat unmuted by host', fa: 'محدودیت چت برداشته شد', ar: 'تم رفع الكتم في الدردشة' },
              timestamp: now,
            },
            ...room.activityFeed,
          ].slice(0, 20)
        : room.activityFeed,
    });
  }

  async removeParticipant(
    roomId: string,
    actorId: string,
    targetUserId: string
  ): Promise<WatchPartyRoom> {
    const room = await this.getRoomById(roomId);
    if (!room) throw new Error('not_found');
    if (room.hostId !== actorId || targetUserId === actorId) throw new Error('unauthorized');
    const now = Date.now();
    const target = room.participants.find((p) => p.userId === targetUserId);
    return this.upsertRoom({
      ...room,
      updatedAt: now,
      participants: room.participants.filter((p) => p.userId !== targetUserId),
      activityFeed: target
        ? [
            {
              id: `act-${now}`,
              type: 'system' as const,
              actorName: target.name,
              message: {
                en: 'Removed from room by host',
                fa: 'توسط میزبان از سالن حذف شد',
                ar: 'تمت إزالته من الغرفة',
              },
              timestamp: now,
            },
            ...room.activityFeed,
          ].slice(0, 20)
        : room.activityFeed,
    });
  }

  async transferHost(
    roomId: string,
    actorId: string,
    targetUserId: string
  ): Promise<WatchPartyRoom> {
    const room = await this.getRoomById(roomId);
    if (!room) throw new Error('not_found');
    if (room.hostId !== actorId) throw new Error('unauthorized');
    const target = room.participants.find((p) => p.userId === targetUserId);
    if (!target) throw new Error('not_found');
    const now = Date.now();
    return this.upsertRoom({
      ...room,
      hostId: target.userId,
      hostName: target.name,
      hostAvatar: target.avatarUrl,
      updatedAt: now,
      participants: room.participants.map((p) => ({
        ...p,
        role: p.userId === target.userId ? 'host' : 'participant',
      })),
      activityFeed: [
        {
          id: `act-${now}`,
          type: 'host' as const,
          actorName: target.name,
          message: {
            en: 'Assigned as new Watch Party host',
            fa: 'به عنوان میزبان جدید سالن انتخاب شد',
            ar: 'أصبح المضيف الجديد للغرفة',
          },
          timestamp: now,
        },
        ...room.activityFeed,
      ].slice(0, 20),
    });
  }

  async endRoom(roomId: string, actorId: string): Promise<void> {
    const room = await this.getRoomById(roomId);
    if (!room) return;
    if (room.hostId !== actorId) throw new Error('unauthorized');
    const now = Date.now();
    this.upsertRoom({
      ...room,
      status: 'ended',
      updatedAt: now,
      playback: {
        ...room.playback,
        isPlaying: false,
        serverTimestamp: now,
        sequenceNumber: room.playback.sequenceNumber + 1,
        lastEventType: 'PLAYBACK_ENDED',
      },
    });
  }

  async sendFriendInvite(
    roomId: string,
    actorId: string,
    friendName: string
  ): Promise<WatchPartyRoom> {
    const room = await this.getRoomById(roomId);
    if (!room) throw new Error('not_found');
    if (room.hostId !== actorId && !room.settings.allowParticipantInvites) {
      throw new Error('unauthorized');
    }
    const recipient = friendName.trim();
    if (!recipient) return room;

    const now = Date.now();
    const existingInvites = readJson<WatchPartyInvitation[]>(
      STORAGE_INVITES_KEY,
      INITIAL_DEMO_INVITATIONS
    );
    const alreadyPending = existingInvites.some(
      (inv) =>
        inv.roomId === room.id &&
        inv.recipientId?.toLowerCase() === recipient.toLowerCase() &&
        inv.inviteStatus !== 'declined'
    );

    if (!alreadyPending) {
      const createdInvite: WatchPartyInvitation = {
        id: `inv-${room.code.toLowerCase()}-${now.toString(36)}`,
        roomId: room.id,
        roomName: room.name,
        code: room.code,
        inviteToken: room.inviteToken,
        mediaId: room.mediaId,
        episodeId: room.playback.episodeId ?? room.episodeId,
        seasonNumber: room.playback.seasonNumber ?? room.seasonNumber,
        hostName: room.hostName,
        hostAvatar: room.hostAvatar,
        recipientId: recipient,
        invitedById: actorId,
        inviteStatus: 'pending',
        participantCount: room.participants.length,
        maxCapacity: room.settings.maxCapacity,
        status: room.status,
        expiresAt: room.expiresAt,
        createdAt: now,
      };
      writeJson(STORAGE_INVITES_KEY, [createdInvite, ...existingInvites]);
      broadcastInviteChange();
    }

    return this.upsertRoom({
      ...room,
      updatedAt: now,
      activityFeed: [
        {
          id: `act-${now}`,
          type: 'invite' as const,
          actorName: recipient,
          message: {
            en: 'Watch Together invitation sent',
            fa: 'دعوت‌نامه تماشای گروهی ارسال شد',
            ar: 'تم إرسال دعوة المشاهدة الجماعية',
          },
          timestamp: now,
        },
        ...room.activityFeed,
      ].slice(0, 20),
    });
  }

  async getInvitations(): Promise<WatchPartyInvitation[]> {
    const stored = readJson<WatchPartyInvitation[]>(STORAGE_INVITES_KEY, INITIAL_DEMO_INVITATIONS);
    const rooms = this.getRooms();
    return stored
      .filter((inv) => inv.inviteStatus !== 'declined')
      .map((inv) => {
        const matched = rooms.find((r) => r.id === inv.roomId);
        if (!matched) return inv;
        return {
          ...inv,
          mediaId: matched.mediaId,
          episodeId: matched.playback.episodeId ?? matched.episodeId,
          seasonNumber: matched.playback.seasonNumber ?? matched.seasonNumber,
          participantCount: matched.participants.length,
          maxCapacity: matched.settings.maxCapacity,
          status: matched.status,
        };
      })
      .sort((a, b) => b.createdAt - a.createdAt);
  }

  async getRoomInvitations(roomId: string): Promise<WatchPartyInvitation[]> {
    const stored = readJson<WatchPartyInvitation[]>(STORAGE_INVITES_KEY, INITIAL_DEMO_INVITATIONS);
    return stored
      .filter((inv) => inv.roomId === roomId)
      .sort((a, b) => b.createdAt - a.createdAt);
  }

  async acceptInvitation(
    invitationId: string,
    viewer: WatchPartyViewerIdentity,
    asRecipientDemo = false
  ): Promise<WatchPartyRoom> {
    const stored = readJson<WatchPartyInvitation[]>(STORAGE_INVITES_KEY, INITIAL_DEMO_INVITATIONS);
    const inv = stored.find((i) => i.id === invitationId);
    if (!inv) {
      throw new Error('not_found');
    }

    const updatedInvites = stored.map((i) =>
      i.id === invitationId ? { ...i, inviteStatus: 'accepted' as const } : i
    );
    writeJson(STORAGE_INVITES_KEY, updatedInvites);
    broadcastInviteChange();

    if (asRecipientDemo && inv.recipientId) {
      const cleanName = inv.recipientId.replace(/^@/, '').trim() || inv.recipientId;
      const demoFriendViewer: WatchPartyViewerIdentity = {
        userId: `invited-${cleanName.toLowerCase().replace(/[^a-z0-9_-]/g, '') || Date.now()}`,
        name: inv.recipientId,
        isSignedIn: true,
        language: viewer.language,
      };
      return this.joinRoom(inv.roomId, inv.inviteToken, demoFriendViewer);
    }

    return this.joinRoom(inv.roomId, inv.inviteToken, viewer);
  }

  async declineInvitation(invitationId: string): Promise<void> {
    const stored = readJson<WatchPartyInvitation[]>(STORAGE_INVITES_KEY, INITIAL_DEMO_INVITATIONS);
    const updated = stored.map((i) =>
      i.id === invitationId ? { ...i, inviteStatus: 'declined' as const } : i
    );
    writeJson(STORAGE_INVITES_KEY, updated);
    broadcastInviteChange();
  }

  async changeRoomMedia(
    roomId: string,
    actorId: string,
    mediaId: string,
    episodeId?: string,
    seasonNumber?: number
  ): Promise<WatchPartyRoom> {
    const room = await this.getRoomById(roomId);
    if (!room) throw new Error('not_found');
    if (room.hostId !== actorId && room.settings.controlMode !== 'shared') {
      throw new Error('unauthorized');
    }
    const now = Date.now();
    const actor = room.participants.find((p) => p.userId === actorId);
    const media = CATALOG.find((m) => m.id === mediaId);
    const updated: WatchPartyRoom = {
      ...room,
      mediaId,
      episodeId,
      seasonNumber,
      updatedAt: now,
      playback: {
        ...room.playback,
        positionSeconds: 0,
        isPlaying: room.status === 'playing',
        episodeId,
        seasonNumber,
        serverTimestamp: now,
        controllerId: actorId,
        sequenceNumber: room.playback.sequenceNumber + 1,
        lastEventType: 'EPISODE_CHANGE',
      },
      activityFeed: [
        {
          id: `act-${now}`,
          type: 'sync' as const,
          actorName: actor?.name ?? room.hostName,
          message: {
            en: `Selected ${media?.title.en ?? mediaId} for the screening`,
            fa: `${media?.title.fa ?? mediaId} برای تماشای گروهی انتخاب شد`,
            ar: `تم اختيار ${media?.title.ar ?? mediaId} للمشاهدة الجماعية`,
          },
          timestamp: now,
        },
        ...room.activityFeed,
      ].slice(0, 20),
    };
    return this.upsertRoom(updated);
  }

  async getHistory(userId: string): Promise<WatchPartyHistoryEntry[]> {
    const key = `${STORAGE_HISTORY_KEY}_${userId}`;
    return readJson<WatchPartyHistoryEntry[]>(key, INITIAL_DEMO_HISTORY);
  }

  async simulateHostTemporaryDisconnect(roomId: string): Promise<WatchPartyRoom> {
    const room = await this.getRoomById(roomId);
    if (!room) throw new Error('not_found');
    const now = Date.now();
    return this.upsertRoom({
      ...room,
      updatedAt: now,
      participants: room.participants.map((p) =>
        p.userId === room.hostId
          ? { ...p, isOnline: false, connectionQuality: 'reconnecting' }
          : p
      ),
    });
  }

  async reconnectSession(roomId: string, userId: string): Promise<WatchPartyRoom | null> {
    const room = await this.getRoomById(roomId);
    if (!room) return null;
    const now = Date.now();
    return this.upsertRoom({
      ...room,
      updatedAt: now,
      participants: room.participants.map((p) =>
        p.userId === userId ? { ...p, isOnline: true, connectionQuality: 'excellent' } : p
      ),
    });
  }
}

export const watchPartyService: IWatchPartyService = new LocalWatchPartyService();
