import React from 'react';
import { motion } from 'motion/react';
import { Language } from '../../types/streaming';
import { HeroScheduleDay, HERO_COPY, formatPadIndex } from './heroScheduleData';

interface HeroTimelineProps {
  activeDay: HeroScheduleDay;
  activeDayNumber: number;
  todayCount: number;
  tomorrowCount: number;
  language: Language;
  prefersReducedMotion: boolean | null;
  onSelectDay: (day: HeroScheduleDay) => void;
}

export const HeroTimeline: React.FC<HeroTimelineProps> = ({
  activeDay,
  activeDayNumber,
  todayCount,
  tomorrowCount,
  language,
  prefersReducedMotion,
  onSelectDay,
}) => {
  const copy = HERO_COPY[language];

  const days: { id: HeroScheduleDay; label: string; count: number }[] = [
    { id: 'today', label: copy.today, count: todayCount },
    { id: 'tomorrow', label: copy.tomorrow, count: tomorrowCount },
  ];

  return (
    <div
      role="tablist"
      aria-label={copy.timelineAriaLabel}
      className="inline-flex items-center gap-5 sm:gap-7"
    >
      {days.map((dayItem, idx) => {
        const isActive = activeDay === dayItem.id;
        return (
          <React.Fragment key={dayItem.id}>
            <button
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectDay(dayItem.id)}
              className="group relative flex items-center gap-2.5 py-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#70E000] rounded-md"
            >
              {/* Glowing Node Dot */}
              <span className="relative flex h-2.5 w-2.5 items-center justify-center">
                <span
                  className={`h-2 w-2 rounded-full transition-all duration-300 ${
                    isActive
                      ? 'bg-[#70E000] shadow-[0_0_10px_rgba(112,224,0,0.85)] scale-110'
                      : 'bg-[#A0A4AB]/50 group-hover:bg-[#F5F5F5]/80'
                  }`}
                />
              </span>

              <span
                className={`text-xs sm:text-sm font-semibold tracking-wide transition-colors duration-200 ${
                  isActive
                    ? 'text-[#141815] dark:text-[#F5F5F5]'
                    : 'text-[#555E58] dark:text-[#A0A4AB] group-hover:text-[#141815]/90 dark:group-hover:text-[#F5F5F5]/90'
                }`}
              >
                {dayItem.label}
              </span>

              <span
                className={`font-mono-tabular text-[11px] px-1.5 py-0.5 rounded-[5px] border transition-colors duration-200 ${
                  isActive
                    ? 'border-[#70E000]/45 bg-[#70E000]/12 text-[#2D6200] dark:text-[#70E000]'
                    : 'border-[#111412]/10 dark:border-white/10 bg-[#ECEFED]/50 dark:bg-[#202329]/50 text-[#555E58] dark:text-[#A0A4AB]'
                }`}
              >
                {isActive ? formatPadIndex(activeDayNumber) : formatPadIndex(dayItem.count)}
              </span>

              {/* Animated Active Underline */}
              {isActive && (
                <motion.span
                  layoutId="fenzo-hero-timeline-active-line"
                  transition={
                    prefersReducedMotion
                      ? { duration: 0.01 }
                      : { type: 'spring', stiffness: 420, damping: 34 }
                  }
                  className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-[#70E000]"
                />
              )}
            </button>

            {idx === 0 && (
              <span
                aria-hidden="true"
                className="h-4 w-px bg-[#111412]/12 dark:bg-white/12"
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};
