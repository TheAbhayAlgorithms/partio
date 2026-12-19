import { describe, expect, it } from 'vitest';
import { calculateSplit } from './split';
import type { EngineItem } from './types';

describe('calculateSplit', () => {
  it('handles two people groceries example (total 2139.00)', () => {
    const result = calculateSplit({
      participantIds: ['me', 'friend'],
      declaredTotal: 213900,
      items: [],
      payers: [],
      defaultPayerId: 'me',
    });

    const sumShares = result.perPerson.reduce((s, p) => s + p.grandShare, 0);
    expect(sumShares).toBe(213900);
    expect(result.perPerson.find((p) => p.personId === 'me')?.grandShare).toBe(106950);
    expect(result.perPerson.find((p) => p.personId === 'friend')?.grandShare).toBe(106950);
    expect(result.transfers).toEqual([
      { fromPersonId: 'friend', toPersonId: 'me', amount: 106950 },
    ]);
  });

  it('handles 9765 total with personal items for 3 people and common item for all 4', () => {
    const items: EngineItem[] = [
      { id: '1', name: 'P1 item', amount: 150000, type: 'personal', ownerId: 'p1', sharedWithIds: [] },
      { id: '2', name: 'P2 item', amount: 226500, type: 'personal', ownerId: 'p2', sharedWithIds: [] },
      { id: '3', name: 'P3 item', amount: 100000, type: 'personal', ownerId: 'p3', sharedWithIds: [] },
      {
        id: '4',
        name: 'Shared groceries',
        amount: 500000,
        type: 'common',
        sharedWithIds: ['p1', 'p2', 'p3', 'p4'],
      },
    ];

    const result = calculateSplit({
      participantIds: ['p1', 'p2', 'p3', 'p4'],
      declaredTotal: 976500,
      items,
      payers: [{ personId: 'p1', amount: 976500 }],
    });

    const sumShares = result.perPerson.reduce((s, p) => s + p.grandShare, 0);
    expect(sumShares).toBe(976500);
    expect(result.reconciliation.difference).toBe(0);
    expect(result.reconciliation.hasUnassignedRemainder).toBe(false);
    expect(result.reconciliation.isOverDeclared).toBe(false);
  });

  it('handles five people and common item with a subset', () => {
    const items: EngineItem[] = [
      {
        id: '1',
        name: 'Cab for 3',
        amount: 10000,
        type: 'common',
        sharedWithIds: ['p1', 'p2', 'p3'],
      },
    ];

    const result = calculateSplit({
      participantIds: ['p1', 'p2', 'p3', 'p4', 'p5'],
      declaredTotal: null,
      items,
      payers: [],
      defaultPayerId: 'p1',
    });

    expect(result.perPerson.find((p) => p.personId === 'p1')?.grandShare).toBe(3334);
    expect(result.perPerson.find((p) => p.personId === 'p2')?.grandShare).toBe(3333);
    expect(result.perPerson.find((p) => p.personId === 'p3')?.grandShare).toBe(3333);
    expect(result.perPerson.find((p) => p.personId === 'p4')?.grandShare).toBe(0);
    expect(result.perPerson.find((p) => p.personId === 'p5')?.grandShare).toBe(0);
  });

  it('handles personal-only and common-only splits', () => {
    const personalOnly = calculateSplit({
      participantIds: ['a', 'b'],
      declaredTotal: null,
      items: [
        { id: '1', name: 'A coffee', amount: 15000, type: 'personal', ownerId: 'a', sharedWithIds: [] },
        { id: '2', name: 'B tea', amount: 5000, type: 'personal', ownerId: 'b', sharedWithIds: [] },
      ],
      payers: [{ personId: 'a', amount: 20000 }],
    });

    expect(personalOnly.perPerson.find((p) => p.personId === 'a')?.commonShare).toBe(0);
    expect(personalOnly.transfers).toEqual([
      { fromPersonId: 'b', toPersonId: 'a', amount: 5000 },
    ]);

    const commonOnly = calculateSplit({
      participantIds: ['a', 'b'],
      declaredTotal: null,
      items: [
        { id: '1', name: 'Pizza', amount: 40000, type: 'common', sharedWithIds: ['a', 'b'] },
      ],
      payers: [{ personId: 'b', amount: 40000 }],
    });

    expect(commonOnly.perPerson.find((p) => p.personId === 'a')?.personalTotal).toBe(0);
    expect(commonOnly.transfers).toEqual([
      { fromPersonId: 'a', toPersonId: 'b', amount: 20000 },
    ]);
  });

  it('flags declared total larger and smaller than items', () => {
    const baseItems: EngineItem[] = [
      { id: '1', name: 'Milk', amount: 10000, type: 'common', sharedWithIds: ['a', 'b'] },
    ];

    const largerDeclared = calculateSplit({
      participantIds: ['a', 'b'],
      declaredTotal: 15000,
      items: baseItems,
      payers: [],
    });
    expect(largerDeclared.reconciliation.hasUnassignedRemainder).toBe(true);
    expect(largerDeclared.reconciliation.difference).toBe(5000);

    const smallerDeclared = calculateSplit({
      participantIds: ['a', 'b'],
      declaredTotal: 8000,
      items: baseItems,
      payers: [],
    });
    expect(smallerDeclared.reconciliation.isOverDeclared).toBe(true);
    expect(smallerDeclared.reconciliation.difference).toBe(-2000);
  });

  it('handles multiple payers and detects paid mismatch', () => {
    const result = calculateSplit({
      participantIds: ['a', 'b', 'c'],
      declaredTotal: null,
      items: [
        { id: '1', name: 'Hotel', amount: 90000, type: 'common', sharedWithIds: ['a', 'b', 'c'] },
      ],
      payers: [
        { personId: 'a', amount: 60000 },
        { personId: 'b', amount: 30000 },
      ],
    });

    expect(result.reconciliation.paidMismatch).toBe(0);
    expect(result.transfers).toEqual([
      { fromPersonId: 'c', toPersonId: 'a', amount: 30000 },
    ]);

    const mismatch = calculateSplit({
      participantIds: ['a', 'b'],
      declaredTotal: null,
      items: [
        { id: '1', name: 'Hotel', amount: 90000, type: 'common', sharedWithIds: ['a', 'b'] },
      ],
      payers: [{ personId: 'a', amount: 50000 }],
    });
    expect(mismatch.reconciliation.paidMismatch).toBe(-40000);
  });

  it('handles zero amounts and very large amounts cleanly', () => {
    const zeroResult = calculateSplit({
      participantIds: ['a', 'b'],
      declaredTotal: 0,
      items: [],
      payers: [],
    });
    expect(zeroResult.reconciliation.effectiveTotal).toBe(0);
    expect(zeroResult.transfers).toEqual([]);

    const largeAmount = 1_000_000_000; // ₹1,00,00,000.00
    const largeResult = calculateSplit({
      participantIds: ['a', 'b', 'c'],
      declaredTotal: largeAmount,
      items: [],
      payers: [{ personId: 'a', amount: largeAmount }],
    });
    const sum = largeResult.perPerson.reduce((s, p) => s + p.grandShare, 0);
    expect(sum).toBe(largeAmount);
  });

  it('satisfies conservation invariant: sum of shares always equals sum of items', () => {
    const participants = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7'];
    const items: EngineItem[] = [
      { id: '1', name: 'Item 1', amount: 1, type: 'common', sharedWithIds: participants },
      { id: '2', name: 'Item 2', amount: 777, type: 'common', sharedWithIds: ['p2', 'p5', 'p7'] },
      { id: '3', name: 'Item 3', amount: 99999, type: 'personal', ownerId: 'p4', sharedWithIds: [] },
      { id: '4', name: 'Item 4', amount: 12345, type: 'common', sharedWithIds: ['p1', 'p3'] },
    ];

    const result = calculateSplit({
      participantIds: participants,
      declaredTotal: null,
      items,
      payers: [
        { personId: 'p1', amount: 50000 },
        { personId: 'p6', amount: 63122 },
      ],
    });

    const itemsSum = items.reduce((s, i) => s + i.amount, 0);
    const sharesSum = result.perPerson.reduce((s, p) => s + p.grandShare, 0);
    const balanceSum = result.perPerson.reduce((s, p) => s + p.balance, 0);

    expect(sharesSum).toBe(itemsSum);
    expect(balanceSum).toBe(0);
  });
});
