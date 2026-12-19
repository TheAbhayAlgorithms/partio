import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { useThemeStore } from '@/shared/theme';

export function ThemeProvider({ children }: { children: ReactNode }) {
  const syncFromSystem = useThemeStore((s) => s.syncFromSystem);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => syncFromSystem();
    media.addEventListener('change', handler);
    return () => media.removeEventListener('change', handler);
  }, [syncFromSystem]);

  return <>{children}</>;
}
