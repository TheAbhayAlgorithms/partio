import { defaultSplitTitle, generateId } from '@/shared/utils';
import { notifyDbChange } from '../broadcast';
import { db } from '../schema';
import type { PartioDatabase } from '../schema';
import type { PayerEntry, Split, SplitItem } from '../types';
import { ensureMePerson } from './peopleRepo';

export async function getSplitById(
  id: string,
  database: PartioDatabase = db,
): Promise<Split | undefined> {
  return database.splits.get(id);
}

export async function listCompletedSplits(
  database: PartioDatabase = db,
): Promise<Split[]> {
  const completed = await database.splits
    .where('status')
    .equals('completed')
    .toArray();
  return completed.sort((a, b) => (b.completedAt ?? b.updatedAt) - (a.completedAt ?? a.updatedAt));
}

export async function getOrCreateActiveSplit(
  database: PartioDatabase = db,
): Promise<Split> {
  const existing = await database.splits.where('status').equals('active').first();
  if (existing) return existing;

  const me = await ensureMePerson(database);
  const created = await database.transaction('rw', database.splits, async () => {
    const doubleCheck = await database.splits.where('status').equals('active').first();
    if (doubleCheck) return doubleCheck;

    const now = Date.now();
    const split: Split = {
      id: generateId(),
      title: defaultSplitTitle(now),
      status: 'active',
      declaredTotal: null,
      participantIds: [me.id],
      payers: [],
      notes: '',
      createdAt: now,
      updatedAt: now,
      completedAt: null,
      frozenResult: null,
    };
    await database.splits.add(split);
    return split;
  });

  notifyDbChange('splits');
  return created;
}

export async function updateSplit(
  id: string,
  patch: Partial<
    Pick<Split, 'title' | 'declaredTotal' | 'participantIds' | 'payers' | 'notes'>
  >,
  database: PartioDatabase = db,
): Promise<Split> {
  const updated = await database.transaction('rw', database.splits, async () => {
    const existing = await database.splits.get(id);
    if (!existing) {
      throw new Error(`Split ${id} not found.`);
    }
    if (existing.status === 'completed') {
      throw new Error('Completed splits are read-only.');
    }
    const next: Split = {
      ...existing,
      ...patch,
      updatedAt: Date.now(),
    };
    await database.splits.put(next);
    return next;
  });

  notifyDbChange('splits');
  return updated;
}

export async function addParticipantToSplit(
  splitId: string,
  personId: string,
  database: PartioDatabase = db,
): Promise<Split> {
  const updated = await database.transaction('rw', database.splits, database.items, async () => {
    const split = await database.splits.get(splitId);
    if (!split) throw new Error(`Split ${splitId} not found.`);
    if (split.status === 'completed') throw new Error('Completed splits are read-only.');
    if (split.participantIds.includes(personId)) return split;

    const nextIds = [...split.participantIds, personId];
    const next: Split = {
      ...split,
      participantIds: nextIds,
      updatedAt: Date.now(),
    };
    await database.splits.put(next);
    return next;
  });

  notifyDbChange('splits');
  return updated;
}

export async function removeParticipantFromSplit(
  splitId: string,
  personId: string,
  database: PartioDatabase = db,
): Promise<Split> {
  const updated = await database.transaction('rw', database.splits, database.items, async () => {
    const split = await database.splits.get(splitId);
    if (!split) throw new Error(`Split ${splitId} not found.`);
    if (split.status === 'completed') throw new Error('Completed splits are read-only.');

    const now = Date.now();
    const next: Split = {
      ...split,
      participantIds: split.participantIds.filter((id) => id !== personId),
      payers: split.payers.filter((p) => p.personId !== personId),
      updatedAt: now,
    };
    await database.splits.put(next);

    // Also remove from any common items' sharedWithIds
    const items = await database.items.where('splitId').equals(splitId).toArray();
    for (const item of items) {
      if (item.type === 'common' && item.sharedWithIds.includes(personId)) {
        await database.items.update(item.id, {
          sharedWithIds: item.sharedWithIds.filter((id) => id !== personId),
          updatedAt: now,
        });
      }
    }
    return next;
  });

  notifyDbChange('splits');
  notifyDbChange('items');
  return updated;
}

export async function setSplitPayers(
  splitId: string,
  payers: PayerEntry[],
  database: PartioDatabase = db,
): Promise<Split> {
  return updateSplit(splitId, { payers }, database);
}

export async function duplicateSplitAsActive(
  sourceSplitId: string,
  database: PartioDatabase = db,
): Promise<Split> {
  const created = await database.transaction('rw', database.splits, database.items, async () => {
    const source = await database.splits.get(sourceSplitId);
    if (!source) throw new Error(`Source split ${sourceSplitId} not found.`);
    const sourceItems = await database.items.where('splitId').equals(sourceSplitId).toArray();

    // Remove existing active split and its items if any
    const currentActive = await database.splits.where('status').equals('active').toArray();
    for (const active of currentActive) {
      await database.items.where('splitId').equals(active.id).delete();
      await database.splits.delete(active.id);
    }

    const now = Date.now();
    const newSplitId = generateId();
    const newSplit: Split = {
      id: newSplitId,
      title: `${source.title} (Copy)`,
      status: 'active',
      declaredTotal: source.declaredTotal,
      participantIds: [...source.participantIds],
      payers: source.payers.map((p) => ({ ...p })),
      notes: source.notes,
      createdAt: now,
      updatedAt: now,
      completedAt: null,
      frozenResult: null,
    };
    await database.splits.add(newSplit);

    for (const item of sourceItems) {
      const clonedItem: SplitItem = {
        ...item,
        id: generateId(),
        splitId: newSplitId,
        sharedWithIds: [...item.sharedWithIds],
        createdAt: now,
        updatedAt: now,
      };
      await database.items.add(clonedItem);
    }

    return newSplit;
  });

  notifyDbChange('splits');
  notifyDbChange('items');
  return created;
}
