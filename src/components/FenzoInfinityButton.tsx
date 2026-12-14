import React from 'react';
import { ChevronRight, Play } from 'lucide-react';

interface FenzoInfinityButtonProps {
  children?: React.ReactNode;
  subtitle?: string;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  disabled?: boolean;
  className?: string;
  magnetic?: boolean;
}

export const FenzoInfinityButton: React.FC<FenzoInfinityButtonProps> = ({
  children = 'تماشا کنید',
  subtitle,
  onClick,
  disabled = false,
  className = '',
}) => {
  return (
    <button
      type="button"
      className={`fenzo-infinity ${className}`.trim()}
      onClick={onClick}
      disabled={disabled}
    >
      <Play className="fenzo-btn-icon-lead h-4 w-4 fill-current shrink-0" aria-hidden="true" />

      <span className="inline-flex flex-col items-start leading-tight">
        <span className="font-bold tracking-wide">{children}</span>
        {subtitle && (
          <span className="text-[10px] font-semibold text-[#101114]/75 tracking-wide">
            {subtitle}
          </span>
        )}
      </span>

      <ChevronRight className="fenzo-btn-arrow h-4 w-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
    </button>
  );
};

export default FenzoInfinityButton;
