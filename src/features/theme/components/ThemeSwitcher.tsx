import React from 'react';
import { AppIcon, FenzoIconName } from '../../../components/icons';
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
          <AppIcon name="ui.themeLight" size="xs" />
        ) : (
          <AppIcon name="ui.themeDark" size="xs" />
        )}
      </MagneticButton>
    );
  }

  return (
    <div
      role="radiogroup"
      aria-label={copy.aria}
      className="inline-flex flex-wrap gap-1 rounded-[10px] bg-[#111412]/10 dark:bg-[#101114] p-1 border border-[#9D9FA8]/30"
    >
      {THEME_OPTIONS.map((opt) => {
        const selected = preference === opt.id;
        const iconName: FenzoIconName =
          opt.id === 'system'
            ? 'ui.themeSystem'
            : opt.id === 'dark'
              ? 'ui.themeDark'
              : 'ui.themeLight';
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
            <AppIcon name={iconName} size={14} />
            <span>{tText(opt.label, language)}</span>
          </MagneticButton>
        );
      })}
    </div>
  );
};
