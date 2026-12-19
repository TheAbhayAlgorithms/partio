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
    updateTitle: async (title: string) => {
      if (activeSplit) await updateSplit(activeSplit.id, { title });
    },
    updateDeclaredTotal: async (declaredTotal: number | null) => {
      if (activeSplit) await updateSplit(activeSplit.id, { declaredTotal });
    },
    addParticipant: async (personId: string) => {
      if (activeSplit) await addParticipantToSplit(activeSplit.id, personId);
    },
    createAndAddParticipant: async (name: string) => {
      if (!activeSplit) return;
      const created = await addPerson({ name });
      await addParticipantToSplit(activeSplit.id, created.id);
      return created;
    },
    removeParticipant: async (personId: string) => {
      if (activeSplit) await removeParticipantFromSplit(activeSplit.id, personId);
    },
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
    setPayers: async (payers: PayerEntry[]) => {
      if (activeSplit) await setSplitPayers(activeSplit.id, payers);
    },
  };
}
