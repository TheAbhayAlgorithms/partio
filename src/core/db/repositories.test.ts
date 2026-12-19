import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  addItem,
  addParticipantToSplit,
  addPerson,
  clearDraft,
  deleteItem,
  duplicateSplitAsActive,
  getDraft,
  getOrCreateActiveSplit,
  getSettings,
  listItemsBySplit,
  listPeople,
  PartioDatabase,
  removeParticipantFromSplit,
  setDraft,
  setMePerson,
  updateItem,
  updatePerson,
  updateSettings,
} from './index';
import { generateId } from '@/shared/utils';

describe('core/db repositories', () => {
  let testDb: PartioDatabase;

  beforeEach(async () => {
    testDb = new PartioDatabase(`partio-repo-test-${generateId()}`);
    await testDb.open();
  });

  afterEach(async () => {
    await testDb.delete();
  });

  it('manages people and ensures only one person is marked Me', async () => {
    const alice = await addPerson({ name: 'Alice', isMe: true }, testDb);
    const bob = await addPerson({ name: 'Bob' }, testDb);

    expect(alice.isMe).toBe(true);
    expect(bob.isMe).toBe(false);

    await setMePerson(bob.id, testDb);
    const all = await listPeople(testDb);
    expect(all.find((p) => p.id === alice.id)?.isMe).toBe(false);
    expect(all.find((p) => p.id === bob.id)?.isMe).toBe(true);

    const renamed = await updatePerson(bob.id, { name: 'Bobby' }, testDb);
    expect(renamed.name).toBe('Bobby');
  });

  it('ensures at most one active split and manages participants & items', async () => {
    const active1 = await getOrCreateActiveSplit(testDb);
    const active2 = await getOrCreateActiveSplit(testDb);
    expect(active1.id).toBe(active2.id);

    const rahul = await addPerson({ name: 'Rahul' }, testDb);
    const updated = await addParticipantToSplit(active1.id, rahul.id, testDb);
    expect(updated.participantIds).toContain(rahul.id);

    const item = await addItem(
      {
        splitId: active1.id,
        name: 'Groceries',
        amount: 213900,
        type: 'common',
        sharedWithIds: updated.participantIds,
      },
      testDb,
    );
    expect(item.amount).toBe(213900);

    await updateItem(item.id, { amount: 220000 }, testDb);
    const items = await listItemsBySplit(active1.id, testDb);
    expect(items).toHaveLength(1);
    expect(items[0].amount).toBe(220000);

    await removeParticipantFromSplit(active1.id, rahul.id, testDb);
    const itemsAfterRemove = await listItemsBySplit(active1.id, testDb);
    expect(itemsAfterRemove[0].sharedWithIds).not.toContain(rahul.id);

    await deleteItem(item.id, testDb);
    expect(await listItemsBySplit(active1.id, testDb)).toHaveLength(0);
  });

  it('rejects non-integer or negative item amounts', async () => {
    const active = await getOrCreateActiveSplit(testDb);
    await expect(
      addItem(
        {
          splitId: active.id,
          name: 'Bad float',
          amount: 10.5,
          type: 'common',
          sharedWithIds: active.participantIds,
        },
        testDb,
      ),
    ).rejects.toThrow();
  });

  it('duplicates a split into a new active split', async () => {
    const active = await getOrCreateActiveSplit(testDb);
    await addItem(
      {
        splitId: active.id,
        name: 'Milk',
        amount: 6000,
        type: 'common',
        sharedWithIds: active.participantIds,
      },
      testDb,
    );

    const copy = await duplicateSplitAsActive(active.id, testDb);
    expect(copy.id).not.toBe(active.id);
    expect(copy.title).toContain('(Copy)');
    const copiedItems = await listItemsBySplit(copy.id, testDb);
    expect(copiedItems).toHaveLength(1);
    expect(copiedItems[0].name).toBe('Milk');
  });

  it('persists settings and form drafts', async () => {
    const initial = await getSettings(testDb);
    expect(initial.currencyCode).toBe('INR');

    const updated = await updateSettings({ theme: 'dark', currencyCode: 'USD', currencySymbol: '$' }, testDb);
    expect(updated.theme).toBe('dark');
    expect(updated.currencyCode).toBe('USD');

    await setDraft('my-item', { name: 'Coffee', amount: '120' }, testDb);
    expect(await getDraft('my-item', testDb)).toEqual({ name: 'Coffee', amount: '120' });

    await clearDraft('my-item', testDb);
    expect(await getDraft('my-item', testDb)).toBeNull();
  });
});
