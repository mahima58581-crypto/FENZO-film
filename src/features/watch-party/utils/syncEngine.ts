import {
  AuthoritativePlaybackState,
  PlaybackSyncEvent,
  WatchPartyRoom,
} from '../types/watchParty';

export interface DriftEvaluationResult {
  authoritativePosition: number;
  driftSeconds: number;
  correction: 'none' | 'rate' | 'seek';
  recommendedPlaybackRate: number;
  seekTargetSeconds?: number;
}

const MINOR_DRIFT_THRESHOLD_SEC = 0.35;
const MAJOR_DRIFT_THRESHOLD_SEC = 1.85;

/**
 * Projects the authoritative room playback position at `nowMs`
 * based on server timestamp and playback state.
 */
export function computeAuthoritativePosition(
  state: AuthoritativePlaybackState,
  nowMs: number = Date.now(),
  durationSeconds?: number
): number {
  let projected = state.positionSeconds;
  if (state.isPlaying) {
    const elapsedSec = Math.max(0, (nowMs - state.serverTimestamp) / 1000);
    projected = state.positionSeconds + elapsedSec * (state.playbackRate || 1);
  }
  if (durationSeconds && Number.isFinite(durationSeconds) && durationSeconds > 0) {
    return Math.min(Math.max(0, projected), durationSeconds);
  }
  return Math.max(0, projected);
}

/**
 * Compares local `<video>` playback time against authoritative room time.
 * Uses smooth playback-rate micro-corrections for minor drift (0.35s - 1.85s)
 * and controlled seeking only when drift exceeds threshold (> 1.85s).
 */
export function evaluatePlaybackDrift(
  localPosition: number,
  state: AuthoritativePlaybackState,
  nowMs: number = Date.now(),
  durationSeconds?: number
): DriftEvaluationResult {
  const authoritativePosition = computeAuthoritativePosition(state, nowMs, durationSeconds);
  const driftSeconds = authoritativePosition - localPosition;
  const absDrift = Math.abs(driftSeconds);

  if (!state.isPlaying) {
    if (absDrift > 0.65) {
      return {
        authoritativePosition,
        driftSeconds,
        correction: 'seek',
        recommendedPlaybackRate: 1,
        seekTargetSeconds: authoritativePosition,
      };
    }
    return {
      authoritativePosition,
      driftSeconds,
      correction: 'none',
      recommendedPlaybackRate: 1,
    };
  }

  if (absDrift < MINOR_DRIFT_THRESHOLD_SEC) {
    return {
      authoritativePosition,
      driftSeconds,
      correction: 'none',
      recommendedPlaybackRate: 1,
    };
  }

  if (absDrift <= MAJOR_DRIFT_THRESHOLD_SEC) {
    return {
      authoritativePosition,
      driftSeconds,
      correction: 'rate',
      recommendedPlaybackRate: driftSeconds > 0 ? 1.05 : 0.95,
    };
  }

  return {
    authoritativePosition,
    driftSeconds,
    correction: 'seek',
    recommendedPlaybackRate: 1,
    seekTargetSeconds: authoritativePosition,
  };
}

/**
 * Verifies whether a participant is permitted to dispatch playback mutations.
 */
export function canControlPlayback(userId: string, room: WatchPartyRoom | null): boolean {
  if (!room || room.status === 'ended') return false;
  if (room.hostId === userId) return true;
  if (room.settings.controlMode === 'shared') {
    return room.participants.some((p) => p.userId === userId && p.isOnline);
  }
  return false;
}

/**
 * Guards against out-of-order or unauthorized playback events.
 */
export function shouldAcceptSyncEvent(
  event: PlaybackSyncEvent,
  room: WatchPartyRoom
): boolean {
  if (event.roomId !== room.id) return false;
  if (event.sequenceNumber <= room.playback.sequenceNumber) return false;
  if (
    room.settings.controlMode === 'host-only' &&
    event.controllerId !== room.hostId &&
    event.controllerId !== 'system'
  ) {
    return false;
  }
  return true;
}

export function generateRoomCode(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `FNZ-${num}`;
}

export function generateInviteToken(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = 'tok_';
  for (let i = 0; i < 12; i++) {
    out += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return out;
}
