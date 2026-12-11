import React, { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { PaletteName, ThemeMode } from '../types';
import { PALETTE_OPTIONS } from '../data/portfolioData';

interface ThemeContextValue {
  themeMode: ThemeMode;
  resolvedTheme: 'light' | 'dark';
  palette: PaletteName;
  fontScale: number;
  spaceBgEnabled: boolean;
  setThemeMode: (mode: ThemeMode) => void;
  toggleDarkMode: () => void;
  setPalette: (palette: PaletteName) => void;
  cyclePalette: () => PaletteName;
  increaseFont: () => void;
  decreaseFont: () => void;
  resetFont: () => void;
  setSpaceBgEnabled: (enabled: boolean) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage failures in restricted contexts
  }
}

function getSystemTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [themeMode, setThemeModeState] = useState<ThemeMode>(() => {
    const saved = readStorage<ThemeMode | null>('portfolio-theme-mode', null);
    if (saved === 'dark' || saved === 'light' || saved === 'system') return saved;

    const legacy = (() => {
      try {
        return localStorage.getItem('portfolio-theme');
      } catch {
        return null;
      }
    })();
    if (legacy === 'dark' || legacy === 'light') return legacy;
    return 'light';
  });

  const [systemTheme, setSystemTheme] = useState<'light' | 'dark'>(getSystemTheme);

  const [palette, setPaletteState] = useState<PaletteName>(() => {
    const saved = readStorage<PaletteName>('portfolio-palette', 'sunset');
    return PALETTE_OPTIONS.some((p) => p.id === saved) ? saved : 'sunset';
  });

  const [fontScale, setFontScale] = useState<number>(() => {
    const saved = readStorage<number>('portfolio-font-scale', 100);
    return typeof saved === 'number' && saved >= 85 && saved <= 125 ? saved : 100;
  });

  const [spaceBgEnabled, setSpaceBgState] = useState<boolean>(() =>
    readStorage<boolean>('portfolio-space-bg', true),
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => setSystemTheme(mq.matches ? 'dark' : 'light');
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const resolvedTheme: 'light' | 'dark' = themeMode === 'system' ? systemTheme : themeMode;

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', resolvedTheme);
    root.classList.toggle('dark', resolvedTheme === 'dark');
    root.style.colorScheme = resolvedTheme;
  }, [resolvedTheme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-palette', palette);
  }, [palette]);

  useEffect(() => {
    document.documentElement.style.fontSize = `${fontScale}%`;
  }, [fontScale]);

  const setThemeMode = useCallback((mode: ThemeMode) => {
    setThemeModeState(mode);
    writeStorage('portfolio-theme-mode', mode);
    try {
      if (mode === 'system') localStorage.removeItem('portfolio-theme');
      else localStorage.setItem('portfolio-theme', mode);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleDarkMode = useCallback(() => {
    setThemeMode(resolvedTheme === 'dark' ? 'light' : 'dark');
  }, [resolvedTheme, setThemeMode]);

  const setPalette = useCallback((next: PaletteName) => {
    setPaletteState(next);
    writeStorage('portfolio-palette', next);
  }, []);

  const cyclePalette = useCallback(() => {
    const idx = PALETTE_OPTIONS.findIndex((p) => p.id === palette);
    const next = PALETTE_OPTIONS[(idx + 1) % PALETTE_OPTIONS.length].id;
    setPalette(next);
    return next;
  }, [palette, setPalette]);

  const increaseFont = useCallback(() => {
    setFontScale((prev) => {
      const next = Math.min(125, prev + 5);
      writeStorage('portfolio-font-scale', next);
      return next;
    });
  }, []);

  const decreaseFont = useCallback(() => {
    setFontScale((prev) => {
      const next = Math.max(85, prev - 5);
      writeStorage('portfolio-font-scale', next);
      return next;
    });
  }, []);

  const resetFont = useCallback(() => {
    setFontScale(100);
    writeStorage('portfolio-font-scale', 100);
  }, []);

  const setSpaceBgEnabled = useCallback((enabled: boolean) => {
    setSpaceBgState(enabled);
    writeStorage('portfolio-space-bg', enabled);
  }, []);

  const value = useMemo(
    () => ({
      themeMode,
      resolvedTheme,
      palette,
      fontScale,
      spaceBgEnabled,
      setThemeMode,
      toggleDarkMode,
      setPalette,
      cyclePalette,
      increaseFont,
      decreaseFont,
      resetFont,
      setSpaceBgEnabled,
    }),
    [
      themeMode,
      resolvedTheme,
      palette,
      fontScale,
      spaceBgEnabled,
      setThemeMode,
      toggleDarkMode,
      setPalette,
      cyclePalette,
      increaseFont,
      decreaseFont,
      resetFont,
      setSpaceBgEnabled,
    ],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
