import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { CATALOG } from '../../../data/catalog';
import { MediaItem } from '../../../types/streaming';
import {
  CreateRoomInput,
  JoinValidationResult,
  WatchPartyHistoryEntry,
  WatchPartyInvitation,
  WatchPartyRoom,
  WatchPartyRoomSettings,
  WatchPartyViewerIdentity,
} from '../types/watchParty';
import { watchPartyService } from '../services/watchPartyService';

interface WatchPartyContextValue {
  viewer: WatchPartyViewerIdentity;
  activeRoom: WatchPartyRoom | null;
  invitations: WatchPartyInvitation[];
  roomInvitations: WatchPartyInvitation[];
  history: WatchPartyHistoryEntry[];
  entryModalMode: 'chooser' | 'create' | 'join' | null;
  entrySeedMedia: MediaItem | null;
  entrySeedEpisodeId?: string;
  entrySeedSeasonNumber?: number;
  entrySeedInviteCode?: string;
  openWatchTogetherForMedia: (
    media: MediaItem,
    episodeId?: string,
    seasonNumber?: number
  ) => void;
  openCreateRoomModal: (media?: MediaItem, episodeId?: string, seasonNumber?: number) => void;
  openJoinRoomModal: (prefillCodeOrLink?: string) => void;
  closeEntryModal: () => void;
  refreshHubLists: () => Promise<void>;
  createRoom: (input: CreateRoomInput) => Promise<WatchPartyRoom>;
  validateInvite: (rawCodeOrLink: string) => Promise<JoinValidationResult>;
  joinRoom: (roomId: string, inviteToken?: string) => Promise<WatchPartyRoom>;
  leaveActiveRoom: () => Promise<void>;
  setActiveRoomState: React.Dispatch<React.SetStateAction<WatchPartyRoom | null>>;
  toggleReady: (ready: boolean) => Promise<void>;
  startScreeningCountdown: () => Promise<void>;
  completeCountdownAndPlay: () => Promise<void>;
  updateSettings: (patch: Partial<WatchPartyRoomSettings>) => Promise<void>;
  muteParticipant: (targetUserId: string, muted: boolean) => Promise<void>;
  removeParticipant: (targetUserId: string) => Promise<void>;
  transferHost: (targetUserId: string) => Promise<void>;
  endRoomForAll: () => Promise<void>;
  inviteFriend: (friendName: string) => Promise<void>;
  acceptInvitation: (invitationId: string, asRecipientDemo?: boolean) => Promise<WatchPartyRoom>;
  declineInvitation: (invitationId: string) => Promise<void>;
  changeRoomMedia: (mediaId: string, episodeId?: string, seasonNumber?: number) => Promise<void>;
  simulateReconnectCycle: () => Promise<void>;
  onNavigateToWatchPartyScreen?: () => void;
  onShowToast?: (message: string) => void;
}

const WatchPartyContext = createContext<WatchPartyContextValue | null>(null);

interface WatchPartyProviderProps {
  viewer: WatchPartyViewerIdentity;
  onNavigateToWatchPartyScreen: () => void;
  onShowToast: (message: string) => void;
  children: React.ReactNode;
}

