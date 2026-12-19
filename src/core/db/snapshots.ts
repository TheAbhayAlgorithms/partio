import { generateId } from '@/shared/utils';
import { notifyDbChange } from './broadcast';
import { CURRENT_SCHEMA_VERSION } from './migrations';
import { db } from './schema';
import type { PartioDatabase } from './schema';
import type { BackupPayload, SnapshotReason, SnapshotRecord } from './types';

export const MAX_SNAPSHOTS = 5;

export async function buildBackupPayload(
  database: PartioDatabase = db,
): Promise<BackupPayload> {
  const [people, splits, items, settings] = await Promise.all([
    database.people.toArray(),
    database.splits.toArray(),
    database.items.toArray(),
    database.settings.get('default'),
  ]);

  return {
    app: 'Partio',
    schemaVersion: CURRENT_SCHEMA_VERSION,
    exportedAt: Date.now(),
    people,
    splits,
    items,
    settings: settings ?? null,
  };
}

export async function createSnapshot(
  reason: SnapshotReason,
  database: PartioDatabase = db,
): Promise<SnapshotRecord> {
  const payload = await buildBackupPayload(database);
  const record: SnapshotRecord = {
    id: generateId(),
    reason,
    createdAt: Date.now(),
    payload,
  };

  await database.transaction('rw', database.snapshots, async () => {
    await database.snapshots.add(record);
    const all = await database.snapshots.orderBy('createdAt').reverse().toArray();
    if (all.length > MAX_SNAPSHOTS) {
      const toDelete = all.slice(MAX_SNAPSHOTS).map((s) => s.id);
      await database.snapshots.bulkDelete(toDelete);
    }
  });

  notifyDbChange('snapshots');
  return record;
}

export async function listSnapshots(
  database: PartioDatabase = db,
): Promise<SnapshotRecord[]> {
  return database.snapshots.orderBy('createdAt').reverse().toArray();
}

export async function restoreSnapshot(
  snapshotId: string,
  database: PartioDatabase = db,
): Promise<void> {
  const snapshot = await database.snapshots.get(snapshotId);
  if (!snapshot) {
    throw new Error(`Snapshot ${snapshotId} not found.`);
  }

  const { people, splits, items, settings } = snapshot.payload;

  await database.transaction(
    'rw',
    database.people,
    database.splits,
    database.items,
    database.settings,
    async () => {
      await database.people.clear();
      await database.splits.clear();
      await database.items.clear();
      if (people.length > 0) await database.people.bulkAdd(people);
      if (splits.length > 0) await database.splits.bulkAdd(splits);
      if (items.length > 0) await database.items.bulkAdd(items);
      if (settings) await database.settings.put(settings);
    },
  );

  notifyDbChange('people');
  notifyDbChange('splits');
  notifyDbChange('items');
  notifyDbChange('settings');
}
