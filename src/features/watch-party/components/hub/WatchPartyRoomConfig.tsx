import React from 'react';
import {
  ChevronRight,
  Crown,
  Lock,
  MessageSquare,
  Play,
  ShieldCheck,
  SlidersHorizontal,
  UserPlus,
  Users,
} from 'lucide-react';
import { Language } from '../../../../types/streaming';
import { HostControlMode, RoomPrivacy } from '../../types/watchParty';
import { WATCH_PARTY_COPY } from '../../utils/watchPartyCopy';

interface WatchPartyRoomConfigProps {
  language: Language;
  roomName: string;
  controlMode: HostControlMode;
  privacy: RoomPrivacy;
  maxCapacity: number;
  chatEnabled: boolean;
  allowParticipantInvites: boolean;
  totalInvitesReady: number;
  canLaunch: boolean;
  submitting: boolean;
  onRoomNameChange: (value: string) => void;
  onControlModeChange: (mode: HostControlMode) => void;
  onPrivacyChange: (privacy: RoomPrivacy) => void;
  onMaxCapacityChange: (capacity: number) => void;
  onToggleChat: () => void;
  onToggleParticipantInvites: () => void;
}

export const WatchPartyRoomConfig: React.FC<WatchPartyRoomConfigProps> = ({
  language,
  roomName,
  controlMode,
  privacy,
  maxCapacity,
  chatEnabled,
  allowParticipantInvites,
  totalInvitesReady,
  canLaunch,
  submitting,
  onRoomNameChange,
  onControlModeChange,
  onPrivacyChange,
  onMaxCapacityChange,
  onToggleChat,
  onToggleParticipantInvites,
}) => {
  const copy = WATCH_PARTY_COPY[language];
  const hubCopy = copy.hub;
  const createCopy = copy.create;

  return (
    <div className="pt-6 border-t border-white/[0.08] space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base sm:text-lg font-extrabold text-[#F5F7F5] flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-[8px] bg-[#70E000]/12 border border-[#70E000]/30 text-[#70E000]">
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <span>{hubCopy.step3Title}</span>
        </h2>
      </div>

      {/* Room Name + Seat Capacity */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-end">
        <div className="sm:col-span-7">
          <label
            htmlFor="wp-quick-room-name"
            className="block text-xs font-bold text-[#F5F7F5] mb-1.5"
          >
            {createCopy.roomNameLabel}
          </label>
          <input
            id="wp-quick-room-name"
            type="text"
            maxLength={70}
            value={roomName}
            onChange={(e) => onRoomNameChange(e.target.value)}
            placeholder={createCopy.roomNamePlaceholder}
            className="fenzo-wp-input px-3.5 py-2.5 text-xs sm:text-sm"
          />
        </div>

        <div className="sm:col-span-5">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-bold text-[#F5F7F5]">{createCopy.capacityLabel}</span>
            <span className="font-mono-tabular text-[11px] font-bold text-[#70E000]">
              {maxCapacity} {createCopy.capacityUnit}
            </span>
          </div>
          <div className="grid grid-cols-4 gap-1.5 rounded-[12px] bg-[#0B0D0E] p-1 border border-white/10">
            {[4, 6, 8, 12].map((cap) => {
              const active = maxCapacity === cap;
              return (
                <button
                  key={cap}
                  type="button"
                  onClick={() => onMaxCapacityChange(cap)}
                  aria-pressed={active}
                  className={`rounded-[8px] py-2 font-mono-tabular text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#202527] text-[#70E000] border border-[#70E000]/45'
                      : 'text-[#92999A] border border-transparent hover:text-[#F5F7F5]'
                  }`}
                >
                  {cap}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Privacy & Playback Control Segmented Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <p className="text-xs font-bold text-[#F5F7F5]">{createCopy.controlModeLabel}</p>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                {
                  id: 'shared',
                  label: createCopy.sharedControlsLabel,
                  icon: Users,
                },
                {
                  id: 'host-only',
                  label: createCopy.hostOnlyLabel,
                  icon: Crown,
                },
              ] as const
            ).map((opt) => {
              const Icon = opt.icon;
              const active = controlMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onControlModeChange(opt.id)}
                  aria-pressed={active}
                  className={`flex items-center gap-2 rounded-[12px] border px-3 py-2.5 text-start text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? 'border-[#70E000]/65 bg-[#70E000]/10 text-[#F5F7F5] shadow-[0_0_18px_-8px_rgba(112,224,0,0.5)]'
                      : 'border-white/10 bg-[#111416] text-[#92999A] hover:border-white/25 hover:text-[#F5F7F5]'
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 shrink-0 ${active ? 'text-[#70E000]' : ''}`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold text-[#F5F7F5]">{createCopy.privacyLabel}</p>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                {
                  id: 'private',
                  label: createCopy.privacyPrivate,
                  icon: Lock,
                },
                {
                  id: 'invite-only',
                  label: createCopy.privacyInviteOnly,
                  icon: ShieldCheck,
                },
              ] as const
            ).map((opt) => {
              const Icon = opt.icon;
              const active = privacy === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onPrivacyChange(opt.id)}
                  aria-pressed={active}
                  className={`flex items-center gap-2 rounded-[12px] border px-3 py-2.5 text-start text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? 'border-[#70E000]/65 bg-[#70E000]/10 text-[#F5F7F5] shadow-[0_0_18px_-8px_rgba(112,224,0,0.5)]'
                      : 'border-white/10 bg-[#111416] text-[#92999A] hover:border-white/25 hover:text-[#F5F7F5]'
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 shrink-0 ${active ? 'text-[#70E000]' : ''}`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Interactive Toggle Switches for Chat & Guest Invites */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onToggleChat}
          aria-pressed={chatEnabled}
          className="flex items-center justify-between gap-3 rounded-[12px] border border-white/10 bg-[#111416] px-3.5 py-2.5 text-xs transition-colors hover:border-white/20 cursor-pointer"
        >
          <span className="flex items-center gap-2 font-semibold text-[#F5F7F5]">
            <MessageSquare
              className={`h-4 w-4 ${chatEnabled ? 'text-[#70E000]' : 'text-[#92999A]'}`}
              aria-hidden="true"
            />
            <span>{createCopy.chatAvailabilityLabel}</span>
          </span>
          <span
            aria-hidden="true"
            className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors ${
              chatEnabled ? 'bg-[#70E000]' : 'bg-[#202527]'
            }`}
          >
            <span
              className={`h-4 w-4 rounded-full transition-transform ${
                chatEnabled
                  ? 'translate-x-4 rtl:-translate-x-4 bg-[#0B0D0E]'
                  : 'translate-x-0 bg-[#92999A]'
              }`}
            />
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleParticipantInvites}
          aria-pressed={allowParticipantInvites}
          className="flex items-center justify-between gap-3 rounded-[12px] border border-white/10 bg-[#111416] px-3.5 py-2.5 text-xs transition-colors hover:border-white/20 cursor-pointer"
        >
          <span className="flex items-center gap-2 font-semibold text-[#F5F7F5]">
            <UserPlus
              className={`h-4 w-4 ${allowParticipantInvites ? 'text-[#70E000]' : 'text-[#92999A]'}`}
              aria-hidden="true"
            />
            <span>{createCopy.invitePermissionsLabel}</span>
          </span>
          <span
            aria-hidden="true"
            className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors ${
              allowParticipantInvites ? 'bg-[#70E000]' : 'bg-[#202527]'
            }`}
          >
            <span
              className={`h-4 w-4 rounded-full transition-transform ${
                allowParticipantInvites
                  ? 'translate-x-4 rtl:-translate-x-4 bg-[#0B0D0E]'
                  : 'translate-x-0 bg-[#92999A]'
              }`}
            />
          </span>
        </button>
      </div>

      {/* Primary Emerald Launch CTA */}
      <div className="pt-2">
        <button
          type="submit"
          disabled={!canLaunch || submitting}
          className="fenzo-wp-launch-btn group flex w-full items-center justify-center gap-3 rounded-[14px] px-6 py-4 text-sm sm:text-base font-black cursor-pointer"
        >
          {submitting ? (
            <span
              className="h-4 w-4 animate-spin rounded-full border-2 border-[#0B0D0E]/35 border-t-[#0B0D0E]"
              aria-hidden="true"
            />
          ) : (
            <Play
              className="h-4 w-4 fill-current transition-transform duration-200 group-hover:scale-110"
              aria-hidden="true"
            />
          )}

          <span>
            {submitting
              ? createCopy.creatingCta
              : totalInvitesReady > 0
              ? `${hubCopy.launchWithInvitesCta} (${totalInvitesReady})`
              : hubCopy.launchSoloCta}
          </span>

          <ChevronRight
            className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1"
            aria-hidden="true"
          />
        </button>
      </div>
    </div>
  );
};
