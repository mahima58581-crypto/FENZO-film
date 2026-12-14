import React from 'react';
import { Crown } from 'lucide-react';
import { getInitials } from '../utils/roomHelpers';

interface ParticipantAvatarProps {
  name: string;
  avatarUrl?: string;
  isHost?: boolean;
  isOnline?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES = {
  sm: 'h-7 w-7 text-[10px]',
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
        className={`${SIZE_CLASSES[size]} relative overflow-hidden rounded-[5px] flex items-center justify-center font-bold tracking-tight ${
          isHost
            ? 'bg-gradient-to-br from-[#191A1F] to-[#101114] text-[#70E000] border border-[#70E000]/80 shadow-[0_0_12px_-3px_rgba(112,224,0,0.45)]'
            : 'bg-gradient-to-br from-[#191A1F] to-[#101114] text-[#F5F5F7] border border-[#9D9FA8]/55'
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

      {isHost && (
        <span
          aria-hidden="true"
          className="absolute -top-1.5 -end-1.5 flex h-4 w-4 items-center justify-center rounded-[3px] bg-[#101114] border border-[#70E000] text-[#70E000] shadow-[0_0_8px_rgba(112,224,0,0.5)]"
        >
          <Crown className="h-2.5 w-2.5" />
        </span>
      )}

      {!isHost && (
        <span
          aria-hidden="true"
          className={`absolute -bottom-0.5 -end-0.5 h-2.5 w-2.5 rounded-[2px] border border-[#101114] ${
            isOnline ? 'bg-[#70E000]' : 'bg-[#9D9FA8]'
          }`}
        />
      )}
    </div>
  );
};
