import { notifyDbChange } from './broadcast';
import { getOrCreateActiveSplit } from './repositories/splitsRepo';
import { db } from './schema';
import type { PartioDatabase } from './schema';
import { createSnapshot, restoreSnapshot } from './snapshots';
import type { FrozenSplitResult, Split } from './types';

export interface CompleteSplitResult {
  completedSplit: Split;
  newActiveSplit: Split;
  snapshotId: string;
}

/**
 * Complete the active split:
 * 1. Take an automatic snapshot (for Undo & safety)
 * 2. Freeze the calculated result into the split and mark status = 'completed'
 * 3. Create a fresh, empty active split with the same default Me participant
 */
export async function completeActiveSplit(
  splitId: string,
  frozenResult: FrozenSplitResult,
  notes: string,
  database: PartioDatabase = db,
): Promise<CompleteSplitResult> {
  const snapshot = await createSnapshot('split-completed', database);
  const now = Date.now();

  const completedSplit = await database.transaction('rw', database.splits, async () => {
    const existing = await database.splits.get(splitId);
    if (!existing) throw new Error(`Split ${splitId} not found.`);
    if (existing.status === 'completed') {
      throw new Error('Split is already completed.');
    }

    const updated: Split = {
      ...existing,
      notes: notes.trim(),
      status: 'completed',
      completedAt: now,
      updatedAt: now,
      frozenResult,
    };
    await database.splits.put(updated);
    return updated;
  });

  const newActiveSplit = await getOrCreateActiveSplit(database);

  notifyDbChange('splits');
  return {
    completedSplit,
    newActiveSplit,
    snapshotId: snapshot.id,
  };
}

/**
 * Undo a recent Split Completed action by restoring the pre-completion snapshot.
 */
export async function undoSplitCompletion(
  snapshotId: string,
  database: PartioDatabase = db,
): Promise<void> {
  await restoreSnapshot(snapshotId, database);
}
