import React from 'react';
import { AppIcon } from '../../../components/icons';
import { Language } from '../../../types/streaming';
import { WatchPartyRoom } from '../types/watchParty';
import { WATCH_PARTY_COPY } from '../utils/watchPartyCopy';

interface RoomHeaderProps {
  room: WatchPartyRoom;
  language: Language;
  chatCollapsed: boolean;
  onToggleChatCollapsed: () => void;
  onOpenInvite: () => void;
  onRequestLeave: () => void;
}

export const RoomHeader: React.FC<RoomHeaderProps> = ({
  room,
  language,
  chatCollapsed,
  onToggleChatCollapsed,
  onOpenInvite,
  onRequestLeave,
}) => {
  const copy = WATCH_PARTY_COPY[language].cinema;
  const commonCopy = WATCH_PARTY_COPY[language].common;

  const onlineCount = room.participants.filter((p) => p.isOnline).length;
  const isPublic = room.settings.privacy === 'public';
  const privacyText = copy.privacyLabels[room.settings.privacy] ?? copy.privacyLabels.private;

  return (
    <header className="w-full h-14 px-4 sm:px-6 bg-[#F4F6F5] dark:bg-[#080A09] border-b border-[#111412]/10 dark:border-white/10 flex items-center justify-between gap-3 shrink-0">
      {/* Start side (Right in RTL): Back, Room Name, Privacy */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onRequestLeave}
          aria-label={commonCopy.back}
          title={commonCopy.back}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#555E58] dark:text-[#A0A4AB] hover:text-[#141815] dark:hover:text-[#F5F5F5] hover:bg-white dark:hover:bg-[#17191D] transition-colors duration-150 cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#70E000]"
        >
          <AppIcon name="ui.back" size="sm" interactive className="rtl:rotate-180" />
        </button>

        <div className="flex items-center gap-2.5 min-w-0">
          <h1 className="text-sm sm:text-[15px] font-semibold text-[#141815] dark:text-[#F5F5F5] truncate max-w-[160px] sm:max-w-[320px] lg:max-w-[440px]">
            {room.name}
          </h1>

          <span aria-hidden="true" className="hidden sm:inline text-white/15">
            ·
          </span>

          <span className="hidden sm:inline-flex items-center gap-1 text-xs text-[#555E58] dark:text-[#A0A4AB] whitespace-nowrap shrink-0">
            <AppIcon name={isPublic ? 'party.public' : 'party.private'} size={14} tone="default" />
            <span>{privacyText}</span>
          </span>
        </div>
      </div>

      {/* Opposite side (Left in RTL): Member Count, Invite, Chat Toggle (md+), Leave */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Member Count */}
        <div
          className="inline-flex items-center gap-1.5 px-2.5 h-9 text-xs font-mono-tabular text-[#555E58] dark:text-[#A0A4AB]"
          title={`${onlineCount} / ${room.settings.maxCapacity} ${copy.membersLabel}`}
        >
          <AppIcon name="party.participants" size={15} tone="active" />
          <span className="text-[#141815] dark:text-[#F5F5F5] font-medium">{onlineCount}</span>
          <span className="hidden sm:inline text-[#555E58]/60 dark:text-[#A0A4AB]/60">/{room.settings.maxCapacity}</span>
        </div>

        {/* Invite Friends Button with FENZO Green Hover */}
        <button
          type="button"
          onClick={onOpenInvite}
          className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-white dark:bg-[#17191D] border border-[#111412]/10 dark:border-white/10 text-xs font-medium text-[#141815] dark:text-[#F5F5F5] hover:bg-[#70E000]/15 hover:border-[#70E000]/70 hover:text-[#2D6200] dark:hover:text-[#70E000] transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#70E000]"
        >
          <AppIcon name="party.invite" size={15} interactive />
          <span className="hidden sm:inline">{copy.inviteShort}</span>
        </button>

        {/* Collapse / Expand Sidebar Toggle (Desktop & Tablet) */}
        <button
          type="button"
          onClick={onToggleChatCollapsed}
          aria-label={chatCollapsed ? copy.expandChat : copy.collapseChat}
          title={chatCollapsed ? copy.expandChat : copy.collapseChat}
          className={`hidden md:inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border text-xs font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#70E000] ${
            !chatCollapsed
              ? 'bg-[#ECEFED] dark:bg-[#202329] border-[#70E000]/35 text-[#141815] dark:text-[#F5F5F5]'
              : 'bg-white dark:bg-[#17191D] border-[#111412]/10 dark:border-white/10 text-[#555E58] dark:text-[#A0A4AB] hover:text-[#141815] dark:hover:text-[#F5F5F5] hover:border-[#111412]/20 dark:hover:border-white/20'
          }`}
        >
          <AppIcon name="party.chat" size={15} active={!chatCollapsed} interactive />
          <span className="hidden lg:inline">
            {chatCollapsed ? copy.expandChat : copy.collapseChat}
          </span>
        </button>

        {/* Leave Room Button */}
        <button
          type="button"
          onClick={onRequestLeave}
          aria-label={copy.leaveRoom}
          title={copy.leaveRoom}
          className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-white dark:bg-[#17191D] border border-[#111412]/10 dark:border-white/10 text-xs font-medium text-[#555E58] dark:text-[#A0A4AB] hover:bg-red-500/10 hover:border-red-500/35 hover:text-red-400 transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
        >
          <AppIcon name="party.leave" size={15} interactive />
          <span className="hidden sm:inline">{copy.leaveRoom}</span>
        </button>
      </div>
    </header>
  );
};
