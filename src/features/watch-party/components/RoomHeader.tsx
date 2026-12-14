import React from 'react';
import {
  PanelRightClose,
  PanelRightOpen,
  Radio,
  RefreshCw,
  Settings,
  UserPlus,
  Users,
} from 'lucide-react';
import { Language } from '../../../types/streaming';
import { FenzoWordmark } from '../../../components/FenzoWordmark';
import { SyncDriftDiagnostics, WatchPartyRoom } from '../types/watchParty';
import { WATCH_PARTY_COPY } from '../utils/watchPartyCopy';

interface RoomHeaderProps {
  room: WatchPartyRoom;
  language: Language;
  diagnostics: SyncDriftDiagnostics;
  isReconnecting: boolean;
  chatCollapsed: boolean;
  onToggleChatCollapsed: () => void;
  onOpenInvite: () => void;
  onOpenSettings: () => void;
}

export const RoomHeader: React.FC<RoomHeaderProps> = ({
  room,
  language,
  diagnostics,
  isReconnecting,
  chatCollapsed,
  onToggleChatCollapsed,
  onOpenInvite,
  onOpenSettings,
}) => {
  const copy = WATCH_PARTY_COPY[language].cinema;
  const commonCopy = WATCH_PARTY_COPY[language].common;

  const onlineCount = room.participants.filter((p) => p.isOnline).length;
  const syncStatusLabel = isReconnecting
    ? copy.reconnectingLabel
    : diagnostics.correctionApplied === 'rate'
    ? copy.syncingRateLabel
    : copy.liveSyncLabel;

  return (
    <header className="flex flex-wrap items-center justify-between gap-2.5 px-3 sm:px-5 py-2.5 bg-[#101114]/95 border-b border-[#9D9FA8]/24">
      <div className="flex items-center gap-3 min-w-0">
        <FenzoWordmark variant="mark" size="sm" className="shrink-0" />
        <span aria-hidden="true" className="hidden sm:inline-block h-5 w-px bg-[#3E414A]/30" />
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-xs sm:text-sm font-extrabold text-[#F5F5F7] truncate max-w-[180px] sm:max-w-[320px]">
              {room.name}
            </h1>
            <span className="hidden md:inline font-mono-tabular text-[11px] font-bold text-[#70E000]">
              {room.code}
            </span>
          </div>
          <p className="hidden sm:block text-[10px] text-[#9D9FA8]">
            {room.settings.controlMode === 'host-only'
              ? copy.hostControlsNotice
              : copy.sharedControlsNotice}{' '}
            · {commonCopy.demoNoticeBadge}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {/* Live Sync Status Indicator */}
        <div
          className={`inline-flex items-center gap-1.5 rounded-[4px] border px-2.5 py-1.5 text-[11px] font-semibold ${
            isReconnecting
              ? 'bg-[#191A1F] border-[#70E000]/60 text-[#70E000]'
              : 'bg-[#191A1F] border-[#9D9FA8]/45 text-[#F5F5F7]'
          }`}
        >
          {isReconnecting ? (
            <RefreshCw className="h-3 w-3 animate-spin" />
          ) : (
            <Radio className="h-3 w-3 text-[#C4C8D0]" />
          )}
          <span>{syncStatusLabel}</span>
          <span className="hidden lg:inline font-mono-tabular text-[#9D9FA8]">
            · {Math.round(Math.abs(diagnostics.driftSeconds) * 1000)}ms
          </span>
        </div>

        {/* Participant Count */}
        <div className="hidden sm:inline-flex items-center gap-1.5 rounded-[4px] bg-[#191A1F] border border-[#9D9FA8]/35 px-2.5 py-1.5 text-[11px] font-mono-tabular font-bold text-[#F5F5F7]">
          <Users className="h-3.5 w-3.5 text-[#70E000]" />
          <span>
            {onlineCount}/{room.settings.maxCapacity}
          </span>
        </div>

        {/* Invite Shortcut */}
        <button
          type="button"
          onClick={onOpenInvite}
          className="fenzo-btn fenzo-btn-secondary fenzo-btn-on-dark min-h-[36px] px-3 text-[11px] sm:text-xs"
        >
          <UserPlus className="h-3.5 w-3.5" />
          <span className="hidden md:inline">{WATCH_PARTY_COPY[language].lobby.inviteFriends}</span>
        </button>

        {/* Room Settings */}
        <button
          type="button"
          onClick={onOpenSettings}
          aria-label={WATCH_PARTY_COPY[language].lobby.roomSettings}
          title={WATCH_PARTY_COPY[language].lobby.roomSettings}
          className="fenzo-btn fenzo-btn-icon fenzo-btn-on-dark h-9 w-9"
        >
          <Settings className="h-4 w-4" />
        </button>

        {/* Desktop Collapsible Chat Panel Toggle */}
        <button
          type="button"
          onClick={onToggleChatCollapsed}
          aria-label={chatCollapsed ? copy.expandChat : copy.collapseChat}
          title={chatCollapsed ? copy.expandChat : copy.collapseChat}
          className="hidden lg:inline-flex fenzo-btn fenzo-btn-secondary fenzo-btn-on-dark min-h-[36px] px-3 text-xs"
        >
          {chatCollapsed ? (
            <PanelRightOpen className="h-3.5 w-3.5" />
          ) : (
            <PanelRightClose className="h-3.5 w-3.5 text-[#70E000]" />
          )}
          <span className="hidden xl:inline">
            {chatCollapsed ? copy.expandChat : copy.collapseChat}
          </span>
        </button>
      </div>
    </header>
  );
};
