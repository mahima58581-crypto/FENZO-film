import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CATALOG } from '../data/catalog';
import { UI_COPY } from '../i18n/translations';
import { Language } from '../types/streaming';
import { FENZO_LOGO_SRC } from './FenzoWordmark';
import { FenzoLoadingScreen } from './loading';

interface SplashScreenProps {
  language: Language;
  onComplete: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ language, onComplete }) => {
  const [visible, setVisible] = useState(true);
  const [displayProgress, setDisplayProgress] = useState<number>(0);
  const [stalled, setStalled] = useState(false);

  const exitStartedRef = useRef(false);
  const targetProgressRef = useRef<number>(12);
  const allReadyRef = useRef<boolean>(false);
  const copy = UI_COPY[language].splash;

  useEffect(() => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      setDisplayProgress(100);
      const quickTimer = window.setTimeout(() => {
        if (!exitStartedRef.current) {
          exitStartedRef.current = true;
          setVisible(false);
        }
      }, 180);
      return () => window.clearTimeout(quickTimer);
    }

    // Minimum choreographed duration so Phases 01 -> 04 (Opening, Frame, Logo, Hero Sweep) finish cleanly
    const minSequenceMs = 2350;
    const startTime = performance.now();
    let rafId = 0;
    let cancelled = false;
    let currentProgress = 0;

    // 4 real startup readiness milestones (DOM, Web Fonts, Official Logo PNG, Hero Backdrop)
    const totalChecks = 4;
    let resolvedChecks = 0;

    const markMilestone = () => {
      if (cancelled) return;
      resolvedChecks = Math.min(totalChecks, resolvedChecks + 1);
      // Real readiness unlocks progress caps cleanly from 25 -> 50 -> 75 -> 100
      targetProgressRef.current = Math.round((resolvedChecks / totalChecks) * 100);
    };

    const preloadImage = (src: string, timeoutMs: number) =>
      typeof Image !== 'undefined' && src
        ? Promise.race([
            new Promise<void>((resolve) => {
              const img = new Image();
              img.onload = () => {
                if (typeof img.decode === 'function') {
                  img.decode().catch(() => undefined).finally(resolve);
                } else {
                  resolve();
                }
              };
              img.onerror = () => resolve();
              img.src = src;
            }),
            new Promise<void>((resolve) => window.setTimeout(resolve, timeoutMs)),
          ])
        : Promise.resolve();

    const runReadinessChecks = async () => {
      try {
        const domReady = (
          document.readyState === 'complete' || document.readyState === 'interactive'
            ? Promise.resolve()
            : new Promise<void>((resolve) => {
                window.addEventListener('DOMContentLoaded', () => resolve(), { once: true });
              })
        ).then(markMilestone);

        const fontReady = (
          typeof document !== 'undefined' && 'fonts' in document
            ? Promise.race([
                document.fonts.ready,
                new Promise<void>((resolve) => window.setTimeout(resolve, 1400)),
              ])
            : Promise.resolve()
        ).then(markMilestone);

        const logoReady = preloadImage(FENZO_LOGO_SRC, 1200).then(markMilestone);

        const heroBackdrop = CATALOG[0]?.backdrop || CATALOG[0]?.poster || '';
        const heroReady = preloadImage(heroBackdrop, 2000).then(markMilestone);

        await Promise.all([domReady, fontReady, logoReady, heroReady]);
      } catch {
        targetProgressRef.current = 100;
      } finally {
        allReadyRef.current = true;
      }
    };

    void runReadinessChecks();

    // Smooth 60fps 0 -> 100 timeline interpolator synced to both real readiness and cinema pacing
    const tick = (now: number) => {
      if (cancelled) return;

      const elapsed = now - startTime;
      const cinemaPaceCap = Math.min(100, (elapsed / minSequenceMs) * 100);
      const effectiveTarget = allReadyRef.current
        ? Math.min(100, Math.round(cinemaPaceCap))
        : Math.min(targetProgressRef.current, Math.round(cinemaPaceCap));

      if (currentProgress < effectiveTarget) {
        const delta = effectiveTarget - currentProgress;
        currentProgress = Math.min(
          effectiveTarget,
          currentProgress + Math.max(0.6, delta * 0.16)
        );
        setDisplayProgress(Math.round(currentProgress));
      }

      if (
        allReadyRef.current &&
        elapsed >= minSequenceMs &&
        Math.round(currentProgress) >= 100
      ) {
        setDisplayProgress(100);
        if (!exitStartedRef.current) {
          exitStartedRef.current = true;
          setVisible(false);
        }
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    const stallTimer = window.setTimeout(() => {
      if (!cancelled && !exitStartedRef.current) {
        setStalled(true);
      }
    }, 4500);

    const safetyCap = window.setTimeout(() => {
      if (!cancelled && !exitStartedRef.current) {
        setDisplayProgress(100);
        exitStartedRef.current = true;
        setVisible(false);
      }
    }, 6200);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(stallTimer);
      window.clearTimeout(safetyCap);
    };
  }, []);

  const handleEnterNow = useCallback(() => {
    if (exitStartedRef.current) return;
    setDisplayProgress(100);
    exitStartedRef.current = true;
    setVisible(false);
  }, []);

  return (
    <FenzoLoadingScreen
      visible={visible}
      fullscreen
      language={language}
      progress={displayProgress}
      showPercentage
      message={copy.tagline}
      continueLabel={stalled ? copy.enter : undefined}
      onContinue={stalled ? handleEnterNow : undefined}
      onExited={onComplete}
    />
  );
};
