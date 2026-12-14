import { PlaybackSyncEvent, WatchPartyRoom } from '../types/watchParty';
import { canControlPlayback, shouldAcceptSyncEvent } from '../utils/syncEngine';
import { IPlaybackSyncService } from './backendContracts';
import { watchPartyService } from './watchPartyService';

const STORAGE_ROOMS_KEY = 'fenzo_watch_party_rooms_v1';
const BROADCAST_PREFIX = 'fenzo_watch_party_sync_';

class LocalPlaybackSyncService implements IPlaybackSyncService {
  async dispatchPlaybackEvent(
    room: WatchPartyRoom,
    actorId: string,
    eventType: PlaybackSyncEvent['eventType'],
    playbackPosition: number,
    extras?: { episodeId?: string; seasonNumber?: number }
  ): Promise<{ room: WatchPartyRoom; event: PlaybackSyncEvent } | null> {
    if (!canControlPlayback(actorId, room) && actorId !== 'system') {
      return null;
    }

    const now = Date.now();
    const nextSeq = room.playback.sequenceNumber + 1;
    const isPlaying =
      eventType === 'PLAY' || eventType === 'RESUME' || eventType === 'EPISODE_CHANGE';

    const event: PlaybackSyncEvent = {
      roomId: room.id,
      eventType,
      playbackPosition: Math.max(0, playbackPosition),
      serverTimestamp: now,
      controllerId: actorId,
      sequenceNumber: nextSeq,
      episodeId: extras?.episodeId ?? room.playback.episodeId,
      seasonNumber: extras?.seasonNumber ?? room.playback.seasonNumber,
    };

    const nextStatus: WatchPartyRoom['status'] =
      eventType === 'PLAYBACK_ENDED'
        ? 'ended'
        : isPlaying
        ? 'playing'
        : eventType === 'PAUSE'
        ? 'paused'
        : room.status;

    const updatedRoom: WatchPartyRoom = {
      ...room,
      status: nextStatus === 'lobby' && isPlaying ? 'playing' : nextStatus,
      episodeId: event.episodeId ?? room.episodeId,
      seasonNumber: event.seasonNumber ?? room.seasonNumber,
      updatedAt: now,
      playback: {
        positionSeconds: event.playbackPosition,
        isPlaying:
          eventType === 'PAUSE' || eventType === 'PLAYBACK_ENDED'
            ? false
            : eventType === 'PLAY' || eventType === 'RESUME' || eventType === 'EPISODE_CHANGE'
            ? true
            : room.playback.isPlaying,
        playbackRate: 1,
        episodeId: event.episodeId,
        seasonNumber: event.seasonNumber,
        serverTimestamp: now,
        controllerId: actorId,
        sequenceNumber: nextSeq,
        lastEventType: eventType,
      },
    };

    try {
      const raw = window.localStorage.getItem(STORAGE_ROOMS_KEY);
      const list = raw ? (JSON.parse(raw) as WatchPartyRoom[]) : [];
      const idx = list.findIndex((r) => r.id === updatedRoom.id);
      if (idx >= 0) {
        list[idx] = updatedRoom;
      } else {
        list.unshift(updatedRoom);
      }
      window.localStorage.setItem(STORAGE_ROOMS_KEY, JSON.stringify(list));
    } catch {
      // Ignore storage failures
    }

    // Real multi-tab sync within the same browser via BroadcastChannel
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        const channel = new BroadcastChannel(`${BROADCAST_PREFIX}${room.id}`);
        channel.postMessage(event);
        channel.close();
      } catch {
        // Ignore BroadcastChannel unavailability
      }
    }

    return { room: updatedRoom, event };
  }

  async getLatestAuthoritativeState(roomId: string) {
    const room = await watchPartyService.getRoomById(roomId);
    return room?.playback ?? null;
  }

  subscribeToRoomBroadcasts(
    roomId: string,
    onSyncEvent: (event: PlaybackSyncEvent) => void
  ): () => void {
    if (typeof BroadcastChannel === 'undefined') {
      return () => {};
    }
    const channel = new BroadcastChannel(`${BROADCAST_PREFIX}${roomId}`);
    const handler = (msg: MessageEvent<PlaybackSyncEvent>) => {
      if (msg.data && msg.data.roomId === roomId) {
        void watchPartyService.getRoomById(roomId).then((room) => {
          if (room && shouldAcceptSyncEvent(msg.data, room)) {
            onSyncEvent(msg.data);
          }
        });
      }
    };
    channel.addEventListener('message', handler);
    return () => {
      channel.removeEventListener('message', handler);
      channel.close();
    };
  }
}

export const playbackSyncService: IPlaybackSyncService = new LocalPlaybackSyncService();
