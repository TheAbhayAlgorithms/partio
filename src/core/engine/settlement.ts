import type { Transfer } from './types';

interface BalanceEntry {
  personId: string;
  balance: number;
}

/**
 * Compute the minimum set of payments that settles all balances using
 * a greedy match of largest debtor to largest creditor.
 */
export function computeSettlementTransfers(
  balances: ReadonlyArray<BalanceEntry>,
): Transfer[] {
  const debtors: Array<{ personId: string; owes: number }> = [];
  const creditors: Array<{ personId: string; owed: number }> = [];

  for (const entry of balances) {
    if (entry.balance < 0) {
      debtors.push({ personId: entry.personId, owes: -entry.balance });
    } else if (entry.balance > 0) {
      creditors.push({ personId: entry.personId, owed: entry.balance });
    }
  }

  // Sort descending by amount, tie-break by personId for determinism
  debtors.sort((a, b) => b.owes - a.owes || a.personId.localeCompare(b.personId));
  creditors.sort((a, b) => b.owed - a.owed || a.personId.localeCompare(b.personId));

  const transfers: Transfer[] = [];
  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];
    const transferAmount = Math.min(debtor.owes, creditor.owed);

    if (transferAmount > 0) {
      transfers.push({
        fromPersonId: debtor.personId,
        toPersonId: creditor.personId,
        amount: transferAmount,
      });
    }

    debtor.owes -= transferAmount;
    creditor.owed -= transferAmount;

    if (debtor.owes === 0) i++;
    if (creditor.owed === 0) j++;
  }

  return transfers;
}
