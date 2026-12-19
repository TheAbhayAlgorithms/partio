import { create } from 'zustand';

export type ThemeMode = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

const THEME_STORAGE_KEY = 'partio-theme';

function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getInitialThemeMode(): ThemeMode {
  if (typeof window === 'undefined') return 'system';
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark' || saved === 'system') {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return 'system';
}

export function applyThemeToDocument(mode: ThemeMode): ResolvedTheme {
  const resolved = mode === 'system' ? getSystemTheme() : mode;
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', resolved);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', resolved === 'dark' ? '#16181a' : '#0f766e');
    }
  }
  try {
    localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // ignore storage errors
  }
  return resolved;
}

interface ThemeState {
  mode: ThemeMode;
  resolved: ResolvedTheme;
  setMode: (mode: ThemeMode) => void;
  cycleMode: () => void;
  syncFromSystem: () => void;
}

const initialMode = getInitialThemeMode();

export const useThemeStore = create<ThemeState>((set, get) => ({
  mode: initialMode,
  resolved: applyThemeToDocument(initialMode),
  setMode: (mode) => {
    const resolved = applyThemeToDocument(mode);
    set({ mode, resolved });
  },
  cycleMode: () => {
    const current = get().resolved;
    const next: ThemeMode = current === 'light' ? 'dark' : 'light';
    const resolved = applyThemeToDocument(next);
    set({ mode: next, resolved });
  },
  syncFromSystem: () => {
    if (get().mode === 'system') {
      const resolved = applyThemeToDocument('system');
      set({ resolved });
    }
  },
}));
