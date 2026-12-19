import React from 'react';
import { AppIcon } from '../icons';

export type MagneticPreset = 'subtle' | 'medium' | 'strong' | 'none';

export type FenzoButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'icon'
  | 'chip'
  | 'nav'
  | 'destructive'
  | 'play'
  | 'premium'
  | 'subscription'
  | 'trailer'
  | 'fab';

export type FenzoButtonSize = 'sm' | 'md' | 'lg';

export interface FenzoButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: FenzoButtonVariant;
  size?: FenzoButtonSize;
  secondarySurface?: 'auto' | 'white' | 'navy';
  active?: boolean;
  loading?: boolean;
  goldOutline?: boolean;
  chamfer?: boolean;
  onDark?: boolean;
  showArrow?: boolean;
  entranceDelay?: number;
  iconStart?: React.ReactNode;
  iconEnd?: React.ReactNode;
  /** Toggle magnetic cursor attraction (defaults to true) */
  magnetic?: boolean;
  /** Magnetic strength preset ('subtle' | 'medium' | 'strong' | 'none') */
  magneticPreset?: MagneticPreset;
  /** Custom pull strength multiplier */
  magneticStrength?: number;
  /** Maximum displacement in px */
  magneticMaxOffset?: number;
  /** Proximity detection padding outside button edge in px */
  magneticRadius?: number;
}

const SIZE_CLASSES: Record<FenzoButtonSize, string> = {
  sm: 'min-h-[36px] px-3.5 py-2 text-xs rounded-[10px]',
  md: 'min-h-[44px] px-4.5 py-2.5 text-sm rounded-[12px]',
  lg: 'min-h-[50px] px-6 py-3 text-sm sm:text-base rounded-[12px]',
};

const ICON_SIZE_CLASSES: Record<FenzoButtonSize, string> = {
  sm: 'h-9 w-9 p-0 rounded-[10px]',
  md: 'h-11 w-11 p-0 rounded-[12px]',
  lg: 'h-[50px] w-[50px] p-0 rounded-[12px]',
};

const VARIANT_CLASSES: Record<FenzoButtonVariant, string> = {
  primary: 'fenzo-btn fenzo-btn-primary',
  secondary: 'fenzo-btn fenzo-btn-secondary',
  outline: 'fenzo-btn fenzo-btn-outline',
  ghost: 'fenzo-btn fenzo-btn-ghost',
  icon: 'fenzo-btn fenzo-btn-icon',
  chip: 'fenzo-btn fenzo-btn-chip',
  nav: 'fenzo-btn fenzo-btn-nav',
  destructive: 'fenzo-btn fenzo-btn-destructive',
  play: 'fenzo-btn fenzo-btn-play',
  premium: 'fenzo-btn fenzo-btn-premium',
  subscription: 'fenzo-btn fenzo-btn-premium',
  trailer: 'fenzo-btn fenzo-btn-secondary',
  fab: 'fenzo-btn fenzo-btn-icon fenzo-btn-icon-gold',
};

function getDefaultPreset(variant: FenzoButtonVariant): MagneticPreset {
  switch (variant) {
    case 'primary':
    case 'play':
    case 'premium':
    case 'subscription':
      return 'strong';
    case 'icon':
    case 'chip':
    case 'nav':
    case 'ghost':
    case 'fab':
      return 'subtle';
    case 'secondary':
    case 'outline':
    case 'trailer':
    case 'destructive':
    default:
      return 'medium';
  }
}

export const FenzoButton = React.forwardRef<HTMLButtonElement, FenzoButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      secondarySurface = 'auto',
      active = false,
      loading = false,
      goldOutline = false,
      chamfer: _chamfer,
      onDark = false,
      showArrow = false,
      entranceDelay,
      iconStart,
      iconEnd,
      magnetic: _magnetic,
      magneticPreset: _magneticPreset,
      magneticStrength: _magneticStrength,
      magneticMaxOffset: _magneticMaxOffset,
      magneticRadius: _magneticRadius,
      className = '',
      style,
      type = 'button',
      disabled,
      children,
      ...rest
    },
    forwardedRef
  ) => {
    const isIconBox = variant === 'icon' || variant === 'fab';
    const sizeClass = isIconBox ? ICON_SIZE_CLASSES[size] : SIZE_CLASSES[size];

    const surfaceClass =
      secondarySurface === 'white'
        ? 'fenzo-btn-secondary-white'
        : secondarySurface === 'navy' || onDark
          ? 'fenzo-btn-on-dark'
          : '';

    const stateClasses = [
      VARIANT_CLASSES[variant],
      sizeClass,
      surfaceClass,
      active ? 'is-active' : '',
      loading ? 'is-loading' : '',
      goldOutline ? 'fenzo-btn-icon-gold' : '',
      entranceDelay !== undefined ? 'fenzo-btn-enter' : '',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    const mergedStyle =
      entranceDelay !== undefined
        ? ({
            ...style,
            '--fenzo-btn-stagger': entranceDelay,
          } as React.CSSProperties)
        : style;

    return (
      <button
        ref={forwardedRef}
        type={type}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        className={stateClasses}
        style={mergedStyle}
        {...rest}
      >
        {loading ? (
          <span className="fenzo-btn-spinner" aria-hidden="true" />
        ) : iconStart ? (
          <span className="fenzo-btn-icon-lead inline-flex items-center justify-center shrink-0" aria-hidden="true">
            {iconStart}
          </span>
        ) : null}
        {children}
        {!loading && iconEnd && (
          <span className="fenzo-btn-icon-end inline-flex items-center justify-center shrink-0" aria-hidden="true">
            {iconEnd}
          </span>
        )}
        {!loading && showArrow && (
          <AppIcon name="ui.forward" size="xs" className="fenzo-btn-arrow shrink-0 rtl:rotate-180" />
        )}
      </button>
    );
  }
);

FenzoButton.displayName = 'FenzoButton';

export interface FenzoIconButtonProps
  extends Omit<FenzoButtonProps, 'variant' | 'iconStart' | 'iconEnd' | 'showArrow'> {
  'aria-label': string;
  gold?: boolean;
}

export const FenzoIconButton = React.forwardRef<HTMLButtonElement, FenzoIconButtonProps>(
  ({ gold = false, size = 'md', ...rest }, ref) => (
    <FenzoButton
      ref={ref}
      variant="icon"
      size={size}
      goldOutline={gold}
      {...rest}
    />
  )
);

FenzoIconButton.displayName = 'FenzoIconButton';

export default FenzoButton;
