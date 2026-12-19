import React from 'react';
import { ButtonVariant, ButtonSize } from './Button';
import './button.css';

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  'aria-label': string;
  icon?: React.ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  active?: boolean;
  tooltip?: string;
  href?: string;
  target?: string;
  rel?: string;
  download?: string | boolean;
}

const VARIANT_MAP: Record<ButtonVariant, string> = {
  primary: 'fenzo-btn-variant-primary',
  secondary: 'fenzo-btn-variant-secondary',
  outline: 'fenzo-btn-variant-outline',
  ghost: 'fenzo-btn-variant-ghost',
  danger: 'fenzo-btn-variant-danger',
};

const SIZE_MAP: Record<ButtonSize, string> = {
  sm: 'fenzo-icon-button-sm',
  md: 'fenzo-icon-button-md',
  lg: 'fenzo-icon-button-lg',
};

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      'aria-label': ariaLabel,
      icon,
      variant = 'secondary',
      size = 'md',
      loading = false,
      active = false,
      disabled = false,
      tooltip,
      href,
      target,
      rel,
      download,
      className = '',
      children,
      type = 'button',
      onClick,
      ...rest
    },
    ref
  ) => {
    const isInteractiveDisabled = disabled || loading;

    const composedClassName = [
      'fenzo-button-base',
      'fenzo-icon-button',
      VARIANT_MAP[variant] || VARIANT_MAP.secondary,
      SIZE_MAP[size] || SIZE_MAP.md,
      loading ? 'is-loading' : '',
      active ? 'is-active ring-1 ring-[#70E000]/60' : '',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    const innerContent = loading ? (
      <span className="fenzo-button-spinner" aria-hidden="true" />
    ) : (
      icon || children
    );

    if (href !== undefined) {
      return (
        <a
          ref={ref as unknown as React.Ref<HTMLAnchorElement>}
          href={isInteractiveDisabled ? undefined : href}
          target={target}
          rel={rel}
          download={download}
          role="button"
          aria-label={ariaLabel}
          title={tooltip || ariaLabel}
          aria-disabled={isInteractiveDisabled || undefined}
          aria-busy={loading || undefined}
          tabIndex={isInteractiveDisabled ? -1 : 0}
          className={composedClassName}
          onClick={isInteractiveDisabled ? (e) => e.preventDefault() : (onClick as unknown as React.MouseEventHandler<HTMLAnchorElement>)}
          {...(rest as unknown as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
        >
          {innerContent}
        </a>
      );
    }

    return (
      <button
        ref={ref}
        type={type}
        disabled={isInteractiveDisabled}
        aria-label={ariaLabel}
        title={tooltip || ariaLabel}
        aria-disabled={isInteractiveDisabled || undefined}
        aria-busy={loading || undefined}
        className={composedClassName}
        onClick={onClick}
        {...rest}
      >
        {innerContent}
      </button>
    );
  }
);

IconButton.displayName = 'IconButton';

export default IconButton;
