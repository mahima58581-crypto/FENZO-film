import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  EyeOff,
  Send,
  ShieldAlert,
  Smile,
  X,
} from 'lucide-react';
import { Language } from '../../../types/streaming';
import {
  ChatReplyReference,
  QuickReactionEmoji,
  WatchPartyChatMessage,
  WatchPartyRoom,
} from '../types/watchParty';
import { WATCH_PARTY_COPY } from '../utils/watchPartyCopy';
import { ChatMessage } from './ChatMessage';

const PICKER_EMOJIS = ['🎬', '🔥', '❤️', '😂', '😮', '😢', '👏', '🍿', '✨', '💯'];

interface LiveChatProps {
  room: WatchPartyRoom;
  language: Language;
  viewerId: string;
  messages: WatchPartyChatMessage[];
  blockedCount: number;
  replyTarget: ChatReplyReference | null;
  typingUsers: string[];
  onSetReplyTarget: (ref: ChatReplyReference | null) => void;
  onSendMessage: (content: string, isSpoiler: boolean) => Promise<void>;
  onDeleteMessage: (id: string) => void;
  onToggleReaction: (id: string, emoji: QuickReactionEmoji) => void;
  onReportMessage: (id: string) => void;
  onBlockUser: (userId: string) => void;
  onUnblockAll: () => void;
}

