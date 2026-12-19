import { generateId } from '@/shared/utils';
import { notifyDbChange } from '../broadcast';
import { db } from '../schema';
import type { PartioDatabase } from '../schema';
import type { Person } from '../types';

export const PERSON_COLORS = [
  '#0F766E',
  '#2563EB',
  '#D97706',
  '#DC2626',
  '#7C3AED',
  '#DB2777',
  '#059669',
  '#EA580C',
];

export async function listPeople(database: PartioDatabase = db): Promise<Person[]> {
  return database.people.orderBy('createdAt').toArray();
}

export async function getPersonById(
  id: string,
  database: PartioDatabase = db,
): Promise<Person | undefined> {
  return database.people.get(id);
}

export async function addPerson(
  input: { name: string; color?: string; isMe?: boolean },
  database: PartioDatabase = db,
): Promise<Person> {
  const trimmedName = input.name.trim();
  if (!trimmedName) {
    throw new Error('Person name cannot be empty.');
  }

  const person = await database.transaction('rw', database.people, async () => {
    const existing = await database.people.toArray();
    const now = Date.now();
    const shouldBeMe = input.isMe ?? existing.length === 0;

    if (shouldBeMe) {
      for (const p of existing) {
        if (p.isMe) {
          await database.people.update(p.id, { isMe: false, updatedAt: now });
        }
      }
    }

    const next: Person = {
      id: generateId(),
      name: trimmedName,
      color: input.color ?? PERSON_COLORS[existing.length % PERSON_COLORS.length],
      isMe: shouldBeMe,
      createdAt: now,
      updatedAt: now,
    };

    await database.people.add(next);
    return next;
  });

  notifyDbChange('people');
  return person;
}

export async function updatePerson(
  id: string,
  patch: Partial<Pick<Person, 'name' | 'color'>>,
  database: PartioDatabase = db,
): Promise<Person> {
  const updated = await database.transaction('rw', database.people, async () => {
    const existing = await database.people.get(id);
    if (!existing) {
      throw new Error(`Person ${id} not found.`);
    }
    const nextName = patch.name !== undefined ? patch.name.trim() : existing.name;
    if (!nextName) {
      throw new Error('Person name cannot be empty.');
    }
    const next: Person = {
      ...existing,
      ...patch,
      name: nextName,
      updatedAt: Date.now(),
    };
    await database.people.put(next);
    return next;
  });

  notifyDbChange('people');
  return updated;
}

export async function setMePerson(
  id: string,
  database: PartioDatabase = db,
): Promise<void> {
  await database.transaction('rw', database.people, async () => {
    const target = await database.people.get(id);
    if (!target) {
      throw new Error(`Person ${id} not found.`);
    }
    const now = Date.now();
    const all = await database.people.toArray();
    for (const p of all) {
      const nextIsMe = p.id === id;
      if (p.isMe !== nextIsMe) {
        await database.people.update(p.id, { isMe: nextIsMe, updatedAt: now });
      }
    }
  });
  notifyDbChange('people');
}

export async function removePerson(
  id: string,
  database: PartioDatabase = db,
): Promise<void> {
  await database.transaction('rw', database.people, async () => {
    await database.people.delete(id);
  });
  notifyDbChange('people');
}

export async function ensureMePerson(database: PartioDatabase = db): Promise<Person> {
  const person = await database.transaction('rw', database.people, async () => {
    const all = await database.people.orderBy('createdAt').toArray();
    const me = all.find((p) => p.isMe);
    if (me) return me;
    if (all.length > 0) {
      const first = all[0];
      await database.people.update(first.id, { isMe: true, updatedAt: Date.now() });
      return { ...first, isMe: true };
    }
    const now = Date.now();
    const created: Person = {
      id: generateId(),
      name: 'Me',
      color: PERSON_COLORS[0],
      isMe: true,
      createdAt: now,
      updatedAt: now,
    };
    await database.people.add(created);
    return created;
  });
  notifyDbChange('people');
  return person;
}
