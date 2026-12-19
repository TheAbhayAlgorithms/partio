import { useState } from 'react';
import { Plus, User } from 'lucide-react';
import type { Person, SplitItem } from '@/core/db';
import { AmountInput, Button, Card, EmptyState, Input } from '@/shared/ui';
import { formatCurrency, parseAmountToPaise } from '@/shared/utils';
import { useDraftState } from '../hooks/useDraftField';
import { ItemRow } from './ItemRow';

interface MyItemsTabProps {
  me: Person | null;
  items: SplitItem[];
  currencyCode: string;
  currencySymbol: string;
  onAddItem: (input: {
    name: string;
    amount: number;
    type: 'personal';
    ownerId: string;
  }) => Promise<unknown>;
  onUpdateItem: (id: string, patch: { name: string; amount: number }) => Promise<unknown>;
  onDeleteItem: (id: string) => Promise<void>;
}

export function MyItemsTab({
  me,
  items,
  currencyCode,
  currencySymbol,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
}: MyItemsTabProps) {
  const { value: draft, updateDraft, resetDraft } = useDraftState('draft:my-item', {
    name: '',
    amount: '',
  });
  const [error, setError] = useState('');

  const myItems = items.filter(
    (item) => item.type === 'personal' && me && item.ownerId === me.id,
  );
  const subtotal = myItems.reduce((sum, item) => sum + item.amount, 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!me) return;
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
    await onAddItem({
      name: trimmed,
      amount: paise,
      type: 'personal',
      ownerId: me.id,
    });
    await resetDraft();
    setError('');
  };

  return (
    <div className="space-y-4">
      <Card className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-text">
            My items ({me?.name ?? 'Me'})
          </h2>
          <span className="text-sm font-semibold tabular-nums text-accent">
            {formatCurrency(subtotal, currencyCode, currencySymbol)}
          </span>
        </div>

        <form onSubmit={handleSubmit} className="grid gap-2.5 sm:grid-cols-[1fr_160px_auto] sm:items-end">
          <Input
            label="Item name"
            value={draft.name}
            onChange={(e) => {
              updateDraft({ name: e.target.value });
              setError('');
            }}
            placeholder="e.g. Protein bar"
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
          <Button type="submit" disabled={!me}>
            <Plus className="h-4 w-4" />
            Add
          </Button>
        </form>
        {error && (
          <p className="text-xs text-danger" role="alert">
            {error}
          </p>
        )}
      </Card>

      {myItems.length === 0 ? (
        <EmptyState
          icon={<User className="h-5 w-5" />}
          title="No personal items yet"
          description="Items that belong 100% to you go here."
        />
      ) : (
        <div className="space-y-2">
          {myItems.map((item) => (
            <ItemRow
              key={item.id}
              item={item}
              currencyCode={currencyCode}
              currencySymbol={currencySymbol}
              onUpdate={onUpdateItem}
              onDelete={onDeleteItem}
            />
          ))}
        </div>
      )}
    </div>
  );
}
