import { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/core/db';
import type { Person } from '@/core/db';
import {
  aggregateDashboardData,
  type DateRangeFilter,
} from '../utils/aggregations';

export function useDashboardData(filter: DateRangeFilter) {
  const completedSplits = useLiveQuery(
    () => db.splits.where('status').equals('completed').toArray(),
    [],
  );
  const items = useLiveQuery(() => db.items.toArray(), []);
  const people = useLiveQuery(() => db.people.toArray(), []);

  const data = useMemo(() => {
    const peopleById = new Map<string, Person>();
    for (const p of people ?? []) peopleById.set(p.id, p);
    return aggregateDashboardData(
      completedSplits ?? [],
      items ?? [],
      peopleById,
      filter,
    );
  }, [completedSplits, items, people, filter]);

  return {
    data,
    isLoading: completedSplits === undefined,
  };
}
