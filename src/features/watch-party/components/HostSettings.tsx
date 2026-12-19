import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { AppIcon } from '../../../components/icons';
import { Language } from '../../../types/streaming';
import { useWatchParty } from '../hooks/useWatchParty';
import { WatchPartyRoom } from '../types/watchParty';
import { WATCH_PARTY_COPY } from '../utils/watchPartyCopy';

interface HostSettingsProps {
  room: WatchPartyRoom;
  language: Language;
  onRequestEndRoom: () => void;
}

export const HostSettings: React.FC<HostSettingsProps> = ({
  room,
  language,
  onRequestEndRoom,
}) => {
  const copy = WATCH_PARTY_COPY[language];
  const cinemaCopy = copy.cinema;
  const settingsCopy = copy.settings;
  const createCopy = copy.create;
  const { updateSettings, onShowToast } = useWatchParty();

  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const s = room.settings;

  const toggle = async (patch: Parameters<typeof updateSettings>[0]) => {
    await updateSettings(patch);
    onShowToast?.(copy.common.save);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border text-xs font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap ${
          open
            ? 'bg-[#ECEFED] dark:bg-[#202329] border-[#70E000]/50 text-[#2D6200] dark:text-[#70E000]'
            : 'bg-[#ECEFED] dark:bg-[#202329] border-[#111412]/10 dark:border-white/10 text-[#141815] dark:text-[#F5F5F5] hover:border-[#111412]/20 dark:hover:border-white/20'
        }`}
      >
        <AppIcon name="ui.filter" size={15} tone="active" />
        <span>{cinemaCopy.hostMenuLabel}</span>
        <AppIcon
          name="ui.chevronDown"
          size={15}
          tone="default"
          className={`transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="absolute bottom-full mb-2 end-0 z-40 w-64 rounded-xl bg-white dark:bg-[#17191D] border border-[#111412]/10 dark:border-white/10 p-2 shadow-2xl space-y-1">
          {/* Playback Control Policy */}
          <div className="px-2 py-1.5">
            <p className="text-[11px] font-medium text-[#555E58] dark:text-[#A0A4AB] mb-1.5">
              {createCopy.controlModeLabel}
            </p>
            <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#ECEFED] dark:bg-[#202329] p-1">
              <button
                type="button"
                onClick={() => void toggle({ controlMode: 'host-only' })}
                className={`flex items-center justify-center gap-1 rounded-md py-1.5 text-[11px] font-medium transition-colors cursor-pointer ${
                  s.controlMode === 'host-only'
                    ? 'bg-[#70E000] text-[#080A09] font-semibold'
                    : 'text-[#555E58] dark:text-[#A0A4AB] hover:text-[#141815] dark:hover:text-[#F5F5F5]'
                }`}
              >
                <AppIcon name="party.host" size={13} />
                <span>{createCopy.hostOnlyLabel}</span>
              </button>
              <button
                type="button"
                onClick={() => void toggle({ controlMode: 'shared' })}
                className={`flex items-center justify-center gap-1 rounded-md py-1.5 text-[11px] font-medium transition-colors cursor-pointer ${
                  s.controlMode === 'shared'
                    ? 'bg-[#70E000] text-[#080A09] font-semibold'
                    : 'text-[#555E58] dark:text-[#A0A4AB] hover:text-[#141815] dark:hover:text-[#F5F5F5]'
                }`}
              >
                <AppIcon name="party.participants" size={13} />
                <span>{createCopy.sharedControlsLabel}</span>
              </button>
            </div>
          </div>

          <div className="h-px bg-[#111412]/10 dark:bg-white/10 my-1" />

          {/* Chat Toggle */}
          <button
            type="button"
            onClick={() => void toggle({ chatEnabled: !s.chatEnabled })}
            className="w-full flex items-center justify-between rounded-lg px-2.5 py-2 text-xs text-[#141815] dark:text-[#F5F5F5] hover:bg-[#ECEFED] dark:hover:bg-[#202329] transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <AppIcon name="party.chat" size={15} tone="default" />
              <span>{createCopy.chatAvailabilityLabel}</span>
            </span>
            <span className={s.chatEnabled ? 'text-[#2D6200] dark:text-[#70E000] font-semibold' : 'text-[#555E58] dark:text-[#A0A4AB]'}>
              {s.chatEnabled ? createCopy.enabled : createCopy.disabled}
            </span>
          </button>

          {/* Guest Invites Toggle */}
          <button
            type="button"
            onClick={() => void toggle({ allowParticipantInvites: !s.allowParticipantInvites })}
            className="w-full flex items-center justify-between rounded-lg px-2.5 py-2 text-xs text-[#141815] dark:text-[#F5F5F5] hover:bg-[#ECEFED] dark:hover:bg-[#202329] transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <AppIcon name="party.invite" size={15} tone="default" />
              <span>{createCopy.invitePermissionsLabel}</span>
            </span>
            <span
              className={
                s.allowParticipantInvites ? 'text-[#2D6200] dark:text-[#70E000] font-semibold' : 'text-[#555E58] dark:text-[#A0A4AB]'
              }
            >
              {s.allowParticipantInvites ? createCopy.enabled : createCopy.disabled}
            </span>
          </button>

          {/* Lock New Joins */}
          <button
            type="button"
            onClick={() => void toggle({ restrictNewJoins: !s.restrictNewJoins })}
            className="w-full flex items-center justify-between rounded-lg px-2.5 py-2 text-xs text-[#141815] dark:text-[#F5F5F5] hover:bg-[#ECEFED] dark:hover:bg-[#202329] transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <AppIcon name="party.private" size={15} tone="default" />
              <span>{settingsCopy.restrictJoinLabel}</span>
            </span>
            <span className={s.restrictNewJoins ? 'text-[#2D6200] dark:text-[#70E000] font-semibold' : 'text-[#555E58] dark:text-[#A0A4AB]'}>
              {s.restrictNewJoins ? createCopy.enabled : createCopy.disabled}
            </span>
          </button>

          <div className="h-px bg-[#111412]/10 dark:bg-white/10 my-1" />

          {/* End Session */}
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onRequestEndRoom();
            }}
            className="w-full flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
          >
            <AppIcon name="party.leave" size={15} />
            <span>{settingsCopy.endRoomDanger}</span>
          </button>
        </div>
      )}
    </div>
  );
};

