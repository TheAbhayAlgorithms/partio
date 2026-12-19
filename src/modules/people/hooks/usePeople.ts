import { useLiveQuery } from 'dexie-react-hooks';
import {
  addPerson,
  db,
  removePerson,
  setMePerson,
  updatePerson,
} from '@/core/db';
import type { Person } from '@/core/db';

export function usePeople() {
  const people = useLiveQuery(
    () => db.people.orderBy('createdAt').toArray(),
    [],
  );

  const list = people ?? [];
  const me = list.find((p) => p.isMe) ?? list[0] ?? null;

  return {
    people: list,
    me,
    isLoading: people === undefined,
    addPerson: (input: { name: string; color?: string; isMe?: boolean }) =>
      addPerson(input),
    updatePerson: (id: string, patch: Partial<Pick<Person, 'name' | 'color'>>) =>
      updatePerson(id, patch),
    setMePerson: (id: string) => setMePerson(id),
    removePerson: (id: string) => removePerson(id),
  };
}
