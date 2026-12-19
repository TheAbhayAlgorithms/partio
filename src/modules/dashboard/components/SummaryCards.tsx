import { Card } from '@/shared/ui';
import { formatCurrency } from '@/shared/utils';
import type { DashboardSummary } from '../utils/aggregations';

interface SummaryCardsProps {
  summary: DashboardSummary;
  currencyCode: string;
  currencySymbol: string;
}

export function SummaryCards({
  summary,
  currencyCode,
  currencySymbol,
}: SummaryCardsProps) {
  const cards = [
    {
      label: 'Total spent',
      value: formatCurrency(summary.totalSpent, currencyCode, currencySymbol),
    },
    {
      label: 'Completed splits',
      value: String(summary.splitCount),
    },
    {
      label: 'Average per split',
      value: formatCurrency(summary.averagePerSplit, currencyCode, currencySymbol),
    },
    {
      label: 'Biggest split',
      value: formatCurrency(summary.biggestSplit, currencyCode, currencySymbol),
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {cards.map((c) => (
        <Card key={c.label} className="space-y-1">
          <p className="text-xs font-medium text-text-muted">{c.label}</p>
          <p className="text-lg font-bold tabular-nums text-text sm:text-xl">
            {c.value}
          </p>
        </Card>
      ))}
    </div>
  );
}
