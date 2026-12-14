import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SIMULATED_SCENE_COMMENTS } from '../data/watchPartyDemoData';
import { chatService } from '../services/chatService';
import {
  ChatReplyReference,
  FloatingReaction,
  QuickReactionEmoji,
  WatchPartyChatMessage,
  WatchPartyRoom,
} from '../types/watchParty';

interface UseLiveChatOptions {
  room: WatchPartyRoom;
  viewerId: string;
  viewerName: string;
  viewerAvatar?: string;
}

const REACTION_COOLDOWN_MS = 850;

export function useLiveChat({
  room,
  viewerId,
  viewerName,
  viewerAvatar,
}: UseLiveChatOptions) {
  const [messages, setMessages] = useState<WatchPartyChatMessage[]>(() =>
    chatService.getSeededMessages(room)
  );
  const [blockedUserIds, setBlockedUserIds] = useState<string[]>(() =>
    chatService.getBlockedUserIds(viewerId)
  );
  const [replyTarget, setReplyTarget] = useState<ChatReplyReference | null>(null);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const [floatingReactions, setFloatingReactions] = useState<FloatingReaction[]>([]);
  const [reactionRateLimited, setReactionRateLimited] = useState(false);

  const lastReactionAtRef = useRef<number>(0);

  useEffect(() => {
    setMessages(chatService.getSeededMessages(room));
    const unsub = chatService.subscribeToChatBroadcast(room.id, (incoming) => {
      setMessages((prev) =>
        prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming]
      );
    });
    return unsub;
  }, [room.id]);

  // Subtle Stage 1 demo simulation co-viewer typing + message activity when enabled
  useEffect(() => {
    if (!room.settings.simulationDemoEnabled || room.status === 'lobby' || room.status === 'ended') {
      setTypingUsers([]);
      return;
    }

    const activeGuests = room.participants.filter(
      (p) => p.userId !== viewerId && p.isOnline && !p.isMutedInChat
    );
    if (activeGuests.length === 0) return;

    const timer = window.setInterval(() => {
      if (!room.settings.chatEnabled) return;
      const speaker = activeGuests[Math.floor(Math.random() * activeGuests.length)];
      setTypingUsers([speaker.name]);
      window.setTimeout(() => {
        setTypingUsers([]);
        const comment =
          SIMULATED_SCENE_COMMENTS[Math.floor(Math.random() * SIMULATED_SCENE_COMMENTS.length)];
        void chatService
          .sendMessage({
            room,
            senderId: speaker.userId,
            senderName: speaker.name,
            senderAvatar: speaker.avatarUrl,
            content: comment,
          })
          .then((msg) => {
            setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
          })
          .catch(() => {});
      }, 1800);
    }, 28_000);

    return () => window.clearInterval(timer);
  }, [room, viewerId]);

  const sendMessage = useCallback(
    async (content: string, isSpoiler = false) => {
      if (!content.trim()) return;
      const msg = await chatService.sendMessage({
        room,
        senderId: viewerId,
        senderName: viewerName,
        senderAvatar: viewerAvatar,
        content,
        isSpoiler,
        replyTo: replyTarget ?? undefined,
      });
      setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
      setReplyTarget(null);
    },
    [room, viewerId, viewerName, viewerAvatar, replyTarget]
  );

  const deleteMessage = useCallback(
    async (messageId: string) => {
      const next = await chatService.deleteMessage(
        room.id,
        messageId,
        viewerId,
        room.hostId === viewerId
      );
      setMessages(next);
    },
    [room.id, room.hostId, viewerId]
  );

  const toggleMessageReaction = useCallback(
    async (messageId: string, emoji: QuickReactionEmoji) => {
      const next = await chatService.toggleMessageReaction(room.id, messageId, emoji, viewerId);
      setMessages(next);
    },
    [room.id, viewerId]
  );

  const reportMessage = useCallback(
    async (messageId: string) => {
      const next = await chatService.reportMessage(room.id, messageId, viewerId);
      setMessages(next);
    },
    [room.id, viewerId]
  );

  const blockUser = useCallback(
    (targetUserId: string) => {
      const next = chatService.blockUser(viewerId, targetUserId);
      setBlockedUserIds(next);
    },
    [viewerId]
  );

  const unblockAll = useCallback(() => {
    const next = chatService.unblockAllUsers(viewerId);
    setBlockedUserIds(next);
  }, [viewerId]);

  const sendFloatingReaction = useCallback(
    (emoji: QuickReactionEmoji): boolean => {
      const now = Date.now();
      if (now - lastReactionAtRef.current < REACTION_COOLDOWN_MS) {
        setReactionRateLimited(true);
        window.setTimeout(() => setReactionRateLimited(false), 900);
        return false;
      }
      lastReactionAtRef.current = now;
      const item: FloatingReaction = {
        id: `react-${now}-${Math.random().toString(36).slice(2, 6)}`,
        emoji,
        senderName: viewerName,
        createdAt: now,
        xPercent: 18 + Math.floor(Math.random() * 64),
      };
      setFloatingReactions((prev) => [...prev.slice(-14), item]);
      window.setTimeout(() => {
        setFloatingReactions((prev) => prev.filter((r) => r.id !== item.id));
      }, 2400);
      return true;
    },
    [viewerName]
  );

  const visibleMessages = useMemo(
    () => messages.filter((m) => !blockedUserIds.includes(m.senderId)),
    [messages, blockedUserIds]
  );

  return {
    messages: visibleMessages,
    blockedCount: blockedUserIds.length,
    replyTarget,
    setReplyTarget,
    typingUsers,
    floatingReactions,
    reactionRateLimited,
    sendMessage,
    deleteMessage,
    toggleMessageReaction,
    reportMessage,
    blockUser,
    unblockAll,
    sendFloatingReaction,
  };
}
