import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { AppIcon } from './icons';
import { Language } from '../types/streaming';
import { UI_COPY } from '../i18n/translations';
import { DISCOVER_COPY } from '../features/discover/utils/discoverCopy';

interface VideoControlsProps {
  language: Language;
  isLiked: boolean;
  likesCount: number;
  commentsCount: number;
  isInWatchlist: boolean;
  isMuted: boolean;
  hasVideoAudio?: boolean;
  onToggleLike: () => void;
  onToggleWatchlist: () => void;
  onOpenComments: () => void;
  onShare: () => void;
  onOpenDetails: () => void;
  onToggleMute: () => void;
}

const formatCompactCount = (num: number): string => {
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return String(num);
};

interface MagneticRailButtonProps {
  onClick: () => void;
  ariaLabel: string;
  ariaPressed?: boolean;
  title?: string;
  active?: boolean;
  accent?: boolean;
  children: React.ReactNode;
  label: string;
  labelClassName?: string;
}

const MagneticRailButton: React.FC<MagneticRailButtonProps> = ({
  onClick,
  ariaLabel,
  ariaPressed,
  title,
  active = false,
  accent = false,
  children,
  label,
  labelClassName = '',
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [canHover, setCanHover] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => setCanHover(mq.matches && !prefersReducedMotion);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, [prefersReducedMotion]);

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!canHover) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 7;
    const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 7;
    setOffset({ x: dx, y: dy });
  };

  return (
    <motion.button
      type="button"
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setOffset({ x: 0, y: 0 })}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
      aria-pressed={ariaPressed}
      aria-label={ariaLabel}
      title={title}
      style={
        prefersReducedMotion
          ? undefined
          : { transform: `translate3d(${offset.x}px, ${offset.y}px, 0)` }
      }
      className="group flex flex-col items-center gap-1 cursor-pointer focus-visible:outline-none transition-transform duration-150"
    >
      <span
        className={`relative flex h-11 w-11 md:h-12 md:w-12 items-center justify-center rounded-[15px] border backdrop-blur-xl transition-all duration-200 ${
          active
            ? 'border-[#70E000]/70 bg-[#70E000]/16 text-[#2D6200] dark:text-[#70E000] shadow-[0_10px_28px_-8px_rgba(112,224,0,0.45)]'
            : accent
              ? 'border-[#70E000]/35 bg-white/88 dark:bg-[#181C1E]/88 text-[#2D6200] dark:text-[#70E000] hover:border-[#70E000]/75 hover:bg-[#ECEFED] dark:hover:bg-[#202426]'
              : 'border-[#111412]/12 dark:border-white/12 bg-white/86 dark:bg-[#181C1E]/86 text-[#141815] dark:text-[#F5F7F5] hover:border-[#70E000]/55 hover:bg-[#ECEFED] dark:hover:bg-[#202426] hover:text-[#2D6200] dark:hover:text-[#70E000]'
        }`}
      >
        {children}
      </span>
      <span
        className={`text-[10.5px] font-medium leading-tight tracking-tight drop-shadow transition-colors ${
          active
            ? 'text-[#2D6200] dark:text-[#70E000] font-semibold'
            : accent
              ? 'text-[#2D6200] dark:text-[#70E000] font-semibold'
              : 'text-[#141815]/90 dark:text-[#F5F7F5]/90 group-hover:text-[#141815] dark:group-hover:text-[#F5F7F5]'
        } ${labelClassName}`}
      >
        {label}
      </span>
    </motion.button>
  );
};

