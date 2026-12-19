import { useState } from 'react';
import { Check, Pencil, Trash2, X } from 'lucide-react';
import type { SplitItem } from '@/core/db';
import { AmountInput, Button, ConfirmDialog, Input } from '@/shared/ui';
import {
  formatCurrency,
  paiseToInputString,
  parseAmountToPaise,
} from '@/shared/utils';

interface ItemRowProps {
  item: SplitItem;
  currencyCode: string;
  currencySymbol: string;
  subtitle?: string;
  onUpdate: (id: string, patch: { name: string; amount: number }) => Promise<unknown>;
  onDelete: (id: string) => Promise<void>;
}

export function ItemRow({
  item,
  currencyCode,
  currencySymbol,
  subtitle,
  onUpdate,
  onDelete,
}: ItemRowProps) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(item.name);
  const [amountStr, setAmountStr] = useState(paiseToInputString(item.amount));
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    const paise = parseAmountToPaise(amountStr);
    if (!trimmed) {
      setError('Item name is required.');
      return;
    }
    if (paise === null) {
      setError('Enter a valid amount.');
      return;
    }
    await onUpdate(item.id, { name: trimmed, amount: paise });
    setEditing(false);
    setError('');
  };

  if (editing) {
    return (
      <form
        onSubmit={handleSave}
        className="space-y-2 rounded-xl border border-accent bg-surface-subtle p-3"
      >
        <div className="grid gap-2 sm:grid-cols-2">
          <Input
            aria-label="Edit item name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError('');
            }}
            placeholder="Item name"
          />
          <AmountInput
            aria-label="Edit item amount"
            currencySymbol={currencySymbol}
            value={amountStr}
            onChange={(e) => {
              setAmountStr(e.target.value);
              setError('');
            }}
            placeholder="0.00"
          />
        </div>
        {error && <p className="text-xs text-danger">{error}</p>}
        <div className="flex justify-end gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setEditing(false);
              setName(item.name);
              setAmountStr(paiseToInputString(item.amount));
              setError('');
            }}
          >
            <X className="h-4 w-4" />
            Cancel
          </Button>
          <Button type="submit" size="sm">
            <Check className="h-4 w-4" />
            Save
          </Button>
        </div>
      </form>
    );
  }

  return (
    <>
      <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface px-3.5 py-2.5">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-text">{item.name}</p>
          {subtitle && (
            <p className="truncate text-xs text-text-muted">{subtitle}</p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <span className="mr-1 text-sm font-semibold tabular-nums text-text">
            {formatCurrency(item.amount, currencyCode, currencySymbol)}
          </span>
          <Button
            variant="ghost"
            size="sm"
            aria-label={`Edit ${item.name}`}
            onClick={() => {
              setName(item.name);
              setAmountStr(paiseToInputString(item.amount));
              setEditing(true);
            }}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            aria-label={`Delete ${item.name}`}
            onClick={() => setConfirmDelete(true)}
            className="text-danger hover:bg-danger-subtle"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => onDelete(item.id)}
        title={`Delete "${item.name}"?`}
        message="This item will be removed from the current split."
        confirmLabel="Delete"
      />
    </>
  );
}
