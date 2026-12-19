import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { registerSW } from 'virtual:pwa-register';
import {
  usePwaStore,
  type BeforeInstallPromptEvent,
} from './usePwaStore';

export function PwaProvider({ children }: { children: ReactNode }) {
  const setOnline = usePwaStore((s) => s.setOnline);
  const setDeferredPrompt = usePwaStore((s) => s.setDeferredPrompt);
  const setInstalled = usePwaStore((s) => s.setInstalled);
  const setUpdateAvailable = usePwaStore((s) => s.setUpdateAvailable);

  useEffect(() => {
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setInstalled(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);

    let updateSW: ((reloadPage?: boolean) => Promise<void>) | undefined;
    try {
      updateSW = registerSW({
        onNeedRefresh() {
          setUpdateAvailable(true, updateSW ?? null);
        },
      });
    } catch {
      // ignore in test/dev environments without SW
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, [setOnline, setDeferredPrompt, setInstalled, setUpdateAvailable]);

  return <>{children}</>;
}
