import React, { useEffect, useRef, useState } from 'react';

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  id?: string;
  delayMs?: number;
  distance?: 'sm' | 'md';
  variant?: 'fade-up' | 'scale-in' | 'fade';
}

export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  className = '',
  id,
  delayMs = 0,
  distance = 'md',
  variant = 'fade-up',
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.96 && rect.bottom > 0) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      {
        threshold: 0.06,
        rootMargin: '0px 0px -36px 0px',
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const hiddenStateClass =
    variant === 'fade'
      ? 'opacity-0'
      : variant === 'scale-in'
      ? 'opacity-0 scale-[0.97] translate-y-3'
      : distance === 'sm'
      ? 'opacity-0 translate-y-4'
      : 'opacity-0 translate-y-6';

  const visibleStateClass =
    variant === 'scale-in'
      ? 'opacity-100 scale-100 translate-y-0'
      : 'opacity-100 translate-y-0';

  return (
    <div
      ref={ref}
      id={id}
      style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={`transition-[opacity,transform] duration-[580ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
        isVisible ? visibleStateClass : `${hiddenStateClass} will-change-[opacity,transform]`
      } ${className}`}
    >
      {children}
    </div>
  );
};
