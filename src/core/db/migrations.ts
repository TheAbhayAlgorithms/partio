import type { Transaction } from 'dexie';
import type { Settings, SplitItem } from './types';

export const CURRENT_SCHEMA_VERSION = 2;

/**
 * Upgrade database from schema v1 to v2 without dropping or recreating tables.
 * Ensures settings have backupBannerDismissedAt and items have normalized sharedWithIds.
 */
export async function upgradeV1ToV2(tx: Transaction): Promise<void> {
  await tx
    .table<Settings>('settings')
    .toCollection()
    .modify((setting) => {
      if (setting.backupBannerDismissedAt === undefined) {
        setting.backupBannerDismissedAt = null;
      }
    });

  await tx
    .table<SplitItem>('items')
    .toCollection()
    .modify((item) => {
      if (!Array.isArray(item.sharedWithIds)) {
        item.sharedWithIds = [];
      }
    });
}
