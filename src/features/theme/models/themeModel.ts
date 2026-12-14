import { LocalizedText } from '../../../types/streaming';

export type ThemePreference = 'system' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';

export interface ThemePaletteTokens {
  background: string;
  surface: string;
  surfaceElevated: string;
  textPrimary: string;
  textSecondary: string;
  accent: string;
  highlight: string;
  border: string;
}

export const FENZO_THEME_PALETTES: Record<ResolvedTheme, ThemePaletteTokens> = {
  dark: {
    background: '#101114',
    surface: '#191A1F',
    surfaceElevated: '#3E414A',
    textPrimary: '#F5F5F7',
    textSecondary: '#9D9FA8',
    accent: '#3E414A',
    highlight: '#70E000',
    border: 'rgba(157, 159, 168, 0.22)',
  },
  light: {
    background: '#F5F5F7',
    surface: '#F5F5F7',
    surfaceElevated: '#191A1F',
    textPrimary: '#101114',
    textSecondary: '#9D9FA8',
    accent: '#3E414A',
    highlight: '#70E000',
    border: 'rgba(157, 159, 168, 0.34)',
  },
};

export const THEME_OPTIONS: {
  id: ThemePreference;
  label: LocalizedText;
  description: LocalizedText;
}[] = [
  {
    id: 'system',
    label: { en: 'System', ar: 'النظام', fa: 'سیستم' },
    description: {
      en: 'Matches your operating system appearance automatically.',
      ar: 'يتبع مظهر نظام التشغيل تلقائياً.',
      fa: 'به‌صورت خودکار با ظاهر سیستم‌عامل هماهنگ می‌شود.',
    },
  },
  {
    id: 'dark',
    label: { en: 'Graphite Noir', ar: 'جرافيت نوار', fa: 'گرافیت نوار' },
    description: {
      en: 'Charcoal & graphite cinema surfaces with titanium and neon lime accents.',
      ar: 'أجواء سينمائية فاخرة بالرمادي الجرافيتي والأسود مع لمسات التيتانيوم والأخضر الحيوي.',
      fa: 'فضای سینمایی خاکستری گرافیتی و مشکی مات با درخشش تیتانیوم و سبز روشن نئونی.',
    },
  },
  {
    id: 'light',
    label: { en: 'Platinum Light', ar: 'بلاتينيوم فاتح', fa: 'پلاتینیوم روشن' },
    description: {
      en: 'Crisp studio white surface with high-contrast graphite and carbon accents.',
      ar: 'واجهة بلاتينية ساطعة عالية الوضوح بلمسات الجرافيت والأسود الكربوني.',
      fa: 'نمای روشن پلاتینیومی با خوانایی بالا و جزئیات خاکستری و مشکی.',
    },
  },
];
