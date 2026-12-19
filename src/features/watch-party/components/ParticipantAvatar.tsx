import React from 'react';
import { getInitials } from '../utils/roomHelpers';

interface ParticipantAvatarProps {
  name: string;
  avatarUrl?: string;
  isHost?: boolean;
  isOnline?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES = {
  sm: 'h-7 w-7 text-[11px]',
  md: 'h-9 w-9 text-xs',
  lg: 'h-11 w-11 text-sm',
};

export const ParticipantAvatar: React.FC<ParticipantAvatarProps> = ({
  name,
  avatarUrl,
  isHost = false,
  isOnline = true,
  size = 'md',
}) => {
  return (
    <div className="relative inline-flex shrink-0">
      <div
        className={`${SIZE_CLASSES[size]} relative overflow-hidden rounded-full flex items-center justify-center font-semibold tracking-tight ${
          isHost
            ? 'bg-[#ECEFED] dark:bg-[#202329] text-[#2D6200] dark:text-[#70E000] ring-1 ring-[#70E000]/55'
            : 'bg-[#E5E9E6] dark:bg-[#24272D] text-[#141815] dark:text-[#F5F5F5] ring-1 ring-[#111412]/10 dark:ring-white/10'
        }`}
      >
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={name}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        ) : (
          <span>{getInitials(name)}</span>
        )}
      </div>

      <span
        aria-hidden="true"
        className={`absolute bottom-0 end-0 h-2 w-2 rounded-full ring-2 ring-[#17191D] ${
          isOnline ? 'bg-[#70E000]' : 'bg-[#A0A4AB]/50'
        }`}
      />
    </div>
  );
};
