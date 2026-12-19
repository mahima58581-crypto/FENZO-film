import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ShieldCheck } from 'lucide-react';
import { Language } from '../../../types/streaming';
import { LegalTopic } from '../types/authTypes';
import { FENZO_AUTH_COPY } from '../utils/authCopy';

interface TermsReminderBannerProps {
  visible: boolean;
  language: Language;
  durationMs?: number;
  onDismiss: () => void;
  onOpenLegal: (topic: LegalTopic) => void;
}

export const TermsReminderBanner: React.FC<TermsReminderBannerProps> = ({
  visible,
  language,
  durationMs = 10_000,
  onDismiss,
  onOpenLegal,
}) => {
  const copy = FENZO_AUTH_COPY[language].reminder;

  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(() => {
      onDismiss();
    }, durationMs);
    return () => window.clearTimeout(timer);
  }, [visible, durationMs, onDismiss]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 18, scale: 0.98 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-x-4 bottom-5 z-[70] mx-auto max-w-xl overflow-hidden rounded-2xl border border-[#101114]/14 bg-white/95 shadow-2xl shadow-black/20 backdrop-blur-xl dark:border-white/14 dark:bg-[#14161D]/95 dark:shadow-black/65"
        >
          <div className="flex items-start gap-3 p-4">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#70E000]/16 text-[#3F8000] dark:bg-[#70E000]/16 dark:text-[#70E000]">
              <ShieldCheck className="h-4.5 w-4.5" />
            </span>

            <div className="min-w-0 flex-1 space-y-2">
              <p className="text-xs sm:text-sm font-medium leading-relaxed text-[#101114] dark:text-[#F5F5F7]">
                {copy.message}
              </p>
              <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => onOpenLegal('terms')}
                  className="text-[#3F8000] underline underline-offset-4 transition-opacity hover:opacity-80 dark:text-[#70E000]"
                >
                  {copy.termsLink}
                </button>
                <span aria-hidden="true" className="text-[#9D9FA8]">
                  ·
                </span>
                <button
                  type="button"
                  onClick={() => onOpenLegal('privacy')}
                  className="text-[#3F8000] underline underline-offset-4 transition-opacity hover:opacity-80 dark:text-[#70E000]"
                >
                  {copy.privacyLink}
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={onDismiss}
              aria-label={copy.closeLabel}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#4B4F58] transition-colors hover:bg-[#101114]/8 hover:text-[#101114] dark:text-[#9D9FA8] dark:hover:bg-white/10 dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="h-[3px] w-full bg-[#101114]/8 dark:bg-white/8">
            <motion.div
              initial={{ width: '100%' }}
              animate={{ width: '0%' }}
              transition={{ duration: durationMs / 1000, ease: 'linear' }}
              className="h-full bg-[#70E000]"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
