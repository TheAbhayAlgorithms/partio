import { CheckCircle2, Download, Share, Smartphone } from 'lucide-react';
import { Button, Card } from '@/shared/ui';
import { usePwaStore } from './usePwaStore';

export function InstallAppCard() {
  const deferredPrompt = usePwaStore((s) => s.deferredPrompt);
  const isInstalled = usePwaStore((s) => s.isInstalled);
  const isIosSafari = usePwaStore((s) => s.isIosSafari);
  const triggerInstall = usePwaStore((s) => s.triggerInstall);

  return (
    <Card className="space-y-3">
      <div className="flex items-center gap-2">
        <Smartphone className="h-5 w-5 text-accent" />
        <h2 className="text-base font-semibold text-text">Install Partio</h2>
      </div>

      {isInstalled ? (
        <div className="flex items-center gap-2 text-sm text-success">
          <CheckCircle2 className="h-4 w-4" />
          <span>Partio is installed on this device.</span>
        </div>
      ) : deferredPrompt ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-text-muted">
            Install Partio as a standalone app for quick access and offline use.
          </p>
          <Button size="sm" onClick={triggerInstall}>
            <Download className="h-4 w-4" />
            Install App
          </Button>
        </div>
      ) : isIosSafari ? (
        <p className="flex items-center gap-2 text-sm text-text-muted">
          <Share className="h-4 w-4 shrink-0 text-accent" />
          <span>
            On iOS Safari: tap <strong>Share</strong>, then{' '}
            <strong>Add to Home Screen</strong>.
          </span>
        </p>
      ) : (
        <p className="text-sm text-text-muted">
          Use your browser&apos;s menu (&ldquo;Install app&rdquo; or &ldquo;Add to Home Screen&rdquo;) to install Partio.
        </p>
      )}
    </Card>
  );
}
