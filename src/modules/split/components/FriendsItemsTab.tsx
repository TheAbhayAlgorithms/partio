import { useState } from 'react';
import { Plus, UserPlus, Users } from 'lucide-react';
import type { Person, SplitItem } from '@/core/db';
import { PersonAvatar } from '@/modules/people';
import { AmountInput, Button, Card, EmptyState, Input } from '@/shared/ui';
import { formatCurrency, parseAmountToPaise } from '@/shared/utils';
import { useDraftState } from '../hooks/useDraftField';
import { ItemRow } from './ItemRow';

interface FriendSectionProps {
  friend: Person;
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

function FriendSection({
  friend,
  items,
  currencyCode,
  currencySymbol,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
}: FriendSectionProps) {
  const { value: draft, updateDraft, resetDraft } = useDraftState(
    `draft:friend-item:${friend.id}`,
    { name: '', amount: '' },
  );
  const [error, setError] = useState('');

  const subtotal = items.reduce((sum, item) => sum + item.amount, 0);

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
    await onAddItem({
      name: trimmed,
      amount: paise,
      type: 'personal',
      ownerId: friend.id,
    });
    await resetDraft();
    setError('');
  };

  return (
    <Card className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <PersonAvatar person={friend} size="sm" />
          <h3 className="text-base font-semibold text-text">
            {friend.name}&apos;s items
          </h3>
        </div>
        <span className="text-sm font-semibold tabular-nums text-accent">
          {formatCurrency(subtotal, currencyCode, currencySymbol)}
        </span>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid gap-2.5 sm:grid-cols-[1fr_160px_auto] sm:items-end"
      >
        <Input
          label={`Item for ${friend.name}`}
          value={draft.name}
          onChange={(e) => {
            updateDraft({ name: e.target.value });
            setError('');
          }}
          placeholder="e.g. Cold drink"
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
        <Button type="submit">
          <Plus className="h-4 w-4" />
          Add
        </Button>
      </form>
      {error && (
        <p className="text-xs text-danger" role="alert">
          {error}
        </p>
      )}

      {items.length > 0 && (
        <div className="space-y-2 pt-1">
          {items.map((item) => (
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
    </Card>
  );
}

interface FriendsItemsTabProps {
  me: Person | null;
  participants: Person[];
  allPeople: Person[];
  items: SplitItem[];
  currencyCode: string;
  currencySymbol: string;
  onAddParticipant: (personId: string) => Promise<void>;
  onCreateAndAddParticipant: (name: string) => Promise<Person | undefined>;
  onAddItem: (input: {
    name: string;
    amount: number;
    type: 'personal';
    ownerId: string;
  }) => Promise<unknown>;
  onUpdateItem: (id: string, patch: { name: string; amount: number }) => Promise<unknown>;
  onDeleteItem: (id: string) => Promise<void>;
}

export function FriendsItemsTab({
  me,
  participants,
  allPeople,
  items,
  currencyCode,
  currencySymbol,
  onAddParticipant,
  onCreateAndAddParticipant,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
}: FriendsItemsTabProps) {
  const [newFriendName, setNewFriendName] = useState('');

  const friendsInSplit = participants.filter((p) => !me || p.id !== me.id);
  const availableFriends = allPeople.filter(
    (p) => !participants.some((part) => part.id === p.id),
  );

  const friendsSubtotal = items
    .filter((i) => i.type === 'personal' && (!me || i.ownerId !== me.id))
    .reduce((sum, i) => sum + i.amount, 0);

  const handleQuickAddFriend = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newFriendName.trim();
    if (!trimmed) return;
    await onCreateAndAddParticipant(trimmed);
    setNewFriendName('');
  };

  return (
    <div className="space-y-4">
      <Card className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-text">Friends&apos; items</h2>
          <span className="text-sm font-semibold tabular-nums text-accent">
            {formatCurrency(friendsSubtotal, currencyCode, currencySymbol)}
          </span>
        </div>

        {availableFriends.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-text-muted">Quick add:</span>
            {availableFriends.map((friend) => (
              <Button
                key={friend.id}
                variant="secondary"
                size="sm"
                onClick={() => onAddParticipant(friend.id)}
              >
                <UserPlus className="h-3.5 w-3.5" />
                {friend.name}
              </Button>
            ))}
          </div>
        )}

        <form onSubmit={handleQuickAddFriend} className="flex gap-2">
          <div className="flex-1">
            <Input
              aria-label="Add friend by name"
              value={newFriendName}
              onChange={(e) => setNewFriendName(e.target.value)}
              placeholder="Add a friend to this split by name..."
            />
          </div>
          <Button type="submit" variant="secondary" disabled={!newFriendName.trim()}>
            <UserPlus className="h-4 w-4" />
            Add friend
          </Button>
        </form>
      </Card>

      {friendsInSplit.length === 0 ? (
        <EmptyState
          icon={<Users className="h-5 w-5" />}
          title="No friends in this split yet"
          description="Add a friend above to start entering their personal items."
        />
      ) : (
        friendsInSplit.map((friend) => (
          <FriendSection
            key={friend.id}
            friend={friend}
            items={items.filter(
              (i) => i.type === 'personal' && i.ownerId === friend.id,
            )}
            currencyCode={currencyCode}
            currencySymbol={currencySymbol}
            onAddItem={onAddItem}
            onUpdateItem={onUpdateItem}
            onDeleteItem={onDeleteItem}
          />
        ))
      )}
    </div>
  );
}
