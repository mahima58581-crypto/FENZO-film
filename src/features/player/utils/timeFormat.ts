export function formatPlaybackTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const whole = Math.floor(seconds);
  const hours = Math.floor(whole / 3600);
  const minutes = Math.floor((whole % 3600) / 60);
  const secs = whole % 60;
  const pad = (val: number) => String(val).padStart(2, '0');
  return hours > 0 ? `${hours}:${pad(minutes)}:${pad(secs)}` : `${pad(minutes)}:${pad(secs)}`;
}

export function clampSeekTime(targetSeconds: number, durationSeconds: number): number {
  if (!Number.isFinite(targetSeconds)) return 0;
  if (!Number.isFinite(durationSeconds) || durationSeconds <= 0) {
    return Math.max(0, targetSeconds);
  }
  return Math.max(0, Math.min(durationSeconds, targetSeconds));
}

/**
 * Returns true if the user has effectively finished watching a title,
 * so resuming does not drop them into closing credits or the final frame.
 */
export function isEffectivelyFinished(positionSeconds: number, durationSeconds: number): boolean {
  if (!Number.isFinite(durationSeconds) || durationSeconds <= 0) return false;
  const ratio = positionSeconds / durationSeconds;
  const remaining = durationSeconds - positionSeconds;
  return ratio >= 0.92 || (durationSeconds > 20 && remaining <= 8);
}
