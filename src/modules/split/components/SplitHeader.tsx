import { useEffect, useState } from 'react';
import { UserPlus, X } from 'lucide-react';
import type { Person, Split } from '@/core/db';
import { PersonAvatar } from '@/modules/people';
import {
  AmountInput,
  Badge,
  Button,
  Card,
  ConfirmDialog,
  Input,
} from '@/shared/ui';
import { paiseToInputString, parseAmountToPaise } from '@/shared/utils';

interface SplitHeaderProps {
  split: Split;
  allPeople: Person[];
  participants: Person[];
  currencySymbol: string;
  onUpdateTitle: (title: string) => Promise<void>;
  onUpdateDeclaredTotal: (paise: number | null) => Promise<void>;
  onAddParticipant: (personId: string) => Promise<void>;
  onCreateAndAddParticipant: (name: string) => Promise<Person | undefined>;
  onRemoveParticipant: (personId: string) => Promise<void>;
}

export function SplitHeader({
  split,
  allPeople,
  participants,
  currencySymbol,
  onUpdateTitle,
  onUpdateDeclaredTotal,
  onAddParticipant,
  onCreateAndAddParticipant,
  onRemoveParticipant,
}: SplitHeaderProps) {
  const [titleInput, setTitleInput] = useState(split.title);
  const [totalInput, setTotalInput] = useState(
    split.declaredTotal !== null ? paiseToInputString(split.declaredTotal) : '',
  );
  const [newFriendName, setNewFriendName] = useState('');
  const [showAddFriend, setShowAddFriend] = useState(false);
  const [removeTarget, setRemoveTarget] = useState<Person | null>(null);

  useEffect(() => {
    setTitleInput(split.title);
  }, [split.id, split.title]);

  useEffect(() => {
    setTotalInput(
      split.declaredTotal !== null ? paiseToInputString(split.declaredTotal) : '',
    );
  }, [split.id, split.declaredTotal]);

  const availablePeople = allPeople.filter(
    (p) => !split.participantIds.includes(p.id),
  );

  const handleTotalChange = (raw: string) => {
    setTotalInput(raw);
    if (!raw.trim()) {
      onUpdateDeclaredTotal(null);
      return;
    }
    const parsed = parseAmountToPaise(raw);
    if (parsed !== null) {
      onUpdateDeclaredTotal(parsed);
    }
  };

  const handleAddNewFriend = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newFriendName.trim();
    if (!trimmed) return;
    await onCreateAndAddParticipant(trimmed);
    setNewFriendName('');
    setShowAddFriend(false);
  };

  return (
    <Card className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Input
          label="Split title"
          value={titleInput}
          onChange={(e) => {
            setTitleInput(e.target.value);
            if (e.target.value.trim()) {
              onUpdateTitle(e.target.value.trim());
            }
          }}
          placeholder="e.g. Weekend Groceries"
        />
        <AmountInput
          label="Total bill amount (optional)"
          currencySymbol={currencySymbol}
          value={totalInput}
          onChange={(e) => handleTotalChange(e.target.value)}
          placeholder="0.00"
          hint="Enter total or leave blank to sum items"
        />
      </div>

      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-medium text-text">
            Participants ({participants.length})
          </span>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setShowAddFriend((v) => !v)}
          >
            <UserPlus className="h-4 w-4" />
            Add person
          </Button>
        </div>

        <div className="flex flex-wrap gap-2">
          {participants.map((person) => (
            <div
              key={person.id}
              className="inline-flex min-h-[36px] items-center gap-2 rounded-full border border-border bg-surface-subtle pl-1.5 pr-2.5 py-1 text-sm"
            >
              <PersonAvatar person={person} size="sm" />
              <span className="font-medium text-text">{person.name}</span>
              {person.isMe && <Badge variant="accent">Me</Badge>}
              {participants.length > 1 && (
                <button
                  type="button"
                  onClick={() => setRemoveTarget(person)}
                  aria-label={`Remove ${person.name} from split`}
                  className="ml-0.5 rounded-full p-1 text-text-muted hover:bg-border hover:text-text"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>

        {showAddFriend && (
          <div className="space-y-3 rounded-xl border border-border bg-surface-subtle p-3">
            {availablePeople.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-text-muted">
                  Pick from saved people:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {availablePeople.map((person) => (
                    <Button
                      key={person.id}
                      variant="secondary"
                      size="sm"
                      onClick={() => onAddParticipant(person.id)}
                    >
                      + {person.name}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            <form onSubmit={handleAddNewFriend} className="flex gap-2">
              <div className="flex-1">
                <Input
                  aria-label="New friend name"
                  value={newFriendName}
                  onChange={(e) => setNewFriendName(e.target.value)}
                  placeholder="Or type a new friend's name..."
                />
              </div>
              <Button type="submit" disabled={!newFriendName.trim()}>
                Add
              </Button>
            </form>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(removeTarget)}
        onClose={() => setRemoveTarget(null)}
        onConfirm={() => {
          if (removeTarget) onRemoveParticipant(removeTarget.id);
        }}
        title={`Remove ${removeTarget?.name ?? ''} from this split?`}
        message="They will be removed from this split and any common item checklists here."
        confirmLabel="Remove"
      />
    </Card>
  );
}
