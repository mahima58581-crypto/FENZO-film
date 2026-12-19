import { useCallback, useEffect, useRef, useState } from 'react';
import { playbackSyncService } from '../services/playbackSyncService';
import { watchPartyService } from '../services/watchPartyService';
import {
  PlaybackSyncEvent,
  SyncDriftDiagnostics,
  WatchPartyRoom,
} from '../types/watchParty';
import {
  canControlPlayback,
  computeAuthoritativePosition,
  evaluatePlaybackDrift,
} from '../utils/syncEngine';

interface UseRoomSyncOptions {
  room: WatchPartyRoom;
  viewerId: string;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  onRoomUpdated: (room: WatchPartyRoom) => void;
  onUnauthorizedAction: () => void;
  onShowToast?: (msg: string) => void;
}

export function useRoomSync({
  room,
  viewerId,
  videoRef,
  onRoomUpdated,
  onUnauthorizedAction,
}: UseRoomSyncOptions) {
  const [diagnostics, setDiagnostics] = useState<SyncDriftDiagnostics>({
    localPosition: room.playback.positionSeconds,
    authoritativePosition: room.playback.positionSeconds,
    driftSeconds: 0,
    correctionApplied: 'none',
    lastSequence: room.playback.sequenceNumber,
    connectionState: 'synced',
    syncStatus: 'connecting',
  });
  const [isReconnecting, setIsReconnecting] = useState(false);

  const isApplyingRemoteSyncRef = useRef(false);
  const roomRef = useRef(room);
  roomRef.current = room;

  const applyAuthoritativeStateToVideo = useCallback(
    (targetState: WatchPartyRoom['playback']) => {
      const video = videoRef.current;
      if (!video) return;

      isApplyingRemoteSyncRef.current = true;
      const evaluation = evaluatePlaybackDrift(
        video.currentTime || 0,
        targetState,
        Date.now(),
        Number.isFinite(video.duration) ? video.duration : undefined
      );

      if (evaluation.correction === 'seek' && evaluation.seekTargetSeconds !== undefined) {
        try {
          video.currentTime = evaluation.seekTargetSeconds;
        } catch {
          // Ignore seek before metadata ready
        }
        video.playbackRate = 1;
      } else if (evaluation.correction === 'rate') {
        video.playbackRate = evaluation.recommendedPlaybackRate;
      } else if (video.playbackRate !== 1) {
        video.playbackRate = 1;
      }

      if (targetState.isPlaying && video.paused) {
        void video.play().catch(() => {});
      } else if (!targetState.isPlaying && !video.paused) {
        video.pause();
      }

      const derivedSyncStatus = isReconnecting
        ? 'reconnecting'
        : Math.abs(evaluation.driftSeconds) > 1.8
        ? 'out-of-sync'
        : 'synced';

      setDiagnostics({
        localPosition: video.currentTime || 0,
        authoritativePosition: evaluation.authoritativePosition,
        driftSeconds: evaluation.driftSeconds,
        correctionApplied: evaluation.correction,
        lastSequence: targetState.sequenceNumber,
        connectionState: isReconnecting ? 'reconnecting' : 'synced',
        syncStatus: derivedSyncStatus,
      });

      window.setTimeout(() => {
        isApplyingRemoteSyncRef.current = false;
      }, 120);
    },
    [videoRef, isReconnecting]
  );

  // Subscribe to BroadcastChannel events from other tabs / sessions
  useEffect(() => {
    const unsubscribe = playbackSyncService.subscribeToRoomBroadcasts(
      room.id,
      (event: PlaybackSyncEvent) => {
        void watchPartyService.getRoomById(room.id).then((latestRoom) => {
          if (latestRoom) {
            onRoomUpdated(latestRoom);
            applyAuthoritativeStateToVideo(latestRoom.playback);
          } else {
            applyAuthoritativeStateToVideo({
              positionSeconds: event.playbackPosition,
              isPlaying:
                event.eventType === 'PLAY' ||
                event.eventType === 'RESUME' ||
                event.eventType === 'EPISODE_CHANGE',
              playbackRate: 1,
              episodeId: event.episodeId,
              seasonNumber: event.seasonNumber,
              serverTimestamp: event.serverTimestamp,
              controllerId: event.controllerId,
              sequenceNumber: event.sequenceNumber,
              lastEventType: event.eventType,
            });
          }
        });
      }
    );
    return unsubscribe;
  }, [room.id, onRoomUpdated, applyAuthoritativeStateToVideo]);

  // Continuous lightweight drift check (every 1200ms)
  useEffect(() => {
    const timer = window.setInterval(() => {
      const video = videoRef.current;
      const active = roomRef.current;
      if (!video || !active || isReconnecting || isApplyingRemoteSyncRef.current) return;

      const evalRes = evaluatePlaybackDrift(
        video.currentTime || 0,
        active.playback,
        Date.now(),
        Number.isFinite(video.duration) ? video.duration : undefined
      );

      if (evalRes.correction === 'seek' && evalRes.seekTargetSeconds !== undefined) {
        isApplyingRemoteSyncRef.current = true;
        try {
          video.currentTime = evalRes.seekTargetSeconds;
        } catch {
          // Ignore
        }
        video.playbackRate = 1;
        window.setTimeout(() => {
          isApplyingRemoteSyncRef.current = false;
        }, 120);
      } else if (evalRes.correction === 'rate') {
        video.playbackRate = evalRes.recommendedPlaybackRate;
      } else if (video.playbackRate !== 1) {
        video.playbackRate = 1;
      }

      if (active.playback.isPlaying && video.paused && video.readyState >= 2) {
        void video.play().catch(() => {});
      } else if (!active.playback.isPlaying && !video.paused) {
        video.pause();
      }

      const derivedSyncStatus =
        video.readyState < 1
          ? 'connecting'
          : Math.abs(evalRes.driftSeconds) > 1.8
          ? 'out-of-sync'
          : 'synced';

      setDiagnostics({
        localPosition: video.currentTime || 0,
        authoritativePosition: evalRes.authoritativePosition,
        driftSeconds: evalRes.driftSeconds,
        correctionApplied: evalRes.correction,
        lastSequence: active.playback.sequenceNumber,
        connectionState: 'synced',
        syncStatus: derivedSyncStatus,
      });
    }, 1200);

    return () => window.clearInterval(timer);
  }, [videoRef, isReconnecting]);

  const sendPlaybackCommand = useCallback(
    async (
      eventType: PlaybackSyncEvent['eventType'],
      targetSeconds?: number,
      extras?: { episodeId?: string; seasonNumber?: number }
    ) => {
      const current = roomRef.current;
      if (!canControlPlayback(viewerId, current)) {
        onUnauthorizedAction();
        return;
      }

      const video = videoRef.current;
      const pos = targetSeconds ?? video?.currentTime ?? current.playback.positionSeconds;

      const res = await playbackSyncService.dispatchPlaybackEvent(
        current,
        viewerId,
        eventType,
        pos,
        extras
      );
      if (res) {
        onRoomUpdated(res.room);
        applyAuthoritativeStateToVideo(res.room.playback);
      }
    },
    [viewerId, videoRef, onRoomUpdated, onUnauthorizedAction, applyAuthoritativeStateToVideo]
  );

  const resyncNow = useCallback(async () => {
    setIsReconnecting(true);
    setDiagnostics((prev) => ({
      ...prev,
      connectionState: 'reconnecting',
      syncStatus: 'reconnecting',
    }));
    const latestState = await playbackSyncService.getLatestAuthoritativeState(room.id);
    window.setTimeout(() => {
      setIsReconnecting(false);
      if (latestState) {
        const video = videoRef.current;
        const target = computeAuthoritativePosition(
          latestState,
          Date.now(),
          video && Number.isFinite(video.duration) ? video.duration : undefined
        );
        if (video) {
          try {
            video.currentTime = target;
          } catch {
            // Ignore
          }
          if (latestState.isPlaying) {
            void video.play().catch(() => {});
          } else {
            video.pause();
          }
        }
        setDiagnostics({
          localPosition: target,
          authoritativePosition: target,
          driftSeconds: 0,
          correctionApplied: 'seek',
          lastSequence: latestState.sequenceNumber,
          connectionState: 'synced',
          syncStatus: 'synced',
        });
      }
    }, 650);
  }, [room.id, videoRef]);

  const triggerSimulatedDropAndRecover = useCallback(async () => {
    setIsReconnecting(true);
    setDiagnostics((prev) => ({ ...prev, connectionState: 'reconnecting' }));
    await new Promise((resolve) => window.setTimeout(resolve, 1400));
    await watchPartyService.reconnectSession(room.id, viewerId);
    await resyncNow();
  }, [room.id, viewerId, resyncNow]);

  return {
    diagnostics,
    isReconnecting,
    isController: canControlPlayback(viewerId, room),
    sendPlaybackCommand,
    resyncNow,
    triggerSimulatedDropAndRecover,
    applyAuthoritativeStateToVideo,
  };
}
