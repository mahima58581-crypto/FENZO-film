import React, { useEffect, useRef, useState } from 'react';
import { Language } from '../types/streaming';
import { UI_COPY } from '../i18n/translations';
import { useCleanFenzoLogo } from './FenzoWordmark';

interface SplashScreenProps {
  language: Language;
  onComplete: () => void;
}

interface GoldenParticle {
  id: number;
  leftClass: string;
  topClass: string;
  sizeClass: string;
  delayClass: string;
}

const GOLDEN_PARTICLES: GoldenParticle[] = [
  { id: 1, leftClass: 'left-[22%]', topClass: 'top-[32%]', sizeClass: 'h-1 w-1', delayClass: '[animation-delay:0.8s]' },
  { id: 2, leftClass: 'left-[74%]', topClass: 'top-[28%]', sizeClass: 'h-1.5 w-1.5', delayClass: '[animation-delay:1.3s]' },
  { id: 3, leftClass: 'left-[35%]', topClass: 'top-[62%]', sizeClass: 'h-1 w-1', delayClass: '[animation-delay:1.7s]' },
  { id: 4, leftClass: 'left-[66%]', topClass: 'top-[58%]', sizeClass: 'h-1 w-1', delayClass: '[animation-delay:2.1s]' },
  { id: 5, leftClass: 'left-[48%]', topClass: 'top-[22%]', sizeClass: 'h-1.5 w-1.5', delayClass: '[animation-delay:1.1s]' },
  { id: 6, leftClass: 'left-[28%]', topClass: 'top-[48%]', sizeClass: 'h-1 w-1', delayClass: '[animation-delay:2.5s]' },
  { id: 7, leftClass: 'left-[72%]', topClass: 'top-[44%]', sizeClass: 'h-1 w-1', delayClass: '[animation-delay:1.9s]' },
  { id: 8, leftClass: 'left-[54%]', topClass: 'top-[68%]', sizeClass: 'h-1.5 w-1.5', delayClass: '[animation-delay:2.8s]' },
];

