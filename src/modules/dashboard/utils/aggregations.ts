import type { Person, Split, SplitItem } from '@/core/db';
import { formatMonthKey } from '@/shared/utils';

export type DateRangeFilter =
  | 'this_month'
  | 'last_3_months'
  | 'this_year'
  | 'all_time';

export interface DashboardSummary {
  totalSpent: number;
  splitCount: number;
  averagePerSplit: number;
  biggestSplit: number;
}

export interface DashboardData {
  summary: DashboardSummary;
  spendPerPerson: Array<{ name: string; amount: number }>;
  personalVsCommon: Array<{ name: string; value: number }>;
  monthlyTrend: Array<{ month: string; amount: number; sortKey: number }>;
  topItems: Array<{ name: string; amount: number }>;
  balances: Array<{ name: string; balance: number }>;
}

export function getFilterStartTimestamp(
  filter: DateRangeFilter,
  now: number = Date.now(),
): number | null {
  const d = new Date(now);
  if (filter === 'all_time') return null;
  if (filter === 'this_month') {
    return new Date(d.getFullYear(), d.getMonth(), 1).getTime();
  }
  if (filter === 'last_3_months') {
    return new Date(d.getFullYear(), d.getMonth() - 2, 1).getTime();
  }
  // this_year
  return new Date(d.getFullYear(), 0, 1).getTime();
}

export function aggregateDashboardData(
  splits: Split[],
  items: SplitItem[],
  peopleById: Map<string, Person>,
  filter: DateRangeFilter,
  now: number = Date.now(),
): DashboardData {
  const startTs = getFilterStartTimestamp(filter, now);
  const filteredSplits = splits.filter((s) => {
    const ts = s.completedAt ?? s.createdAt;
    return startTs === null || ts >= startTs;
  });

  const splitIdSet = new Set(filteredSplits.map((s) => s.id));
  const filteredItems = items.filter((i) => splitIdSet.has(i.splitId));

  let totalSpent = 0;
  let biggestSplit = 0;

  const personSpendMap = new Map<string, number>();
  const personBalanceMap = new Map<string, number>();
  const monthlyMap = new Map<string, { amount: number; sortKey: number }>();

  for (const split of filteredSplits) {
    const total = split.frozenResult?.effectiveTotal ?? split.declaredTotal ?? 0;
    totalSpent += total;
    if (total > biggestSplit) biggestSplit = total;

    const ts = split.completedAt ?? split.createdAt;
    const d = new Date(ts);
    const monthLabel = formatMonthKey(ts);
    const sortKey = d.getFullYear() * 100 + d.getMonth();
    const existingMonth = monthlyMap.get(monthLabel);
    monthlyMap.set(monthLabel, {
      amount: (existingMonth?.amount ?? 0) + total,
      sortKey,
    });

    if (split.frozenResult) {
      for (const p of split.frozenResult.perPerson) {
        personSpendMap.set(
          p.personId,
          (personSpendMap.get(p.personId) ?? 0) + p.grandShare,
        );
        personBalanceMap.set(
          p.personId,
          (personBalanceMap.get(p.personId) ?? 0) + p.balance,
        );
      }
    }
  }

  let personalTotal = 0;
  let commonTotal = 0;
  const itemTotalsMap = new Map<string, number>();

  for (const item of filteredItems) {
    if (item.type === 'personal') {
      personalTotal += item.amount;
    } else {
      commonTotal += item.amount;
    }
    const label = item.category?.trim() || item.name;
    itemTotalsMap.set(label, (itemTotalsMap.get(label) ?? 0) + item.amount);
  }

  const spendPerPerson = Array.from(personSpendMap.entries())
    .map(([id, amount]) => ({
      name: peopleById.get(id)?.name ?? 'Unknown',
      amount,
    }))
    .sort((a, b) => b.amount - a.amount);

  const personalVsCommon =
    personalTotal === 0 && commonTotal === 0
      ? []
      : [
          { name: 'Personal', value: personalTotal },
          { name: 'Common', value: commonTotal },
        ];

  const monthlyTrend = Array.from(monthlyMap.entries())
    .map(([month, data]) => ({
      month,
      amount: data.amount,
      sortKey: data.sortKey,
    }))
    .sort((a, b) => a.sortKey - b.sortKey);

  const topItems = Array.from(itemTotalsMap.entries())
    .map(([name, amount]) => ({ name, amount }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 7);

  const balances = Array.from(personBalanceMap.entries())
    .map(([id, balance]) => ({
      name: peopleById.get(id)?.name ?? 'Unknown',
      balance,
    }))
    .filter((b) => b.balance !== 0)
    .sort((a, b) => b.balance - a.balance);

  const splitCount = filteredSplits.length;

  return {
    summary: {
      totalSpent,
      splitCount,
      averagePerSplit: splitCount > 0 ? Math.round(totalSpent / splitCount) : 0,
      biggestSplit,
    },
    spendPerPerson,
    personalVsCommon,
    monthlyTrend,
    topItems,
    balances,
  };
}
