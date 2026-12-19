import { useState } from 'react';
import { Copy, FileDown, Trash2 } from 'lucide-react';
import type { Person, Split, SplitItem } from '@/core/db';
import {
  PerPersonBreakdownCard,
  SettlementTransfersCard,
} from '@/modules/settlement';
import { Badge, Button, ConfirmDialog, Modal } from '@/shared/ui';
import { formatCurrency, formatShortDate } from '@/shared/utils';
import { exportSplitToPdf } from '../utils/exportPdf';

interface HistoryDetailModalProps {
  split: Split | null;
  items: SplitItem[];
  peopleById: Map<string, Person>;
  currencyCode: string;
  currencySymbol: string;
  onClose: () => void;
  onDuplicate: (splitId: string) => Promise<void>;
  onDeleteToTrash: (splitId: string) => Promise<void>;
}

export function HistoryDetailModal({
  split,
  items,
  peopleById,
  currencyCode,
  currencySymbol,
  onClose,
  onDuplicate,
  onDeleteToTrash,
}: HistoryDetailModalProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!split) return null;

  const total = split.frozenResult?.effectiveTotal ?? split.declaredTotal ?? 0;
  const dateLabel = formatShortDate(split.completedAt ?? split.createdAt);

  return (
    <>
      <Modal
        open={Boolean(split)}
        onClose={onClose}
        title={split.title}
        maxWidthClass="max-w-2xl"
        footer={
          <div className="flex w-full flex-wrap items-center justify-between gap-2">
            <Button
              variant="danger"
              size="sm"
              onClick={() => setConfirmDelete(true)}
            >
              <Trash2 className="h-4 w-4" />
              Move to Trash
            </Button>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  exportSplitToPdf(
                    split,
                    items,
                    peopleById,
                    currencyCode,
                    currencySymbol,
                  )
                }
              >
                <FileDown className="h-4 w-4" />
                Export PDF
              </Button>
              <Button
                size="sm"
                onClick={() => onDuplicate(split.id)}
              >
                <Copy className="h-4 w-4" />
                Duplicate as new split
              </Button>
            </div>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-surface-subtle p-3.5">
            <div>
              <span className="text-xs text-text-muted">Completed on {dateLabel}</span>
              <p className="text-xl font-bold tabular-nums text-text">
                {formatCurrency(total, currencyCode, currencySymbol)}
              </p>
            </div>
            <Badge variant="neutral">Read-only</Badge>
          </div>

          {split.notes && (
            <div className="rounded-xl border border-border bg-surface-subtle px-3.5 py-2.5 text-sm">
              <span className="font-medium text-text">Notes: </span>
              <span className="text-text-muted">{split.notes}</span>
            </div>
          )}

          {split.frozenResult && (
            <>
              <SettlementTransfersCard
                transfers={split.frozenResult.transfers}
                peopleById={peopleById}
                currencyCode={currencyCode}
                currencySymbol={currencySymbol}
              />
              <PerPersonBreakdownCard
                perPerson={split.frozenResult.perPerson}
                peopleById={peopleById}
                currencyCode={currencyCode}
                currencySymbol={currencySymbol}
              />
            </>
          )}

          {items.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-text">
                Items ({items.length})
              </h3>
              <div className="space-y-1.5">
                {items.map((item) => {
                  const label =
                    item.type === 'personal'
                      ? `Personal (${peopleById.get(item.ownerId ?? '')?.name ?? 'Unknown'})`
                      : `Common (${item.sharedWithIds.length} people)`;
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between rounded-xl border border-border bg-surface px-3 py-2 text-sm"
                    >
                      <div>
                        <p className="font-medium text-text">{item.name}</p>
                        <p className="text-xs text-text-muted">{label}</p>
                      </div>
                      <span className="font-semibold tabular-nums text-text">
                        {formatCurrency(item.amount, currencyCode, currencySymbol)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </Modal>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={async () => {
          await onDeleteToTrash(split.id);
          onClose();
        }}
        title={`Move "${split.title}" to Trash?`}
        message="It will stay in Trash for 30 days so you can restore it anytime from Settings or History."
        confirmLabel="Move to Trash"
      />
    </>
  );
}
