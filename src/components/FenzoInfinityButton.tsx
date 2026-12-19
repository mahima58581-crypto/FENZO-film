import React from 'react';
import { AppIcon } from './icons';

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
      <AppIcon name="media.play" size="xs" filled stateMotion="play" className="fenzo-btn-icon-lead shrink-0" />

      <span className="inline-flex flex-col items-start leading-tight">
        <span className="font-bold tracking-wide">{children}</span>
        {subtitle && (
          <span className="text-[10px] font-semibold text-[#101114]/75 tracking-wide">
            {subtitle}
          </span>
        )}
      </span>

      <AppIcon name="ui.chevronRight" size="xs" className="fenzo-btn-arrow shrink-0 rtl:rotate-180" />
    </button>
  );
};

export default FenzoInfinityButton;
