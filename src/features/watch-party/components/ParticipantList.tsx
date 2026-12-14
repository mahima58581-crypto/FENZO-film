import React from 'react';
import {
  Crown,
  Lock,
  Mic,
  MicOff,
  ShieldAlert,
  Unlock,
  UserMinus,
  Wifi,
} from 'lucide-react';
import { Language } from '../../../types/streaming';
import { useParticipants } from '../hooks/useParticipants';
import { WATCH_PARTY_COPY } from '../utils/watchPartyCopy';
import { ParticipantAvatar } from './ParticipantAvatar';

interface ParticipantListProps {
  language: Language;
  viewerId: string;
  restrictNewJoins: boolean;
}

export const ParticipantList: React.FC<ParticipantListProps> = ({
  language,
  viewerId,
  restrictNewJoins,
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
    endRoomForAll,
    toggleRestrictAccess,
  } = useParticipants();

  return (
    <div className="flex h-full flex-col min-h-0 space-y-3">
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#9D9FA8]/20">
        <span className="text-xs font-extrabold text-[#F5F5F7]">{copy.title}</span>
        <span className="font-mono-tabular text-[11px] font-bold text-[#70E000]">
          {onlineCount} {copy.onlineCount}
        </span>
      </div>

      {hostDisconnected && (
        <div className="flex items-start gap-2 rounded-[4px] bg-[#101114] border border-[#70E000]/50 p-2.5 text-[11px] text-[#70E000]">
          <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{cinemaCopy.hostReconnectingNotice}</span>
        </div>
      )}

      <div className="flex-1 overflow-y-auto no-scrollbar space-y-2">
        {participants.map((p) => {
          const isSelf = p.userId === viewerId;
          const pIsHost = p.role === 'host';
          return (
            <div
              key={p.id}
              className={`rounded-[5px] p-2.5 border ${
                pIsHost
                  ? 'bg-[#191A1F] border-[#70E000]/40'
                  : 'bg-[#101114]/85 border-[#9D9FA8]/22'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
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
                      <span className="text-xs font-bold text-[#F5F5F7] truncate">{p.name}</span>
                      {isSelf && (
                        <span className="text-[10px] font-semibold text-[#C4C8D0]">
                          ({commonCopy.youBadge})
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-[#9D9FA8]">
                      <Wifi
                        className={`h-3 w-3 ${
                          p.connectionQuality === 'reconnecting'
                            ? 'text-[#70E000]'
                            : 'text-[#C4C8D0]'
                        }`}
                      />
                      <span>{copy.connectionLabels[p.connectionQuality]}</span>
                      {p.isMutedInChat && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#70E000] font-semibold">{copy.mutedLabel}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {pIsHost && (
                  <span className="inline-flex items-center gap-1 rounded-[3px] bg-[#101114] border border-[#70E000]/50 px-1.5 py-0.5 text-[10px] font-bold text-[#70E000] shrink-0">
                    <Crown className="h-3 w-3" />
                    {commonCopy.hostBadge}
                  </span>
                )}
              </div>

              {/* Host Moderation Controls */}
              {isHost && !isSelf && (
                <div className="mt-2 pt-2 border-t border-[#9D9FA8]/16 flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void muteParticipant(p.userId, !p.isMutedInChat)}
                    className="inline-flex items-center gap-1 rounded-[4px] bg-[#191A1F] border border-[#9D9FA8]/35 px-2 py-1 text-[10px] font-semibold text-[#F5F5F7] hover:border-[#9D9FA8] cursor-pointer"
                  >
                    {p.isMutedInChat ? (
                      <Mic className="h-3 w-3 text-[#70E000]" />
                    ) : (
                      <MicOff className="h-3 w-3 text-[#C4C8D0]" />
                    )}
                    <span>{p.isMutedInChat ? copy.unmuteChat : copy.muteChat}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void transferHost(p.userId)}
                    className="inline-flex items-center gap-1 rounded-[4px] bg-[#191A1F] border border-[#70E000]/35 px-2 py-1 text-[10px] font-semibold text-[#70E000] hover:border-[#70E000] cursor-pointer"
                  >
                    <Crown className="h-3 w-3" />
                    <span>{copy.transferHost}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void removeParticipant(p.userId)}
                    className="inline-flex items-center gap-1 rounded-[4px] bg-[#191A1F] border border-[#9D9FA8]/30 px-2 py-1 text-[10px] font-semibold text-[#9D9FA8] hover:text-[#70E000] cursor-pointer"
                  >
                    <UserMinus className="h-3 w-3" />
                    <span>{copy.removeUser}</span>
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Host Room Lock & End Controls */}
      {isHost && (
        <div className="pt-2.5 border-t border-[#9D9FA8]/20 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => void toggleRestrictAccess(!restrictNewJoins)}
            className="fenzo-btn fenzo-btn-secondary fenzo-btn-on-dark min-h-[36px] px-2.5 text-[11px]"
          >
            {restrictNewJoins ? (
              <Unlock className="h-3.5 w-3.5 text-[#70E000]" />
            ) : (
              <Lock className="h-3.5 w-3.5" />
            )}
            <span className="truncate">
              {restrictNewJoins ? copy.restrictAccessOff : copy.restrictAccessOn}
            </span>
          </button>

          <button
            type="button"
            onClick={() => void endRoomForAll()}
            className="fenzo-btn fenzo-btn-destructive min-h-[36px] px-2.5 text-[11px]"
          >
            <span className="truncate">{copy.endRoom}</span>
          </button>
        </div>
      )}
    </div>
  );
};
