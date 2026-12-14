import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  Ban,
  Crown,
  Eye,
  EyeOff,
  Flag,
  Reply,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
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
  onToggleReaction,
  onReport,
  onBlockUser,
}) => {
  const copy = WATCH_PARTY_COPY[language].chat;
  const commonCopy = WATCH_PARTY_COPY[language].common;
  const prefersReduced = useReducedMotion();

  const [spoilerRevealed, setSpoilerRevealed] = useState(false);
  const [reportedToast, setReportedToast] = useState(false);

  if (message.senderRole === 'system') {
    return (
      <div className="my-1.5 flex justify-center">
        <div className="rounded-[4px] bg-[#101114]/90 border border-[#9D9FA8]/28 px-3 py-1.5 text-[11px] text-[#9D9FA8] text-center">
          {message.content}
        </div>
      </div>
    );
  }

  const isHostMsg = message.senderRole === 'host';
  const isSelf = message.senderId === viewerId;
  const canDelete = isSelf || isViewerHost;

  return (
    <motion.div
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      className={`group rounded-[5px] p-2.5 border transition-colors ${
        isHostMsg
          ? 'bg-gradient-to-br from-[#191A1F] to-[#101114] border-[#70E000]/45'
          : isSelf
          ? 'bg-[#191A1F]/95 border-[#9D9FA8]/45'
          : 'bg-[#101114]/80 border-[#9D9FA8]/20 hover:border-[#9D9FA8]/45'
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
                className={`text-xs font-bold truncate ${
                  isHostMsg ? 'text-[#70E000]' : 'text-[#F5F5F7]'
                }`}
              >
                {message.senderName}
              </span>
              {isHostMsg && (
                <span className="inline-flex items-center gap-0.5 rounded-[3px] bg-[#101114] border border-[#70E000]/50 px-1.5 py-0.5 text-[9px] font-bold text-[#70E000] shrink-0">
                  <Crown className="h-2.5 w-2.5" />
                  {commonCopy.hostBadge}
                </span>
              )}
              {isSelf && !isHostMsg && (
                <span className="text-[10px] font-semibold text-[#C4C8D0]">
                  ({commonCopy.youBadge})
                </span>
              )}
            </div>
            <span className="text-[10px] font-mono-tabular text-[#9D9FA8] shrink-0">
              {formatClockTime(message.timestamp, language)}
            </span>
          </div>

          {/* Reply Reference */}
          {message.replyTo && !message.deleted && (
            <div className="mt-1.5 rounded-[4px] bg-[#101114] border border-[#9D9FA8]/28 px-2 py-1 text-[11px] text-[#9D9FA8]">
              <span className="font-bold text-[#F5F5F7]">{message.replyTo.senderName}: </span>
              <span className="line-clamp-1">{message.replyTo.preview}</span>
            </div>
          )}

          {/* Body or Spoiler / Deleted state */}
          {message.deleted ? (
            <p className="mt-1 text-xs italic text-[#9D9FA8]">{copy.deletedPlaceholder}</p>
          ) : message.isSpoiler ? (
            <div className="mt-1.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-[10px] font-bold text-[#70E000]">
                <span className="inline-flex items-center gap-1">
                  <ShieldAlert className="h-3 w-3" />
                  {copy.spoilerWarning}
                </span>
                <button
                  type="button"
                  onClick={() => setSpoilerRevealed((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-[3px] bg-[#191A1F] border border-[#70E000]/45 px-2 py-0.5 text-[10px] font-bold text-[#70E000] hover:border-[#70E000] cursor-pointer"
                >
                  {spoilerRevealed ? <EyeOff className="h-2.5 w-2.5" /> : <Eye className="h-2.5 w-2.5" />}
                  <span>{spoilerRevealed ? copy.hideSpoiler : copy.revealSpoiler}</span>
                </button>
              </div>
              <p
                className={`text-xs sm:text-[13px] text-[#F5F5F7] leading-relaxed break-words ${
                  spoilerRevealed ? '' : 'fenzo-wp-spoiler-blur'
                }`}
              >
                {message.content}
              </p>
            </div>
          ) : (
            <p className="mt-1 text-xs sm:text-[13px] text-[#F5F5F7]/95 leading-relaxed break-words">
              {message.content}
            </p>
          )}

          {/* Reactions + Hover Actions */}
          {!message.deleted && (
            <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5">
              <div className="flex flex-wrap items-center gap-1">
                {Object.entries(message.reactions).map(([emoji, users]) => {
                  const reacted = users.includes(viewerId);
                  return (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() =>
                        onToggleReaction(message.id, emoji as QuickReactionEmoji)
                      }
                      className={`inline-flex items-center gap-1 rounded-[3px] px-1.5 py-0.5 text-[10px] font-mono-tabular border cursor-pointer transition-colors ${
                        reacted
                          ? 'bg-[#191A1F] border-[#70E000]/70 text-[#70E000]'
                          : 'bg-[#101114] border-[#9D9FA8]/25 text-[#9D9FA8] hover:text-[#F5F5F7]'
                      }`}
                    >
                      <span>{emoji}</span>
                      <span>{users.length}</span>
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => onToggleReaction(message.id, '❤️')}
                  aria-label="React heart"
                  className="opacity-0 group-hover:opacity-100 rounded-[3px] bg-[#101114] border border-[#9D9FA8]/25 px-1.5 py-0.5 text-[10px] text-[#9D9FA8] hover:text-[#70E000] transition-opacity cursor-pointer"
                >
                  ❤️+
                </button>
              </div>

              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                <button
                  type="button"
                  onClick={() => onReply(message)}
                  title={copy.reply}
                  aria-label={copy.reply}
                  className="rounded-[3px] p-1 text-[#9D9FA8] hover:text-[#F5F5F7] hover:bg-[#191A1F] cursor-pointer"
                >
                  <Reply className="h-3 w-3" />
                </button>

                {canDelete && (
                  <button
                    type="button"
                    onClick={() => onDelete(message.id)}
                    title={copy.deleteMessage}
                    aria-label={copy.deleteMessage}
                    className="rounded-[3px] p-1 text-[#9D9FA8] hover:text-[#70E000] hover:bg-[#191A1F] cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                )}

                {!isSelf && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        onReport(message.id);
                        setReportedToast(true);
                      }}
                      title={copy.reportMessage}
                      aria-label={copy.reportMessage}
                      className={`rounded-[3px] p-1 hover:bg-[#191A1F] cursor-pointer ${
                        reportedToast ? 'text-[#70E000]' : 'text-[#9D9FA8] hover:text-[#70E000]'
                      }`}
                    >
                      <Flag className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onBlockUser(message.senderId)}
                      title={copy.blockUser}
                      aria-label={copy.blockUser}
                      className="rounded-[3px] p-1 text-[#9D9FA8] hover:text-[#70E000] hover:bg-[#191A1F] cursor-pointer"
                    >
                      <Ban className="h-3 w-3" />
                    </button>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};
