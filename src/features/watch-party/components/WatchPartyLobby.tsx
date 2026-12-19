import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AppIcon } from '../../../components/icons';
import { Language, MediaItem, tText } from '../../../types/streaming';
import { MediaImage } from '../../../components/MediaImage';
import { useWatchParty } from '../hooks/useWatchParty';
import { WatchPartyRoom } from '../types/watchParty';
import { playCountdownChime } from '../utils/roomHelpers';
import { WATCH_PARTY_COPY } from '../utils/watchPartyCopy';
import { WatchPartyConfirmModal } from './HostSettings';
import { InvitationPanel } from './InvitationPanel';
import { ParticipantAvatar } from './ParticipantAvatar';

interface WatchPartyLobbyProps {
  room: WatchPartyRoom;
  media: MediaItem;
  language: Language;
}

export const WatchPartyLobby: React.FC<WatchPartyLobbyProps> = ({
  room,
  media,
  language,
}) => {
  const copy = WATCH_PARTY_COPY[language].lobby;
  const cinemaCopy = WATCH_PARTY_COPY[language].cinema;
  const commonCopy = WATCH_PARTY_COPY[language].common;
  const prefersReduced = useReducedMotion();

  const {
    viewer,
    toggleReady,
    startScreeningCountdown,
    completeCountdownAndPlay,
    updateSettings,
    leaveActiveRoom,
    onShowToast,
  } = useWatchParty();

  const [inviteOpen, setInviteOpen] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [countdownStep, setCountdownStep] = useState<3 | 2 | 1 | 'play' | null>(null);

  const isHost = room.hostId === viewer.userId;
  const currentParticipant = room.participants.find((p) => p.userId === viewer.userId);
  const isReady = currentParticipant?.isReady ?? false;
  const localizedTitle = tText(media.title, language);

  useEffect(() => {
    if (room.status !== 'countdown') {
      setCountdownStep(null);
      return;
    }

    const sequence: (3 | 2 | 1 | 'play')[] = [3, 2, 1, 'play'];
    let idx = 0;
    setCountdownStep(sequence[0]);
    if (room.settings.countdownSoundEnabled) {
      playCountdownChime(sequence[0]);
    }

    const interval = window.setInterval(() => {
      idx += 1;
      if (idx < sequence.length) {
        const nextVal = sequence[idx];
        setCountdownStep(nextVal);
        if (room.settings.countdownSoundEnabled) {
          playCountdownChime(nextVal);
        }
      } else {
        window.clearInterval(interval);
        if (isHost) {
          void completeCountdownAndPlay();
        }
      }
    }, 950);

    return () => window.clearInterval(interval);
  }, [room.status, room.settings.countdownSoundEnabled, isHost, completeCountdownAndPlay]);

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard?.writeText(room.inviteUrl);
      setCopiedLink(true);
      onShowToast?.(copy.copiedLink);
      window.setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      onShowToast?.(room.inviteUrl);
    }
  };

  return (
    <section className="relative min-h-[calc(100vh-64px)] bg-[#F4F6F5] dark:bg-[#080A09] text-[#141815] dark:text-[#F5F5F5] flex flex-col">
      {/* Slim Header */}
      <header className="w-full h-14 px-4 sm:px-6 border-b border-[#111412]/10 dark:border-white/10 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setConfirmLeave(true)}
            aria-label={commonCopy.back}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#555E58] dark:text-[#A0A4AB] hover:text-[#141815] dark:hover:text-[#F5F5F5] hover:bg-white dark:hover:bg-[#17191D] cursor-pointer shrink-0"
          >
            <AppIcon name="ui.back" size="xs" className="rtl:rotate-180" />
          </button>
          <span className="text-sm font-semibold truncate">{room.name}</span>
          <span className="hidden sm:inline text-xs text-[#555E58] dark:text-[#A0A4AB]">· {copy.waitingRoomBadge}</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() =>
              void updateSettings({
                countdownSoundEnabled: !room.settings.countdownSoundEnabled,
              })
            }
            aria-label={
              room.settings.countdownSoundEnabled ? copy.countdownSoundOn : copy.countdownSoundOff
            }
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-white dark:bg-[#17191D] border border-[#111412]/10 dark:border-white/10 text-[#555E58] dark:text-[#A0A4AB] hover:text-[#141815] dark:hover:text-[#F5F5F5] cursor-pointer"
          >
            {room.settings.countdownSoundEnabled ? (
              <AppIcon name="player.volumeHigh" size="xs" tone="active" />
            ) : (
              <AppIcon name="player.mute" size="xs" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setInviteOpen(true)}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-white dark:bg-[#17191D] border border-[#111412]/10 dark:border-white/10 text-xs font-medium text-[#141815] dark:text-[#F5F5F5] hover:border-[#70E000]/60 hover:text-[#2D6200] dark:hover:text-[#70E000] transition-colors cursor-pointer"
          >
            <AppIcon name="party.invite" size={14} />
            <span className="hidden sm:inline">{cinemaCopy.inviteShort}</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirmLeave(true)}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-white dark:bg-[#17191D] border border-[#111412]/10 dark:border-white/10 text-xs font-medium text-[#555E58] dark:text-[#A0A4AB] hover:text-red-400 hover:border-red-500/35 transition-colors cursor-pointer"
          >
            <AppIcon name="party.leave" size={14} />
            <span className="hidden sm:inline">{copy.leaveRoom}</span>
          </button>
        </div>
      </header>

      {/* Centered Clean Screening Waiting Stage */}
      <div className="flex-1 mx-auto w-full max-w-4xl px-4 sm:px-6 py-8 sm:py-12 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* Screening Card */}
        <div className="md:col-span-7 rounded-2xl bg-white dark:bg-[#17191D] border border-[#111412]/10 dark:border-white/10 overflow-hidden">
          <div className="relative h-48 sm:h-56 bg-black">
            <MediaImage
              src={media.backdrop}
              alt={localizedTitle}
              loading="eager"
              className="h-full w-full object-cover opacity-80"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#17191D] via-black/45 to-transparent"
            />
            <div className="absolute inset-x-5 bottom-4">
              <p className="text-xs font-mono-tabular text-[#2D6200] dark:text-[#70E000]">{room.code}</p>
              <h1 className="text-xl sm:text-2xl font-bold text-[#141815] dark:text-[#F5F5F5] mt-0.5 truncate">
                {localizedTitle}
              </h1>
            </div>
          </div>

          <div className="p-5 space-y-5">
            <div className="flex items-center justify-between gap-3 text-xs text-[#555E58] dark:text-[#A0A4AB]">
              <span>
                {copy.hostedBy}: <strong className="text-[#141815] dark:text-[#F5F5F5]">{room.hostName}</strong>
              </span>
              <button
                type="button"
                onClick={() => void handleCopyInvite()}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2D6200] dark:text-[#70E000] hover:underline cursor-pointer"
              >
                <AppIcon name={copiedLink ? 'ui.check' : 'party.copyCode'} size={14} />
                <span>{copiedLink ? copy.copiedLink : copy.copyInviteLink}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#111412]/10 dark:border-white/10">
              <button
                type="button"
                onClick={() => void toggleReady(!isReady)}
                aria-pressed={isReady}
                className={`inline-flex items-center gap-2 h-10 px-4 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                  isReady
                    ? 'bg-[#70E000]/15 border-[#70E000]/50 text-[#2D6200] dark:text-[#70E000]'
                    : 'bg-[#ECEFED] dark:bg-[#202329] border-[#111412]/10 dark:border-white/10 text-[#141815] dark:text-[#F5F5F5]'
                }`}
              >
                <AppIcon name="ui.check" size={14} />
                <span>{isReady ? copy.readyToggleReady : copy.readyToggleMark}</span>
              </button>

              {isHost ? (
                <button
                  type="button"
                  disabled={room.status === 'countdown'}
                  onClick={() => void startScreeningCountdown()}
                  className="fenzo-wp-launch-btn inline-flex items-center gap-2 h-10 px-5 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer"
                >
                  <AppIcon name="media.play" size="xs" filled stateMotion="play" />
                  <span>{copy.startWatching}</span>
                </button>
              ) : (
                <span className="text-xs text-[#555E58] dark:text-[#A0A4AB]">{copy.waitingForHost}</span>
              )}
            </div>
          </div>
        </div>

        {/* Members List */}
        <aside className="md:col-span-5 rounded-2xl bg-white dark:bg-[#17191D] border border-[#111412]/10 dark:border-white/10 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#141815] dark:text-[#F5F5F5]">
              <AppIcon name="party.participants" size={14} tone="active" />
              <span>{copy.participantsHeading}</span>
            </span>
            <span className="text-xs font-mono-tabular text-[#555E58] dark:text-[#A0A4AB]">
              {room.participants.length}/{room.settings.maxCapacity}
            </span>
          </div>

          <div className="space-y-1.5">
            {room.participants.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between gap-2.5 rounded-lg bg-[#ECEFED] dark:bg-[#202329] px-3 py-2"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <ParticipantAvatar
                    name={p.name}
                    avatarUrl={p.avatarUrl}
                    isHost={p.role === 'host'}
                    isOnline={p.isOnline}
                    size="sm"
                  />
                  <span className="text-xs font-medium text-[#141815] dark:text-[#F5F5F5] truncate">{p.name}</span>
                </div>
                <span
                  className={`text-[11px] shrink-0 ${
                    p.isReady ? 'text-[#2D6200] dark:text-[#70E000]' : 'text-[#555E58] dark:text-[#A0A4AB]'
                  }`}
                >
                  {p.isReady ? commonCopy.ready : commonCopy.notReady}
                </span>
              </div>
            ))}
          </div>
        </aside>
      </div>

      {/* Countdown Overlay */}
      <AnimatePresence>
        {countdownStep !== null && (
          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/90 select-none"
          >
            <div
              key={String(countdownStep)}
              className="fenzo-wp-countdown-digit text-center space-y-4"
            >
              <span
                className={`block font-bold ${
                  countdownStep === 'play'
                    ? 'text-4xl text-[#141815] dark:text-[#F5F5F5]'
                    : 'text-7xl font-mono-tabular text-[#2D6200] dark:text-[#70E000]'
                }`}
              >
                {countdownStep === 'play' ? copy.countdownPlayWord : countdownStep}
              </span>
              <p className="text-xs text-[#555E58] dark:text-[#A0A4AB]">{copy.countdownSubtitle}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <InvitationPanel
        isOpen={inviteOpen}
        room={room}
        language={language}
        onClose={() => setInviteOpen(false)}
      />

      <WatchPartyConfirmModal
        isOpen={confirmLeave}
        title={cinemaCopy.leaveConfirmTitle}
        body={cinemaCopy.leaveConfirmBody}
        confirmLabel={cinemaCopy.confirmLeave}
        cancelLabel={commonCopy.cancel}
        onCancel={() => setConfirmLeave(false)}
        onConfirm={() => {
          setConfirmLeave(false);
          void leaveActiveRoom();
        }}
      />
    </section>
  );
};
