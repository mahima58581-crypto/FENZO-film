import React from 'react';
import { motion } from 'motion/react';

interface AuthProgressBarProps {
  currentIndex: number;
  labels: string[];
  stepOfLabel: string;
}

export const AuthProgressBar: React.FC<AuthProgressBarProps> = ({
  currentIndex,
  labels,
  stepOfLabel,
}) => {
  const total = labels.length;
  const clamped = Math.max(0, Math.min(currentIndex, total - 1));
  const percent = ((clamped + 1) / total) * 100;

  return (
    <div className="w-full" aria-label={`${stepOfLabel} ${clamped + 1} / ${total}`}>
      <div className="mb-2 flex items-center justify-between gap-3 text-[11px] font-medium text-[#5A5F6B] dark:text-[#9D9FA8]">
        <span className="tabular-nums">
          {stepOfLabel} {clamped + 1} / {total}
        </span>
        <span className="font-semibold text-[#101114] dark:text-[#E5E7EB]">
          {labels[clamped]}
        </span>
      </div>
      <div className="h-1 w-full overflow-hidden rounded-full bg-[#101114]/10 dark:bg-white/10">
        <motion.div
          initial={false}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="h-full rounded-full bg-gradient-to-r from-[#52A300] to-[#70E000] dark:from-[#70E000]/80 dark:to-[#70E000]"
        />
      </div>
    </div>
  );
};