interface WatchPartyConfirmModalProps {
  isOpen: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  cancelLabel: string;
  isDestructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const WatchPartyConfirmModal: React.FC<WatchPartyConfirmModalProps> = ({
  isOpen,
  title,
  body,
  confirmLabel,
  cancelLabel,
  isDestructive = true,
  onConfirm,
  onCancel,
}) => {
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onCancel}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
    >
      <motion.div
        initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#17191D] border border-[#111412]/10 dark:border-white/10 p-5 shadow-2xl space-y-4"
      >
        <div className="space-y-1.5">
          <h3 className="text-base font-semibold text-[#141815] dark:text-[#F5F5F5]">{title}</h3>
          <p className="text-xs text-[#555E58] dark:text-[#A0A4AB] leading-relaxed">{body}</p>
        </div>

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onCancel}
            className="h-9 px-4 rounded-lg bg-[#ECEFED] dark:bg-[#202329] border border-[#111412]/10 dark:border-white/10 text-xs font-medium text-[#141815] dark:text-[#F5F5F5] hover:border-[#111412]/25 dark:hover:border-white/25 transition-colors cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`h-9 px-4 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              isDestructive
                ? 'bg-red-500/90 text-white hover:bg-red-500'
                : 'bg-[#70E000] text-[#080A09] hover:bg-[#7ef20c]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </motion.div>
    </div>
  );
};