export const WatchPartyProvider: React.FC<WatchPartyProviderProps> = ({
  viewer,
  onNavigateToWatchPartyScreen,
  onShowToast,
  children,
}) => {
  const [activeRoom, setActiveRoom] = useState<WatchPartyRoom | null>(null);
  const [invitations, setInvitations] = useState<WatchPartyInvitation[]>([]);
  const [roomInvitations, setRoomInvitations] = useState<WatchPartyInvitation[]>([]);
  const [history, setHistory] = useState<WatchPartyHistoryEntry[]>([]);
  const [entryModalMode, setEntryModalMode] = useState<'chooser' | 'create' | 'join' | null>(null);
  const [entrySeedMedia, setEntrySeedMedia] = useState<MediaItem | null>(null);
  const [entrySeedEpisodeId, setEntrySeedEpisodeId] = useState<string | undefined>(undefined);
  const [entrySeedSeasonNumber, setEntrySeedSeasonNumber] = useState<number | undefined>(undefined);
  const [entrySeedInviteCode, setEntrySeedInviteCode] = useState<string | undefined>(undefined);

  const refreshHubLists = useCallback(async () => {
    const [invs, hist, roomInvs] = await Promise.all([
      watchPartyService.getInvitations(viewer),
      watchPartyService.getHistory(viewer.userId),
      activeRoom ? watchPartyService.getRoomInvitations(activeRoom.id) : Promise.resolve([]),
    ]);
    setInvitations(invs);
    setHistory(hist);
    setRoomInvitations(roomInvs);
  }, [viewer, activeRoom]);

  useEffect(() => {
    void refreshHubLists();
  }, [refreshHubLists]);

  useEffect(() => {
    let ch: BroadcastChannel | null = null;
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        ch = new BroadcastChannel('fenzo_watch_party_invites_v1');
        ch.onmessage = () => {
          void refreshHubLists();
          if (activeRoom) {
            void watchPartyService.getRoomById(activeRoom.id).then((latest) => {
              if (latest) setActiveRoom(latest);
            });
          }
        };
      }
    } catch {
      // Ignore
    }
    const onStorage = (e: StorageEvent) => {
      if (e.key && e.key.includes('fenzo_watch_party')) {
        void refreshHubLists();
        if (activeRoom) {
          void watchPartyService.getRoomById(activeRoom.id).then((latest) => {
            if (latest) setActiveRoom(latest);
          });
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('storage', onStorage);
      ch?.close();
    };
  }, [refreshHubLists, activeRoom]);

  const openWatchTogetherForMedia = useCallback(
    (media: MediaItem, episodeId?: string, seasonNumber?: number) => {
      setEntrySeedMedia(media);
      setEntrySeedEpisodeId(episodeId);
      setEntrySeedSeasonNumber(seasonNumber);
      setEntrySeedInviteCode(undefined);
      setEntryModalMode('chooser');
    },
    []
  );

  const openCreateRoomModal = useCallback(
    (media?: MediaItem, episodeId?: string, seasonNumber?: number) => {
      setEntrySeedMedia(media ?? CATALOG[0]);
      setEntrySeedEpisodeId(episodeId);
      setEntrySeedSeasonNumber(seasonNumber);
      setEntrySeedInviteCode(undefined);
      setEntryModalMode('create');
    },
    []
  );

  const openJoinRoomModal = useCallback((prefillCodeOrLink?: string) => {
    setEntrySeedInviteCode(prefillCodeOrLink);
    setEntryModalMode('join');
  }, []);

  const closeEntryModal = useCallback(() => {
    setEntryModalMode(null);
  }, []);

  const createRoom = useCallback(
    async (input: CreateRoomInput) => {
      const room = await watchPartyService.createRoom(input, viewer);
      setActiveRoom(room);
      setEntryModalMode(null);
      await refreshHubLists();
      onNavigateToWatchPartyScreen();
      return room;
    },
    [viewer, refreshHubLists, onNavigateToWatchPartyScreen]
  );

  const validateInvite = useCallback(
    async (rawCodeOrLink: string) => {
      return watchPartyService.validateAndPreviewInvite(rawCodeOrLink, viewer);
    },
    [viewer]
  );

  const joinRoom = useCallback(
    async (roomId: string, inviteToken?: string) => {
      const room = await watchPartyService.joinRoom(roomId, inviteToken, viewer);
      setActiveRoom(room);
      setEntryModalMode(null);
      await refreshHubLists();
      onNavigateToWatchPartyScreen();
      return room;
    },
    [viewer, refreshHubLists, onNavigateToWatchPartyScreen]
  );

  const leaveActiveRoom = useCallback(async () => {
    if (!activeRoom) return;
    await watchPartyService.leaveRoom(activeRoom.id, viewer.userId);
    setActiveRoom(null);
    await refreshHubLists();
  }, [activeRoom, viewer.userId, refreshHubLists]);

  const toggleReady = useCallback(
    async (ready: boolean) => {
      if (!activeRoom) return;
      const updated = await watchPartyService.toggleReady(activeRoom.id, viewer.userId, ready);
      setActiveRoom(updated);
    },
    [activeRoom, viewer.userId]
  );

  const startScreeningCountdown = useCallback(async () => {
    if (!activeRoom) return;
    const updated = await watchPartyService.startCountdownAndPlay(activeRoom.id, viewer.userId);
    setActiveRoom(updated);
  }, [activeRoom, viewer.userId]);

  const completeCountdownAndPlay = useCallback(async () => {
    if (!activeRoom) return;
    const updated = await watchPartyService.beginPlaybackAfterCountdown(
      activeRoom.id,
      viewer.userId
    );
    setActiveRoom(updated);
  }, [activeRoom, viewer.userId]);

  const updateSettings = useCallback(
    async (patch: Partial<WatchPartyRoomSettings>) => {
      if (!activeRoom) return;
      const updated = await watchPartyService.updateRoomSettings(
        activeRoom.id,
        viewer.userId,
        patch
      );
      setActiveRoom(updated);
    },
    [activeRoom, viewer.userId]
  );

  const muteParticipant = useCallback(
    async (targetUserId: string, muted: boolean) => {
      if (!activeRoom) return;
      const updated = await watchPartyService.muteParticipantChat(
        activeRoom.id,
        viewer.userId,
        targetUserId,
        muted
      );
      setActiveRoom(updated);
    },
    [activeRoom, viewer.userId]
  );

  const removeParticipant = useCallback(
    async (targetUserId: string) => {
      if (!activeRoom) return;
      const updated = await watchPartyService.removeParticipant(
        activeRoom.id,
        viewer.userId,
        targetUserId
      );
      setActiveRoom(updated);
    },
    [activeRoom, viewer.userId]
  );

  const transferHost = useCallback(
    async (targetUserId: string) => {
      if (!activeRoom) return;
      const updated = await watchPartyService.transferHost(
        activeRoom.id,
        viewer.userId,
        targetUserId
      );
      setActiveRoom(updated);
    },
    [activeRoom, viewer.userId]
  );

  const endRoomForAll = useCallback(async () => {
    if (!activeRoom) return;
    await watchPartyService.endRoom(activeRoom.id, viewer.userId);
    setActiveRoom(null);
    await refreshHubLists();
  }, [activeRoom, viewer.userId, refreshHubLists]);

  const inviteFriend = useCallback(
    async (friendName: string) => {
      if (!activeRoom) return;
      const updated = await watchPartyService.sendFriendInvite(
        activeRoom.id,
        viewer.userId,
        friendName
      );
      setActiveRoom(updated);
      await refreshHubLists();
    },
    [activeRoom, viewer.userId, refreshHubLists]
  );

  const acceptInvitation = useCallback(
    async (invitationId: string, asRecipientDemo = false) => {
      const room = await watchPartyService.acceptInvitation(
        invitationId,
        viewer,
        asRecipientDemo
      );
      setActiveRoom(room);
      setEntryModalMode(null);
      await refreshHubLists();
      onNavigateToWatchPartyScreen();
      return room;
    },
    [viewer, refreshHubLists, onNavigateToWatchPartyScreen]
  );

  const declineInvitation = useCallback(
    async (invitationId: string) => {
      await watchPartyService.declineInvitation(invitationId);
      await refreshHubLists();
    },
    [refreshHubLists]
  );

  const changeRoomMedia = useCallback(
    async (mediaId: string, episodeId?: string, seasonNumber?: number) => {
      if (!activeRoom) return;
      const updated = await watchPartyService.changeRoomMedia(
        activeRoom.id,
        viewer.userId,
        mediaId,
        episodeId,
        seasonNumber
      );
      setActiveRoom(updated);
      await refreshHubLists();
    },
    [activeRoom, viewer.userId, refreshHubLists]
  );

  const simulateReconnectCycle = useCallback(async () => {
    if (!activeRoom) return;
    setActiveRoom((prev) =>
      prev
        ? {
            ...prev,
            participants: prev.participants.map((p) =>
              p.userId === viewer.userId ? { ...p, connectionQuality: 'reconnecting' } : p
            ),
          }
        : null
    );
    window.setTimeout(() => {
      void watchPartyService.reconnectSession(activeRoom.id, viewer.userId).then((reloaded) => {
        if (reloaded) setActiveRoom(reloaded);
      });
    }, 1500);
  }, [activeRoom, viewer.userId]);

  return (
    <WatchPartyContext.Provider
      value={{
        viewer,
        activeRoom,
        invitations,
        roomInvitations,
        history,
        entryModalMode,
        entrySeedMedia,
        entrySeedEpisodeId,
        entrySeedSeasonNumber,
        entrySeedInviteCode,
        openWatchTogetherForMedia,
        openCreateRoomModal,
        openJoinRoomModal,
        closeEntryModal,
        refreshHubLists,
        createRoom,
        validateInvite,
        joinRoom,
        leaveActiveRoom,
        setActiveRoomState: setActiveRoom,
        toggleReady,
        startScreeningCountdown,
        completeCountdownAndPlay,
        updateSettings,
        muteParticipant,
        removeParticipant,
        transferHost,
        endRoomForAll,
        inviteFriend,
        acceptInvitation,
        declineInvitation,
        changeRoomMedia,
        simulateReconnectCycle,
        onNavigateToWatchPartyScreen,
        onShowToast,
      }}
    >
      {children}
    </WatchPartyContext.Provider>
  );
};

export function useWatchPartyContext(): WatchPartyContextValue {
  const ctx = useContext(WatchPartyContext);
  if (!ctx) {
    throw new Error('useWatchPartyContext must be used inside WatchPartyProvider');
  }
  return ctx;
}
