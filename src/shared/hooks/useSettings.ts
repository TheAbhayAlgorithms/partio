import { useLiveQuery } from 'dexie-react-hooks';
import {
  createDefaultSettings,
  db,
  DEFAULT_SETTINGS_ID,
  updateSettings,
} from '@/core/db';
import type { Settings } from '@/core/db';

export function useSettings() {
  const settings = useLiveQuery(
    () => db.settings.get(DEFAULT_SETTINGS_ID),
    [],
  );

  return {
    settings: settings ?? createDefaultSettings(),
    isLoading: settings === undefined,
    updateSettings: (patch: Partial<Omit<Settings, 'id' | 'createdAt'>>) =>
      updateSettings(patch),
  };
}
