import React, { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { digitsOnly } from '../utils/phoneValidation';

interface OtpInputProps {
  value: string;
  length?: number;
  disabled?: boolean;
  hasError?: boolean;
  ariaLabelPrefix: string;
  onChange: (nextValue: string) => void;
  onComplete?: (code: string) => void;
}

export const OtpInput: React.FC<OtpInputProps> = ({
  value,
  length = 6,
  disabled = false,
  hasError = false,
  ariaLabelPrefix,
  onChange,
  onComplete,
}) => {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = Array.from({ length }, (_, idx) => value[idx] ?? '');

  useEffect(() => {
    const firstEmpty = digits.findIndex((d) => !d);
    const focusIndex = firstEmpty === -1 ? 0 : firstEmpty;
    const timer = window.setTimeout(() => {
      refs.current[focusIndex]?.focus();
    }, 120);
    return () => window.clearTimeout(timer);
    // Focus only on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateValue = (nextChars: string[]) => {
    const joined = nextChars.join('').slice(0, length);
    onChange(joined);
    if (joined.length === length && onComplete) {
      onComplete(joined);
    }
  };

  const handleChange = (index: number, raw: string) => {
    if (disabled) return;
    const cleaned = digitsOnly(raw);
    if (!cleaned) {
      const next = [...digits];
      next[index] = '';
      updateValue(next);
      return;
    }

    // Handle multi-digit input (autofill / paste)
    if (cleaned.length > 1) {
      const next = [...digits];
      for (let i = 0; i < cleaned.length && index + i < length; i += 1) {
        next[index + i] = cleaned[i];
      }
      updateValue(next);
      const nextFocus = Math.min(index + cleaned.length, length - 1);
      refs.current[nextFocus]?.focus();
      return;
    }

    const next = [...digits];
    next[index] = cleaned;
    updateValue(next);
    if (index < length - 1) {
      refs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (!digits[index] && index > 0) {
        e.preventDefault();
        const next = [...digits];
        next[index - 1] = '';
        updateValue(next);
        refs.current[index - 1]?.focus();
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      refs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < length - 1) {
      e.preventDefault();
      refs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (disabled) return;
    const pasted = digitsOnly(e.clipboardData.getData('text')).slice(0, length);
    if (!pasted) return;
    const next = Array.from({ length }, (_, idx) => pasted[idx] ?? '');
    updateValue(next);
    const focusIndex = Math.min(pasted.length, length - 1);
    refs.current[focusIndex]?.focus();
  };

  return (
    <motion.div
      dir="ltr"
      animate={hasError ? { x: [0, -8, 8, -5, 5, 0] } : { x: 0 }}
      transition={{ duration: 0.32, ease: 'easeInOut' }}
      className="flex items-center justify-center gap-2 sm:gap-3"
    >
      {digits.map((digit, index) => {
        const filled = Boolean(digit);
        return (
          <input
            key={index}
            ref={(el) => {
              refs.current[index] = el;
            }}
            type="text"
            inputMode="numeric"
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            maxLength={length}
            disabled={disabled}
            value={digit}
            aria-label={`${ariaLabelPrefix} ${index + 1}`}
            onChange={(e) => handleChange(index, e.target.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            onPaste={handlePaste}
            onFocus={(e) => e.currentTarget.select()}
            className={`h-13 w-11 sm:h-14 sm:w-12 rounded-xl border text-center text-xl font-bold tabular-nums transition-all duration-200 focus:outline-none focus:ring-2 disabled:opacity-50 ${
              hasError
                ? 'border-red-500/80 bg-red-500/8 text-red-600 focus:border-red-500 focus:ring-red-500/25 dark:border-red-400/75 dark:bg-red-500/12 dark:text-red-300'
                : filled
                ? 'border-[#70E000]/80 bg-[#70E000]/8 text-[#101114] focus:border-[#70E000] focus:ring-[#70E000]/25 dark:border-[#70E000]/75 dark:bg-[#70E000]/10 dark:text-[#F5F5F7]'
                : 'border-[#101114]/15 bg-[#F4F5F7] text-[#101114] focus:border-[#70E000] focus:ring-[#70E000]/25 dark:border-white/14 dark:bg-[#171920] dark:text-[#F5F5F7]'
            }`}
          />
        );
      })}
    </motion.div>
  );
};
