import { ShieldCheck, ShieldAlert } from 'lucide-react';
import { requestPersistentStorage } from '@/core/db';
import { useSettings } from '@/shared/hooks';
import { Badge, Button, Card, useToastStore } from '@/shared/ui';

export function StorageStatusCard() {
  const { settings } = useSettings();
  const showToast = useToastStore((s) => s.showToast);
  const isProtected = settings.persistStorageStatus === 'protected';

  const handleRequest = async () => {
    const status = await requestPersistentStorage();
    showToast(
      status === 'protected'
        ? 'Storage is now protected from eviction.'
        : 'Browser did not grant persistent storage. Export backups regularly.',
      { variant: status === 'protected' ? 'success' : 'warning' },
    );
  };

  return (
    <Card className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {isProtected ? (
            <ShieldCheck className="h-5 w-5 text-success" />
          ) : (
            <ShieldAlert className="h-5 w-5 text-warning" />
          )}
          <h2 className="text-base font-semibold text-text">Storage protection</h2>
        </div>
        <Badge variant={isProtected ? 'success' : 'warning'}>
          {isProtected ? 'Protected' : 'Not protected'}
        </Badge>
      </div>

      <p className="text-sm text-text-muted">
        {isProtected
          ? 'Your browser granted persistent storage, so Partio data will not be cleared automatically under storage pressure.'
          : 'Your browser may evict IndexedDB data if device storage runs very low. Installing Partio or exporting backups keeps your data safe.'}
      </p>

      {!isProtected && (
        <Button variant="secondary" size="sm" onClick={handleRequest}>
          Request storage protection
        </Button>
      )}
    </Card>
  );
}
