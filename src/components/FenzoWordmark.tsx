import React from 'react';

export const FENZO_LOGO_SRC = '/assets/fenzo-logo.png';

export function useCleanFenzoLogo(): string {
  return FENZO_LOGO_SRC;
}

interface FenzoWordmarkProps {
  variant?: 'mark' | 'icon' | 'animated' | 'spinner';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export const FenzoWordmark: React.FC<FenzoWordmarkProps> = ({
  variant = 'mark',
  size = 'md',
  className = '',
}) => {
  const logoSrc = FENZO_LOGO_SRC;

  if (variant === 'animated') {
    return (
      <div className={`relative inline-flex flex-col items-center justify-center select-none ${className}`}>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-14 -inset-y-10 rounded-full bg-[#70E000]/12 blur-3xl"
        />
        <img
          src={logoSrc}
          alt="FENZO Logo"
          decoding="async"
          className="relative h-24 w-24 sm:h-28 sm:w-28 object-contain drop-shadow-[0_6px_22px_rgba(0,0,0,0.65)] dark:drop-shadow-[0_0_18px_rgba(112,224,0,0.32)] animate-fenzo-reveal"
        />
        <span
          dir="ltr"
          className="relative mt-4 text-3xl sm:text-5xl font-bold tracking-[0.28em] ps-[0.28em] text-[#F5F5F7] animate-fenzo-reveal"
        >
          FEN<span className="text-[#70E000]">ZO</span>
        </span>
        <span
          aria-hidden="true"
          className="relative mt-4 h-[2px] w-24 rounded-full bg-gradient-to-r from-[#9D9FA8] via-[#F5F5F7] to-[#70E000] shadow-[0_0_16px_rgba(112,224,0,0.42)] animate-fenzo-line"
        />
      </div>
    );
  }

  if (variant === 'spinner') {
    const emblemSize = {
      sm: 'h-7 w-7',
      md: 'h-10 w-10',
      lg: 'h-14 w-14',
      xl: 'h-20 w-20',
    }[size];
    const barWidth = {
      sm: 'w-10',
      md: 'w-14',
      lg: 'w-20',
      xl: 'w-28',
    }[size];

    return (
      <div className={`inline-flex flex-col items-center justify-center gap-2 ${className}`}>
        <img
          src={logoSrc}
          alt="FENZO"
          decoding="async"
          className={`${emblemSize} object-contain select-none drop-shadow-[0_3px_12px_rgba(0,0,0,0.45)] dark:drop-shadow-[0_0_12px_rgba(112,224,0,0.3)]`}
        />
        <div className={`h-[2.5px] ${barWidth} overflow-hidden rounded-full bg-[#191A1F] ring-1 ring-[#9D9FA8]/30`}>
          <div className="fenzo-splash-loader-beam h-full w-1/2 rounded-full bg-gradient-to-r from-transparent via-[#C4C8D0] to-[#70E000] shadow-[0_0_12px_rgba(112,224,0,0.5)]" />
        </div>
      </div>
    );
  }

  const iconSize = {
    sm: 'h-8 w-8',
    md: 'h-10 w-10 sm:h-11 sm:w-11',
    lg: 'h-12 w-12 sm:h-14 sm:w-14',
    xl: 'h-16 w-16 sm:h-20 sm:w-20',
  }[size];

  if (variant === 'icon') {
    return (
      <img
        src={logoSrc}
        alt="FENZO"
        decoding="async"
        className={`${iconSize} object-contain shrink-0 select-none drop-shadow-[0_2px_8px_rgba(0,0,0,0.32)] dark:drop-shadow-[0_0_10px_rgba(112,224,0,0.3)] ${className}`}
      />
    );
  }

  const textSize = {
    sm: 'text-base tracking-[0.20em]',
    md: 'text-lg sm:text-xl tracking-[0.22em]',
    lg: 'text-2xl tracking-[0.24em]',
    xl: 'text-3xl tracking-[0.26em]',
  }[size];

  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none ${className}`}>
      <img
        src={logoSrc}
        alt="FENZO Logo"
        decoding="async"
        className={`${iconSize} object-contain shrink-0 drop-shadow-[0_2px_8px_rgba(0,0,0,0.32)] dark:drop-shadow-[0_0_10px_rgba(112,224,0,0.32)]`}
      />
      <span dir="ltr" className={`font-bold text-[#101114] dark:text-[#F5F5F7] ${textSize}`}>
        FEN<span className="text-[#4B4F58] dark:text-[#70E000]">ZO</span>
      </span>
    </span>
  );
};
