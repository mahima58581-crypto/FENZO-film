import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { AppIcon } from '../../../components/icons';
import { Language } from '../../../types/streaming';
import { QuickReactionEmoji, WatchPartyChatMessage } from '../types/watchParty';
import { formatClockTime } from '../utils/roomHelpers';
import { WATCH_PARTY_COPY } from '../utils/watchPartyCopy';
import { ParticipantAvatar } from './ParticipantAvatar';

interface ChatMessageProps {
  message: WatchPartyChatMessage;
  language: Language;
  viewerId: string;
  isViewerHost: boolean;
  onReply: (msg: WatchPartyChatMessage) => void;
  onDelete: (messageId: string) => void;
  onToggleReaction: (messageId: string, emoji: QuickReactionEmoji) => void;
  onReport: (messageId: string) => void;
  onBlockUser: (userId: string) => void;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({
  message,
  language,
  viewerId,
  isViewerHost,
  onReply,
  onDelete,
}) => {
  const copy = WATCH_PARTY_COPY[language].chat;
  const commonCopy = WATCH_PARTY_COPY[language].common;
  const prefersReduced = useReducedMotion();

  const [spoilerRevealed, setSpoilerRevealed] = useState(false);

  if (message.senderRole === 'system') {
    return (
      <div className="py-1.5 text-center">
        <span className="text-[11px] text-[#555E58]/80 dark:text-[#A0A4AB]/80 leading-relaxed">{message.content}</span>
      </div>
    );
  }

  const isHostMsg = message.senderRole === 'host';
  const isSelf = message.senderId === viewerId;
  const canDelete = isSelf || isViewerHost;

  return (
    <motion.div
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
      className={`group rounded-lg px-3 py-2 border transition-colors duration-150 ${
        isSelf
          ? 'bg-[#70E000]/[0.08] border-[#70E000]/20'
          : 'bg-[#ECEFED] dark:bg-[#202329] border-[#111412]/[0.06] dark:border-white/[0.06]'
      }`}
    >
      <div className="flex items-start gap-2.5">
        <ParticipantAvatar
          name={message.senderName}
          avatarUrl={message.senderAvatar}
          isHost={isHostMsg}
          size="sm"
        />

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <span
                className={`text-xs font-semibold truncate ${
                  isHostMsg ? 'text-[#2D6200] dark:text-[#70E000]' : 'text-[#141815] dark:text-[#F5F5F5]'
                }`}
              >
                {message.senderName}
              </span>
              {isHostMsg && (
                <span className="text-[10px] font-medium text-[#2D6200]/90 dark:text-[#70E000]/90 shrink-0">
                  · {commonCopy.hostBadge}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                {!message.deleted && (
                  <button
                    type="button"
                    onClick={() => onReply(message)}
                    title={copy.reply}
                    aria-label={copy.reply}
                    className="rounded p-1 text-[#555E58] dark:text-[#A0A4AB] hover:text-[#141815] dark:hover:text-[#F5F5F5] cursor-pointer"
                  >
                    <AppIcon name="party.reply" size={12} />
                  </button>
                )}
                {canDelete && !message.deleted && (
                  <button
                    type="button"
                    onClick={() => onDelete(message.id)}
                    title={copy.deleteMessage}
                    aria-label={copy.deleteMessage}
                    className="rounded p-1 text-[#555E58] dark:text-[#A0A4AB] hover:text-red-400 cursor-pointer"
                  >
                    <AppIcon name="ui.trash" size={12} />
                  </button>
                )}
              </div>
              <span className="text-[10px] font-mono-tabular text-[#555E58]/80 dark:text-[#A0A4AB]/80">
                {formatClockTime(message.timestamp, language)}
              </span>
            </div>
          </div>

          {/* Reply Reference */}
          {message.replyTo && !message.deleted && (
            <div className="mt-1 rounded bg-white/80 dark:bg-[#17191D]/80 px-2 py-1 text-[11px] text-[#555E58] dark:text-[#A0A4AB] truncate">
              <span className="font-medium text-[#141815] dark:text-[#F5F5F5]">{message.replyTo.senderName}: </span>
              <span>{message.replyTo.preview}</span>
            </div>
          )}

          {/* Body or Spoiler / Deleted state */}
          {message.deleted ? (
            <p className="mt-1 text-xs italic text-[#555E58]/75 dark:text-[#A0A4AB]/75">{copy.deletedPlaceholder}</p>
          ) : message.isSpoiler ? (
            <div className="mt-1 space-y-1">
              <div className="flex items-center justify-between gap-2 text-[11px] text-[#2D6200] dark:text-[#70E000]">
                <span>{copy.spoilerWarning}</span>
                <button
                  type="button"
                  onClick={() => setSpoilerRevealed((v) => !v)}
                  className="inline-flex items-center gap-1 text-[11px] text-[#555E58] dark:text-[#A0A4AB] hover:text-[#141815] dark:hover:text-[#F5F5F5] cursor-pointer"
                >
                  <AppIcon name={spoilerRevealed ? 'ui.eyeOff' : 'ui.eye'} size={12} />
                  <span>{spoilerRevealed ? copy.hideSpoiler : copy.revealSpoiler}</span>
                </button>
              </div>
              <p
                className={`text-[13px] text-[#141815]/95 dark:text-[#F5F5F5]/95 leading-relaxed break-words ${
                  spoilerRevealed ? '' : 'fenzo-wp-spoiler-blur'
                }`}
              >
                {message.content}
              </p>
            </div>
          ) : (
            <p className="mt-1 text-[13px] text-[#141815]/95 dark:text-[#F5F5F5]/95 leading-relaxed break-words">
              {message.content}
            </p>
          )}
        </div>
      </div>
    </motion.div>
  );
};
