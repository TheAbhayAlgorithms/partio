import { describe, expect, it } from 'vitest';
import type { Person, Split, SplitItem } from '@/core/db';
import { aggregateDashboardData } from './aggregations';

describe('aggregateDashboardData', () => {
  const now = new Date('2026-12-19T12:00:00Z').getTime();
  const peopleById = new Map<string, Person>([
    ['p1', { id: 'p1', name: 'Me', isMe: true, createdAt: 1, updatedAt: 1 }],
    ['p2', { id: 'p2', name: 'Rahul', isMe: false, createdAt: 1, updatedAt: 1 }],
  ]);

  const splits: Split[] = [
    {
      id: 's1',
      title: 'Dec Groceries',
      status: 'completed',
      declaredTotal: 200000,
      participantIds: ['p1', 'p2'],
      payers: [{ personId: 'p1', amount: 200000 }],
      notes: '',
      createdAt: now,
      updatedAt: now,
      completedAt: now,
      frozenResult: {
        totalItemsAmount: 200000,
        effectiveTotal: 200000,
        perPerson: [
          { personId: 'p1', personalTotal: 50000, commonShare: 75000, grandShare: 125000, amountPaid: 200000, balance: 75000 },
          { personId: 'p2', personalTotal: 0, commonShare: 75000, grandShare: 75000, amountPaid: 0, balance: -75000 },
        ],
        transfers: [{ fromPersonId: 'p2', toPersonId: 'p1', amount: 75000 }],
        calculatedAt: now,
      },
    },
  ];

  const items: SplitItem[] = [
    { id: 'i1', splitId: 's1', name: 'Snacks', amount: 50000, type: 'personal', ownerId: 'p1', sharedWithIds: [], createdAt: now, updatedAt: now },
    { id: 'i2', splitId: 's1', name: 'Vegetables', amount: 150000, type: 'common', sharedWithIds: ['p1', 'p2'], createdAt: now, updatedAt: now },
  ];

  it('computes summary, per-person spend, personal vs common, and balances', () => {
    const data = aggregateDashboardData(splits, items, peopleById, 'all_time', now);
    expect(data.summary.totalSpent).toBe(200000);
    expect(data.summary.splitCount).toBe(1);
    expect(data.summary.biggestSplit).toBe(200000);
    expect(data.spendPerPerson[0]).toEqual({ name: 'Me', amount: 125000 });
    expect(data.personalVsCommon).toEqual([
      { name: 'Personal', value: 50000 },
      { name: 'Common', value: 150000 },
    ]);
    expect(data.balances).toEqual([
      { name: 'Me', balance: 75000 },
      { name: 'Rahul', balance: -75000 },
    ]);
  });
});
