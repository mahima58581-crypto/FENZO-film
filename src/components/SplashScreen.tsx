import React, { useCallback, useEffect, useRef, useState } from 'react';
import { UI_COPY } from '../i18n/translations';
import { Language } from '../types/streaming';
import { FenzoLoadingScreen } from './loading';

interface SplashScreenProps {
  language: Language;
  onComplete: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ language, onComplete }) => {
  const [visible, setVisible] = useState(true);
  const [displayProgress, setDisplayProgress] = useState<number>(100);
  const exitStartedRef = useRef(false);
  const copy = UI_COPY[language].splash;

  const handleEnterNow = useCallback(() => {
    if (exitStartedRef.current) return;
    exitStartedRef.current = true;
    setVisible(false);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      handleEnterNow();
    }, 700);

    const safetyCap = window.setTimeout(() => {
      handleEnterNow();
    }, 1200);

    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(safetyCap);
    };
  }, [handleEnterNow]);

  return (
    <div onClick={handleEnterNow} className="cursor-pointer">
      <FenzoLoadingScreen
        visible={visible}
        fullscreen
        language={language}
        progress={displayProgress}
        showPercentage
        message={copy.tagline}
        continueLabel={copy.enter}
        onContinue={handleEnterNow}
        onExited={onComplete}
      />
    </div>
  );
};
