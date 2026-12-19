import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Search, Check } from 'lucide-react';
import { Language } from '../../../types/streaming';
import { CountryCodeOption } from '../types/authTypes';
import { COUNTRY_CODE_OPTIONS } from '../utils/phoneValidation';

interface CountryCodeSelectProps {
  value: CountryCodeOption;
  language: Language;
  searchPlaceholder: string;
  onChange: (option: CountryCodeOption) => void;
  disabled?: boolean;
}

export const CountryCodeSelect: React.FC<CountryCodeSelectProps> = ({
  value,
  language,
  searchPlaceholder,
  onChange,
  disabled = false,
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    const focusTimer = window.setTimeout(() => searchInputRef.current?.focus(), 40);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
      window.clearTimeout(focusTimer);
    };
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COUNTRY_CODE_OPTIONS;
    return COUNTRY_CODE_OPTIONS.filter(
      (c) =>
        c.dialCode.includes(q) ||
        c.iso.toLowerCase().includes(q) ||
        c.name.en.toLowerCase().includes(q) ||
        c.name.ar.includes(q) ||
        c.name.fa.includes(q)
    );
  }, [query]);

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => {
          if (disabled) return;
          setOpen((prev) => !prev);
          setQuery('');
        }}
        className="flex h-12 items-center gap-1.5 rounded-xl border border-[#101114]/15 bg-[#F4F5F7] px-3 text-sm font-semibold text-[#101114] transition-colors hover:border-[#70E000]/60 focus:border-[#70E000] focus:outline-none focus:ring-2 focus:ring-[#70E000]/25 disabled:opacity-50 dark:border-white/12 dark:bg-[#171920] dark:text-[#F5F5F7] dark:hover:border-[#70E000]/55"
      >
        <span className="text-[11px] font-bold tracking-wider text-[#4B4F58] dark:text-[#9D9FA8]">
          {value.iso}
        </span>
        <span dir="ltr" className="tabular-nums font-bold">
          {value.dialCode}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-[#4B4F58] transition-transform duration-200 dark:text-[#9D9FA8] ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute start-0 top-[calc(100%+8px)] z-50 w-64 overflow-hidden rounded-2xl border border-[#101114]/12 bg-white shadow-2xl shadow-black/15 dark:border-white/12 dark:bg-[#14161C] dark:shadow-black/65"
        >
          <div className="border-b border-[#101114]/10 p-2 dark:border-white/10">
            <div className="relative flex items-center">
              <Search className="pointer-events-none absolute start-2.5 h-3.5 w-3.5 text-[#646974]" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={searchPlaceholder}
                className="h-9 w-full rounded-lg bg-[#F4F5F7] ps-8 pe-3 text-xs text-[#101114] placeholder:text-[#6B7280] focus:outline-none focus:ring-1 focus:ring-[#70E000]/60 dark:bg-[#0E1015] dark:text-[#F5F5F7] dark:placeholder:text-[#7A808D]"
              />
            </div>
          </div>

          <div className="max-h-56 overflow-y-auto p-1.5">
            {filtered.map((option) => {
              const selected = option.iso === value.iso;
              return (
                <button
                  key={option.iso}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    onChange(option);
                    setOpen(false);
                    setQuery('');
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-start text-xs transition-colors ${
                    selected
                      ? 'bg-[#70E000]/14 text-[#101114] dark:bg-[#70E000]/16 dark:text-[#F5F5F7]'
                      : 'text-[#2C2F36] hover:bg-[#F4F5F7] dark:text-[#C8CCD4] dark:hover:bg-white/6'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="w-6 shrink-0 text-[10px] font-bold tracking-wider text-[#646974] dark:text-[#8E939E]">
                      {option.iso}
                    </span>
                    <span className="truncate font-medium">{option.name[language]}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1.5">
                    <span dir="ltr" className="tabular-nums font-semibold text-[#101114] dark:text-[#E5E7EB]">
                      {option.dialCode}
                    </span>
                    {selected && <Check className="h-3.5 w-3.5 text-[#52A300] dark:text-[#70E000]" />}
                  </span>
                </button>
              );
            })}
            {filtered.length === 0 && (
              <div className="px-3 py-4 text-center text-xs text-[#646974] dark:text-[#8E939E]">
                —
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
