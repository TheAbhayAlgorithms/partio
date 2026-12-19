import { notifyDbChange } from './broadcast';
import { db } from './schema';
import type { PartioDatabase } from './schema';
import type { TrashRecord } from './types';

export const TRASH_RETENTION_DAYS = 30;
export const TRASH_RETENTION_MS = TRASH_RETENTION_DAYS * 24 * 60 * 60 * 1000;

export async function moveSplitToTrash(
  splitId: string,
  database: PartioDatabase = db,
): Promise<TrashRecord> {
  const record = await database.transaction(
    'rw',
    database.splits,
    database.items,
    database.trash,
    async () => {
      const split = await database.splits.get(splitId);
      if (!split) {
        throw new Error(`Split ${splitId} not found.`);
      }
      if (split.status !== 'completed') {
        throw new Error('Only completed splits can be moved to Trash.');
      }

      const items = await database.items.where('splitId').equals(splitId).toArray();
      const now = Date.now();
      const trashEntry: TrashRecord = {
        id: split.id,
        split,
        items,
        deletedAt: now,
        expiresAt: now + TRASH_RETENTION_MS,
      };

      await database.trash.put(trashEntry);
      await database.items.where('splitId').equals(splitId).delete();
      await database.splits.delete(splitId);
      return trashEntry;
    },
  );

  notifyDbChange('splits');
  notifyDbChange('items');
  notifyDbChange('trash');
  return record;
}

export async function restoreFromTrash(
  splitId: string,
  database: PartioDatabase = db,
): Promise<void> {
  await database.transaction(
    'rw',
    database.splits,
    database.items,
    database.trash,
    async () => {
      const entry = await database.trash.get(splitId);
      if (!entry) {
        throw new Error(`Trash entry ${splitId} not found.`);
      }
      await database.splits.put(entry.split);
      if (entry.items.length > 0) {
        await database.items.bulkPut(entry.items);
      }
      await database.trash.delete(splitId);
    },
  );

  notifyDbChange('splits');
  notifyDbChange('items');
  notifyDbChange('trash');
}

export async function permanentlyDeleteFromTrash(
  splitId: string,
  database: PartioDatabase = db,
): Promise<void> {
  await database.transaction('rw', database.trash, async () => {
    await database.trash.delete(splitId);
  });
  notifyDbChange('trash');
}

export async function purgeExpiredTrash(
  now: number = Date.now(),
  database: PartioDatabase = db,
): Promise<number> {
  const count = await database.transaction('rw', database.trash, async () => {
    return database.trash.where('expiresAt').belowOrEqual(now).delete();
  });
  if (count > 0) {
    notifyDbChange('trash');
  }
  return count;
}

export async function listTrash(
  database: PartioDatabase = db,
): Promise<TrashRecord[]> {
  const now = Date.now();
  const entries = await database.trash.orderBy('deletedAt').reverse().toArray();
  return entries.filter((e) => e.expiresAt > now);
}
