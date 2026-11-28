import { useCallback, useEffect, useRef, useState } from 'react';

interface UseAutoHideControlsOptions {
  isPlaying: boolean;
  isMenuOpen: boolean;
  isSeeking: boolean;
  hasError: boolean;
  hideDelayMs?: number;
}

export function useAutoHideControls({
  isPlaying,
  isMenuOpen,
  isSeeking,
  hasError,
  hideDelayMs = 2800,
}: UseAutoHideControlsOptions) {
  const [controlsVisible, setControlsVisible] = useState(true);
  const timerRef = useRef<number | null>(null);

  const clearHideTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const scheduleHide = useCallback(() => {
    clearHideTimer();
    if (!isPlaying || isMenuOpen || isSeeking || hasError) {
      setControlsVisible(true);
      return;
    }
    timerRef.current = window.setTimeout(() => {
      setControlsVisible(false);
      timerRef.current = null;
    }, hideDelayMs);
  }, [clearHideTimer, hideDelayMs, isPlaying, isMenuOpen, isSeeking, hasError]);

  const revealControls = useCallback(() => {
    setControlsVisible(true);
    scheduleHide();
  }, [scheduleHide]);

  const hideOnPointerLeave = useCallback(() => {
    if (isPlaying && !isMenuOpen && !isSeeking && !hasError) {
      clearHideTimer();
      timerRef.current = window.setTimeout(() => {
        setControlsVisible(false);
        timerRef.current = null;
      }, 600);
    }
  }, [clearHideTimer, hasError, isMenuOpen, isPlaying, isSeeking]);

  useEffect(() => {
    if (!isPlaying || isMenuOpen || isSeeking || hasError) {
      clearHideTimer();
      setControlsVisible(true);
    } else {
      scheduleHide();
    }
    return clearHideTimer;
  }, [clearHideTimer, hasError, isMenuOpen, isPlaying, isSeeking, scheduleHide]);

  return {
    controlsVisible,
    revealControls,
    hideOnPointerLeave,
  };
}
