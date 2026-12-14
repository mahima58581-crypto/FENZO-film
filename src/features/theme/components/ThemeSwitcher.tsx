import React from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';
import { Language, tText } from '../../../types/streaming';
import { ResolvedTheme, THEME_OPTIONS, ThemePreference } from '../models/themeModel';
import { MagneticButton } from '../../../components/ui/MagneticButton';

interface ThemeSwitcherProps {
  language: Language;
  preference: ThemePreference;
  resolvedTheme: ResolvedTheme;
  variant?: 'compact' | 'segmented';
  onChangePreference: (pref: ThemePreference) => void;
}

const LABELS: Record<Language, { switchToLight: string; switchToDark: string; aria: string }> = {
  en: {
    switchToLight: 'Switch to Light theme',
    switchToDark: 'Switch to Dark theme',
    aria: 'Theme appearance selector',
  },
  ar: {
    switchToLight: 'التبديل إلى الوضع الفاتح',
    switchToDark: 'التبديل إلى الوضع الداكن',
    aria: 'اختيار مظهر التطبيق',
  },
  fa: {
    switchToLight: 'تغییر به حالت روشن',
    switchToDark: 'تغییر به حالت تیره',
    aria: 'انتخاب ظاهر برنامه',
  },
};

export const ThemeSwitcher: React.FC<ThemeSwitcherProps> = ({
  language,
  preference,
  resolvedTheme,
  variant = 'compact',
  onChangePreference,
}) => {
  const copy = LABELS[language];

  if (variant === 'compact') {
    const nextPref: ThemePreference = resolvedTheme === 'dark' ? 'light' : 'dark';
    const label = resolvedTheme === 'dark' ? copy.switchToLight : copy.switchToDark;

    return (
      <MagneticButton
        variant="custom"
        magneticStrength="subtle"
        maxOffset={3}
        type="button"
        onClick={() => onChangePreference(nextPref)}
        aria-label={label}
        title={label}
        className="fenzo-btn fenzo-btn-icon fenzo-btn-icon-gold h-10 w-10"
      >
        {resolvedTheme === 'dark' ? (
          <Sun className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Moon className="h-4 w-4" aria-hidden="true" />
        )}
      </MagneticButton>
    );
  }

  return (
    <div
      role="radiogroup"
      aria-label={copy.aria}
      className="inline-flex flex-wrap gap-1 rounded-[10px] bg-[#191A1F]/10 dark:bg-[#101114] p-1 border border-[#9D9FA8]/30"
    >
      {THEME_OPTIONS.map((opt) => {
        const selected = preference === opt.id;
        const Icon = opt.id === 'system' ? Monitor : opt.id === 'dark' ? Moon : Sun;
        return (
          <MagneticButton
            key={opt.id}
            variant="custom"
            magneticStrength="subtle"
            maxOffset={3}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChangePreference(opt.id)}
            className={`fenzo-btn fenzo-btn-chip min-h-[38px] px-3.5 text-xs ${
              selected
                ? 'is-active'
                : 'border-transparent bg-transparent'
            }`}
          >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{tText(opt.label, language)}</span>
          </MagneticButton>
        );
      })}
    </div>
  );
};
