import { useMemo } from 'react';
import { useWatchPartyContext } from '../context/WatchPartyContext';

export function useParticipants() {
  const {
    viewer,
    activeRoom,
    muteParticipant,
    removeParticipant,
    transferHost,
    endRoomForAll,
    updateSettings,
  } = useWatchPartyContext();

  const isHost = Boolean(activeRoom && activeRoom.hostId === viewer.userId);
  const participants = activeRoom?.participants ?? [];

  const onlineCount = useMemo(
    () => participants.filter((p) => p.isOnline).length,
    [participants]
  );

  const hostDisconnected = useMemo(() => {
    if (!activeRoom) return false;
    const host = participants.find((p) => p.userId === activeRoom.hostId);
    return Boolean(host && !host.isOnline);
  }, [activeRoom, participants]);

  return {
    participants,
    onlineCount,
    isHost,
    hostDisconnected,
    muteParticipant,
    removeParticipant,
    transferHost,
    endRoomForAll,
    toggleRestrictAccess: (restrictNewJoins: boolean) =>
      updateSettings({ restrictNewJoins }),
  };
}
