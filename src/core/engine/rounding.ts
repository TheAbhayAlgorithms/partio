/**
 * Distribute an integer amount in paise across participants deterministically.
 * Uses integer floor division and distributes remainder paise 1-by-1 in order,
 * guaranteeing sum(shares) === amount with zero floating-point math.
 */
export function distributePaise(
  amount: number,
  participantIds: string[],
): Record<string, number> {
  if (!Number.isSafeInteger(amount) || amount < 0) {
    throw new Error(`Amount must be a non-negative safe integer, got ${amount}`);
  }

  const uniqueIds = Array.from(new Set(participantIds));
  const result: Record<string, number> = {};
  if (uniqueIds.length === 0) {
    return result;
  }

  const count = uniqueIds.length;
  const baseShare = Math.floor(amount / count);
  const remainder = amount % count;

  for (let i = 0; i < count; i++) {
    const id = uniqueIds[i];
    result[id] = baseShare + (i < remainder ? 1 : 0);
  }

  return result;
}
