import React from 'react';
import { Language } from '../../types/streaming';

export const FENZO_LOADING_MESSAGES: Record<Language, string[]> = {
  en: ['Preparing your cinema experience', 'Loading FENZO'],
  fa: ['در حال آماده‌سازی تجربه سینمایی', 'در حال بارگذاری فنزو'],
  ar: ['جارٍ تجهيز تجربتك السينمائية', 'جارٍ تحميل فنزو'],
};

interface FenzoLoadingIndicatorProps {
  /** Real progress (0..100). If null/undefined, renders sleek indeterminate travel without fake percentages */
  progress?: number | null;
  /** Optional subtle caption beneath the 2px timeline */
  label?: string;
  /** Compact inline mode for player buffering overlay */
  compact?: boolean;
  /** Timeline width sizing */
  size?: 'sm' | 'md' | 'lg';
  /** Show real percentage 00%..100% (only when real numeric progress is provided) */
  showPercentage?: boolean;
  className?: string;
}

export const FenzoLoadingIndicator: React.FC<FenzoLoadingIndicatorProps> = ({
  progress = null,
  label,
  compact = false,
  size = 'md',
  showPercentage = false,
  className = '',
}) => {
  const hasRealProgress =
    typeof progress === 'number' && Number.isFinite(progress) && progress >= 0;
  const clampedProgress = hasRealProgress ? Math.max(0, Math.min(100, Math.round(progress))) : 0;
  const formattedPercent = `${String(clampedProgress).padStart(2, '0')}%`;

  const widthClass = {
    sm: 'w-32 sm:w-44',
    md: 'w-56 sm:w-72',
    lg: 'w-full',
  }[size];

  if (compact) {
    return (
      <div
        role="status"
        aria-live="polite"
        className={`inline-flex items-center gap-3 rounded-lg bg-white/95 dark:bg-[#080A09]/92 px-3.5 py-2 border border-[#111412]/10 dark:border-white/10 shadow-[0_10px_28px_rgba(17,20,18,0.12)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.8)] ${className}`}
      >
        <div
          dir="ltr"
          aria-hidden="true"
          className="relative h-[2px] w-14 overflow-hidden rounded-full bg-[#111412]/12 dark:bg-white/10"
        >
          {hasRealProgress ? (
            <div
              className="relative h-full rounded-full bg-gradient-to-r from-[#4FAD00] to-[#70E000] shadow-[0_0_8px_rgba(112,224,0,0.55)]"
              style={{ width: `${clampedProgress}%` }}
            >
              <span className="absolute end-0 top-1/2 -translate-y-1/2 h-1.5 w-1.5 rounded-full bg-[#70E000] shadow-[0_0_8px_#70E000]" />
            </div>
          ) : (
            <div className="fenzo-ff-rail-beam h-full w-1/2 rounded-full bg-gradient-to-r from-transparent via-[#4FAD00] to-[#70E000] shadow-[0_0_8px_rgba(112,224,0,0.55)]" />
          )}
        </div>
        {label && (
          <span className="text-xs font-medium tracking-wide text-[#555E58] dark:text-[#A0A4AB]">{label}</span>
        )}
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center text-center ${widthClass} ${className}`}
    >
      {/* Phase 05 — 2px Cinema Loading Timeline */}
      <div
        dir="ltr"
        aria-hidden="true"
        className="relative h-[2px] w-full bg-[#111412]/12 dark:bg-white/10 rounded-full"
      >
        {hasRealProgress ? (
          <div
            className="relative h-full rounded-full bg-gradient-to-r from-[#2E6E00] via-[#4FAD00] to-[#70E000] shadow-[0_0_14px_rgba(112,224,0,0.6)]"
            style={{ width: `${Math.max(1, clampedProgress)}%` }}
          >
            {/* Glowing optical pinpoint flare at leading tip */}
            <span className="absolute end-0 top-1/2 -translate-y-1/2 translate-x-1/2 h-1.5 w-1.5 rounded-full bg-[#F2FFE5] shadow-[0_0_12px_3px_rgba(112,224,0,0.9)]" />
          </div>
        ) : (
          <div className="relative h-full w-full overflow-hidden rounded-full">
            <div className="fenzo-ff-rail-beam relative h-full w-2/5 rounded-full bg-gradient-to-r from-transparent via-[#4FAD00] to-[#70E000] shadow-[0_0_14px_rgba(112,224,0,0.6)]">
              <span className="absolute end-0 top-1/2 -translate-y-1/2 h-1.5 w-1.5 rounded-full bg-[#F2FFE5] shadow-[0_0_10px_2px_rgba(112,224,0,0.9)]" />
            </div>
          </div>
        )}
      </div>

      {/* Quiet aligned metadata row: subtle label + real 00%..100% readout */}
      {(label || (showPercentage && hasRealProgress)) && (
        <div
          className={`mt-3.5 flex w-full items-center text-[11px] tracking-[0.14em] text-[#555E58] dark:text-[#A0A4AB] ${
            label && showPercentage && hasRealProgress
              ? 'justify-between gap-4'
              : 'justify-center'
          }`}
        >
          {label && <span className="truncate">{label}</span>}
          {showPercentage && hasRealProgress && (
            <span
              dir="ltr"
              className="font-mono tabular-nums text-[11px] font-medium tracking-[0.18em] text-[#2D6200] dark:text-[#70E000] shrink-0"
            >
              {formattedPercent}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
