import { useState } from 'react';
import { History, RotateCcw } from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { listSnapshots, restoreSnapshot } from '@/core/db';
import type { SnapshotRecord } from '@/core/db';
import { Button, Card, ConfirmDialog, useToastStore } from '@/shared/ui';

const REASON_LABELS: Record<SnapshotRecord['reason'], string> = {
  'split-completed': 'Before Split Completed',
  'pre-import': 'Before Backup Import',
  manual: 'Manual Snapshot',
};

export function SnapshotsSection() {
  const snapshots = useLiveQuery(() => listSnapshots(), []);
  const showToast = useToastStore((s) => s.showToast);
  const [target, setTarget] = useState<SnapshotRecord | null>(null);

  const handleRestore = async () => {
    if (!target) return;
    await restoreSnapshot(target.id);
    showToast('Snapshot restored', { variant: 'success' });
    setTarget(null);
  };

  return (
    <Card className="space-y-3">
      <div className="flex items-center gap-2">
        <History className="h-5 w-5 text-accent" />
        <h2 className="text-base font-semibold text-text">
          Automatic Snapshots (latest 5)
        </h2>
      </div>
      <p className="text-sm text-text-muted">
        Partio saves an automatic snapshot before every Split Completed and every Import.
      </p>

      {!snapshots || snapshots.length === 0 ? (
        <p className="text-sm text-text-muted">No snapshots recorded yet.</p>
      ) : (
        <div className="space-y-2">
          {snapshots.map((snap) => (
            <div
              key={snap.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-surface-subtle px-3.5 py-2.5"
            >
              <div>
                <p className="text-sm font-medium text-text">
                  {REASON_LABELS[snap.reason]}
                </p>
                <p className="text-xs text-text-muted">
                  {new Date(snap.createdAt).toLocaleString()} •{' '}
                  {snap.payload.splits.length} splits
                </p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setTarget(snap)}
              >
                <RotateCcw className="h-4 w-4" />
                Restore
              </Button>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(target)}
        onClose={() => setTarget(null)}
        onConfirm={handleRestore}
        title="Restore this snapshot?"
        message="Current data will be replaced with the state saved in this snapshot."
        confirmLabel="Restore"
        variant="primary"
      />
    </Card>
  );
}
