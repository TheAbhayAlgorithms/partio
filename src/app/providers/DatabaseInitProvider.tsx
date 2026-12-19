import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import {
  ensureMePerson,
  getOrCreateActiveSplit,
  getSettings,
  purgeExpiredTrash,
  requestPersistentStorage,
  updateSettings,
} from '@/core/db';
import { useThemeStore } from '@/shared/theme';

export function DatabaseInitProvider({ children }: { children: ReactNode }) {
  const initializedRef = useRef(false);
  const themeMode = useThemeStore((s) => s.mode);
  const setThemeMode = useThemeStore((s) => s.setMode);

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    (async () => {
      const settings = await getSettings();
      await ensureMePerson();
      await getOrCreateActiveSplit();
      await purgeExpiredTrash();

      if (settings.theme && settings.theme !== useThemeStore.getState().mode) {
        setThemeMode(settings.theme);
      }

      if (settings.persistStorageStatus === 'unknown') {
        await requestPersistentStorage();
      }
    })();
  }, [setThemeMode]);

  useEffect(() => {
    if (!initializedRef.current) return;
    updateSettings({ theme: themeMode }).catch(() => {
      // ignore if DB not ready
    });
  }, [themeMode]);

  return <>{children}</>;
}
