import { INITIAL_DEMO_CHAT } from '../data/watchPartyDemoData';
import {
  QuickReactionEmoji,
  WatchPartyChatMessage,
  WatchPartyRoom,
} from '../types/watchParty';
import { IChatService } from './backendContracts';

const STORAGE_CHAT_PREFIX = 'fenzo_watch_party_chat_v1_';
const STORAGE_BLOCKED_PREFIX = 'fenzo_watch_party_blocked_v1_';
const CHAT_BROADCAST_PREFIX = 'fenzo_watch_party_chat_bc_';

function readChat(roomId: string, fallbackRoom?: WatchPartyRoom): WatchPartyChatMessage[] {
  try {
    const raw = window.localStorage.getItem(`${STORAGE_CHAT_PREFIX}${roomId}`);
    if (raw) return JSON.parse(raw) as WatchPartyChatMessage[];
  } catch {
    // Fallback
  }
  return fallbackRoom
    ? INITIAL_DEMO_CHAT(roomId, fallbackRoom.hostName, fallbackRoom.hostId)
    : [];
}

function writeChat(roomId: string, messages: WatchPartyChatMessage[]): void {
  try {
    window.localStorage.setItem(`${STORAGE_CHAT_PREFIX}${roomId}`, JSON.stringify(messages));
  } catch {
    // Ignore
  }
}

class LocalChatService implements IChatService {
  async getMessages(roomId: string): Promise<WatchPartyChatMessage[]> {
    return readChat(roomId);
  }

  getSeededMessages(room: WatchPartyRoom): WatchPartyChatMessage[] {
    const existing = readChat(room.id, room);
    writeChat(room.id, existing);
    return existing;
  }

  async sendMessage(params: {
    room: WatchPartyRoom;
    senderId: string;
    senderName: string;
    senderAvatar?: string;
    content: string;
    isSpoiler?: boolean;
    replyTo?: WatchPartyChatMessage['replyTo'];
  }): Promise<WatchPartyChatMessage> {
    const { room, senderId, senderName, senderAvatar, content, isSpoiler, replyTo } = params;
    const participant = room.participants.find((p) => p.userId === senderId);
    if (!room.settings.chatEnabled && senderId !== 'system') {
      throw new Error('chat_disabled');
    }
    if (participant?.isMutedInChat) {
      throw new Error('user_muted');
    }

    const msg: WatchPartyChatMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      roomId: room.id,
      senderId,
      senderName,
      senderAvatar,
      senderRole:
        senderId === 'system'
          ? 'system'
          : senderId === room.hostId
          ? 'host'
          : 'participant',
      content: content.trim(),
      timestamp: Date.now(),
      isSpoiler: Boolean(isSpoiler),
      replyTo,
      reactions: {},
    };

    const next = [...readChat(room.id, room), msg].slice(-120);
    writeChat(room.id, next);

    if (typeof BroadcastChannel !== 'undefined') {
      try {
        const ch = new BroadcastChannel(`${CHAT_BROADCAST_PREFIX}${room.id}`);
        ch.postMessage({ type: 'new_message', message: msg });
        ch.close();
      } catch {
        // Ignore
      }
    }

    return msg;
  }

  async deleteMessage(
    roomId: string,
    messageId: string,
    actorId: string,
    isHost: boolean
  ): Promise<WatchPartyChatMessage[]> {
    const list = readChat(roomId);
    const next = list.map((m) => {
      if (m.id !== messageId) return m;
      if (m.senderId !== actorId && !isHost) return m;
      return {
        ...m,
        deleted: true,
        deletedBy: actorId,
        content: '',
      };
    });
    writeChat(roomId, next);
    return next;
  }

  async toggleMessageReaction(
    roomId: string,
    messageId: string,
    emoji: QuickReactionEmoji,
    userId: string
  ): Promise<WatchPartyChatMessage[]> {
    const list = readChat(roomId);
    const next = list.map((m) => {
      if (m.id !== messageId || m.deleted) return m;
      const existingUsers = m.reactions[emoji] ?? [];
      const hasReacted = existingUsers.includes(userId);
      const updatedUsers = hasReacted
        ? existingUsers.filter((id) => id !== userId)
        : [...existingUsers, userId];
      const nextReactions = { ...m.reactions };
      if (updatedUsers.length === 0) {
        delete nextReactions[emoji];
      } else {
        nextReactions[emoji] = updatedUsers;
      }
      return { ...m, reactions: nextReactions };
    });
    writeChat(roomId, next);
    return next;
  }

  async reportMessage(
    roomId: string,
    messageId: string,
    reporterId: string
  ): Promise<WatchPartyChatMessage[]> {
    const list = readChat(roomId);
    const next = list.map((m) => {
      if (m.id !== messageId) return m;
      const prev = m.reportedBy ?? [];
      if (prev.includes(reporterId)) return m;
      return { ...m, reportedBy: [...prev, reporterId] };
    });
    writeChat(roomId, next);
    return next;
  }

  getBlockedUserIds(viewerId: string): string[] {
    try {
      const raw = window.localStorage.getItem(`${STORAGE_BLOCKED_PREFIX}${viewerId}`);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  }

  blockUser(viewerId: string, targetUserId: string): string[] {
    const current = this.getBlockedUserIds(viewerId);
    if (current.includes(targetUserId)) return current;
    const next = [...current, targetUserId];
    try {
      window.localStorage.setItem(`${STORAGE_BLOCKED_PREFIX}${viewerId}`, JSON.stringify(next));
    } catch {
      // Ignore
    }
    return next;
  }

  unblockAllUsers(viewerId: string): string[] {
    try {
      window.localStorage.removeItem(`${STORAGE_BLOCKED_PREFIX}${viewerId}`);
    } catch {
      // Ignore
    }
    return [];
  }

  subscribeToChatBroadcast(
    roomId: string,
    onMessage: (message: WatchPartyChatMessage) => void
  ): () => void {
    if (typeof BroadcastChannel === 'undefined') return () => {};
    const ch = new BroadcastChannel(`${CHAT_BROADCAST_PREFIX}${roomId}`);
    const handler = (e: MessageEvent<{ type: string; message?: WatchPartyChatMessage }>) => {
      if (e.data?.type === 'new_message' && e.data.message) {
        onMessage(e.data.message);
      }
    };
    ch.addEventListener('message', handler);
    return () => {
      ch.removeEventListener('message', handler);
      ch.close();
    };
  }
}

export const chatService = new LocalChatService();
