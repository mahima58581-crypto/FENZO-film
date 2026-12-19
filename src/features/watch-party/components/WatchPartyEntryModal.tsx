import React, { useEffect } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { AppIcon } from '../../../components/icons';
import { Language, MediaItem, tText } from '../../../types/streaming';
import { MediaImage } from '../../../components/MediaImage';
import { useWatchParty } from '../hooks/useWatchParty';
import { WATCH_PARTY_COPY } from '../utils/watchPartyCopy';
import { CreateRoomModal } from './CreateRoomModal';
import { JoinRoomModal } from './JoinRoomModal';
import { WatchPartyHistory } from './WatchPartyHistory';

interface WatchPartyEntryModalProps {
  language: Language;
}

export const WatchPartyEntryModal: React.FC<WatchPartyEntryModalProps> = ({ language }) => {
  const {
    entryModalMode,
    entrySeedMedia,
    entrySeedEpisodeId,
    entrySeedSeasonNumber,
    entrySeedInviteCode,
    invitations,
    history,
    openCreateRoomModal,
    openJoinRoomModal,
    closeEntryModal,
    acceptInvitation,
    declineInvitation,
  } = useWatchParty();

  const copy = WATCH_PARTY_COPY[language];
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (entryModalMode !== 'chooser') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeEntryModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [entryModalMode, closeEntryModal]);

  if (!entryModalMode) return null;

  if (entryModalMode === 'create' && entrySeedMedia) {
    return (
      <CreateRoomModal
        isOpen
        media={entrySeedMedia}
        language={language}
        initialEpisodeId={entrySeedEpisodeId}
        initialSeasonNumber={entrySeedSeasonNumber}
        onClose={closeEntryModal}
      />
    );
  }

  if (entryModalMode === 'join') {
    return (
      <JoinRoomModal
        isOpen
        language={language}
        initialInput={entrySeedInviteCode}
        onClose={closeEntryModal}
      />
    );
  }

  const media: MediaItem | null = entrySeedMedia;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={copy.common.watchTogether}
      onClick={closeEntryModal}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-3 sm:p-6 overflow-y-auto"
    >
      <motion.div
        initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 14, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="fenzo-wp-panel-gold relative w-full max-w-3xl overflow-hidden my-auto"
      >
        <div aria-hidden="true" className="h-[2px] w-full fenzo-wp-metallic-line" />

        <div className="p-5 sm:p-7 max-h-[88vh] overflow-y-auto no-scrollbar space-y-6">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#111412]/[0.08] dark:border-white/[0.08]">
            <div className="flex items-start gap-3">
              {media && (
                <div className="hidden sm:block h-20 w-14 shrink-0 overflow-hidden rounded-[9px] border border-[#70E000]/45 bg-[#F4F6F5] dark:bg-[#0B0D0E]">
                  <MediaImage
                    src={media.poster}
                    alt={tText(media.title, language)}
                    className="h-full w-full"
                  />
                </div>
              )}
              <div>
                <p className="text-[11px] font-bold tracking-[0.14em] text-[#2D6200] dark:text-[#70E000]">
                  {copy.common.brandTag}
                </p>
                <h2 className="mt-1 text-xl sm:text-2xl font-black text-[#141815] dark:text-[#F5F7F5]">
                  {copy.common.watchTogether}
                </h2>
                <p className="mt-0.5 text-xs sm:text-sm text-[#555E58] dark:text-[#92999A]">
                  {media ? tText(media.title, language) : copy.common.watchTogetherSubtitle}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={closeEntryModal}
              aria-label={copy.common.close}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] border border-[#111412]/12 dark:border-white/12 bg-[#F4F6F5] dark:bg-[#111416] text-[#555E58] dark:text-[#92999A] hover:border-[#70E000]/50 hover:text-[#141815] dark:hover:text-[#F5F7F5] cursor-pointer"
            >
              <AppIcon name="ui.close" size="xs" />
            </button>
          </div>

          {/* Primary Actions: Create a Room | Join a Room */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() =>
                openCreateRoomModal(media ?? undefined, entrySeedEpisodeId, entrySeedSeasonNumber)
              }
              className="fenzo-wp-card group flex flex-col justify-between gap-4 p-5 text-start cursor-pointer border-[#70E000]/35 hover:border-[#70E000]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-[11px] bg-[#F4F6F5] dark:bg-[#0B0D0E] border border-[#70E000]/55 text-[#2D6200] dark:text-[#70E000]">
                  <AppIcon name="ui.plus" size="md" />
                </span>
                <AppIcon name="nav.movies" size="xs" className="text-[#555E58] dark:text-[#92999A] group-hover:text-[#2D6200] dark:group-hover:text-[#70E000] transition-colors" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[#141815] dark:text-[#F5F7F5] group-hover:text-[#2D6200] dark:group-hover:text-[#70E000] transition-colors">
                  {copy.common.createRoom}
                </h3>
                <p className="mt-1 text-xs text-[#555E58] dark:text-[#92999A] leading-relaxed">
                  {copy.create.subtitle}
                </p>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#2D6200] dark:text-[#70E000]">
                <span>{copy.common.createRoom}</span>
                <AppIcon name="ui.chevronRight" size={14} className="transition-transform group-hover:translate-x-1 rtl:rotate-180" />
              </div>
            </button>

            <button
              type="button"
              onClick={() => openJoinRoomModal()}
              className="fenzo-wp-card group flex flex-col justify-between gap-4 p-5 text-start cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-[11px] bg-[#F4F6F5] dark:bg-[#0B0D0E] border border-[#111412]/15 dark:border-white/15 text-[#141815] dark:text-[#F5F7F5]">
                  <AppIcon name="party.code" size="md" tone="active" />
                </span>
                <AppIcon name="party.participants" size="xs" className="text-[#555E58] dark:text-[#92999A] group-hover:text-[#141815] dark:group-hover:text-[#F5F7F5] transition-colors" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[#141815] dark:text-[#F5F7F5]">
                  {copy.common.joinRoom}
                </h3>
                <p className="mt-1 text-xs text-[#555E58] dark:text-[#92999A] leading-relaxed">
                  {copy.join.subtitle}
                </p>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#141815] dark:text-[#F5F7F5]">
                <span>{copy.common.joinRoom}</span>
                <AppIcon name="ui.chevronRight" size={14} className="transition-transform group-hover:translate-x-1 rtl:rotate-180" />
              </div>
            </button>
          </div>

          {/* Invitations & Recently Joined Rooms */}
          <WatchPartyHistory
            compact
            language={language}
            invitations={invitations}
            history={history}
            onAcceptInvite={async (inv) => {
              await acceptInvitation(inv.id, false);
            }}
            onDeclineInvite={(id) => declineInvitation(id)}
            onPreviewInvite={(code) => openJoinRoomModal(code)}
            onRejoinRoom={(code) => openJoinRoomModal(code)}
          />
        </div>
      </motion.div>
    </div>
  );
};
