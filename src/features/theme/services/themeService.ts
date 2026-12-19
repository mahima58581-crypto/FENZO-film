import { FENZO_THEME_PALETTES, ResolvedTheme, ThemePreference } from '../models/themeModel';

export const THEME_STORAGE_KEY = 'fenzo_theme_v1';

export function getSystemResolvedTheme(): ResolvedTheme {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return 'dark';
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function resolveThemePreference(
  preference: ThemePreference,
  systemTheme: ResolvedTheme = getSystemResolvedTheme()
): ResolvedTheme {
  return preference === 'system' ? systemTheme : preference;
}

export function applyResolvedThemeToDocument(resolved: ResolvedTheme): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.classList.remove('light', 'dark');
  root.classList.add(resolved);
  root.dataset.theme = resolved;
  root.style.colorScheme = resolved;

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute(
      'content',
      resolved === 'dark'
        ? FENZO_THEME_PALETTES.dark.background
        : FENZO_THEME_PALETTES.light.background
    );
  }
}

export const themeService = {
  getStoredPreference(): ThemePreference {
    if (typeof window === 'undefined') return 'dark';
    try {
      const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (raw === 'light' || raw === 'dark' || raw === 'system') {
        return raw;
      }
      return 'dark';
    } catch {
      return 'dark';
    }
  },

  savePreference(preference: ThemePreference): ResolvedTheme {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, preference);
      } catch {
        // Ignore storage quota errors
      }
    }
    const resolved = resolveThemePreference(preference);
    applyResolvedThemeToDocument(resolved);
    return resolved;
  },

  toggleQuickTheme(currentResolved: ResolvedTheme): {
    preference: ThemePreference;
    resolved: ResolvedTheme;
  } {
    const nextPref: ThemePreference = currentResolved === 'dark' ? 'light' : 'dark';
    const resolved = this.savePreference(nextPref);
    return { preference: nextPref, resolved };
  },
};
