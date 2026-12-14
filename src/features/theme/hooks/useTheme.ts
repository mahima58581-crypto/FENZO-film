import { useCallback, useEffect, useState } from 'react';
import { ResolvedTheme, ThemePreference } from '../models/themeModel';
import {
  applyResolvedThemeToDocument,
  getSystemResolvedTheme,
  resolveThemePreference,
  themeService,
} from '../services/themeService';

export function useTheme(externalPreference?: ThemePreference) {
  const [preference, setPreferenceState] = useState<ThemePreference>(() =>
    externalPreference ?? themeService.getStoredPreference()
  );
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(() => getSystemResolvedTheme());

  const resolvedTheme: ResolvedTheme = resolveThemePreference(preference, systemTheme);

  useEffect(() => {
    if (externalPreference && externalPreference !== preference) {
      setPreferenceState(externalPreference);
    }
  }, [externalPreference, preference]);

  useEffect(() => {
    applyResolvedThemeToDocument(resolvedTheme);
  }, [resolvedTheme]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      setSystemTheme(e.matches ? 'dark' : 'light');
    };
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, []);

  const setThemePreference = useCallback((next: ThemePreference) => {
    setPreferenceState(next);
    themeService.savePreference(next);
  }, []);

  const toggleDarkLight = useCallback(() => {
    const next: ThemePreference = resolvedTheme === 'dark' ? 'light' : 'dark';
    setThemePreference(next);
    return next;
  }, [resolvedTheme, setThemePreference]);

  return {
    preference,
    resolvedTheme,
    isDark: resolvedTheme === 'dark',
    setThemePreference,
    toggleDarkLight,
  };
}
