import { useEffect, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  addItem,
  addParticipantToSplit,
  addPerson,
  db,
  deleteItem,
  getOrCreateActiveSplit,
  removeParticipantFromSplit,
  setSplitPayers,
  updateItem,
  updateSplit,
} from '@/core/db';
import type { ItemType, PayerEntry, Person, SplitItem } from '@/core/db';
import { calculateSplit } from '@/core/engine';

export function useActiveSplit() {
  const activeSplit = useLiveQuery(
    () => db.splits.where('status').equals('active').first(),
    [],
  );

  const people = useLiveQuery(
    () => db.people.orderBy('createdAt').toArray(),
    [],
  );

  const items = useLiveQuery(
    () =>
      activeSplit
        ? db.items.where('splitId').equals(activeSplit.id).sortBy('createdAt')
        : Promise.resolve([] as SplitItem[]),
    [activeSplit?.id],
  );

  // Ensure an active split always exists on mount
  useEffect(() => {
    if (activeSplit === undefined) return;
    if (!activeSplit) {
      getOrCreateActiveSplit().catch(() => {});
    }
  }, [activeSplit]);

  const peopleList = useMemo(() => people ?? [], [people]);
  const peopleById = useMemo(() => {
    const map = new Map<string, Person>();
    for (const p of peopleList) map.set(p.id, p);
    return map;
  }, [peopleList]);

  const me = useMemo(
    () => peopleList.find((p) => p.isMe) ?? peopleList[0] ?? null,
    [peopleList],
  );

  const participants = useMemo(() => {
    if (!activeSplit) return [];
    return activeSplit.participantIds
      .map((id) => peopleById.get(id))
      .filter((p): p is Person => Boolean(p));
  }, [activeSplit, peopleById]);

  const itemsList = useMemo(() => items ?? [], [items]);

  const calculation = useMemo(() => {
    if (!activeSplit) {
      return calculateSplit({
        participantIds: [],
        items: [],
        declaredTotal: null,
        payers: [],
      });
    }
    return calculateSplit({
      participantIds: activeSplit.participantIds,
      items: itemsList.map((item) => ({
        id: item.id,
        name: item.name,
        amount: item.amount,
        type: item.type,
        ownerId: item.ownerId,
        sharedWithIds: item.sharedWithIds,
      })),
      declaredTotal: activeSplit.declaredTotal,
      payers: activeSplit.payers,
      defaultPayerId: me?.id ?? activeSplit.participantIds[0],
    });
  }, [activeSplit, itemsList, me?.id]);

  return {
    split: activeSplit ?? null,
    items: itemsList,
    people: peopleList,
    peopleById,
    participants,
    me,
    calculation,
    isLoading: activeSplit === undefined || people === undefined,
    updateTitle: (title: string) =>
      activeSplit ? updateSplit(activeSplit.id, { title }) : Promise.resolve(),
    updateDeclaredTotal: (declaredTotal: number | null) =>
      activeSplit ? updateSplit(activeSplit.id, { declaredTotal }) : Promise.resolve(),
    addParticipant: (personId: string) =>
      activeSplit ? addParticipantToSplit(activeSplit.id, personId) : Promise.resolve(),
    createAndAddParticipant: async (name: string) => {
      if (!activeSplit) return;
      const created = await addPerson({ name });
      await addParticipantToSplit(activeSplit.id, created.id);
      return created;
    },
    removeParticipant: (personId: string) =>
      activeSplit ? removeParticipantFromSplit(activeSplit.id, personId) : Promise.resolve(),
    addItem: (input: {
      name: string;
      amount: number;
      type: ItemType;
      ownerId?: string;
      sharedWithIds?: string[];
      category?: string;
    }) => {
      if (!activeSplit) throw new Error('No active split');
      return addItem({ ...input, splitId: activeSplit.id });
    },
    updateItem,
    deleteItem,
    setPayers: (payers: PayerEntry[]) =>
      activeSplit ? setSplitPayers(activeSplit.id, payers) : Promise.resolve(),
  };
}
