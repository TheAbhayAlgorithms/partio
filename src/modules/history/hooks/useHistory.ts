import { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  db,
  duplicateSplitAsActive,
  moveSplitToTrash,
  restoreFromTrash,
} from '@/core/db';
import type { Person, SplitItem } from '@/core/db';

export function useHistory() {
  const completedSplits = useLiveQuery(async () => {
    const list = await db.splits.where('status').equals('completed').toArray();
    return list.sort((a, b) => (b.completedAt ?? b.updatedAt) - (a.completedAt ?? a.updatedAt));
  }, []);

  const allItems = useLiveQuery(() => db.items.toArray(), []);
  const people = useLiveQuery(() => db.people.toArray(), []);

  const peopleById = useMemo(() => {
    const map = new Map<string, Person>();
    for (const p of people ?? []) map.set(p.id, p);
    return map;
  }, [people]);

  const itemsBySplitId = useMemo(() => {
    const map = new Map<string, SplitItem[]>();
    for (const item of allItems ?? []) {
      const list = map.get(item.splitId) ?? [];
      list.push(item);
      map.set(item.splitId, list);
    }
    return map;
  }, [allItems]);

  return {
    splits: completedSplits ?? [],
    peopleById,
    itemsBySplitId,
    isLoading: completedSplits === undefined,
    duplicateSplit: (splitId: string) => duplicateSplitAsActive(splitId),
    deleteToTrash: (splitId: string) => moveSplitToTrash(splitId),
    restoreSplit: (splitId: string) => restoreFromTrash(splitId),
  };
}
