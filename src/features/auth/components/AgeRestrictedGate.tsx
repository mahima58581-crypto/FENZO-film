import React from 'react';
import { motion } from 'motion/react';
import { ShieldAlert, ArrowLeft, Compass } from 'lucide-react';
import { Language } from '../../../types/streaming';
import { FENZO_AUTH_COPY } from '../utils/authCopy';

interface AgeRestrictedGateProps {
  language: Language;
  onGoHome: () => void;
  onBrowseSafe: () => void;
}

export const AgeRestrictedGate: React.FC<AgeRestrictedGateProps> = ({
  language,
  onGoHome,
  onBrowseSafe,
}) => {
  const copy = FENZO_AUTH_COPY[language].restricted;

  return (
    <div className="flex min-h-[75vh] w-full items-center justify-center px-4 py-20">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-[#101114]/12 bg-white p-8 text-center shadow-xl dark:border-white/12 dark:bg-[#12141B] dark:shadow-black/50"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-[#70E000]/65 to-transparent"
        />

        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#70E000]/12 text-[#3F8000] dark:bg-[#70E000]/14 dark:text-[#70E000]">
          <ShieldAlert className="h-8 w-8" />
        </div>

        <h1 className="mt-6 text-2xl font-bold tracking-tight text-[#101114] dark:text-[#F5F5F7]">
          {copy.title}
        </h1>
        <p className="mt-3 text-sm font-medium leading-relaxed text-[#2C2F36] dark:text-[#D1D5DB]">
          {copy.subtitle}
        </p>
        <p className="mt-2 text-xs leading-relaxed text-[#5A5F6B] dark:text-[#9D9FA8]">
          {copy.detail}
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#70E000] px-6 text-sm font-bold text-[#0D0F12] transition-opacity hover:opacity-90"
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
            <span>{copy.backHomeCta}</span>
          </button>
          <button
            type="button"
            onClick={onBrowseSafe}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[#101114]/15 bg-[#F4F5F7] px-6 text-sm font-semibold text-[#101114] transition-colors hover:border-[#70E000]/60 dark:border-white/14 dark:bg-white/6 dark:text-[#F5F5F7] dark:hover:border-[#70E000]/55"
          >
            <Compass className="h-4 w-4" />
            <span>{copy.browseSafeCta}</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
