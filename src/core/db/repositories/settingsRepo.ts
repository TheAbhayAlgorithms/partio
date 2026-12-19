import { notifyDbChange } from '../broadcast';
import { db } from '../schema';
import type { PartioDatabase } from '../schema';
import type { Settings } from '../types';

export const DEFAULT_SETTINGS_ID = 'default' as const;

export function createDefaultSettings(now: number = Date.now()): Settings {
  return {
    id: DEFAULT_SETTINGS_ID,
    theme: 'system',
    currencyCode: 'INR',
    currencySymbol: '₹',
    roundingMode: 'deterministic-paise',
    lastBackupAt: null,
    persistStorageStatus: 'unknown',
    backupBannerDismissedAt: null,
    createdAt: now,
    updatedAt: now,
  };
}

export async function getSettings(database: PartioDatabase = db): Promise<Settings> {
  return database.transaction('rw', database.settings, async () => {
    const existing = await database.settings.get(DEFAULT_SETTINGS_ID);
    if (existing) return existing;
    const created = createDefaultSettings();
    await database.settings.put(created);
    return created;
  });
}

export async function updateSettings(
  patch: Partial<Omit<Settings, 'id' | 'createdAt'>>,
  database: PartioDatabase = db,
): Promise<Settings> {
  const updated = await database.transaction('rw', database.settings, async () => {
    const current = (await database.settings.get(DEFAULT_SETTINGS_ID)) ?? createDefaultSettings();
    const next: Settings = {
      ...current,
      ...patch,
      id: DEFAULT_SETTINGS_ID,
      updatedAt: Date.now(),
    };
    await database.settings.put(next);
    return next;
  });
  notifyDbChange('settings');
  return updated;
}
