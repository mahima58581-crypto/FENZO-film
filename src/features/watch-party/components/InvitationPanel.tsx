import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Check, Copy, Link2, Send, UserPlus, X } from 'lucide-react';
import { Language } from '../../../types/streaming';
import { DEMO_FRIENDS } from '../data/watchPartyDemoData';
import { useWatchParty } from '../hooks/useWatchParty';
import { WatchPartyRoom } from '../types/watchParty';
import { WATCH_PARTY_COPY } from '../utils/watchPartyCopy';

interface InvitationPanelProps {
  isOpen: boolean;
  room: WatchPartyRoom;
  language: Language;
  onClose: () => void;
}

export const InvitationPanel: React.FC<InvitationPanelProps> = ({
  isOpen,
  room,
  language,
  onClose,
}) => {
  const copy = WATCH_PARTY_COPY[language].invite;
  const hubCopy = WATCH_PARTY_COPY[language].hub;
  const commonCopy = WATCH_PARTY_COPY[language].common;
  const { viewer, roomInvitations, inviteFriend, acceptInvitation, onShowToast } = useWatchParty();
  const prefersReduced = useReducedMotion();

  const [copiedType, setCopiedType] = useState<'code' | 'link' | null>(null);
  const [customUserId, setCustomUserId] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const canInvite =
    room.hostId === viewer.userId || room.settings.allowParticipantInvites;

  const copyValue = async (val: string, kind: 'code' | 'link') => {
    try {
      await navigator.clipboard?.writeText(val);
      setCopiedType(kind);
      onShowToast?.(copy.copiedFeedback);
      window.setTimeout(() => setCopiedType(null), 1800);
    } catch {
      onShowToast?.(val);
    }
  };

  const handleSendInviteById = async (targetId: string) => {
    const clean = targetId.trim();
    if (!canInvite || !clean) return;
    setSending(true);
    try {
      await inviteFriend(clean);
      onShowToast?.(`${copy.inviteSent}: ${clean}`);
    } finally {
      setSending(false);
    }
  };

  const handleCustomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parts = customUserId
      .split(/[,،\s]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length === 0) return;
    for (const part of parts) {
      await handleSendInviteById(part);
    }
    setCustomUserId('');
  };

  const isAlreadyInvited = (handle: string) =>
    roomInvitations.some(
      (inv) =>
        inv.recipientId?.toLowerCase() === handle.toLowerCase() &&
        inv.inviteStatus !== 'declined'
    );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={copy.title}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-3 sm:p-5"
    >
      <motion.div
        initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 14, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="fenzo-wp-panel-gold w-full max-w-lg overflow-hidden"
      >
        <div aria-hidden="true" className="h-[2px] w-full fenzo-wp-metallic-line" />
        <div className="p-5 sm:p-6 space-y-5 max-h-[86vh] overflow-y-auto no-scrollbar">
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/[0.08]">
            <div className="flex items-center gap-2.5">
              <UserPlus className="h-4 w-4 text-[#70E000]" aria-hidden="true" />
              <h3 className="text-base sm:text-lg font-extrabold text-[#F5F7F5]">{copy.title}</h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={commonCopy.close}
              className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-white/12 bg-[#111416] text-[#92999A] hover:border-[#70E000]/50 hover:text-[#F5F7F5] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {!canInvite ? (
            <p className="rounded-[11px] bg-[#111416] border border-[#70E000]/35 p-3.5 text-xs text-[#70E000]">
              {copy.disabledNotice}
            </p>
          ) : (
            <>
              {/* Direct Invite by User ID */}
              <form onSubmit={(e) => void handleCustomSubmit(e)} className="space-y-2">
                <label htmlFor="wp-invite-user-id" className="block text-xs font-bold text-[#F5F7F5]">
                  {copy.byIdTitle}
                </label>
                <div className="flex gap-2">
                  <input
                    id="wp-invite-user-id"
                    type="text"
                    value={customUserId}
                    onChange={(e) => setCustomUserId(e.target.value)}
                    placeholder={copy.byIdPlaceholder}
                    className="fenzo-wp-input flex-1 px-3 py-2 text-xs sm:text-sm"
                  />
                  <button
                    type="submit"
                    disabled={sending || !customUserId.trim()}
                    className="fenzo-wp-launch-btn inline-flex items-center gap-1.5 rounded-[11px] px-4 py-2 text-xs font-black cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{copy.sendInviteBtn}</span>
                  </button>
                </div>
              </form>

              {/* Sent Invitations Status List */}
              {roomInvitations.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-bold text-[#F5F7F5]">
                    {copy.sentInvitesTitle} ({roomInvitations.length})
                  </p>
                  <div className="space-y-1.5 max-h-40 overflow-y-auto no-scrollbar">
                    {roomInvitations.map((inv) => {
                      const accepted = inv.inviteStatus === 'accepted';
                      return (
                        <div
                          key={inv.id}
                          className="flex items-center justify-between gap-2 rounded-[10px] bg-[#111416] border border-white/10 px-3 py-2"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-mono-tabular font-bold text-[#F5F7F5] truncate">
                              {inv.recipientId || inv.code}
                            </p>
                            <p
                              className={`text-[10px] font-semibold ${
                                accepted ? 'text-[#70E000]' : 'text-[#92999A]'
                              }`}
                            >
                              {accepted ? hubCopy.acceptedStatus : hubCopy.pendingStatus}
                            </p>
                          </div>
                          {!accepted && inv.recipientId && (
                            <button
                              type="button"
                              onClick={() => {
                                void acceptInvitation(inv.id, true).then(() => {
                                  onShowToast?.(`${inv.recipientId} · ${hubCopy.acceptedStatus}`);
                                });
                              }}
                              className="inline-flex items-center gap-1 rounded-[8px] border border-white/12 bg-[#202527] px-2.5 py-1.5 text-[11px] font-bold text-[#F5F7F5] hover:border-[#70E000]/45 cursor-pointer"
                            >
                              <Check className="h-3 w-3 text-[#70E000]" aria-hidden="true" />
                              <span>{copy.simulateFriendAccept}</span>
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Room Code & Direct Link */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-white/[0.08]">
                <div>
                  <p className="text-[11px] font-bold text-[#92999A] mb-1.5">{copy.roomCodeLabel}</p>
                  <div className="flex items-center gap-1.5">
                    <div className="flex-1 rounded-[10px] bg-[#0B0D0E] border border-[#70E000]/40 px-3 py-2 font-mono-tabular text-xs font-extrabold tracking-wider text-[#70E000]">
                      {room.code}
                    </div>
                    <button
                      type="button"
                      onClick={() => void copyValue(room.code, 'code')}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-white/12 bg-[#202527] text-[#F5F7F5] hover:border-[#70E000]/45 cursor-pointer"
                    >
                      {copiedType === 'code' ? (
                        <Check className="h-3.5 w-3.5 text-[#70E000]" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <p className="text-[11px] font-bold text-[#92999A] mb-1.5">{copy.inviteLinkLabel}</p>
                  <div className="flex items-center gap-1.5">
                    <div className="flex-1 min-w-0 rounded-[10px] bg-[#0B0D0E] border border-white/12 px-3 py-2 text-[11px] font-mono-tabular text-[#F5F7F5] truncate">
                      {room.inviteUrl}
                    </div>
                    <button
                      type="button"
                      onClick={() => void copyValue(room.inviteUrl, 'link')}
                      className="fenzo-wp-launch-btn inline-flex h-9 w-9 items-center justify-center rounded-[10px] cursor-pointer"
                    >
                      {copiedType === 'link' ? (
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Quick Friends List */}
              <div>
                <p className="text-xs font-bold text-[#F5F7F5] mb-2">{copy.quickInviteTitle}</p>
                <div className="space-y-2 max-h-40 overflow-y-auto no-scrollbar">
                  {DEMO_FRIENDS.map((friend) => {
                    const sent = isAlreadyInvited(friend.handle);
                    return (
                      <div
                        key={friend.id}
                        className="flex items-center justify-between gap-2.5 rounded-[11px] bg-[#111416] border border-white/10 px-3 py-2"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#F5F7F5] truncate">
                            {friend.name}
                          </p>
                          <p className="text-[11px] text-[#92999A]">
                            {friend.handle} ·{' '}
                            <span className={friend.online ? 'text-[#70E000]' : 'text-[#92999A]'}>
                              {friend.online ? commonCopy.online : commonCopy.offline}
                            </span>
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={sent}
                          onClick={() => void handleSendInviteById(friend.handle)}
                          className={`inline-flex items-center gap-1.5 rounded-[9px] border px-3 py-1.5 text-[11px] font-bold transition-colors ${
                            sent
                              ? 'border-[#70E000]/35 bg-[#70E000]/10 text-[#70E000]'
                              : 'border-white/12 bg-[#202527] text-[#F5F7F5] hover:border-[#70E000]/50 cursor-pointer'
                          }`}
                        >
                          {sent ? (
                            <Check className="h-3 w-3 text-[#70E000]" aria-hidden="true" />
                          ) : (
                            <Send className="h-3 w-3" aria-hidden="true" />
                          )}
                          <span>{sent ? copy.inviteSent : copy.sendInvite}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
};
