import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ShieldCheck, FileText } from 'lucide-react';
import { Language } from '../../../types/streaming';
import { LegalTopic } from '../types/authTypes';
import { FENZO_AUTH_COPY } from '../utils/authCopy';

interface LegalDocumentModalProps {
  topic: LegalTopic | null;
  language: Language;
  onClose: () => void;
  onSwitchTopic?: (topic: LegalTopic) => void;
}

export const LegalDocumentModal: React.FC<LegalDocumentModalProps> = ({
  topic,
  language,
  onClose,
  onSwitchTopic,
}) => {
  useEffect(() => {
    if (!topic) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [topic, onClose]);

  const copy = FENZO_AUTH_COPY[language].legal;
  const authCopy = FENZO_AUTH_COPY[language];

  return (
    <AnimatePresence>
      {topic && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="fenzo-legal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[82vh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-[#101114]/12 bg-white shadow-2xl dark:border-white/12 dark:bg-[#111318]"
          >
            <div className="flex items-center justify-between gap-4 border-b border-[#101114]/10 px-6 py-5 dark:border-white/10">
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#70E000]/14 text-[#3F8000] dark:bg-[#70E000]/14 dark:text-[#70E000]">
                  {topic === 'terms' ? (
                    <FileText className="h-5 w-5" />
                  ) : (
                    <ShieldCheck className="h-5 w-5" />
                  )}
                </span>
                <div className="min-w-0">
                  <h2
                    id="fenzo-legal-title"
                    className="truncate text-base sm:text-lg font-bold text-[#101114] dark:text-[#F5F5F7]"
                  >
                    {topic === 'terms' ? copy.termsTitle : copy.privacyTitle}
                  </h2>
                  <p className="text-xs text-[#5A5F6B] dark:text-[#9D9FA8]">
                    {topic === 'terms' ? copy.termsUpdated : copy.privacyUpdated}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={authCopy.closeLabel}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#101114]/12 text-[#101114] transition-colors hover:bg-[#F4F5F7] dark:border-white/12 dark:text-[#F5F5F7] dark:hover:bg-white/8"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {onSwitchTopic && (
              <div className="flex gap-2 border-b border-[#101114]/8 px-6 py-3 dark:border-white/8">
                <button
                  type="button"
                  onClick={() => onSwitchTopic('terms')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    topic === 'terms'
                      ? 'bg-[#70E000] text-[#0D0F12]'
                      : 'text-[#4B4F58] hover:bg-[#F4F5F7] dark:text-[#9D9FA8] dark:hover:bg-white/8'
                  }`}
                >
                  {authCopy.step1.termsLink}
                </button>
                <button
                  type="button"
                  onClick={() => onSwitchTopic('privacy')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    topic === 'privacy'
                      ? 'bg-[#70E000] text-[#0D0F12]'
                      : 'text-[#4B4F58] hover:bg-[#F4F5F7] dark:text-[#9D9FA8] dark:hover:bg-white/8'
                  }`}
                >
                  {authCopy.step1.privacyLink}
                </button>
              </div>
            )}

            <div className="overflow-y-auto px-6 py-5 space-y-5">
              {(topic === 'terms' ? copy.termsSections : copy.privacySections).map((section) => (
                <section key={section.heading} className="space-y-1.5">
                  <h3 className="text-sm font-bold text-[#101114] dark:text-[#F5F5F7]">
                    {section.heading}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#4B4F58] dark:text-[#B4B9C4]">
                    {section.body}
                  </p>
                </section>
              ))}
            </div>

            <div className="flex justify-end border-t border-[#101114]/10 px-6 py-4 dark:border-white/10">
              <button
                type="button"
                onClick={onClose}
                className="h-10 rounded-xl bg-[#101114] px-5 text-xs font-bold text-white transition-opacity hover:opacity-90 dark:bg-[#70E000] dark:text-[#0D0F12]"
              >
                {authCopy.closeLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
