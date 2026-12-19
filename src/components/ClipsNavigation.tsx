import React from 'react';
import { motion } from 'motion/react';
import { ClipFeedCategory, Language } from '../types/streaming';
import { UI_COPY } from '../i18n/translations';

interface ClipsNavigationProps {
  activeFeed: ClipFeedCategory;
  language: Language;
  onSelectFeed: (feed: ClipFeedCategory) => void;
}

export const ClipsNavigation: React.FC<ClipsNavigationProps> = ({
  activeFeed,
  language,
  onSelectFeed,
}) => {
  const copy = UI_COPY[language].clips;

  const feeds: { id: ClipFeedCategory; label: string }[] = [
    { id: 'for-you', label: copy.feeds.forYou },
    { id: 'trending', label: copy.feeds.trending },
    { id: 'movies', label: copy.feeds.movies },
    { id: 'series', label: copy.feeds.series },
    { id: 'new-clips', label: copy.feeds.newClips },
  ];

  return (
    <div className="pointer-events-auto mx-auto flex max-w-2xl items-center justify-center">
      <nav
        aria-label={copy.pageTitle}
        className="flex items-center gap-1 sm:gap-2 overflow-x-auto no-scrollbar rounded-[6px] bg-[#F4F6F5]/92 dark:bg-[#101114]/92 backdrop-blur-xl px-2 py-1.5 border border-[#9D9FA8]/30 shadow-[0_12px_32px_-8px_rgba(16,17,20,0.92)]"
      >
        {feeds.map((feed) => {
          const isActive = activeFeed === feed.id;
          return (
            <button
              key={feed.id}
              type="button"
              onClick={() => onSelectFeed(feed.id)}
              className={`relative min-h-[38px] px-3 sm:px-4 py-1.5 rounded-[4px] text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D9FA8] ${
                isActive ? 'text-[#141815] dark:text-[#F5F5F7]' : 'text-[#555E58] dark:text-[#9D9FA8] hover:text-[#141815] dark:hover:text-[#F5F5F7]'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="clips-feed-active-bg"
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute inset-0 rounded-[4px] bg-white dark:bg-[#191A1F] border border-[#9D9FA8]/70"
                />
              )}
              <span className="relative z-10">{feed.label}</span>
              {isActive && (
                <motion.span
                  layoutId="clips-feed-active-line"
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute inset-x-3 bottom-0.5 z-10 h-[2px] rounded-[1px] bg-gradient-to-r from-[#9D9FA8] to-[#70E000] shadow-[0_0_8px_rgba(157,159,168,0.75)]"
                />
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
};
