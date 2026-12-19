import { Download, RefreshCw, Share, WifiOff, X } from 'lucide-react';
import { Button } from '@/shared/ui';
import { usePwaStore } from './usePwaStore';

export function PwaStatusBanners() {
  const isOnline = usePwaStore((s) => s.isOnline);
  const needRefresh = usePwaStore((s) => s.needRefresh);
  const deferredPrompt = usePwaStore((s) => s.deferredPrompt);
  const isInstalled = usePwaStore((s) => s.isInstalled);
  const isIosSafari = usePwaStore((s) => s.isIosSafari);
  const bannerDismissed = usePwaStore((s) => s.bannerDismissed);
  const triggerInstall = usePwaStore((s) => s.triggerInstall);
  const dismissBanner = usePwaStore((s) => s.dismissBanner);
  const applyUpdateSafely = usePwaStore((s) => s.applyUpdateSafely);

  const showInstallBanner =
    !isInstalled && !bannerDismissed && (Boolean(deferredPrompt) || isIosSafari);

  return (
    <div className="space-y-2">
      {!isOnline && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-xl border border-border bg-surface-subtle px-3.5 py-2.5 text-xs text-text sm:text-sm"
        >
          <WifiOff className="h-4 w-4 shrink-0 text-warning" />
          <span>
            You&apos;re offline. Everything is saved locally on your device and works normally.
          </span>
        </div>
      )}

      {needRefresh && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-accent/40 bg-accent-subtle px-3.5 py-2.5 text-sm text-text"
        >
          <span>A new version of Partio is ready.</span>
          <Button size="sm" onClick={applyUpdateSafely}>
            <RefreshCw className="h-4 w-4" />
            Update available, Reload
          </Button>
        </div>
      )}

      {showInstallBanner && (
        <div
          role="region"
          aria-label="Install Partio"
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-text shadow-sm"
        >
          {deferredPrompt ? (
            <>
              <span>Install Partio on your device for instant offline access.</span>
              <div className="flex items-center gap-1.5">
                <Button size="sm" onClick={triggerInstall}>
                  <Download className="h-4 w-4" />
                  Install App
                </Button>
                <button
                  type="button"
                  aria-label="Dismiss install banner"
                  onClick={dismissBanner}
                  className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-text-muted hover:bg-surface-subtle"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </>
          ) : (
            <>
              <span className="flex items-center gap-2">
                <Share className="h-4 w-4 shrink-0 text-accent" />
                <span>
                  Install Partio: tap <strong>Share</strong>, then{' '}
                  <strong>Add to Home Screen</strong>.
                </span>
              </span>
              <button
                type="button"
                aria-label="Dismiss install instructions"
                onClick={dismissBanner}
                className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-text-muted hover:bg-surface-subtle"
              >
                <X className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
