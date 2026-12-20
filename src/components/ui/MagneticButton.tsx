import React from 'react';
import { AppIcon } from '../icons';
import { FenzoHexagonLoader } from '../loading/FenzoHexagonLoaders';
import { FenzoButtonSize, FenzoButtonVariant, MagneticPreset } from './FenzoButton';

export type MagneticButtonVariant = FenzoButtonVariant | 'custom';

export interface MagneticButtonProps {
  children?: React.ReactNode;
  variant?: MagneticButtonVariant;
  size?: FenzoButtonSize;
  secondarySurface?: 'auto' | 'white' | 'navy';
  active?: boolean;
  loading?: boolean;
  goldOutline?: boolean;
  onDark?: boolean;
  showArrow?: boolean;
  entranceDelay?: number;
  iconStart?: React.ReactNode;
  iconEnd?: React.ReactNode;
  /** Magnetic pull strength: preset name ('subtle' | 'medium' | 'strong' | 'none') or numeric pull ratio */
  magneticStrength?: MagneticPreset | number;
  /** Proximity halo radius in px outside button bounds */
  magneticRadius?: number;
  /** Maximum displacement in px */
  maxOffset?: number;
  /** Toggle magnetic behavior on/off */
  magneticEnabled?: boolean;
  /** Render as anchor element when href is provided */
  href?: string;
  target?: string;
  rel?: string;
  download?: string | boolean;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  className?: string;
  style?: React.CSSProperties;
  onClick?: React.MouseEventHandler<HTMLElement>;
  onMouseEnter?: React.MouseEventHandler<HTMLElement>;
  onMouseLeave?: React.MouseEventHandler<HTMLElement>;
  onFocus?: React.FocusEventHandler<HTMLElement>;
  onBlur?: React.FocusEventHandler<HTMLElement>;
  'aria-label'?: string;
  'aria-pressed'?: boolean;
  'aria-selected'?: boolean;
  'aria-checked'?: boolean;
  'aria-expanded'?: boolean;
  'aria-controls'?: string;
  role?: string;
  tabIndex?: number;
  title?: string;
  id?: string;
  name?: string;
  value?: string;
  form?: string;
  [key: `data-${string}`]: string | number | boolean | undefined;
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
  danger: 'fenzo-btn fenzo-btn-danger',
  play: 'fenzo-btn fenzo-btn-play',
  premium: 'fenzo-btn fenzo-btn-subscribe',
  subscribe: 'fenzo-btn fenzo-btn-subscribe',
  subscription: 'fenzo-btn fenzo-btn-subscribe',
  trailer: 'fenzo-btn fenzo-btn-secondary',
  fab: 'fenzo-btn fenzo-btn-icon fenzo-btn-icon-gold',
};

export function inferMagneticPresetForVariant(variant: MagneticButtonVariant): MagneticPreset {
  switch (variant) {
    case 'primary':
    case 'play':
    case 'premium':
    case 'subscribe':
    case 'subscription':
    case 'fab':
      return 'strong';
    case 'icon':
    case 'chip':
    case 'nav':
    case 'ghost':
      return 'subtle';
    case 'secondary':
    case 'outline':
    case 'trailer':
    case 'destructive':
    case 'danger':
    case 'custom':
    default:
      return 'medium';
  }
}

export const MagneticButton = React.forwardRef<HTMLElement, MagneticButtonProps>(
  (
    {
      children,
      variant = 'custom',
      size = 'md',
      secondarySurface = 'auto',
      active = false,
      loading = false,
      goldOutline = false,
      onDark = false,
      showArrow = false,
      entranceDelay,
      iconStart,
      iconEnd,
      magneticStrength: _magneticStrength,
      magneticRadius: _magneticRadius,
      maxOffset: _maxOffset,
      magneticEnabled: _magneticEnabled,
      href,
      target,
      rel,
      download,
      type = 'button',
      disabled = false,
      className = '',
      style,
      ...rest
    },
    forwardedRef
  ) => {
    const isCustom = variant === 'custom';
    const isIconBox = variant === 'icon' || variant === 'fab';
    const sizeClass = isCustom
      ? ''
      : isIconBox
        ? ICON_SIZE_CLASSES[size]
        : SIZE_CLASSES[size];

    const surfaceClass =
      !isCustom && secondarySurface === 'white'
        ? 'fenzo-btn-secondary-white'
        : !isCustom && (secondarySurface === 'navy' || onDark)
          ? 'fenzo-btn-on-dark'
          : '';

    const variantClass = isCustom ? '' : VARIANT_CLASSES[variant];

    const composedClassName = [
      variantClass,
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

    const innerContent = (
      <>
        <span className="fenzo-btn-content" aria-hidden={loading || undefined}>
          {iconStart ? (
            <span
              className="fenzo-btn-icon-lead inline-flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              {iconStart}
            </span>
          ) : null}
          {children}
          {iconEnd && (
            <span
              className="fenzo-btn-icon-end inline-flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              {iconEnd}
            </span>
          )}
          {showArrow && (
            <AppIcon name="ui.forward" size="xs" className="fenzo-btn-arrow shrink-0 rtl:rotate-180" />
          )}
        </span>
        {loading && (
          <span className="fenzo-btn-spinner-overlay" aria-hidden="true">
            <FenzoHexagonLoader size="xs" showLabel={false} showDots={false} />
          </span>
        )}
      </>
    );

    if (href !== undefined) {
      return (
        <a
          ref={forwardedRef as React.Ref<HTMLAnchorElement>}
          href={disabled || loading ? undefined : href}
          target={target}
          rel={rel}
          download={download}
          aria-disabled={disabled || loading || undefined}
          aria-busy={loading || undefined}
          className={composedClassName}
          style={mergedStyle}
          {...(rest as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
        >
          {innerContent}
        </a>
      );
    }

    return (
      <button
        ref={forwardedRef as React.Ref<HTMLButtonElement>}
        type={type}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        className={composedClassName}
        style={mergedStyle}
        {...(rest as React.ButtonHTMLAttributes<HTMLButtonElement>)}
      >
        {innerContent}
      </button>
    );
  }
);

MagneticButton.displayName = 'MagneticButton';

export default MagneticButton;
