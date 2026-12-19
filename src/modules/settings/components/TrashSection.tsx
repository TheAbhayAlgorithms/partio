import { useState } from 'react';
import { RotateCcw, Trash2 } from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  listTrash,
  permanentlyDeleteFromTrash,
  restoreFromTrash,
} from '@/core/db';
import type { TrashRecord } from '@/core/db';
import { useSettings } from '@/shared/hooks';
import { Button, Card, ConfirmDialog, useToastStore } from '@/shared/ui';
import { formatCurrency, formatShortDate } from '@/shared/utils';

export function TrashSection() {
  const { settings } = useSettings();
  const trash = useLiveQuery(() => listTrash(), []);
  const showToast = useToastStore((s) => s.showToast);
  const [deleteTarget, setDeleteTarget] = useState<TrashRecord | null>(null);

  const handleRestore = async (id: string) => {
    await restoreFromTrash(id);
    showToast('Split restored to History', { variant: 'success' });
  };

  const handlePermanentDelete = async () => {
    if (!deleteTarget) return;
    await permanentlyDeleteFromTrash(deleteTarget.id);
    showToast('Permanently deleted', { variant: 'info' });
    setDeleteTarget(null);
  };

  return (
    <Card className="space-y-3">
      <div className="flex items-center gap-2">
        <Trash2 className="h-5 w-5 text-text-muted" />
        <h2 className="text-base font-semibold text-text">Trash (30 days)</h2>
      </div>

      {!trash || trash.length === 0 ? (
        <p className="text-sm text-text-muted">Trash is empty.</p>
      ) : (
        <div className="space-y-2">
          {trash.map((entry) => (
            <div
              key={entry.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-surface-subtle px-3.5 py-2.5"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-text">
                  {entry.split.title}
                </p>
                <p className="text-xs text-text-muted">
                  Deleted {formatShortDate(entry.deletedAt)} •{' '}
                  {formatCurrency(
                    entry.split.frozenResult?.effectiveTotal ??
                      entry.split.declaredTotal ??
                      0,
                    settings.currencyCode,
                    settings.currencySymbol,
                  )}
                </p>
              </div>
              <div className="flex gap-1.5">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handleRestore(entry.id)}
                >
                  <RotateCcw className="h-4 w-4" />
                  Restore
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={`Delete ${entry.split.title} permanently`}
                  onClick={() => setDeleteTarget(entry)}
                  className="text-danger hover:bg-danger-subtle"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handlePermanentDelete}
        title={`Permanently delete "${deleteTarget?.split.title ?? ''}"?`}
        message="This cannot be undone."
        confirmLabel="Delete forever"
      />
    </Card>
  );
}
