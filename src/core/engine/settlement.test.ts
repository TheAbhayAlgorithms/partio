import { describe, expect, it } from 'vitest';
import { computeSettlementTransfers } from './settlement';

describe('computeSettlementTransfers', () => {
  it('settles two-person debt in one transfer', () => {
    const transfers = computeSettlementTransfers([
      { personId: 'me', balance: 107050 },
      { personId: 'rahul', balance: -107050 },
    ]);
    expect(transfers).toEqual([
      { fromPersonId: 'rahul', toPersonId: 'me', amount: 107050 },
    ]);
  });

  it('matches largest debtor to largest creditor across 5 people', () => {
    const transfers = computeSettlementTransfers([
      { personId: 'p1', balance: 50000 },
      { personId: 'p2', balance: 20000 },
      { personId: 'p3', balance: -40000 },
      { personId: 'p4', balance: -20000 },
      { personId: 'p5', balance: -10000 },
    ]);

    const totalTransferred = transfers.reduce((s, t) => s + t.amount, 0);
    expect(totalTransferred).toBe(70000);
    expect(transfers.length).toBeLessThanOrEqual(4);
    expect(transfers[0]).toEqual({
      fromPersonId: 'p3',
      toPersonId: 'p1',
      amount: 40000,
    });
  });

  it('returns empty transfers when all balances are zero', () => {
    expect(
      computeSettlementTransfers([
        { personId: 'a', balance: 0 },
        { personId: 'b', balance: 0 },
      ]),
    ).toEqual([]);
  });
});
