import { useEffect, useState } from 'react';
import { PERSON_COLORS } from '@/core/db';
import type { Person } from '@/core/db';
import { Button, Input, Modal } from '@/shared/ui';

interface PersonFormModalProps {
  open: boolean;
  onClose: () => void;
  initialPerson?: Person | null;
  onSave: (data: { name: string; color: string }) => Promise<void>;
}

export function PersonFormModal({
  open,
  onClose,
  initialPerson,
  onSave,
}: PersonFormModalProps) {
  const [name, setName] = useState('');
  const [color, setColor] = useState(PERSON_COLORS[0]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setName(initialPerson?.name ?? '');
      setColor(initialPerson?.color ?? PERSON_COLORS[0]);
      setError('');
    }
  }, [open, initialPerson]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Please enter a name.');
      return;
    }
    setSaving(true);
    try {
      await onSave({ name: trimmed, color });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save person.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initialPerson ? 'Edit person' : 'Add person'}
      maxWidthClass="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Name"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setError('');
          }}
          placeholder="e.g. Rahul"
          error={error}
          autoFocus
        />

        <div className="space-y-2">
          <span className="block text-sm font-medium text-text">Colour</span>
          <div className="flex flex-wrap gap-2">
            {PERSON_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                aria-label={`Select colour ${c}`}
                aria-pressed={color === c}
                style={{ backgroundColor: c }}
                className={[
                  'h-10 w-10 rounded-full transition-transform',
                  color === c ? 'ring-2 ring-text ring-offset-2 ring-offset-surface scale-105' : '',
                ].join(' ')}
              />
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            {initialPerson ? 'Save changes' : 'Add person'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
