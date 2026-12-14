import React from 'react';
import { Language } from '../../types/streaming';

export const FENZO_LOADING_MESSAGES: Record<Language, string[]> = {
  en: [
    'PREPARING YOUR CINEMA EXPERIENCE',
    'LOADING FENZO',
    'YOUR CINEMA IS GETTING READY',
  ],
  fa: [
    'PREPARING YOUR CINEMA EXPERIENCE',
    'در حال آماده‌سازی تجربه سینمایی شما',
    'LOADING FENZO',
  ],
  ar: [
    'PREPARING YOUR CINEMA EXPERIENCE',
    'جارٍ تجهيز تجربتك السينمائية',
    'LOADING FENZO',
  ],
};

interface FenzoLoadingIndicatorProps {
  /** Real numeric progress (0..100). If omitted or null, renders sleek indeterminate neon beam without fake % */
  progress?: number | null;
  /** Optional status caption above/below the neon rail */
  label?: string;
  /** Compact mode for inline player buffering or tight surfaces */
  compact?: boolean;
  /** Rail width sizing */
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const FenzoLoadingIndicator: React.FC<FenzoLoadingIndicatorProps> = ({
  progress = null,
  label,
  compact = false,
  size = 'md',
  className = '',
}) => {
  const hasRealProgress =
    typeof progress === 'number' && Number.isFinite(progress) && progress >= 0;
  const clampedProgress = hasRealProgress ? Math.max(0, Math.min(100, Math.round(progress))) : 0;

  const widthClass = {
    sm: 'w-28 sm:w-36',
    md: 'w-48 sm:w-64',
    lg: 'w-56 sm:w-72 md:w-80',
  }[size];

  if (compact) {
    return (
      <div
        role="status"
        aria-live="polite"
        className={`inline-flex items-center gap-3 rounded-2xl bg-[#191D1F]/92 px-4 py-2.5 border border-white/10 shadow-[0_14px_38px_-12px_rgba(0,0,0,0.85)] backdrop-blur-md ${className}`}
      >
        {/* Sleek linear neon indicator (zero default spinner) */}
        <div
          dir="ltr"
          aria-hidden="true"
          className="relative h-[3px] w-14 overflow-hidden rounded-full bg-[#101213] ring-1 ring-white/10"
        >
          <div
            className="fenzo-loading-rail-beam h-full w-1/2 rounded-full bg-gradient-to-r from-transparent via-[#70E000] to-[#F5F7F5] shadow-[0_0_12px_rgba(112,224,0,0.8)]"
          />
        </div>
        {label && (
          <span className="text-xs font-medium tracking-wide text-[#F5F7F5]">{label}</span>
        )}
        {hasRealProgress && (
          <span className="text-[11px] font-mono-tabular font-bold text-[#70E000]">
            {clampedProgress}%
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center text-center ${className}`}
    >
      {/* Sleek Neon Green Cinema Rail */}
      <div
        dir="ltr"
        aria-hidden="true"
        className={`relative h-[3px] ${widthClass} overflow-hidden rounded-full bg-[#191D1F] ring-1 ring-white/10 shadow-[inset_0_1px_2px_rgba(0,0,0,0.75)]`}
      >
        {hasRealProgress ? (
          <div
            className="relative h-full rounded-full bg-gradient-to-r from-[#4FAD00] via-[#70E000] to-[#F5F7F5] shadow-[0_0_16px_rgba(112,224,0,0.72)] transition-[width] duration-200 ease-out"
            style={{ width: `${Math.max(2, clampedProgress)}%` }}
          >
            <span className="absolute end-0 top-1/2 -translate-y-1/2 h-2 w-2 rounded-full bg-[#F5F7F5] shadow-[0_0_10px_#70E000]" />
          </div>
        ) : (
          <div className="fenzo-loading-rail-beam h-full w-2/5 rounded-full bg-gradient-to-r from-transparent via-[#70E000] to-[#F5F7F5] shadow-[0_0_18px_rgba(112,224,0,0.75)]" />
        )}
      </div>

      {/* Typography Status & Optional Real Percentage */}
      {(label || hasRealProgress) && (
        <div className="mt-3.5 flex items-center justify-center gap-2.5">
          {label && (
            <span
              dir="ltr"
              className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.26em] text-[#92999A]"
            >
              {label}
            </span>
          )}
          {hasRealProgress && (
            <span className="text-xs font-mono-tabular font-bold text-[#70E000]">
              {clampedProgress}%
            </span>
          )}
        </div>
      )}
    </div>
  );
};
