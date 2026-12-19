import React from 'react';
import { AppIcon } from '../icons';
import './button.css';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  iconStart?: React.ReactNode;
  iconEnd?: React.ReactNode;
  iconPosition?: 'start' | 'end';
  fullWidth?: boolean;
  showArrow?: boolean;
  success?: boolean;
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
  sm: 'fenzo-btn-size-sm',
  md: 'fenzo-btn-size-md',
  lg: 'fenzo-btn-size-lg',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      loading = false,
      disabled = false,
      icon,
      iconStart,
      iconEnd,
      iconPosition = 'start',
      fullWidth = false,
      showArrow = false,
      success = false,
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

    // Resolve icons
    const leadingIcon = iconStart || (iconPosition === 'start' ? icon : undefined);
    const trailingIcon = iconEnd || (iconPosition === 'end' ? icon : undefined);

    const composedClassName = [
      'fenzo-button-base',
      VARIANT_MAP[variant] || VARIANT_MAP.primary,
      SIZE_MAP[size] || SIZE_MAP.md,
      fullWidth ? 'fenzo-button-full' : '',
      loading ? 'is-loading' : '',
      success ? 'is-success' : '',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    const innerContent = (
      <>
        {loading ? (
          <span className="fenzo-button-spinner" aria-hidden="true" />
        ) : success ? (
          <AppIcon name="ui.check" size={size === 'sm' ? 'xs' : 'sm'} className="text-[#2D6200] dark:text-[#70E000] shrink-0" />
        ) : leadingIcon ? (
          <span className="inline-flex items-center justify-center shrink-0" aria-hidden="true">
            {leadingIcon}
          </span>
        ) : null}

        {children && <span>{children}</span>}

        {!loading && trailingIcon && (
          <span className="inline-flex items-center justify-center shrink-0" aria-hidden="true">
            {trailingIcon}
          </span>
        )}

        {!loading && showArrow && (
          <AppIcon
            name="ui.forward"
            size={size === 'sm' ? 'xs' : 'sm'}
            className="shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 rtl:rotate-180"
          />
        )}
      </>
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

Button.displayName = 'Button';

export default Button;
