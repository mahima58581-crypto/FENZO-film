import React from 'react';
import { AppIcon } from '../icons';
import { FenzoHexagonLoader } from '../loading/FenzoHexagonLoaders';
import './button.css';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'icon'
  | 'danger'
  | 'play'
  | 'subscribe';

export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  iconStart?: React.ReactNode;
  iconEnd?: React.ReactNode;
  iconPosition?: 'start' | 'end' | 'left' | 'right';
  fullWidth?: boolean;
  onDark?: boolean;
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
  icon: 'fenzo-btn-variant-icon',
  danger: 'fenzo-btn-variant-danger',
  play: 'fenzo-btn-variant-play',
  subscribe: 'fenzo-btn-variant-subscribe',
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
      onDark = false,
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
    const isEndPosition = iconPosition === 'end' || iconPosition === 'right';

    const leadingIcon = iconStart ?? (!isEndPosition ? icon : undefined);
    const trailingIcon = iconEnd ?? (isEndPosition ? icon : undefined);
    const isIconOnly = variant === 'icon';

    const composedClassName = [
      'fenzo-button-base',
      VARIANT_MAP[variant] ?? VARIANT_MAP.primary,
      SIZE_MAP[size] ?? SIZE_MAP.md,
      fullWidth ? 'fenzo-button-full' : '',
      onDark ? 'fenzo-btn-on-dark' : '',
      loading ? 'is-loading' : '',
      success ? 'is-success' : '',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    const innerContent = (
      <>
        <span className="fenzo-btn-content" aria-hidden={loading || undefined}>
          {success ? (
            <AppIcon
              name="ui.check"
              size={size === 'sm' ? 'xs' : 'sm'}
              className="fenzo-btn-icon-lead shrink-0"
            />
          ) : isIconOnly ? (
            <span className="inline-flex items-center justify-center shrink-0" aria-hidden="true">
              {leadingIcon ?? trailingIcon ?? children}
            </span>
          ) : leadingIcon ? (
            <span className="fenzo-btn-icon-lead inline-flex items-center justify-center shrink-0" aria-hidden="true">
              {leadingIcon}
            </span>
          ) : null}

          {!isIconOnly && children !== undefined && children !== null && <span>{children}</span>}

          {!isIconOnly && trailingIcon && (
            <span className="fenzo-btn-icon-end inline-flex items-center justify-center shrink-0" aria-hidden="true">
              {trailingIcon}
            </span>
          )}

          {!isIconOnly && showArrow && (
            <AppIcon
              name="ui.forward"
              size={size === 'sm' ? 'xs' : 'sm'}
              className="fenzo-btn-arrow shrink-0 rtl:rotate-180"
            />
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
          onClick={
            isInteractiveDisabled
              ? (e) => e.preventDefault()
              : (onClick as unknown as React.MouseEventHandler<HTMLAnchorElement>)
          }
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
