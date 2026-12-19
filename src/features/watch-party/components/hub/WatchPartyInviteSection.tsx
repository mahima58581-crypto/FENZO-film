import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AppIcon } from '../../../../components/icons';
import { Language } from '../../../../types/streaming';
import { DEMO_FRIENDS } from '../../data/watchPartyDemoData';
import { WATCH_PARTY_COPY } from '../../utils/watchPartyCopy';
import { ParticipantAvatar } from '../ParticipantAvatar';

interface WatchPartyInviteSectionProps {
  language: Language;
  inviteIdInput: string;
  invitedIds: string[];
  onInviteInputChange: (value: string) => void;
  onAddInviteIds: (raw: string) => void;
  onToggleFriendId: (handle: string) => void;
  onRemoveInvitedId: (id: string) => void;
}

export const WatchPartyInviteSection: React.FC<WatchPartyInviteSectionProps> = ({
  language,
  inviteIdInput,
  invitedIds,
  onInviteInputChange,
  onAddInviteIds,
  onToggleFriendId,
  onRemoveInvitedId,
}) => {
  const copy = WATCH_PARTY_COPY[language];
  const hubCopy = copy.hub;
  const prefersReduced = useReducedMotion();

  const resolveFriendMeta = (handle: string) =>
    DEMO_FRIENDS.find((f) => f.handle.toLowerCase() === handle.toLowerCase());

  return (
    <div className="pt-6 border-t border-[#111412]/[0.08] dark:border-white/[0.08] space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base sm:text-lg font-extrabold text-[#141815] dark:text-[#F5F7F5] flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-[8px] bg-[#70E000]/12 border border-[#70E000]/30 text-[#2D6200] dark:text-[#70E000]">
            <AppIcon name="party.invite" size={14} />
          </span>
          <span>{hubCopy.step2Title}</span>
        </h2>

        {invitedIds.length > 0 && (
          <span className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#70E000]/35 bg-[#70E000]/10 px-2.5 py-1 font-mono-tabular text-[11px] font-bold text-[#2D6200] dark:text-[#70E000]">
            {invitedIds.length} {copy.common.participantsLabel}
          </span>
        )}
      </div>

      {/* Username / Handle Input + Add Button */}
      <div className="flex flex-col sm:flex-row gap-2.5">
        <input
          type="text"
          value={inviteIdInput}
          onChange={(e) => onInviteInputChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              onAddInviteIds(inviteIdInput);
            }
          }}
          placeholder={hubCopy.inviteIdPlaceholder}
          aria-label={hubCopy.inviteIdPlaceholder}
          className="fenzo-wp-input flex-1 px-3.5 py-2.5 text-xs sm:text-sm"
        />
        <button
          type="button"
          onClick={() => onAddInviteIds(inviteIdInput)}
          disabled={!inviteIdInput.trim()}
          className="inline-flex items-center justify-center gap-1.5 rounded-[12px] border border-[#111412]/15 dark:border-white/15 bg-[#ECEFED] dark:bg-[#202527] px-4 py-2.5 text-xs font-bold text-[#141815] dark:text-[#F5F7F5] transition-all hover:border-[#70E000]/55 hover:text-[#2D6200] dark:hover:text-[#70E000] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
        >
          <AppIcon name="ui.plus" size="xs" tone="active" />
          <span>{hubCopy.addIdCta}</span>
        </button>
      </div>

      {/* Quick Friend Suggestions (strictly from DEMO_FRIENDS) */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-semibold text-[#555E58] dark:text-[#92999A] me-1">
          {hubCopy.quickFriendsHint}
        </span>
        {DEMO_FRIENDS.map((f) => {
          const selected = invitedIds.some(
            (id) => id.toLowerCase() === f.handle.toLowerCase()
          );
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => onToggleFriendId(f.handle)}
              aria-pressed={selected}
              className={`inline-flex items-center gap-2 rounded-[10px] border px-2.5 py-1.5 text-[11px] font-semibold transition-all cursor-pointer ${
                selected
                  ? 'border-[#70E000]/65 bg-[#70E000]/12 text-[#141815] dark:text-[#F5F7F5] shadow-[0_0_16px_-6px_rgba(112,224,0,0.45)]'
                  : 'border-[#111412]/10 dark:border-white/10 bg-[#F4F6F5] dark:bg-[#111416] text-[#555E58] dark:text-[#92999A] hover:border-[#111412]/25 dark:hover:border-white/25 hover:text-[#141815] dark:hover:text-[#F5F7F5]'
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${
                  f.online ? 'bg-[#70E000]' : 'bg-[#92999A]/60'
                }`}
              />
              <span>{f.name}</span>
              <span className="font-mono-tabular text-[10px] opacity-75">{f.handle}</span>
              {selected && <AppIcon name="ui.check" size={12} tone="active" />}
            </button>
          );
        })}
      </div>

      {/* Animated Avatar Chips or Designed Empty State */}
      {invitedIds.length > 0 ? (
        <div className="flex flex-wrap gap-2.5 pt-1">
          <AnimatePresence initial={false}>
            {invitedIds.map((id) => {
              const friend = resolveFriendMeta(id);
              const displayName = friend?.name ?? id.replace(/^@/, '');
              return (
                <motion.div
                  key={id}
                  layout={!prefersReduced}
                  initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.18 }}
                  className="inline-flex items-center gap-2.5 rounded-[12px] border border-[#70E000]/35 bg-[#F4F6F5]/95 dark:bg-[#111416]/95 px-2.5 py-1.5"
                >
                  <ParticipantAvatar
                    name={displayName}
                    isOnline={friend?.online ?? true}
                    size="sm"
                  />
                  <div className="min-w-0 leading-tight">
                    <p className="text-xs font-bold text-[#141815] dark:text-[#F5F7F5] truncate max-w-[130px]">
                      {displayName}
                    </p>
                    <p className="text-[10px] font-mono-tabular text-[#2D6200] dark:text-[#70E000] truncate max-w-[130px]">
                      {id} · {hubCopy.pendingStatus}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveInvitedId(id)}
                    aria-label={`Remove ${id}`}
                    className="inline-flex h-6 w-6 items-center justify-center rounded-[7px] text-[#555E58] dark:text-[#92999A] hover:bg-[#111412]/10 dark:hover:bg-white/10 hover:text-[#141815] dark:hover:text-[#F5F7F5] transition-colors cursor-pointer"
                  >
                    <AppIcon name="ui.close" size={14} />
                  </button>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      ) : (
        <div className="fenzo-wp-well flex items-center gap-3 px-4 py-3.5">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[#111412]/10 dark:border-white/10 bg-white dark:bg-[#181C1E] text-[#555E58] dark:text-[#92999A]">
            <AppIcon name="ui.ai" size="xs" tone="active" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#141815] dark:text-[#F5F7F5]">{hubCopy.invitedFriendsEmptyTitle}</p>
            <p className="mt-0.5 text-[11px] text-[#555E58] dark:text-[#92999A] leading-relaxed">
              {hubCopy.invitedFriendsEmptyBody}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
