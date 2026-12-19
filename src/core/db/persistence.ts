import { updateSettings } from './repositories/settingsRepo';
import { db } from './schema';
import type { PartioDatabase } from './schema';
import type { PersistStorageStatus } from './types';

export async function requestPersistentStorage(
  database: PartioDatabase = db,
): Promise<PersistStorageStatus> {
  if (typeof navigator === 'undefined' || !navigator.storage) {
    return 'not-protected';
  }

  let persisted = false;
  try {
    if (typeof navigator.storage.persisted === 'function') {
      persisted = await navigator.storage.persisted();
    }
    if (!persisted && typeof navigator.storage.persist === 'function') {
      persisted = await navigator.storage.persist();
    }
  } catch {
    persisted = false;
  }

  const status: PersistStorageStatus = persisted ? 'protected' : 'not-protected';
  await updateSettings({ persistStorageStatus: status }, database);
  return status;
}

export async function checkPersistentStorageStatus(): Promise<PersistStorageStatus> {
  if (typeof navigator === 'undefined' || !navigator.storage?.persisted) {
    return 'not-protected';
  }
  try {
    const persisted = await navigator.storage.persisted();
    return persisted ? 'protected' : 'not-protected';
  } catch {
    return 'not-protected';
  }
}
