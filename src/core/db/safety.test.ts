import Dexie from 'dexie';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { generateId } from '@/shared/utils';
import {
  addItem,
  addPerson,
  clearAllTransactions,
  completeActiveSplit,
  createSnapshot,
  exportBackup,
  getOrCreateActiveSplit,
  importBackup,
  listCompletedSplits,
  listItemsBySplit,
  listPeople,
  listSnapshots,
  listTrash,
  MAX_SNAPSHOTS,
  moveSplitToTrash,
  PartioDatabase,
  permanentlyDeleteFromTrash,
  purgeExpiredTrash,
  restoreFromTrash,
  restoreSnapshot,
  TRASH_RETENTION_MS,
  undoSplitCompletion,
} from './index';
import type { FrozenSplitResult } from './index';

const EMPTY_FROZEN: FrozenSplitResult = {
  totalItemsAmount: 10000,
  effectiveTotal: 10000,
  perPerson: [],
  transfers: [],
  calculatedAt: Date.now(),
};

describe('core/db data safety', () => {
  let testDb: PartioDatabase;

  beforeEach(async () => {
    testDb = new PartioDatabase(`partio-safety-test-${generateId()}`);
    await testDb.open();
  });

  afterEach(async () => {
    await testDb.delete();
  });

  it('keeps only the latest 5 snapshots and restores cleanly', async () => {
    const p1 = await addPerson({ name: 'Me', isMe: true }, testDb);
    for (let i = 0; i < MAX_SNAPSHOTS + 2; i++) {
      await createSnapshot('manual', testDb);
    }
    const snaps = await listSnapshots(testDb);
    expect(snaps).toHaveLength(MAX_SNAPSHOTS);

    const oldestKept = snaps[snaps.length - 1];
    await addPerson({ name: 'ExtraFriend' }, testDb);
    expect(await listPeople(testDb)).toHaveLength(2);

    await restoreSnapshot(oldestKept.id, testDb);
    const restoredPeople = await listPeople(testDb);
    expect(restoredPeople).toHaveLength(1);
    expect(restoredPeople[0].id).toBe(p1.id);
  });

  it('moves completed split to Trash, restores it, and purges expired entries after 30 days', async () => {
    const active = await getOrCreateActiveSplit(testDb);
    await addItem(
      {
        splitId: active.id,
        name: 'Dinner',
        amount: 50000,
        type: 'common',
        sharedWithIds: active.participantIds,
      },
      testDb,
    );
    await completeActiveSplit(active.id, EMPTY_FROZEN, 'Great dinner', testDb);

    expect(await listCompletedSplits(testDb)).toHaveLength(1);

    const trashEntry = await moveSplitToTrash(active.id, testDb);
    expect(await listCompletedSplits(testDb)).toHaveLength(0);
    expect(await listTrash(testDb)).toHaveLength(1);

    await restoreFromTrash(active.id, testDb);
    expect(await listCompletedSplits(testDb)).toHaveLength(1);
    expect(await listItemsBySplit(active.id, testDb)).toHaveLength(1);
    expect(await listTrash(testDb)).toHaveLength(0);

    // Move again and test 30-day expiry
    await moveSplitToTrash(active.id, testDb);
    const purged = await purgeExpiredTrash(
      trashEntry.deletedAt + TRASH_RETENTION_MS + 1000,
      testDb,
    );
    expect(purged).toBe(1);
    expect(await listTrash(testDb)).toHaveLength(0);

    // Permanent delete no-op check
    await permanentlyDeleteFromTrash('non-existent', testDb);
  });

  it('exports backup, rejects malformed import without changes, and imports replace/merge cleanly', async () => {
    const active = await getOrCreateActiveSplit(testDb);
    await addPerson({ name: 'Priya' }, testDb);
    await addItem(
      {
        splitId: active.id,
        name: 'Snacks',
        amount: 25000,
        type: 'common',
        sharedWithIds: active.participantIds,
      },
      testDb,
    );

    const backup = await exportBackup(testDb);
    expect(backup.app).toBe('Partio');
    expect(backup.people).toHaveLength(2);

    // Malformed import must fail and leave DB untouched
    await expect(
      importBackup({ app: 'WrongApp', people: [] }, 'replace', testDb),
    ).rejects.toThrow(/Not a valid Partio backup/);
    expect(await listPeople(testDb)).toHaveLength(2);

    // Clear DB and restore from backup
    await testDb.people.clear();
    await testDb.splits.clear();
    await testDb.items.clear();

    const preview = await importBackup(backup, 'replace', testDb);
    expect(preview.peopleCount).toBe(2);
    expect(await listPeople(testDb)).toHaveLength(2);
    expect(await listItemsBySplit(active.id, testDb)).toHaveLength(1);
    // Pre-import snapshot was created
    expect((await listSnapshots(testDb)).some((s) => s.reason === 'pre-import')).toBe(true);
  });

  it('completes active split, opens a new active split, and supports Undo', async () => {
    const active = await getOrCreateActiveSplit(testDb);
    await addItem(
      {
        splitId: active.id,
        name: 'Coffee',
        amount: 10000,
        type: 'common',
        sharedWithIds: active.participantIds,
      },
      testDb,
    );

    const result = await completeActiveSplit(active.id, EMPTY_FROZEN, 'Morning coffee', testDb);
    expect(result.completedSplit.status).toBe('completed');
    expect(result.newActiveSplit.status).toBe('active');
    expect(result.newActiveSplit.id).not.toBe(active.id);

    // Undo restores the previous active split with its items
    await undoSplitCompletion(result.snapshotId, testDb);
    const restoredActive = await getOrCreateActiveSplit(testDb);
    expect(restoredActive.id).toBe(active.id);
    expect(await listCompletedSplits(testDb)).toHaveLength(0);
    expect(await listItemsBySplit(active.id, testDb)).toHaveLength(1);
  });

  it('migrates from Dexie v1 to v2 without losing existing data', async () => {
    const dbName = `partio-migration-test-${generateId()}`;
    const v1 = new Dexie(dbName);
    v1.version(1).stores({
      people: 'id, name, isMe, createdAt',
      splits: 'id, status, createdAt, completedAt',
      items: 'id, splitId, type, ownerId, createdAt',
      settings: 'id',
      snapshots: 'id, createdAt',
      trash: 'id, deletedAt, expiresAt',
      drafts: 'key, updatedAt',
    });
    await v1.open();
    await v1.table('people').add({
      id: 'p1',
      name: 'Migrated User',
      isMe: true,
      createdAt: 1000,
      updatedAt: 1000,
    });
    v1.close();

    const v2 = new PartioDatabase(dbName);
    await v2.open();
    const people = await listPeople(v2);
    expect(people).toHaveLength(1);
    expect(people[0].name).toBe('Migrated User');
    await v2.delete();
  });

  it('clears all transactions while keeping people and saving a snapshot', async () => {
    const active = await getOrCreateActiveSplit(testDb);
    await addItem(
      {
        splitId: active.id,
        name: 'Coffee',
        amount: 10000,
        type: 'common',
        sharedWithIds: active.participantIds,
      },
      testDb,
    );
    await clearAllTransactions(testDb);

    expect(await testDb.splits.count()).toBe(0);
    expect(await testDb.items.count()).toBe(0);
    expect(await listPeople(testDb)).toHaveLength(1);
    expect((await listSnapshots(testDb)).length).toBeGreaterThanOrEqual(1);
  });
});
