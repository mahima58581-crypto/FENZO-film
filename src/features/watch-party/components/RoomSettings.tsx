import React, { useEffect } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { AppIcon } from '../../../components/icons';
import { Language } from '../../../types/streaming';
import { useWatchParty } from '../hooks/useWatchParty';
import { WatchPartyRoom } from '../types/watchParty';
import { WATCH_PARTY_COPY } from '../utils/watchPartyCopy';

interface RoomSettingsProps {
  isOpen: boolean;
  room: WatchPartyRoom;
  language: Language;
  onClose: () => void;
}

export const RoomSettings: React.FC<RoomSettingsProps> = ({
  isOpen,
  room,
  language,
  onClose,
}) => {
  const copy = WATCH_PARTY_COPY[language].settings;
  const createCopy = WATCH_PARTY_COPY[language].create;
  const commonCopy = WATCH_PARTY_COPY[language].common;
  const { viewer, updateSettings, endRoomForAll, onShowToast } = useWatchParty();
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isHost = room.hostId === viewer.userId;
  const s = room.settings;

  const handleToggle = async (patch: Parameters<typeof updateSettings>[0]) => {
    await updateSettings(patch);
    onShowToast?.(commonCopy.save);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={copy.title}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-3 sm:p-5 overflow-y-auto"
    >
      <motion.div
        initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 14, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="fenzo-wp-panel-gold w-full max-w-lg overflow-hidden my-auto"
      >
        <div aria-hidden="true" className="h-[2px] w-full fenzo-wp-metallic-line" />
        <div className="p-5 sm:p-6 max-h-[86vh] overflow-y-auto no-scrollbar space-y-5">
          <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#111412]/[0.08] dark:border-white/[0.08]">
            <div className="flex items-start gap-2.5">
              <AppIcon name="nav.settings" size="md" tone="active" className="mt-0.5 shrink-0" />
              <div>
                <h3 className="text-base sm:text-lg font-extrabold text-[#141815] dark:text-[#F5F7F5]">{copy.title}</h3>
                <p className="text-xs text-[#555E58] dark:text-[#92999A] mt-0.5">{copy.subtitle}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={commonCopy.close}
              className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-[#111412]/12 dark:border-white/12 bg-[#F4F6F5] dark:bg-[#111416] text-[#555E58] dark:text-[#92999A] hover:border-[#70E000]/50 hover:text-[#141815] dark:hover:text-[#F5F7F5] cursor-pointer"
            >
              <AppIcon name="ui.close" size="sm" interactive />
            </button>
          </div>

          {/* Host-controlled Room Permissions */}
          <div className="space-y-3">
            <p className="text-xs font-bold text-[#141815] dark:text-[#F5F7F5]">{copy.controlsSection}</p>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={!isHost}
                onClick={() => void handleToggle({ controlMode: 'host-only' })}
                className={`flex items-center gap-2 rounded-[11px] p-2.5 border text-xs font-bold cursor-pointer ${
                  s.controlMode === 'host-only'
                    ? 'bg-[#70E000]/10 border-[#70E000]/65 text-[#2D6200] dark:text-[#70E000]'
                    : 'bg-[#F4F6F5] dark:bg-[#111416] border-[#111412]/10 dark:border-white/10 text-[#555E58] dark:text-[#92999A]'
                }`}
              >
                <AppIcon name="party.host" size={15} />
                <span>{createCopy.hostOnlyLabel}</span>
              </button>
              <button
                type="button"
                disabled={!isHost}
                onClick={() => void handleToggle({ controlMode: 'shared' })}
                className={`flex items-center gap-2 rounded-[11px] p-2.5 border text-xs font-bold cursor-pointer ${
                  s.controlMode === 'shared'
                    ? 'bg-[#70E000]/10 border-[#70E000]/65 text-[#141815] dark:text-[#F5F7F5]'
                    : 'bg-[#F4F6F5] dark:bg-[#111416] border-[#111412]/10 dark:border-white/10 text-[#555E58] dark:text-[#92999A]'
                }`}
              >
                <AppIcon
                  name="party.participants"
                  size={15}
                  active={s.controlMode === 'shared'}
                />
                <span>{createCopy.sharedControlsLabel}</span>
              </button>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                disabled={!isHost}
                onClick={() => void handleToggle({ chatEnabled: !s.chatEnabled })}
                className="flex w-full items-center justify-between rounded-[11px] bg-[#F4F6F5] dark:bg-[#111416] border border-[#111412]/10 dark:border-white/10 px-3.5 py-2.5 text-xs text-[#141815] dark:text-[#F5F7F5] cursor-pointer disabled:opacity-60"
              >
                <span className="flex items-center gap-2 font-semibold">
                  <AppIcon name="party.chat" size="sm" tone="active" />
                  <span>{createCopy.chatAvailabilityLabel}</span>
                </span>
                <span className={s.chatEnabled ? 'text-[#2D6200] dark:text-[#70E000] font-bold' : 'text-[#555E58] dark:text-[#92999A]'}>
                  {s.chatEnabled ? createCopy.enabled : createCopy.disabled}
                </span>
              </button>

              <button
                type="button"
                disabled={!isHost}
                onClick={() => void handleToggle({ restrictNewJoins: !s.restrictNewJoins })}
                className="flex w-full items-center justify-between rounded-[11px] bg-[#F4F6F5] dark:bg-[#111416] border border-[#111412]/10 dark:border-white/10 px-3.5 py-2.5 text-xs text-[#141815] dark:text-[#F5F7F5] cursor-pointer disabled:opacity-60"
              >
                <span className="flex items-center gap-2 font-semibold">
                  <AppIcon name="party.private" size="sm" tone="active" />
                  <span>{copy.restrictJoinLabel}</span>
                </span>
                <span className={s.restrictNewJoins ? 'text-[#2D6200] dark:text-[#70E000] font-bold' : 'text-[#555E58] dark:text-[#92999A]'}>
                  {s.restrictNewJoins ? createCopy.enabled : createCopy.disabled}
                </span>
              </button>

              <button
                type="button"
                disabled={!isHost}
                onClick={() =>
                  void handleToggle({
                    transferHostOnPermanentLeave: !s.transferHostOnPermanentLeave,
                  })
                }
                className="flex w-full items-center justify-between rounded-[11px] bg-[#F4F6F5] dark:bg-[#111416] border border-[#111412]/10 dark:border-white/10 px-3.5 py-2.5 text-xs text-[#141815] dark:text-[#F5F7F5] cursor-pointer disabled:opacity-60"
              >
                <span className="flex items-center gap-2 font-semibold">
                  <AppIcon name="sub.alert" size="sm" tone="active" />
                  <span>{copy.transferOnLeaveLabel}</span>
                </span>
                <span
                  className={
                    s.transferHostOnPermanentLeave ? 'text-[#2D6200] dark:text-[#70E000] font-bold' : 'text-[#555E58] dark:text-[#92999A]'
                  }
                >
                  {s.transferHostOnPermanentLeave ? createCopy.enabled : createCopy.disabled}
                </span>
              </button>
            </div>
          </div>

          {/* Local Experience & Stage 1 Simulation Settings */}
          <div className="space-y-2.5 pt-2 border-t border-[#111412]/[0.08] dark:border-white/[0.08]">
            <p className="text-xs font-bold text-[#2D6200] dark:text-[#70E000]">{copy.experienceSection}</p>

            <button
              type="button"
              onClick={() =>
                void handleToggle({ countdownSoundEnabled: !s.countdownSoundEnabled })
              }
              className="flex w-full items-center justify-between rounded-[11px] bg-[#F4F6F5] dark:bg-[#111416] border border-[#111412]/10 dark:border-white/10 px-3.5 py-2.5 text-xs text-[#141815] dark:text-[#F5F7F5] cursor-pointer"
            >
              <span className="flex items-center gap-2 font-semibold">
                <AppIcon name="player.volumeHigh" size="sm" tone="active" />
                <span>{copy.countdownSoundLabel}</span>
              </span>
              <span className={s.countdownSoundEnabled ? 'text-[#2D6200] dark:text-[#70E000] font-bold' : 'text-[#555E58] dark:text-[#92999A]'}>
                {s.countdownSoundEnabled ? createCopy.enabled : createCopy.disabled}
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                void handleToggle({ simulationDemoEnabled: !s.simulationDemoEnabled })
              }
              className="flex w-full items-start justify-between gap-3 rounded-[11px] bg-[#F4F6F5] dark:bg-[#111416] border border-[#111412]/10 dark:border-white/10 px-3.5 py-2.5 text-xs text-[#141815] dark:text-[#F5F7F5] cursor-pointer text-start"
            >
              <div>
                <p className="font-semibold">{copy.simulationToggleLabel}</p>
                <p className="mt-0.5 text-[11px] text-[#555E58] dark:text-[#92999A] leading-relaxed">
                  {copy.simulationToggleDesc}
                </p>
              </div>
              <span
                className={`shrink-0 font-bold ${
                  s.simulationDemoEnabled ? 'text-[#2D6200] dark:text-[#70E000]' : 'text-[#555E58] dark:text-[#92999A]'
                }`}
              >
                {s.simulationDemoEnabled ? createCopy.enabled : createCopy.disabled}
              </span>
            </button>
          </div>

          {/* Stage 2 Architecture Readiness Disclosure */}
          <div className="rounded-[12px] bg-[#F4F6F5]/90 dark:bg-[#0B0D0E]/90 border border-[#111412]/10 dark:border-white/10 p-3.5 flex items-start gap-2.5">
            <AppIcon name="sub.device" size="sm" tone="active" className="shrink-0 mt-0.5" />
            <div className="text-[11px] leading-relaxed text-[#555E58] dark:text-[#92999A]">
              <p className="font-bold text-[#141815] dark:text-[#F5F7F5]">{copy.architectureNoteTitle}</p>
              <p className="mt-0.5">{copy.architectureNoteBody}</p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#111412]/[0.08] dark:border-white/[0.08]">
            {isHost ? (
              <button
                type="button"
                onClick={() => {
                  void endRoomForAll();
                  onClose();
                }}
                className="rounded-[10px] border border-red-500/40 bg-red-500/15 px-4 py-2 text-xs font-bold text-red-300 hover:bg-red-500/25 cursor-pointer"
              >
                {copy.endRoomDanger}
              </button>
            ) : (
              <span />
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-[10px] border border-[#111412]/14 dark:border-white/14 bg-[#ECEFED] dark:bg-[#202527] px-5 py-2 text-xs font-bold text-[#141815] dark:text-[#F5F7F5] hover:border-[#70E000]/45 cursor-pointer"
            >
              {commonCopy.close}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
