import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AppIcon } from '../../../components/icons';
import { FenzoClip, Language, MediaItem, tText } from '../../../types/streaming';
import { MediaImage } from '../../../components/MediaImage';
import { DISCOVER_COPY } from '../utils/discoverCopy';

interface DiscoverShareModalProps {
  clip: FenzoClip | null;
  media: MediaItem | null;
  language: Language;
  onClose: () => void;
  onShowToast: (msg: string) => void;
}

export const DiscoverShareModal: React.FC<DiscoverShareModalProps> = ({
  clip,
  media,
  language,
  onClose,
  onShowToast,
}) => {
  const copy = DISCOVER_COPY[language];
  const prefersReducedMotion = useReducedMotion();
  const [copied, setCopied] = useState(false);

  const canNativeShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const shareUrl =
    clip && typeof window !== 'undefined'
      ? `${window.location.origin}/clips#clip-${clip.id}`
      : '';

  useEffect(() => {
    setCopied(false);
  }, [clip?.id]);

  useEffect(() => {
    if (!clip) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [clip, onClose]);

  const handleCopy = async () => {
    if (!clip) return;
    try {
      await navigator.clipboard?.writeText(shareUrl);
    } catch {
      // Ignore restricted clipboard environments
    }
    setCopied(true);
    const title = media ? tText(media.title, language) : tText(clip.title, language);
    onShowToast(`${title} · ${copy.copiedLink}`);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleNativeShare = async () => {
    if (!clip || !canNativeShare) return;
    const title = media ? tText(media.title, language) : tText(clip.title, language);
    try {
      await navigator.share({
        title,
        text: tText(clip.description, language),
        url: shareUrl,
      });
      onClose();
    } catch {
      // User dismissed share sheet
    }
  };

  return (
    <AnimatePresence>
      {clip && (
        <motion.div
          key="discover-share-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={copy.shareModalTitle}
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#141815]/35 dark:bg-[#0B0D0E]/80 p-4 backdrop-blur-md"
        >
          <motion.div
            key="discover-share-panel"
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="fenzo-discover-surface w-full max-w-md rounded-[22px] p-5 sm:p-6 text-[#141815] dark:text-[#F5F7F5]"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#111412]/[0.08] dark:border-white/[0.08]">
              <div>
                <h2 className="text-base font-black text-[#141815] dark:text-[#F5F7F5]">
                  {copy.shareModalTitle}
                </h2>
                <p className="mt-1 text-xs text-[#555E58] dark:text-[#92999A]">
                  {copy.shareModalSubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={copy.closeLabel}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[#111412]/12 dark:border-white/12 bg-[#ECEFED] dark:bg-[#202426] text-[#141815] dark:text-[#F5F7F5] hover:border-[#70E000]/55 hover:text-[#2D6200] dark:hover:text-[#70E000] transition-colors cursor-pointer"
              >
                <AppIcon name="ui.close" size="xs" />
              </button>
            </div>

            {/* Selected Film Preview */}
            <div className="mt-4 flex items-center gap-3.5 rounded-[15px] border border-[#111412]/[0.08] dark:border-white/[0.08] bg-[#F4F6F5]/75 dark:bg-[#0B0D0E]/75 p-3">
              <div className="h-16 w-12 shrink-0 overflow-hidden rounded-[9px] border border-[#111412]/10 dark:border-white/10 bg-white dark:bg-[#181C1E]">
                <MediaImage
                  src={media?.poster || clip.posterImage}
                  alt={media ? tText(media.title, language) : tText(clip.title, language)}
                  contentId={media?.id ?? clip.id}
                  titleFallback={media ? tText(media.title, language) : tText(clip.title, language)}
                  loading="eager"
                  className="h-full w-full"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-[#141815] dark:text-[#F5F7F5] truncate">
                  {media ? tText(media.title, language) : tText(clip.title, language)}
                </p>
                <p className="mt-0.5 text-xs text-[#555E58] dark:text-[#92999A] truncate">
                  {tText(clip.creatorSource, language)}
                </p>
              </div>
            </div>

            {/* Direct Link Box + Copy Button */}
            <div className="mt-4 space-y-3">
              <div
                dir="ltr"
                className="flex items-center gap-2 rounded-[13px] border border-[#111412]/10 dark:border-white/10 bg-[#F4F6F5] dark:bg-[#0B0D0E] px-3 py-2.5"
              >
                <AppIcon name="party.link" size="xs" tone="active" className="shrink-0" />
                <span className="flex-1 truncate font-mono-tabular text-xs text-[#555E58] dark:text-[#92999A]">
                  {shareUrl}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => void handleCopy()}
                  className="fenzo-discover-cta flex flex-1 min-h-[44px] items-center justify-center gap-2 rounded-[12px] px-4 text-xs font-black cursor-pointer"
                >
                  {copied ? (
                    <AppIcon name="ui.check" size="xs" />
                  ) : (
                    <AppIcon name="party.copyCode" size="xs" />
                  )}
                  <span>{copied ? copy.copiedLink : copy.copyLink}</span>
                </button>

                {canNativeShare && (
                  <button
                    type="button"
                    onClick={() => void handleNativeShare()}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[12px] border border-[#111412]/14 dark:border-white/14 bg-[#ECEFED] dark:bg-[#202426] px-4 text-xs font-bold text-[#141815] dark:text-[#F5F7F5] hover:border-[#70E000]/55 hover:text-[#2D6200] dark:hover:text-[#70E000] transition-colors cursor-pointer"
                  >
                    <AppIcon name="ui.share" size="xs" tone="active" />
                    <span>{copy.nativeShare}</span>
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
