import { distributePaise } from './rounding';
import { computeSettlementTransfers } from './settlement';
import type {
  PersonShare,
  SplitEngineInput,
  SplitEngineOutput,
} from './types';

function collectParticipantIds(input: SplitEngineInput): string[] {
  const set = new Set<string>(input.participantIds);
  for (const item of input.items) {
    if (item.type === 'personal' && item.ownerId) {
      set.add(item.ownerId);
    }
    if (item.type === 'common') {
      for (const id of item.sharedWithIds) {
        set.add(id);
      }
    }
  }
  for (const payer of input.payers) {
    set.add(payer.personId);
  }
  if (input.defaultPayerId) {
    set.add(input.defaultPayerId);
  }
  return Array.from(set);
}

/**
 * Pure split calculation engine.
 * Works exclusively in integer paise with zero UI or database dependencies.
 */
export function calculateSplit(input: SplitEngineInput): SplitEngineOutput {
  const participants = collectParticipantIds(input);

  const personalTotals: Record<string, number> = {};
  const commonShares: Record<string, number> = {};
  const paidTotals: Record<string, number> = {};

  for (const id of participants) {
    personalTotals[id] = 0;
    commonShares[id] = 0;
    paidTotals[id] = 0;
  }

  let itemsTotal = 0;
  for (const item of input.items) {
    if (!Number.isSafeInteger(item.amount) || item.amount < 0) {
      throw new Error(`Invalid item amount ${item.amount} for "${item.name}"`);
    }
    itemsTotal += item.amount;

    if (item.type === 'personal') {
      if (!item.ownerId) {
        throw new Error(`Personal item "${item.name}" is missing ownerId`);
      }
      personalTotals[item.ownerId] = (personalTotals[item.ownerId] ?? 0) + item.amount;
    } else {
      const targets =
        item.sharedWithIds.length > 0 ? item.sharedWithIds : participants;
      const shares = distributePaise(item.amount, targets);
      for (const [pid, share] of Object.entries(shares)) {
        commonShares[pid] = (commonShares[pid] ?? 0) + share;
      }
    }
  }

  // Total-only split (no items entered, declared total > 0) acts as one common item split equally
  const isTotalOnlyMode =
    input.items.length === 0 &&
    input.declaredTotal !== null &&
    input.declaredTotal > 0;

  if (isTotalOnlyMode && participants.length > 0 && input.declaredTotal !== null) {
    const shares = distributePaise(input.declaredTotal, participants);
    for (const [pid, share] of Object.entries(shares)) {
      commonShares[pid] = (commonShares[pid] ?? 0) + share;
    }
  }

  const effectiveTotal = isTotalOnlyMode
    ? (input.declaredTotal ?? 0)
    : itemsTotal;

  const difference =
    input.declaredTotal !== null ? input.declaredTotal - itemsTotal : 0;

  // Who paid
  let totalPaid = 0;
  if (input.payers.length > 0) {
    for (const payer of input.payers) {
      if (!Number.isSafeInteger(payer.amount) || payer.amount < 0) {
        throw new Error(`Invalid payer amount ${payer.amount}`);
      }
      paidTotals[payer.personId] = (paidTotals[payer.personId] ?? 0) + payer.amount;
      totalPaid += payer.amount;
    }
  } else if (effectiveTotal > 0 && participants.length > 0) {
    const defaultPayer =
      input.defaultPayerId && participants.includes(input.defaultPayerId)
        ? input.defaultPayerId
        : participants[0];
    paidTotals[defaultPayer] = effectiveTotal;
    totalPaid = effectiveTotal;
  }

  const perPerson: PersonShare[] = participants.map((personId) => {
    const personalTotal = personalTotals[personId] ?? 0;
    const commonShare = commonShares[personId] ?? 0;
    const grandShare = personalTotal + commonShare;
    const amountPaid = paidTotals[personId] ?? 0;
    return {
      personId,
      personalTotal,
      commonShare,
      grandShare,
      amountPaid,
      balance: amountPaid - grandShare,
    };
  });

  const transfers = computeSettlementTransfers(
    perPerson.map((p) => ({ personId: p.personId, balance: p.balance })),
  );

  return {
    perPerson,
    transfers,
    reconciliation: {
      declaredTotal: input.declaredTotal,
      itemsTotal,
      difference,
      effectiveTotal,
      hasUnassignedRemainder:
        input.declaredTotal !== null && itemsTotal < input.declaredTotal,
      isOverDeclared:
        input.declaredTotal !== null && itemsTotal > input.declaredTotal,
      totalPaid,
      paidMismatch: totalPaid - effectiveTotal,
    },
  };
}
