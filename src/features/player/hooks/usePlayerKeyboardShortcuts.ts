import { useEffect } from 'react';
import { PlayerMode, PlayerPopoverType } from '../types';

interface UsePlayerKeyboardShortcutsOptions {
  enabled: boolean;
  activePopover: PlayerPopoverType;
  playerMode: PlayerMode;
  onTogglePlay: () => void;
  onSeekBy: (deltaSeconds: number) => void;
  onAdjustVolume: (delta: number) => void;
  onToggleMute: () => void;
  onToggleFullscreen: () => void;
  onToggleTheater: () => void;
  onToggleImmersive?: () => void;
  onToggleSubtitles?: () => void;
  onClosePopover: () => void;
  onExitFullscreen: () => void;
  onClosePlayer: () => void;
  onRevealControls: () => void;
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName;
  if (tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (tag === 'INPUT') {
    const inputType = (target as HTMLInputElement).type;
    return inputType !== 'range' && inputType !== 'button';
  }
  return false;
}

export function usePlayerKeyboardShortcuts({
  enabled,
  activePopover,
  playerMode,
  onTogglePlay,
  onSeekBy,
  onAdjustVolume,
  onToggleMute,
  onToggleFullscreen,
  onToggleTheater,
  onToggleImmersive,
  onToggleSubtitles,
  onClosePopover,
  onExitFullscreen,
  onClosePlayer,
  onRevealControls,
}: UsePlayerKeyboardShortcutsOptions) {
  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isEditableTarget(e.target)) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        if (activePopover) {
          onClosePopover();
          return;
        }
        if (playerMode === 'fullscreen' || document.fullscreenElement) {
          onExitFullscreen();
          return;
        }
        if (playerMode === 'immersive' && onToggleImmersive) {
          onToggleImmersive();
          return;
        }
        onClosePlayer();
        return;
      }

      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const key = e.key.toLowerCase();

      if (e.code === 'Space' || e.key === ' ') {
        e.preventDefault();
        onTogglePlay();
        onRevealControls();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onSeekBy(-10);
        onRevealControls();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        onSeekBy(10);
        onRevealControls();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        onAdjustVolume(0.05);
        onRevealControls();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        onAdjustVolume(-0.05);
        onRevealControls();
      } else if (key === 'm') {
        e.preventDefault();
        onToggleMute();
        onRevealControls();
      } else if (key === 'f') {
        e.preventDefault();
        onToggleFullscreen();
        onRevealControls();
      } else if (key === 't') {
        e.preventDefault();
        onToggleTheater();
        onRevealControls();
      } else if (key === 'i' && onToggleImmersive) {
        e.preventDefault();
        onToggleImmersive();
        onRevealControls();
      } else if (key === 'c' && onToggleSubtitles) {
        e.preventDefault();
        onToggleSubtitles();
        onRevealControls();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    enabled,
    activePopover,
    playerMode,
    onTogglePlay,
    onSeekBy,
    onAdjustVolume,
    onToggleMute,
    onToggleFullscreen,
    onToggleTheater,
    onToggleImmersive,
    onToggleSubtitles,
    onClosePopover,
    onExitFullscreen,
    onClosePlayer,
    onRevealControls,
  ]);
}