export const VideoControls: React.FC<VideoControlsProps> = ({
  language,
  isLiked,
  likesCount,
  commentsCount,
  isInWatchlist,
  isMuted,
  hasVideoAudio = false,
  onToggleLike,
  onToggleWatchlist,
  onOpenComments,
  onShare,
  onOpenDetails,
  onToggleMute,
}) => {
  const copy = UI_COPY[language].clips;
  const discoverCopy = DISCOVER_COPY[language];
  const prefersReducedMotion = useReducedMotion();
  const [likeBurstKey, setLikeBurstKey] = useState(0);
  const [saveBurstKey, setSaveBurstKey] = useState(0);
  const prevLikedRef = useRef(isLiked);
  const prevSavedRef = useRef(isInWatchlist);

  useEffect(() => {
    if (isLiked && !prevLikedRef.current) {
      setLikeBurstKey((k) => k + 1);
    }
    prevLikedRef.current = isLiked;
  }, [isLiked]);

  useEffect(() => {
    if (isInWatchlist && !prevSavedRef.current) {
      setSaveBurstKey((k) => k + 1);
    }
    prevSavedRef.current = isInWatchlist;
  }, [isInWatchlist]);

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="flex flex-col items-center gap-3 md:gap-3.5"
    >
      {/* 1. Like */}
      <MagneticRailButton
        onClick={onToggleLike}
        ariaPressed={isLiked}
        ariaLabel={copy.like}
        active={isLiked}
        label={formatCompactCount(likesCount + (isLiked ? 1 : 0))}
        labelClassName="font-mono-tabular"
      >
        {likeBurstKey > 0 && isLiked && !prefersReducedMotion && (
          <span
            key={likeBurstKey}
            aria-hidden="true"
            className="fenzo-discover-heart-ring pointer-events-none absolute inset-0 rounded-[15px] border-2 border-[#70E000]"
          />
        )}
        <motion.span
          animate={
            prefersReducedMotion
              ? undefined
              : isLiked
                ? { scale: [1, 1.24, 1] }
                : { scale: 1 }
          }
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        >
          <AppIcon
            name="media.like"
            size="md"
            filled={isLiked}
            active={isLiked}
            interactive
            stateMotion={isLiked ? 'favorite' : undefined}
          />
        </motion.span>
      </MagneticRailButton>

      {/* 2. Save to Watchlist */}
      <MagneticRailButton
        onClick={onToggleWatchlist}
        ariaPressed={isInWatchlist}
        ariaLabel={isInWatchlist ? copy.saved : copy.favorite}
        active={isInWatchlist}
        label={isInWatchlist ? copy.saved : copy.favorite}
      >
        <motion.span
          key={saveBurstKey}
          animate={
            prefersReducedMotion
              ? undefined
              : isInWatchlist && saveBurstKey > 0
                ? { scale: [1, 1.22, 1], y: [0, -2, 0] }
                : { scale: 1 }
          }
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        >
          <AppIcon
            name={isInWatchlist ? 'media.watchlistAdded' : 'media.watchlist'}
            size="md"
            active={isInWatchlist}
            interactive
            stateMotion={isInWatchlist ? 'favorite' : undefined}
          />
        </motion.span>
      </MagneticRailButton>

      {/* 3. Comments */}
      <MagneticRailButton
        onClick={onOpenComments}
        ariaLabel={copy.comments}
        label={commentsCount > 0 ? formatCompactCount(commentsCount) : copy.comments}
        labelClassName={commentsCount > 0 ? 'font-mono-tabular' : ''}
      >
        <AppIcon name="party.chat" size="md" interactive />
      </MagneticRailButton>

      {/* 4. Share */}
      <MagneticRailButton
        onClick={onShare}
        ariaLabel={copy.share}
        label={copy.share}
      >
        <AppIcon name="media.share" size="md" interactive />
      </MagneticRailButton>

      {/* 5. More Information */}
      <MagneticRailButton
        onClick={onOpenDetails}
        ariaLabel={copy.details}
        accent
        label={copy.details}
      >
        <AppIcon name="media.info" size="md" interactive />
      </MagneticRailButton>

      {/* 6. Sound On / Off */}
      <MagneticRailButton
        onClick={onToggleMute}
        ariaPressed={!isMuted}
        ariaLabel={isMuted ? copy.unmute : copy.mute}
        title={hasVideoAudio ? undefined : discoverCopy.noVideoAudioNote}
        active={!isMuted && hasVideoAudio}
        label={isMuted ? copy.unmute : copy.mute}
      >
        <AppIcon name={isMuted ? 'player.mute' : 'player.volumeHigh'} size="md" interactive />
      </MagneticRailButton>
    </div>
  );
};
