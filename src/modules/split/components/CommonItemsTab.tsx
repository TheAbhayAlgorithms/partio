import { useEffect, useState } from 'react';
import { Plus, Share2 } from 'lucide-react';
import type { Person, SplitItem } from '@/core/db';
import { AmountInput, Button, Card, EmptyState, Input } from '@/shared/ui';
import { formatCurrency, parseAmountToPaise } from '@/shared/utils';
import { useDraftState } from '../hooks/useDraftField';
import { ItemRow } from './ItemRow';

interface CommonItemsTabProps {
  participants: Person[];
  peopleById: Map<string, Person>;
  items: SplitItem[];
  currencyCode: string;
  currencySymbol: string;
  onAddItem: (input: {
    name: string;
    amount: number;
    type: 'common';
    sharedWithIds: string[];
  }) => Promise<unknown>;
  onUpdateItem: (id: string, patch: { name: string; amount: number }) => Promise<unknown>;
  onDeleteItem: (id: string) => Promise<void>;
}

export function CommonItemsTab({
  participants,
  peopleById,
  items,
  currencyCode,
  currencySymbol,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
}: CommonItemsTabProps) {
  const { value: draft, updateDraft, resetDraft } = useDraftState('draft:common-item', {
    name: '',
    amount: '',
  });
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    participants.map((p) => p.id),
  );
  const [error, setError] = useState('');

  // Keep default selection synced when new participants join
  useEffect(() => {
    setSelectedIds((prev) => {
      const prevSet = new Set(prev);
      const validIds = participants.map((p) => p.id);
      if (prev.length === 0) return validIds;
      const merged = validIds.filter((id) => prevSet.has(id) || !prev.includes(id));
      return merged.length > 0 ? merged : validIds;
    });
  }, [participants]);

  const commonItems = items.filter((item) => item.type === 'common');
  const subtotal = commonItems.reduce((sum, item) => sum + item.amount, 0);

  const toggleParticipant = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.name.trim();
    const paise = parseAmountToPaise(draft.amount);
    if (!trimmed) {
      setError('Enter an item name.');
      return;
    }
    if (paise === null) {
      setError('Enter a valid amount.');
      return;
    }
    if (selectedIds.length === 0) {
      setError('Select at least one participant to share this item.');
      return;
    }

    await onAddItem({
      name: trimmed,
      amount: paise,
      type: 'common',
      sharedWithIds: selectedIds,
    });
    await resetDraft();
    setSelectedIds(participants.map((p) => p.id));
    setError('');
  };

  return (
    <div className="space-y-4">
      <Card className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-text">Common items</h2>
          <span className="text-sm font-semibold tabular-nums text-accent">
            {formatCurrency(subtotal, currencyCode, currencySymbol)}
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid gap-2.5 sm:grid-cols-[1fr_160px_auto] sm:items-end">
            <Input
              label="Shared item name"
              value={draft.name}
              onChange={(e) => {
                updateDraft({ name: e.target.value });
                setError('');
              }}
              placeholder="e.g. Groceries, Cab, Pizza"
            />
            <AmountInput
              label="Amount"
              currencySymbol={currencySymbol}
              value={draft.amount}
              onChange={(e) => {
                updateDraft({ amount: e.target.value });
                setError('');
              }}
              placeholder="0.00"
            />
            <Button type="submit" disabled={participants.length === 0}>
              <Plus className="h-4 w-4" />
              Add
            </Button>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-text-muted">
                Shared among ({selectedIds.length}/{participants.length})
              </span>
              <button
                type="button"
                onClick={() => setSelectedIds(participants.map((p) => p.id))}
                className="text-xs font-medium text-accent hover:underline"
              >
                Select all
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {participants.map((person) => {
                const checked = selectedIds.includes(person.id);
                return (
                  <label
                    key={person.id}
                    className={[
                      'inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-xl border px-3 py-1.5 text-sm transition-colors',
                      checked
                        ? 'border-accent bg-accent-subtle text-accent font-medium'
                        : 'border-border bg-surface-subtle text-text-muted',
                    ].join(' ')}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleParticipant(person.id)}
                      className="h-4 w-4 accent-[var(--color-accent)]"
                    />
                    <span>{person.name}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {error && (
            <p className="text-xs text-danger" role="alert">
              {error}
            </p>
          )}
        </form>
      </Card>

      {commonItems.length === 0 ? (
        <EmptyState
          icon={<Share2 className="h-5 w-5" />}
          title="No common items yet"
          description="Shared groceries, cabs, or meals divided among selected participants go here."
        />
      ) : (
        <div className="space-y-2">
          {commonItems.map((item) => {
            const names = item.sharedWithIds
              .map((id) => peopleById.get(id)?.name)
              .filter(Boolean);
            const subtitle =
              names.length === participants.length
                ? 'Shared equally among everyone'
                : `Shared with: ${names.join(', ')}`;

            return (
              <ItemRow
                key={item.id}
                item={item}
                subtitle={subtitle}
                currencyCode={currencyCode}
                currencySymbol={currencySymbol}
                onUpdate={onUpdateItem}
                onDelete={onDeleteItem}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
