import { notifyDbChange } from '../broadcast';
import { db } from '../schema';
import type { PartioDatabase } from '../schema';
import type { DraftRecord } from '../types';

export async function getDraft<T extends Record<string, unknown>>(
  key: string,
  database: PartioDatabase = db,
): Promise<T | null> {
  const record = await database.drafts.get(key);
  return record ? (record.value as T) : null;
}

export async function setDraft(
  key: string,
  value: Record<string, unknown>,
  database: PartioDatabase = db,
): Promise<void> {
  await database.transaction('rw', database.drafts, async () => {
    const record: DraftRecord = {
      key,
      value,
      updatedAt: Date.now(),
    };
    await database.drafts.put(record);
  });
  notifyDbChange('drafts');
}

export async function clearDraft(
  key: string,
  database: PartioDatabase = db,
): Promise<void> {
  await database.transaction('rw', database.drafts, async () => {
    await database.drafts.delete(key);
  });
  notifyDbChange('drafts');
}

export async function hasAnyUnsavedDrafts(
  database: PartioDatabase = db,
): Promise<boolean> {
  const all = await database.drafts.toArray();
  return all.some((d) =>
    Object.values(d.value).some((v) =>
      typeof v === 'string' ? v.trim().length > 0 : Boolean(v),
    ),
  );
}
