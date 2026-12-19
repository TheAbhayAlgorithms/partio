import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import type { Person } from '@/core/db';
import type { SplitEngineOutput } from '@/core/engine';
import { Button, Modal } from '@/shared/ui';
import { formatCurrency } from '@/shared/utils';

interface CompleteSplitModalProps {
  open: boolean;
  onClose: () => void;
  splitTitle: string;
  initialNotes: string;
  calculation: SplitEngineOutput;
  peopleById: Map<string, Person>;
  currencyCode: string;
  currencySymbol: string;
  onConfirm: (notes: string) => Promise<void>;
}

export function CompleteSplitModal({
  open,
  onClose,
  splitTitle,
  initialNotes,
  calculation,
  peopleById,
  currencyCode,
  currencySymbol,
  onConfirm,
}: CompleteSplitModalProps) {
  const [notes, setNotes] = useState(initialNotes);
  const [submitting, setSubmitting] = useState(false);

  const handleConfirm = async () => {
    setSubmitting(true);
    try {
      await onConfirm(notes);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Complete this split?"
      maxWidthClass="max-w-md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button onClick={handleConfirm} disabled={submitting}>
            <CheckCircle2 className="h-4 w-4" />
            {submitting ? 'Completing...' : 'Confirm & Archive'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="rounded-xl border border-border bg-surface-subtle p-3.5">
          <p className="text-xs text-text-muted">{splitTitle}</p>
          <p className="mt-0.5 text-xl font-bold tabular-nums text-text">
            {formatCurrency(
              calculation.reconciliation.effectiveTotal,
              currencyCode,
              currencySymbol,
            )}
          </p>
          {calculation.transfers.length > 0 ? (
            <ul className="mt-2 space-y-1 text-xs text-text-muted">
              {calculation.transfers.map((t, i) => (
                <li key={i}>
                  {peopleById.get(t.fromPersonId)?.name ?? 'Unknown'} pays{' '}
                  {peopleById.get(t.toPersonId)?.name ?? 'Unknown'}{' '}
                  <strong className="tabular-nums text-text">
                    {formatCurrency(t.amount, currencyCode, currencySymbol)}
                  </strong>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-1 text-xs text-success">All settled up.</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="complete-split-notes" className="text-sm font-medium text-text">
            Notes (optional)
          </label>
          <textarea
            id="complete-split-notes"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Any notes for history (e.g. Paid via UPI)..."
            className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-text placeholder:text-text-muted focus:border-accent"
          />
        </div>

        <p className="text-xs text-text-muted">
          This moves the split into read-only History and opens a fresh empty split.
        </p>
      </div>
    </Modal>
  );
}
