import { generateId } from '@/shared/utils';
import { notifyDbChange } from '../broadcast';
import { db } from '../schema';
import type { PartioDatabase } from '../schema';
import type { ItemType, SplitItem } from '../types';

function assertValidPaise(amount: number): void {
  if (!Number.isSafeInteger(amount) || amount < 0) {
    throw new Error('Amount must be a non-negative integer in paise.');
  }
}

export async function listItemsBySplit(
  splitId: string,
  database: PartioDatabase = db,
): Promise<SplitItem[]> {
  return database.items.where('splitId').equals(splitId).sortBy('createdAt');
}

export async function addItem(
  input: {
    splitId: string;
    name: string;
    amount: number;
    type: ItemType;
    ownerId?: string;
    sharedWithIds?: string[];
    category?: string;
  },
  database: PartioDatabase = db,
): Promise<SplitItem> {
  assertValidPaise(input.amount);
  const trimmedName = input.name.trim();
  if (!trimmedName) {
    throw new Error('Item name cannot be empty.');
  }
  if (input.type === 'personal' && !input.ownerId) {
    throw new Error('Personal item requires an ownerId.');
  }

  const item = await database.transaction('rw', database.items, database.splits, async () => {
    const now = Date.now();
    const next: SplitItem = {
      id: generateId(),
      splitId: input.splitId,
      name: trimmedName,
      amount: input.amount,
      type: input.type,
      ownerId: input.type === 'personal' ? input.ownerId : undefined,
      sharedWithIds: input.type === 'common' ? [...(input.sharedWithIds ?? [])] : [],
      category: input.category?.trim() || undefined,
      createdAt: now,
      updatedAt: now,
    };
    await database.items.add(next);
    await database.splits.update(input.splitId, { updatedAt: now });
    return next;
  });

  notifyDbChange('items');
  return item;
}

export async function updateItem(
  id: string,
  patch: Partial<Pick<SplitItem, 'name' | 'amount' | 'ownerId' | 'sharedWithIds' | 'category'>>,
  database: PartioDatabase = db,
): Promise<SplitItem> {
  if (patch.amount !== undefined) {
    assertValidPaise(patch.amount);
  }

  const updated = await database.transaction('rw', database.items, database.splits, async () => {
    const existing = await database.items.get(id);
    if (!existing) {
      throw new Error(`Item ${id} not found.`);
    }
    const nextName = patch.name !== undefined ? patch.name.trim() : existing.name;
    if (!nextName) {
      throw new Error('Item name cannot be empty.');
    }
    const now = Date.now();
    const next: SplitItem = {
      ...existing,
      ...patch,
      name: nextName,
      sharedWithIds:
        patch.sharedWithIds !== undefined ? [...patch.sharedWithIds] : existing.sharedWithIds,
      updatedAt: now,
    };
    await database.items.put(next);
    await database.splits.update(existing.splitId, { updatedAt: now });
    return next;
  });

  notifyDbChange('items');
  return updated;
}

export async function deleteItem(
  id: string,
  database: PartioDatabase = db,
): Promise<void> {
  await database.transaction('rw', database.items, database.splits, async () => {
    const existing = await database.items.get(id);
    if (!existing) return;
    await database.items.delete(id);
    await database.splits.update(existing.splitId, { updatedAt: Date.now() });
  });
  notifyDbChange('items');
}
