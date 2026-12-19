import { useState } from 'react';
import { Pencil, Plus, Trash2, UserCheck, Users } from 'lucide-react';
import type { Person } from '@/core/db';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  useToastStore,
} from '@/shared/ui';
import { usePeople } from '../hooks/usePeople';
import { PersonAvatar } from './PersonAvatar';
import { PersonFormModal } from './PersonFormModal';

export function PeoplePage() {
  const { people, addPerson, updatePerson, setMePerson, removePerson } = usePeople();
  const showToast = useToastStore((s) => s.showToast);

  const [formOpen, setFormOpen] = useState(false);
  const [editingPerson, setEditingPerson] = useState<Person | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Person | null>(null);

  const handleSave = async (data: { name: string; color: string }) => {
    if (editingPerson) {
      await updatePerson(editingPerson.id, data);
      showToast(`Updated ${data.name}`, { variant: 'success' });
    } else {
      await addPerson(data);
      showToast(`Added ${data.name}`, { variant: 'success' });
    }
  };

  const handleMarkMe = async (person: Person) => {
    await setMePerson(person.id);
    showToast(`${person.name} is now marked as Me`, { variant: 'success' });
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await removePerson(deleteTarget.id);
    showToast(`Removed ${deleteTarget.name}`, { variant: 'info' });
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text">People</h1>
          <p className="text-sm text-text-muted">
            Add friends once and reuse them across any split.
          </p>
        </div>
        <Button
          onClick={() => {
            setEditingPerson(null);
            setFormOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Add person
        </Button>
      </div>

      {people.length === 0 ? (
        <EmptyState
          icon={<Users className="h-6 w-6" />}
          title="No people yet"
          description="Add yourself and the friends you split expenses with."
          action={
            <Button
              onClick={() => {
                setEditingPerson(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4" />
              Add first person
            </Button>
          }
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {people.map((person) => (
            <Card key={person.id} className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <PersonAvatar person={person} />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="truncate font-semibold text-text">
                      {person.name}
                    </span>
                    {person.isMe && <Badge variant="accent">Me</Badge>}
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                {!person.isMe && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleMarkMe(person)}
                    aria-label={`Mark ${person.name} as Me`}
                    title="Mark as Me"
                  >
                    <UserCheck className="h-4 w-4" />
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setEditingPerson(person);
                    setFormOpen(true);
                  }}
                  aria-label={`Edit ${person.name}`}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setDeleteTarget(person)}
                  aria-label={`Remove ${person.name}`}
                  className="text-danger hover:bg-danger-subtle"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <PersonFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        initialPerson={editingPerson}
        onSave={handleSave}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title={`Remove ${deleteTarget?.name ?? ''}?`}
        message="They will be removed from your saved people list. Past completed splits keep their history."
        confirmLabel="Remove"
      />
    </div>
  );
}