export const SplashScreen: React.FC<SplashScreenProps> = ({ language, onComplete }) => {
  const [exiting, setExiting] = useState(false);
  const logoSrc = useCleanFenzoLogo();
  const maskRef = useRef<HTMLDivElement | null>(null);
  const completedRef = useRef(false);
  const copy = UI_COPY[language].splash;

  // Apply clean transparent silhouette mask for the golden sheen sweep without inline styles
  useEffect(() => {
    const el = maskRef.current;
    if (!el) return;
    el.style.webkitMaskImage = `url("${logoSrc}")`;
    el.style.maskImage = `url("${logoSrc}")`;
  }, [logoSrc]);

  useEffect(() => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const minSequenceMs = reducedMotion ? 650 : 3450;
    const startTime = performance.now();
    let fadeTimer = 0;
    let doneTimer = 0;

    const scheduleExit = () => {
      if (completedRef.current) return;
      const elapsed = performance.now() - startTime;
      const waitMs = Math.max(0, minSequenceMs - elapsed);

      fadeTimer = window.setTimeout(() => {
        if (completedRef.current) return;
        completedRef.current = true;
        setExiting(true);
        doneTimer = window.setTimeout(onComplete, reducedMotion ? 120 : 620);
      }, waitMs);
    };

    if (document.readyState === 'complete') {
      scheduleExit();
    } else {
      const onLoad = () => scheduleExit();
      window.addEventListener('load', onLoad, { once: true });
      // Fallback safeguard so loading never stalls on slow external images
      const maxWait = window.setTimeout(scheduleExit, 4200);
      return () => {
        window.removeEventListener('load', onLoad);
        window.clearTimeout(maxWait);
        window.clearTimeout(fadeTimer);
        window.clearTimeout(doneTimer);
      };
    }

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onComplete]);

  const handleEnterNow = () => {
    if (exiting || completedRef.current) return;
    completedRef.current = true;
    setExiting(true);
    window.setTimeout(onComplete, 420);
  };

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="FENZO Cinema Loading"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#050B16] px-6 transition-opacity duration-600 ease-out ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* 0–400ms: Deep midnight navy backdrop */}
      <div
        aria-hidden="true"
        className="fenzo-splash-backdrop pointer-events-none absolute inset-0 bg-gradient-to-b from-[#081A38] via-[#050B16] to-[#050B16]"
      />

      {/* 400–1000ms: Subtle royal-blue ambient cinematic light behind centerpiece */}
      <div
        aria-hidden="true"
        className="fenzo-splash-ambient-blue pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(18,54,106,0.58)_0%,rgba(8,26,56,0.34)_34%,rgba(5,11,22,0)_68%)]"
      />

      {/* 400–1000ms: Very subtle diagonal royal-blue cinema light rays */}
      <div
        aria-hidden="true"
        className="fenzo-splash-rays pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -top-1/3 left-1/2 -translate-x-[72%] h-[135%] w-56 sm:w-80 rotate-[24deg] bg-gradient-to-b from-[#12366A]/28 via-[#12366A]/10 to-transparent blur-2xl" />
        <div className="absolute -top-1/3 left-1/2 translate-x-[8%] h-[135%] w-40 sm:w-64 -rotate-[20deg] bg-gradient-to-b from-[#12366A]/22 via-[#081A38]/12 to-transparent blur-2xl" />
      </div>

      {/* Subtle floating golden particles */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {GOLDEN_PARTICLES.map((p) => (
          <span
            key={p.id}
            className={`fenzo-splash-particle absolute rounded-full bg-[#FFEB38] shadow-[0_0_8px_rgba(255,208,0,0.85)] ${p.leftClass} ${p.topClass} ${p.sizeClass} ${p.delayClass}`}
          />
        ))}
      </div>

      {/* Centerpiece Container (fixed dimensions prevent layout shift) */}
      <div className="relative flex flex-col items-center text-center">
        <div className="relative flex h-28 w-28 sm:h-36 sm:w-36 md:h-40 md:w-40 items-center justify-center">
          {/* 1600–2300ms: Sophisticated golden edge ambient halo */}
          <div
            aria-hidden="true"
            className="fenzo-splash-edge-glow pointer-events-none absolute -inset-4 rounded-full bg-[radial-gradient(circle,rgba(255,208,0,0.34)_0%,rgba(255,235,56,0.12)_42%,transparent_72%)] blur-2xl"
          />

          {/* Subtle royal-blue backlight directly behind logo */}
          <div
            aria-hidden="true"
            className="fenzo-splash-ambient-blue pointer-events-none absolute inset-2 rounded-full bg-[#12366A]/55 blur-xl"
          />

          {/* 1000–1600ms: Exact FENZO Logo emerging & scaling 85% -> 100% */}
          <div className="fenzo-splash-logo relative h-full w-full">
            <img
              src={logoSrc}
              alt="FENZO"
              className="h-full w-full object-contain select-none drop-shadow-[0_10px_28px_rgba(8,26,56,0.95)]"
            />

            {/* 1600–2300ms: Golden light sweep masked strictly to the metallic logo silhouette */}
            <div
              ref={maskRef}
              aria-hidden="true"
              className="fenzo-logo-mask pointer-events-none absolute inset-0 overflow-hidden mix-blend-screen"
            >
              <div className="fenzo-splash-sweep-beam absolute -inset-y-6 left-0 w-2/3 bg-gradient-to-r from-transparent via-[#FFEB38]/85 to-transparent blur-[2px]" />
            </div>
          </div>

          {/* Subtle cinematic floor reflection beneath the emblem */}
          <div
            aria-hidden="true"
            className="fenzo-splash-ambient-blue pointer-events-none absolute -bottom-3 h-2.5 w-24 sm:w-28 rounded-full bg-gradient-to-r from-transparent via-[#FFD000]/28 to-transparent blur-md"
          />
        </div>

        {/* Brand Wordmark & Tagline */}
        <span
          dir="ltr"
          className="fenzo-splash-wordmark mt-6 text-2xl sm:text-4xl font-bold tracking-[0.3em] ps-[0.3em] text-[#F8FAFC] select-none"
        >
          FEN<span className="text-[#FFD000]">ZO</span>
        </span>

        <p className="fenzo-splash-tagline mt-2.5 text-xs sm:text-sm tracking-wide text-[#A9B6CA]">
          {copy.tagline}
        </p>

        {/* 2300ms onward: Thin horizontal loading line with continuous electric-yellow beam */}
        <div
          dir="ltr"
          aria-hidden="true"
          className="fenzo-splash-loader-track relative mt-8 h-[2.5px] w-48 sm:w-64 md:w-72 overflow-hidden rounded-full bg-[#081A38] ring-1 ring-[#12366A]/85"
        >
          <div className="fenzo-splash-loader-beam h-full w-2/5 rounded-full bg-gradient-to-r from-transparent via-[#FFD000] to-[#FFEB38] shadow-[0_0_14px_rgba(255,208,0,0.9)]" />
        </div>

        <button
          type="button"
          onClick={handleEnterNow}
          className="fenzo-splash-enter-btn mt-7 min-h-[44px] px-5 py-2 text-xs font-medium tracking-wider text-[#A9B6CA] hover:text-[#FFD000] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD000] rounded-lg"
        >
          {copy.enter}
        </button>
      </div>
    </div>
  );
};