export const LiveChat: React.FC<LiveChatProps> = ({
  room,
  language,
  viewerId,
  messages,
  blockedCount,
  replyTarget,
  typingUsers,
  onSetReplyTarget,
  onSendMessage,
  onDeleteMessage,
  onToggleReaction,
  onReportMessage,
  onBlockUser,
  onUnblockAll,
}) => {
  const copy = WATCH_PARTY_COPY[language].chat;
  const isViewerHost = room.hostId === viewerId;
  const selfParticipant = room.participants.find((p) => p.userId === viewerId);
  const isMuted = Boolean(selfParticipant?.isMutedInChat);
  const chatDisabled = !room.settings.chatEnabled;

  const [draft, setDraft] = useState('');
  const [isSpoiler, setIsSpoiler] = useState(false);
  const [emojiPickerOpen, setEmojiPickerOpen] = useState(false);
  const [isNearBottom, setIsNearBottom] = useState(true);
  const [unreadWhileScrolled, setUnreadWhileScrolled] = useState(false);

  const listRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = (smooth = true) => {
    const el = listRef.current;
    if (!el) return;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: smooth ? 'smooth' : 'auto',
    });
    setUnreadWhileScrolled(false);
  };

  useEffect(() => {
    if (isNearBottom) {
      scrollToBottom(true);
    } else if (messages.length > 0) {
      setUnreadWhileScrolled(true);
    }
  }, [messages.length, isNearBottom]);

  const handleScroll = () => {
    const el = listRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const near = distanceFromBottom < 72;
    setIsNearBottom(near);
    if (near) setUnreadWhileScrolled(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || chatDisabled || isMuted) return;
    const text = draft;
    const spoiler = isSpoiler;
    setDraft('');
    setIsSpoiler(false);
    setEmojiPickerOpen(false);
    await onSendMessage(text, spoiler);
    setIsNearBottom(true);
    window.requestAnimationFrame(() => scrollToBottom(true));
  };

  return (
    <div className="flex h-full flex-col min-h-0">
      {/* Blocked User Filter Banner */}
      {blockedCount > 0 && (
        <div className="mb-2 flex items-center justify-between gap-2 rounded-[4px] bg-[#101114] border border-[#9D9FA8]/28 px-2.5 py-1.5 text-[11px] text-[#9D9FA8]">
          <span>{copy.blockedNotice}</span>
          <button
            type="button"
            onClick={onUnblockAll}
            className="font-bold text-[#C4C8D0] hover:text-[#70E000] cursor-pointer"
          >
            {copy.unblockAll}
          </button>
        </div>
      )}

      {/* Messages Feed */}
      <div className="relative flex-1 min-h-0">
        <div
          ref={listRef}
          onScroll={handleScroll}
          className="h-full overflow-y-auto no-scrollbar space-y-2 pe-0.5 pb-2"
        >
          {messages.length === 0 ? (
            <p className="py-10 text-center text-xs text-[#9D9FA8]">{copy.emptyState}</p>
          ) : (
            messages.map((msg) => (
              <ChatMessage
                key={msg.id}
                message={msg}
                language={language}
                viewerId={viewerId}
                isViewerHost={isViewerHost}
                onReply={(m) =>
                  onSetReplyTarget({
                    messageId: m.id,
                    senderName: m.senderName,
                    preview: m.isSpoiler ? copy.spoilerWarning : m.content,
                  })
                }
                onDelete={onDeleteMessage}
                onToggleReaction={onToggleReaction}
                onReport={onReportMessage}
                onBlockUser={onBlockUser}
              />
            ))
          )}
        </div>

        {/* Jump to Latest Button when user scrolled up reading history */}
        {unreadWhileScrolled && (
          <button
            type="button"
            onClick={() => scrollToBottom(true)}
            className="fenzo-btn fenzo-btn-secondary fenzo-btn-on-dark absolute bottom-2 inset-x-auto end-2 min-h-[30px] px-2.5 py-1 text-[11px] shadow-xl"
          >
            <ArrowDown className="h-3 w-3" />
            <span>{copy.jumpToLatest}</span>
          </button>
        )}
      </div>

      {/* Subtle Typing Indicator */}
      {typingUsers.length > 0 && (
        <p className="mt-1 px-1 text-[11px] text-[#C4C8D0] truncate">
          {typingUsers[0]} {copy.typingSuffix}
        </p>
      )}

      {/* Reply Banner */}
      {replyTarget && (
        <div className="mt-2 flex items-center justify-between gap-2 rounded-[4px] bg-[#101114] border border-[#9D9FA8]/40 px-2.5 py-1.5 text-[11px]">
          <div className="min-w-0">
            <span className="font-bold text-[#F5F5F7]">
              {copy.replyingTo} {replyTarget.senderName}:{' '}
            </span>
            <span className="text-[#9D9FA8] truncate">{replyTarget.preview}</span>
          </div>
          <button
            type="button"
            onClick={() => onSetReplyTarget(null)}
            aria-label={copy.cancelReply}
            className="text-[#9D9FA8] hover:text-[#70E000] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Composer */}
      <div className="mt-2.5 pt-2.5 border-t border-[#9D9FA8]/20">
        {chatDisabled ? (
          <div className="rounded-[5px] bg-[#101114] border border-[#70E000]/35 px-3 py-2.5 text-center text-xs font-semibold text-[#70E000]">
            {copy.disabledBanner}
          </div>
        ) : isMuted ? (
          <div className="flex items-center justify-center gap-2 rounded-[5px] bg-[#101114] border border-[#70E000]/40 px-3 py-2.5 text-xs font-semibold text-[#70E000]">
            <EyeOff className="h-3.5 w-3.5" />
            <span>{copy.mutedBanner}</span>
          </div>
        ) : (
          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-2 relative">
            {/* Emoji Picker Popover */}
            {emojiPickerOpen && (
              <div className="absolute bottom-full mb-2 start-0 z-20 flex flex-wrap gap-1 rounded-[5px] bg-[#191A1F] border border-[#9D9FA8]/45 p-2 shadow-2xl">
                {PICKER_EMOJIS.map((em) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => setDraft((prev) => `${prev}${em}`)}
                    className="h-8 w-8 rounded-[4px] hover:bg-[#101114] text-base flex items-center justify-center cursor-pointer"
                  >
                    {em}
                  </button>
                ))}
              </div>
            )}

            <div className="flex items-center gap-1.5">
              <input
                type="text"
                maxLength={320}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={copy.inputPlaceholder}
                className="flex-1 min-w-0 rounded-[5px] bg-[#101114] border border-[#9D9FA8]/35 px-3 py-2 text-xs text-[#F5F5F7] placeholder-[#9D9FA8]/75 focus:outline-none focus:border-[#9D9FA8]"
              />
              <button
                type="submit"
                disabled={!draft.trim()}
                aria-label={copy.send}
                className="fenzo-btn fenzo-btn-primary h-9 w-9 !p-0 shrink-0"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setEmojiPickerOpen((v) => !v)}
                  aria-label={copy.emojiTitle}
                  className={`inline-flex items-center gap-1 rounded-[4px] border px-2 py-1 text-[10px] font-semibold cursor-pointer ${
                    emojiPickerOpen
                      ? 'bg-[#191A1F] border-[#9D9FA8] text-[#F5F5F7]'
                      : 'bg-[#101114] border-[#9D9FA8]/25 text-[#9D9FA8] hover:text-[#F5F5F7]'
                  }`}
                >
                  <Smile className="h-3 w-3" />
                  <span>{copy.emojiTitle}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsSpoiler((v) => !v)}
                  aria-pressed={isSpoiler}
                  className={`inline-flex items-center gap-1 rounded-[4px] border px-2 py-1 text-[10px] font-semibold cursor-pointer ${
                    isSpoiler
                      ? 'bg-[#191A1F] border-[#70E000] text-[#70E000]'
                      : 'bg-[#101114] border-[#9D9FA8]/25 text-[#9D9FA8] hover:text-[#F5F5F7]'
                  }`}
                >
                  <ShieldAlert className="h-3 w-3" />
                  <span>{copy.spoilerToggle}</span>
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
