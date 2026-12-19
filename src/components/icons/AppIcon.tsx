import React from 'react';
import {
  FENZO_ICON_STROKE_WIDTH,
  FenzoIconName,
  FenzoIconSize,
  ICON_REGISTRY,
  ICON_SIZES,
} from './iconRegistry';

export type FenzoIconTone = 'inherit' | 'default' | 'primary' | 'active' | 'disabled';
export type FenzoIconStateMotion = 'play' | 'favorite' | 'notify' | 'download' | 'search';

export interface AppIconProps {
  name: FenzoIconName;
  size?: FenzoIconSize | number;
  strokeWidth?: number;
  tone?: FenzoIconTone;
  active?: boolean;
  disabled?: boolean;
  interactive?: boolean;
  filled?: boolean;
  stateMotion?: FenzoIconStateMotion;
  /** Accessible label for standalone meaningful icons; omitted marks icon decorative */
  label?: string;
  className?: string;
}

export const AppIcon: React.FC<AppIconProps> = ({
  name,
  size = 'md',
  strokeWidth = FENZO_ICON_STROKE_WIDTH,
  tone = 'inherit',
  active = false,
  disabled = false,
  interactive = false,
  filled = false,
  stateMotion,
  label,
  className = '',
}) => {
  const IconComponent = ICON_REGISTRY[name];
  const resolvedSize = typeof size === 'number' ? size : ICON_SIZES[size];

  const resolvedTone: FenzoIconTone = disabled ? 'disabled' : active ? 'active' : tone;
  const toneClass =
    resolvedTone === 'inherit' ? '' : `fenzo-icon--tone-${resolvedTone}`;
  const motionClass = stateMotion ? `fenzo-icon--state-${stateMotion}` : '';

  return (
    <IconComponent
      size={resolvedSize}
      strokeWidth={strokeWidth}
      fill={filled ? 'currentColor' : 'none'}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? 'img' : undefined}
      className={[
        'fenzo-icon',
        toneClass,
        interactive && !disabled ? 'fenzo-icon--interactive' : '',
        motionClass,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    />
  );
};
