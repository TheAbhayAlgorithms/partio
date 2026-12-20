import { notifyDbChange } from './broadcast';
import { updateSettings } from './repositories/settingsRepo';
import { db } from './schema';
import type { PartioDatabase } from './schema';
import { buildBackupPayload, createSnapshot } from './snapshots';
import type { BackupPayload, Person, Split, SplitItem } from './types';

export interface BackupPreview {
  exportedAt: number;
  schemaVersion: number;
  peopleCount: number;
  splitsCount: number;
  itemsCount: number;
}

export type BackupValidationResult =
  | { valid: true; payload: BackupPayload; preview: BackupPreview }
  | { valid: false; error: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidPerson(p: unknown): p is Person {
  return (
    isRecord(p) &&
    typeof p.id === 'string' &&
    p.id.length > 0 &&
    typeof p.name === 'string' &&
    p.name.trim().length > 0
  );
}

function isValidSplit(s: unknown): s is Split {
  return (
    isRecord(s) &&
    typeof s.id === 'string' &&
    s.id.length > 0 &&
    typeof s.title === 'string' &&
    (s.status === 'active' || s.status === 'completed') &&
    Array.isArray(s.participantIds)
  );
}

function isValidItem(item: unknown): item is SplitItem {
  return (
    isRecord(item) &&
    typeof item.id === 'string' &&
    item.id.length > 0 &&
    typeof item.splitId === 'string' &&
    typeof item.name === 'string' &&
    typeof item.amount === 'number' &&
    Number.isSafeInteger(item.amount) &&
    item.amount >= 0 &&
    (item.type === 'personal' || item.type === 'common')
  );
}

export function validateBackupPayload(raw: unknown): BackupValidationResult {
  if (!isRecord(raw)) {
    return { valid: false, error: 'Backup file must be a JSON object.' };
  }
  if (raw.app !== 'Partio') {
    return { valid: false, error: 'Not a valid Partio backup file (missing app: "Partio").' };
  }
  if (typeof raw.schemaVersion !== 'number' || !Number.isInteger(raw.schemaVersion)) {
    return { valid: false, error: 'Invalid or missing schemaVersion in backup.' };
  }
  if (typeof raw.exportedAt !== 'number') {
    return { valid: false, error: 'Invalid or missing exportedAt timestamp in backup.' };
  }
  if (!Array.isArray(raw.people) || !raw.people.every(isValidPerson)) {
    return { valid: false, error: 'Backup contains invalid people records.' };
  }
  if (!Array.isArray(raw.splits) || !raw.splits.every(isValidSplit)) {
    return { valid: false, error: 'Backup contains invalid split records.' };
  }
  if (!Array.isArray(raw.items) || !raw.items.every(isValidItem)) {
    return { valid: false, error: 'Backup contains invalid item records.' };
  }

  const payload = raw as unknown as BackupPayload;
  return {
    valid: true,
    payload,
    preview: {
      exportedAt: payload.exportedAt,
      schemaVersion: payload.schemaVersion,
      peopleCount: payload.people.length,
      splitsCount: payload.splits.length,
      itemsCount: payload.items.length,
    },
  };
}

export async function exportBackup(
  database: PartioDatabase = db,
): Promise<BackupPayload> {
  const payload = await buildBackupPayload(database);
  await updateSettings({ lastBackupAt: payload.exportedAt }, database);
  return payload;
}

export async function importBackup(
  raw: unknown,
  mode: 'merge' | 'replace',
  database: PartioDatabase = db,
): Promise<BackupPreview> {
  const validation = validateBackupPayload(raw);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  // Always take an automatic snapshot before importing
  await createSnapshot('pre-import', database);

  const { payload } = validation;

  await database.transaction(
    'rw',
    database.people,
    database.splits,
    database.items,
    database.settings,
    database.drafts,
    async () => {
      if (mode === 'replace') {
        await database.people.clear();
        await database.splits.clear();
        await database.items.clear();
        await database.drafts.clear();

        if (payload.people.length > 0) await database.people.bulkAdd(payload.people);
        if (payload.splits.length > 0) await database.splits.bulkAdd(payload.splits);
        if (payload.items.length > 0) await database.items.bulkAdd(payload.items);
        if (payload.settings) {
          await database.settings.put(payload.settings);
        }
      } else {
        if (payload.people.length > 0) await database.people.bulkPut(payload.people);
        if (payload.splits.length > 0) await database.splits.bulkPut(payload.splits);
        if (payload.items.length > 0) await database.items.bulkPut(payload.items);

        // Ensure at most one active split remains after merge
        const actives = await database.splits.where('status').equals('active').toArray();
        if (actives.length > 1) {
          actives.sort((a, b) => b.updatedAt - a.updatedAt);
          for (const extra of actives.slice(1)) {
            await database.items.where('splitId').equals(extra.id).delete();
            await database.splits.delete(extra.id);
          }
        }
      }
    },
  );

  notifyDbChange('people');
  notifyDbChange('splits');
  notifyDbChange('items');
  notifyDbChange('settings');

  return validation.preview;
}

/**
 * Clear all splits, items, trash, and drafts after saving a recovery snapshot.
 */
export async function clearAllTransactions(
  database: PartioDatabase = db,
): Promise<void> {
  await createSnapshot('manual', database);

  await database.transaction(
    'rw',
    database.splits,
    database.items,
    database.trash,
    database.drafts,
    async () => {
      await database.splits.clear();
      await database.items.clear();
      await database.trash.clear();
      await database.drafts.clear();
    },
  );

  notifyDbChange('splits');
  notifyDbChange('items');
  notifyDbChange('trash');
  notifyDbChange('drafts');
}
