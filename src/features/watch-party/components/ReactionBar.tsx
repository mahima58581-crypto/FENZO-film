import React from 'react';
import { Language } from '../../../types/streaming';
import { FloatingReaction, QuickReactionEmoji } from '../types/watchParty';
import { WATCH_PARTY_COPY } from '../utils/watchPartyCopy';

export const QUICK_REACTIONS: {
  emoji: QuickReactionEmoji;
  key: 'love' | 'funny' | 'surprised' | 'sad' | 'amazing' | 'applause';
}[] = [
  { emoji: '❤️', key: 'love' },
  { emoji: '😂', key: 'funny' },
  { emoji: '😮', key: 'surprised' },
  { emoji: '😢', key: 'sad' },
  { emoji: '🔥', key: 'amazing' },
  { emoji: '👏', key: 'applause' },
];

interface ReactionBarProps {
  language: Language;
  rateLimited: boolean;
  onReact: (emoji: QuickReactionEmoji) => void;
}

export const ReactionBar: React.FC<ReactionBarProps> = ({
  language,
  rateLimited,
  onReact,
}) => {
  const copy = WATCH_PARTY_COPY[language].reactions;

  return (
    <div className="space-y-1.5">
      <div className="grid grid-cols-6 gap-1.5">
        {QUICK_REACTIONS.map((item) => (
          <button
            key={item.emoji}
            type="button"
            onClick={() => onReact(item.emoji)}
            aria-label={copy.items[item.key]}
            title={copy.items[item.key]}
            className="fenzo-btn fenzo-btn-secondary fenzo-btn-on-dark min-h-[38px] !px-0 text-base hover:border-[#70E000]"
          >
            <span aria-hidden="true">{item.emoji}</span>
          </button>
        ))}
      </div>
      {rateLimited && (
        <p className="text-[10px] font-semibold text-[#2D6200] dark:text-[#70E000] text-center">
          {copy.rateLimited}
        </p>
      )}
    </div>
  );
};

interface FloatingReactionLayerProps {
  reactions: FloatingReaction[];
}

export const FloatingReactionLayer: React.FC<FloatingReactionLayerProps> = ({ reactions }) => {
  if (reactions.length === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-4 bottom-24 top-16 z-20 overflow-hidden"
    >
      {reactions.map((r) => (
        <div
          key={r.id}
          style={{ left: `${r.xPercent}%` }}
          className="fenzo-wp-reaction-float absolute bottom-0 flex flex-col items-center gap-0.5"
        >
          <span className="text-2xl sm:text-3xl drop-shadow-[0_6px_14px_rgba(16,17,20,0.9)]">
            {r.emoji}
          </span>
          <span className="rounded-[3px] bg-[#F4F6F5]/80 dark:bg-[#101114]/80 border border-[#9D9FA8]/35 px-1.5 py-0.5 text-[9px] font-bold text-[#141815] dark:text-[#F5F5F7] whitespace-nowrap">
            {r.senderName.split(' ')[0]}
          </span>
        </div>
      ))}
    </div>
  );
};
