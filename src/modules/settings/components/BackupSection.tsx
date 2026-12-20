import { useRef, useState } from 'react';
import { Download, Trash2, Upload } from 'lucide-react';
import {
  clearAllTransactions,
  exportBackup,
  getOrCreateActiveSplit,
  importBackup,
  validateBackupPayload,
} from '@/core/db';
import type { BackupPayload, BackupPreview } from '@/core/db';
import { useSettings } from '@/shared/hooks';
import { Button, Card, ConfirmDialog, Modal, useToastStore } from '@/shared/ui';
import { formatShortDate } from '@/shared/utils';

export function BackupSection() {
  const { settings } = useSettings();
  const showToast = useToastStore((s) => s.showToast);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [importError, setImportError] = useState('');
  const [pendingPayload, setPendingPayload] = useState<BackupPayload | null>(null);
  const [pendingPreview, setPendingPreview] = useState<BackupPreview | null>(null);
  const [importing, setImporting] = useState(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const handleExport = async () => {
    const payload = await exportBackup();
    const json = JSON.stringify(payload, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const dateStr = new Date(payload.exportedAt).toISOString().slice(0, 10);
    const a = document.createElement('a');
    a.href = url;
    a.download = `partio-backup-${dateStr}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup exported successfully', { variant: 'success' });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError('');
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      const validation = validateBackupPayload(parsed);
      if (!validation.valid) {
        setImportError(validation.error);
        return;
      }
      setPendingPayload(validation.payload);
      setPendingPreview(validation.preview);
    } catch {
      setImportError('Invalid JSON file. No changes were made.');
    }
  };

  const handleConfirmImport = async (mode: 'merge' | 'replace') => {
    if (!pendingPayload) return;
    setImporting(true);
    try {
      await importBackup(pendingPayload, mode);
      setPendingPayload(null);
      setPendingPreview(null);
      showToast(
        mode === 'replace'
          ? 'Backup restored (replaced existing data)'
          : 'Backup merged into existing data',
        { variant: 'success' },
      );
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Import failed.');
    } finally {
      setImporting(false);
    }
  };

  return (
    <Card className="space-y-4">
      <div>
        <h2 className="text-base font-semibold text-text">Backup &amp; Restore</h2>
        <p className="text-sm text-text-muted">
          {settings.lastBackupAt
            ? `Last backup: ${formatShortDate(settings.lastBackupAt)}`
            : 'No backup exported yet.'}
        </p>
      </div>

      <div className="flex flex-wrap gap-2.5">
        <Button onClick={handleExport}>
          <Download className="h-4 w-4" />
          Export Backup
        </Button>
        <Button
          variant="secondary"
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload className="h-4 w-4" />
          Import Backup
        </Button>
        <Button
          variant="danger"
          onClick={() => setConfirmClearOpen(true)}
        >
          <Trash2 className="h-4 w-4" />
          Clear all transactions
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          aria-label="Import backup JSON file"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>

      {importError && (
        <p role="alert" className="rounded-xl bg-danger-subtle px-3 py-2 text-sm text-danger">
          {importError}
        </p>
      )}

      <Modal
        open={Boolean(pendingPreview)}
        onClose={() => {
          setPendingPayload(null);
          setPendingPreview(null);
        }}
        title="Import Backup Preview"
        maxWidthClass="max-w-md"
      >
        {pendingPreview && (
          <div className="space-y-4">
            <div className="rounded-xl border border-border bg-surface-subtle p-3.5 text-sm space-y-1">
              <p>
                Exported on:{' '}
                <strong>{formatShortDate(pendingPreview.exportedAt)}</strong>
              </p>
              <p>
                Schema version: <strong>v{pendingPreview.schemaVersion}</strong>
              </p>
              <p>
                Contains: <strong>{pendingPreview.peopleCount}</strong> people,{' '}
                <strong>{pendingPreview.splitsCount}</strong> splits,{' '}
                <strong>{pendingPreview.itemsCount}</strong> items
              </p>
            </div>

            <p className="text-xs text-text-muted">
              An automatic snapshot will be saved before importing so you can always revert.
            </p>

            <div className="flex flex-wrap justify-end gap-2">
              <Button
                variant="secondary"
                disabled={importing}
                onClick={() => handleConfirmImport('merge')}
              >
                Merge
              </Button>
              <Button
                variant="danger"
                disabled={importing}
                onClick={() => handleConfirmImport('replace')}
              >
                Replace all data
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={confirmClearOpen}
        onClose={() => setConfirmClearOpen(false)}
        onConfirm={async () => {
          await clearAllTransactions();
          await getOrCreateActiveSplit();
          showToast('All transactions cleared (snapshot saved in Settings)', {
            variant: 'info',
          });
        }}
        title="Clear all transactions?"
        message="This removes the current split, all history, and Trash. Your saved people and settings are kept, and a recovery snapshot is saved automatically."
        confirmLabel="Clear all"
      />
    </Card>
  );
}
