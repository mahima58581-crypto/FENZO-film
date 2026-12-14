import React from 'react';

interface HomeSectionHeaderProps {
  indexLabel?: string;
  title: string;
  subtitle?: string;
  actionSlot?: React.ReactNode;
  id?: string;
}

export const HomeSectionHeader: React.FC<HomeSectionHeaderProps> = ({
  indexLabel,
  title,
  subtitle,
  actionSlot,
  id,
}) => {
  return (
    <div className="mb-5 sm:mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-black/[0.07] dark:border-white/[0.08] pb-3.5">
      <div className="min-w-0 space-y-1">
        {indexLabel && (
          <div className="flex items-center gap-2 text-xs font-bold text-[#4FAD00] dark:text-[#70E000]">
            <span className="font-mono-tabular">{indexLabel}</span>
            <span
              aria-hidden="true"
              className="h-px w-5 bg-[#4FAD00]/45 dark:bg-[#70E000]/50"
            />
          </div>
        )}
        <h2
          id={id}
          className="text-xl sm:text-2xl lg:text-[26px] font-extrabold tracking-tight text-[#101114] dark:text-[#F5F7F5] text-balance"
        >
          {title}
        </h2>
        {subtitle && (
          <p className="text-xs sm:text-sm text-[#52555E] dark:text-[#92999A] max-w-2xl leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>

      {actionSlot && <div className="shrink-0 self-start sm:self-end">{actionSlot}</div>}
    </div>
  );
};
