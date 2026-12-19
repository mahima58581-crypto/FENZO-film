import React, { useEffect, useRef, useState } from 'react';
import { AppIcon } from '../../../components/icons';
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
    setDraft('');
    setEmojiPickerOpen(false);
    await onSendMessage(text, false);
    setIsNearBottom(true);
    window.requestAnimationFrame(() => scrollToBottom(true));
  };

  return (
    <div className="flex h-full flex-col min-h-0">
      {/* Subtle Chat Header */}
      <div className="flex items-center justify-between px-1 pb-2.5">
        <span className="text-xs font-semibold text-[#555E58] dark:text-[#A0A4AB]">{copy.title}</span>
        {blockedCount > 0 && (
          <button
            type="button"
            onClick={onUnblockAll}
            className="text-[11px] text-[#555E58] dark:text-[#A0A4AB] hover:text-[#2D6200] dark:hover:text-[#70E000] cursor-pointer"
          >
            {copy.unblockAll}
          </button>
        )}
      </div>

      {/* Independent Scrollable Message Feed */}
      <div className="relative flex-1 min-h-0">
        <div
          ref={listRef}
          onScroll={handleScroll}
          className="h-full overflow-y-auto no-scrollbar space-y-2 pe-0.5 pb-2"
        >
          {messages.length === 0 ? (
            <p className="py-12 text-center text-xs text-[#555E58]/80 dark:text-[#A0A4AB]/80">{copy.emptyState}</p>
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

        {/* Jump to Latest Button */}
        {unreadWhileScrolled && (
          <button
            type="button"
            onClick={() => scrollToBottom(true)}
            className="absolute bottom-2 end-2 inline-flex items-center gap-1 rounded-full bg-[#E5E9E6] dark:bg-[#24272D] border border-[#111412]/10 dark:border-white/10 px-3 py-1 text-[11px] font-medium text-[#141815] dark:text-[#F5F5F5] shadow-lg hover:border-[#70E000]/50 cursor-pointer"
          >
            <AppIcon name="ui.chevronDown" size={14} tone="active" />
            <span>{copy.jumpToLatest}</span>
          </button>
        )}
      </div>

      {/* Typing Indicator */}
      {typingUsers.length > 0 && (
        <p className="mt-1 px-1 text-[11px] text-[#555E58] dark:text-[#A0A4AB] truncate">
          {typingUsers[0]} {copy.typingSuffix}
        </p>
      )}

      {/* Reply Reference Banner */}
      {replyTarget && (
        <div className="mt-2 flex items-center justify-between gap-2 rounded-lg bg-[#ECEFED] dark:bg-[#202329] border border-[#111412]/10 dark:border-white/10 px-2.5 py-1.5 text-[11px]">
          <div className="min-w-0 truncate">
            <span className="font-medium text-[#2D6200] dark:text-[#70E000]">{replyTarget.senderName}: </span>
            <span className="text-[#555E58] dark:text-[#A0A4AB]">{replyTarget.preview}</span>
          </div>
          <button
            type="button"
            onClick={() => onSetReplyTarget(null)}
            aria-label={copy.cancelReply}
            className="text-[#555E58] dark:text-[#A0A4AB] hover:text-[#141815] dark:hover:text-[#F5F5F5] cursor-pointer shrink-0"
          >
            <AppIcon name="ui.close" size={14} interactive />
          </button>
        </div>
      )}

      {/* Fixed Bottom Composer */}
      <div className="mt-2.5 pt-2.5 border-t border-[#111412]/10 dark:border-white/10">
        {chatDisabled ? (
          <div className="rounded-lg bg-[#ECEFED] dark:bg-[#202329] px-3 py-2.5 text-center text-xs text-[#555E58] dark:text-[#A0A4AB]">
            {copy.disabledBanner}
          </div>
        ) : isMuted ? (
          <div className="flex items-center justify-center gap-2 rounded-lg bg-[#ECEFED] dark:bg-[#202329] px-3 py-2.5 text-xs text-[#555E58] dark:text-[#A0A4AB]">
            <AppIcon name="ui.eyeOff" size={15} />
            <span>{copy.mutedBanner}</span>
          </div>
        ) : (
          <form onSubmit={(e) => void handleSubmit(e)} className="relative">
            {/* Compact Emoji Picker Popover */}
            {emojiPickerOpen && (
              <div className="absolute bottom-full mb-2 start-0 z-20 flex flex-wrap gap-1 rounded-xl bg-[#E5E9E6] dark:bg-[#24272D] border border-[#111412]/10 dark:border-white/10 p-2 shadow-xl">
                {PICKER_EMOJIS.map((em) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => {
                      setDraft((prev) => `${prev}${em}`);
                      setEmojiPickerOpen(false);
                    }}
                    className="h-8 w-8 rounded-lg hover:bg-white dark:hover:bg-[#17191D] text-base flex items-center justify-center cursor-pointer transition-colors"
                  >
                    {em}
                  </button>
                ))}
              </div>
            )}

            <div className="flex items-center gap-1.5 rounded-xl bg-[#ECEFED] dark:bg-[#202329] border border-[#111412]/10 dark:border-white/10 focus-within:border-[#70E000]/60 px-2 py-1.5 transition-colors">
              <button
                type="button"
                onClick={() => setEmojiPickerOpen((v) => !v)}
                aria-label={copy.emojiTitle}
                title={copy.emojiTitle}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors cursor-pointer shrink-0 ${
                  emojiPickerOpen
                    ? 'text-[#2D6200] dark:text-[#70E000] bg-white dark:bg-[#17191D]'
                    : 'text-[#555E58] dark:text-[#A0A4AB] hover:text-[#141815] dark:hover:text-[#F5F5F5]'
                }`}
              >
                <AppIcon name="party.emoji" size="sm" active={emojiPickerOpen} interactive />
              </button>

              <input
                type="text"
                maxLength={320}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={copy.inputPlaceholder}
                className="flex-1 min-w-0 bg-transparent text-xs sm:text-[13px] text-[#141815] dark:text-[#F5F5F5] placeholder-[#707A73]/65 dark:placeholder-[#A0A4AB]/65 focus:outline-none"
              />

              <button
                type="submit"
                disabled={!draft.trim()}
                aria-label={copy.send}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#70E000] text-[#080A09] disabled:bg-transparent disabled:text-[#555E58]/40 dark:disabled:text-[#A0A4AB]/40 hover:bg-[#7ef20c] transition-colors cursor-pointer disabled:cursor-default shrink-0"
              >
                <AppIcon name="party.send" size={15} interactive={!(!draft.trim())} />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
