import React, { useState } from 'react';
import { AppIcon } from '../../../components/icons';
import { Language } from '../../../types/streaming';
import { useParticipants } from '../hooks/useParticipants';
import { WATCH_PARTY_COPY } from '../utils/watchPartyCopy';
import { ParticipantAvatar } from './ParticipantAvatar';

interface ParticipantListProps {
  language: Language;
  viewerId: string;
}

export const ParticipantList: React.FC<ParticipantListProps> = ({
  language,
  viewerId,
}) => {
  const copy = WATCH_PARTY_COPY[language].participants;
  const commonCopy = WATCH_PARTY_COPY[language].common;
  const cinemaCopy = WATCH_PARTY_COPY[language].cinema;

  const {
    participants,
    onlineCount,
    isHost,
    hostDisconnected,
    muteParticipant,
    removeParticipant,
    transferHost,
  } = useParticipants();

  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  return (
    <div className="flex h-full flex-col min-h-0">
      {/* Compact Members Header */}
      <div className="flex items-center justify-between px-1 pb-2.5">
        <span className="text-xs font-semibold text-[#555E58] dark:text-[#A0A4AB]">{cinemaCopy.membersLabel}</span>
        <span className="text-xs font-mono-tabular text-[#555E58] dark:text-[#A0A4AB]">
          {onlineCount} {copy.onlineCount}
        </span>
      </div>

      {hostDisconnected && (
        <div className="mb-2.5 rounded-lg bg-[#ECEFED] dark:bg-[#202329] border border-[#111412]/10 dark:border-white/10 px-3 py-2 text-xs text-amber-300">
          {cinemaCopy.hostReconnectingNotice}
        </div>
      )}

      {/* Clean Scrollable Member Rows */}
      <div className="flex-1 overflow-y-auto no-scrollbar space-y-1 pe-0.5">
        {participants.map((p) => {
          const isSelf = p.userId === viewerId;
          const pIsHost = p.role === 'host';
          const menuOpen = openMenuId === p.id;

          return (
            <div
              key={p.id}
              className="relative flex items-center justify-between gap-2.5 rounded-lg px-2.5 py-2 hover:bg-[#ECEFED] dark:hover:bg-[#202329] transition-colors duration-150"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <ParticipantAvatar
                  name={p.name}
                  avatarUrl={p.avatarUrl}
                  isHost={pIsHost}
                  isOnline={p.isOnline}
                  size="sm"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[13px] font-medium text-[#141815] dark:text-[#F5F5F5] truncate">
                      {p.name}
                    </span>
                    {isSelf && (
                      <span className="text-[11px] text-[#555E58] dark:text-[#A0A4AB]">({commonCopy.youBadge})</span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-[#555E58] dark:text-[#A0A4AB]">
                    <span>{p.isOnline ? commonCopy.online : commonCopy.offline}</span>
                    {p.isMutedInChat && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-amber-300">{copy.mutedLabel}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {pIsHost && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#2D6200] dark:text-[#70E000]">
                    <AppIcon name="party.host" size={13} tone="active" />
                    <span>{commonCopy.hostBadge}</span>
                  </span>
                )}

                {isHost && !isSelf && (
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setOpenMenuId(menuOpen ? null : p.id)}
                      aria-label={p.name}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#555E58] dark:text-[#A0A4AB] hover:text-[#141815] dark:hover:text-[#F5F5F5] hover:bg-[#E5E9E6] dark:hover:bg-[#24272D] cursor-pointer"
                    >
                      <AppIcon name="ui.more" size="sm" interactive />
                    </button>

                    {menuOpen && (
                      <div className="absolute end-0 top-full mt-1 z-30 w-44 rounded-xl bg-[#E5E9E6] dark:bg-[#24272D] border border-[#111412]/10 dark:border-white/10 p-1.5 shadow-xl space-y-0.5">
                        <button
                          type="button"
                          onClick={() => {
                            void muteParticipant(p.userId, !p.isMutedInChat);
                            setOpenMenuId(null);
                          }}
                          className="w-full flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs text-[#141815] dark:text-[#F5F5F5] hover:bg-white dark:hover:bg-[#17191D] cursor-pointer"
                        >
                          <AppIcon
                            name={p.isMutedInChat ? 'party.micOn' : 'party.micOff'}
                            size={15}
                            active={p.isMutedInChat}
                          />
                          <span>{p.isMutedInChat ? copy.unmuteChat : copy.muteChat}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            void transferHost(p.userId);
                            setOpenMenuId(null);
                          }}
                          className="w-full flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs text-[#141815] dark:text-[#F5F5F5] hover:bg-white dark:hover:bg-[#17191D] cursor-pointer"
                        >
                          <AppIcon name="party.host" size={15} tone="active" />
                          <span>{copy.transferHost}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            void removeParticipant(p.userId);
                            setOpenMenuId(null);
                          }}
                          className="w-full flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs text-red-400 hover:bg-white dark:hover:bg-[#17191D] cursor-pointer"
                        >
                          <AppIcon name="party.kick" size={15} />
                          <span>{copy.removeUser}</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
