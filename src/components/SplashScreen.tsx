import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Language } from '../types/streaming';
import { UI_COPY } from '../i18n/translations';
import { FENZO_LOGO_SRC } from './FenzoWordmark';
import { FenzoLoadingScreen } from './loading';

interface SplashScreenProps {
  language: Language;
  onComplete: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ language, onComplete }) => {
  const [visible, setVisible] = useState(true);
  const exitStartedRef = useRef(false);
  const copy = UI_COPY[language].splash;

  useEffect(() => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const minRevealMs = reducedMotion ? 160 : 1280;
    const startTime = performance.now();
    let revealTimer = 0;
    let cancelled = false;

    const triggerExit = () => {
      if (cancelled || exitStartedRef.current) return;
      const elapsed = performance.now() - startTime;
      const remaining = Math.max(0, minRevealMs - elapsed);

      revealTimer = window.setTimeout(() => {
        if (cancelled || exitStartedRef.current) return;
        exitStartedRef.current = true;
        setVisible(false);
      }, remaining);
    };

    const waitForDomFontsAndLogo = async () => {
      try {
        const fontReady =
          typeof document !== 'undefined' && 'fonts' in document
            ? Promise.race([
                document.fonts.ready,
                new Promise<void>((resolve) => window.setTimeout(resolve, 900)),
              ])
            : Promise.resolve();

        const domReady =
          document.readyState === 'complete' || document.readyState === 'interactive'
            ? Promise.resolve()
            : new Promise<void>((resolve) => {
                window.addEventListener('DOMContentLoaded', () => resolve(), { once: true });
              });

        const logoReady =
          typeof Image !== 'undefined'
            ? Promise.race([
                new Promise<void>((resolve) => {
                  const img = new Image();
                  img.onload = () => resolve();
                  img.onerror = () => resolve();
                  img.src = FENZO_LOGO_SRC;
                }),
                new Promise<void>((resolve) => window.setTimeout(resolve, 900)),
              ])
            : Promise.resolve();

        await Promise.all([fontReady, domReady, logoReady]);
      } catch {
        // Proceed gracefully if document.fonts or image preload fails
      } finally {
        triggerExit();
      }
    };

    void waitForDomFontsAndLogo();
    const safetyCap = window.setTimeout(() => {
      if (!cancelled && !exitStartedRef.current) {
        exitStartedRef.current = true;
        setVisible(false);
      }
    }, reducedMotion ? 320 : 1850);

    return () => {
      cancelled = true;
      window.clearTimeout(safetyCap);
      window.clearTimeout(revealTimer);
    };
  }, []);

  const handleEnterNow = useCallback(() => {
    if (exitStartedRef.current) return;
    exitStartedRef.current = true;
    setVisible(false);
  }, []);

  return (
    <FenzoLoadingScreen
      visible={visible}
      fullscreen
      language={language}
      message={copy.tagline}
      continueLabel={copy.enter}
      onContinue={handleEnterNow}
      onExited={onComplete}
    />
  );
};
