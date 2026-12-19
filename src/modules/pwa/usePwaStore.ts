import { create } from 'zustand';
import { hasAnyUnsavedDrafts } from '@/core/db';
import { useToastStore } from '@/shared/ui';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const INSTALL_BANNER_DISMISSED_KEY = 'partio-install-banner-dismissed';

function detectIosSafari(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  const isIos = /iPad|iPhone|iPod/.test(ua);
  const isStandalone =
    typeof window !== 'undefined' &&
    (window.matchMedia?.('(display-mode: standalone)').matches ||
      (navigator as unknown as { standalone?: boolean }).standalone === true);
  return isIos && !isStandalone;
}

function getBannerDismissed(): boolean {
  try {
    return localStorage.getItem(INSTALL_BANNER_DISMISSED_KEY) === '1';
  } catch {
    return false;
  }
}

interface PwaState {
  isOnline: boolean;
  deferredPrompt: BeforeInstallPromptEvent | null;
  isInstalled: boolean;
  isIosSafari: boolean;
  bannerDismissed: boolean;
  needRefresh: boolean;
  applyUpdateFn: ((reloadPage?: boolean) => Promise<void>) | null;
  setOnline: (online: boolean) => void;
  setDeferredPrompt: (event: BeforeInstallPromptEvent | null) => void;
  setInstalled: (installed: boolean) => void;
  dismissBanner: () => void;
  setUpdateAvailable: (
    needRefresh: boolean,
    applyFn: ((reloadPage?: boolean) => Promise<void>) | null,
  ) => void;
  triggerInstall: () => Promise<void>;
  applyUpdateSafely: () => Promise<void>;
}

export const usePwaStore = create<PwaState>((set, get) => ({
  isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
  deferredPrompt: null,
  isInstalled:
    typeof window !== 'undefined' &&
    window.matchMedia?.('(display-mode: standalone)').matches,
  isIosSafari: detectIosSafari(),
  bannerDismissed: getBannerDismissed(),
  needRefresh: false,
  applyUpdateFn: null,
  setOnline: (isOnline) => set({ isOnline }),
  setDeferredPrompt: (deferredPrompt) => set({ deferredPrompt }),
  setInstalled: (isInstalled) => set({ isInstalled, deferredPrompt: null }),
  dismissBanner: () => {
    try {
      localStorage.setItem(INSTALL_BANNER_DISMISSED_KEY, '1');
    } catch {
      // ignore
    }
    set({ bannerDismissed: true });
  },
  setUpdateAvailable: (needRefresh, applyUpdateFn) =>
    set({ needRefresh, applyUpdateFn }),
  triggerInstall: async () => {
    const prompt = get().deferredPrompt;
    if (!prompt) return;
    await prompt.prompt();
    const { outcome } = await prompt.userChoice;
    if (outcome === 'accepted') {
      set({ isInstalled: true, deferredPrompt: null });
    }
  },
  applyUpdateSafely: async () => {
    const hasDrafts = await hasAnyUnsavedDrafts();
    if (hasDrafts) {
      useToastStore
        .getState()
        .showToast(
          'You have an unsaved form draft. Finish or clear it before reloading.',
          { variant: 'warning' },
        );
      return;
    }
    const fn = get().applyUpdateFn;
    if (fn) {
      await fn(true);
    }
  },
}));
