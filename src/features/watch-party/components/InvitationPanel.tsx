import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { AppIcon } from '../../../components/icons';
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
  const commonCopy = WATCH_PARTY_COPY[language].common;
  const { viewer, roomInvitations, inviteFriend, onShowToast } = useWatchParty();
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
    const clean = customUserId.trim();
    if (!clean) return;
    await handleSendInviteById(clean);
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
    >
      <motion.div
        initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl bg-white dark:bg-[#17191D] border border-[#111412]/10 dark:border-white/10 shadow-2xl p-5 sm:p-6 space-y-5"
      >
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#111412]/10 dark:border-white/10">
          <div className="flex items-center gap-2">
            <AppIcon name="party.invite" size="sm" tone="active" />
            <h3 className="text-base font-semibold text-[#141815] dark:text-[#F5F5F5]">{copy.title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={commonCopy.close}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#555E58] dark:text-[#A0A4AB] hover:text-[#141815] dark:hover:text-[#F5F5F5] hover:bg-[#ECEFED] dark:hover:bg-[#202329] transition-colors cursor-pointer"
          >
            <AppIcon name="ui.close" size="sm" interactive />
          </button>
        </div>

        {/* Room Code & Invite Link */}
        <div className="space-y-3.5">
          <div>
            <p className="text-xs font-medium text-[#555E58] dark:text-[#A0A4AB] mb-1.5">{copy.roomCodeLabel}</p>
            <div className="flex items-center gap-2">
              <div className="flex-1 rounded-lg bg-[#ECEFED] dark:bg-[#202329] border border-[#111412]/10 dark:border-white/10 px-3.5 py-2.5 font-mono-tabular text-sm font-bold tracking-wider text-[#2D6200] dark:text-[#70E000]">
                {room.code}
              </div>
              <button
                type="button"
                onClick={() => void copyValue(room.code, 'code')}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#ECEFED] dark:bg-[#202329] border border-[#111412]/10 dark:border-white/10 px-3.5 text-xs font-medium text-[#141815] dark:text-[#F5F5F5] hover:border-[#70E000]/60 hover:text-[#2D6200] dark:hover:text-[#70E000] transition-colors cursor-pointer shrink-0"
              >
                <AppIcon
                  name={copiedType === 'code' ? 'ui.check' : 'party.copyCode'}
                  size={15}
                  active={copiedType === 'code'}
                />
                <span>{copy.copyCode}</span>
              </button>
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-[#555E58] dark:text-[#A0A4AB] mb-1.5">{copy.inviteLinkLabel}</p>
            <div className="flex items-center gap-2">
              <div className="flex-1 min-w-0 rounded-lg bg-[#ECEFED] dark:bg-[#202329] border border-[#111412]/10 dark:border-white/10 px-3.5 py-2.5 text-xs font-mono-tabular text-[#141815] dark:text-[#F5F5F5] truncate">
                {room.inviteUrl}
              </div>
              <button
                type="button"
                onClick={() => void copyValue(room.inviteUrl, 'link')}
                className="fenzo-wp-launch-btn inline-flex h-10 items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold cursor-pointer shrink-0"
              >
                <AppIcon name={copiedType === 'link' ? 'ui.check' : 'party.link'} size={15} />
                <span>{copy.copyLink}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Direct Invite (if permitted) */}
        {canInvite ? (
          <div className="space-y-3 pt-3 border-t border-[#111412]/10 dark:border-white/10">
            <form onSubmit={(e) => void handleCustomSubmit(e)} className="flex gap-2">
              <input
                type="text"
                value={customUserId}
                onChange={(e) => setCustomUserId(e.target.value)}
                placeholder={copy.byIdPlaceholder}
                className="fenzo-wp-input flex-1 px-3 py-2 text-xs"
              />
              <button
                type="submit"
                disabled={sending || !customUserId.trim()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#ECEFED] dark:bg-[#202329] border border-[#111412]/10 dark:border-white/10 px-3 py-2 text-xs font-medium text-[#141815] dark:text-[#F5F5F5] hover:border-[#70E000]/60 hover:text-[#2D6200] dark:hover:text-[#70E000] disabled:opacity-45 cursor-pointer shrink-0"
              >
                <AppIcon name="party.send" size={15} />
                <span>{copy.sendInvite}</span>
              </button>
            </form>

            <div className="flex flex-wrap gap-1.5">
              {DEMO_FRIENDS.filter((f) => f.online).map((friend) => {
                const sent = isAlreadyInvited(friend.handle);
                return (
                  <button
                    key={friend.id}
                    type="button"
                    disabled={sent}
                    onClick={() => void handleSendInviteById(friend.handle)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                      sent
                        ? 'border-[#70E000]/35 bg-[#70E000]/10 text-[#2D6200] dark:text-[#70E000]'
                        : 'border-[#111412]/10 dark:border-white/10 bg-[#ECEFED] dark:bg-[#202329] text-[#555E58] dark:text-[#A0A4AB] hover:text-[#141815] dark:hover:text-[#F5F5F5] hover:border-[#111412]/20 dark:hover:border-white/20 cursor-pointer'
                    }`}
                  >
                    {sent && <AppIcon name="ui.check" size={13} />}
                    <span>{friend.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <p className="text-xs text-[#555E58] dark:text-[#A0A4AB] pt-2 border-t border-[#111412]/10 dark:border-white/10">
            {copy.disabledNotice}
          </p>
        )}
      </motion.div>
    </div>
  );
};
