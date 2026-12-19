import { useState } from 'react';
import { BarChart3 } from 'lucide-react';
import { useSettings } from '@/shared/hooks';
import { EmptyState } from '@/shared/ui';
import { useDashboardData } from '../hooks/useDashboardData';
import type { DateRangeFilter } from '../utils/aggregations';
import { BalancesChart } from './BalancesChart';
import { MonthlyTrendChart } from './MonthlyTrendChart';
import { PersonalVsCommonChart } from './PersonalVsCommonChart';
import { SpendPerPersonChart } from './SpendPerPersonChart';
import { SummaryCards } from './SummaryCards';
import { TopItemsChart } from './TopItemsChart';

const DATE_RANGES: Array<{ id: DateRangeFilter; label: string }> = [
  { id: 'this_month', label: 'This month' },
  { id: 'last_3_months', label: 'Last 3 months' },
  { id: 'this_year', label: 'This year' },
  { id: 'all_time', label: 'All time' },
];

export function DashboardPage() {
  const { settings } = useSettings();
  const [range, setRange] = useState<DateRangeFilter>('all_time');
  const { data, isLoading } = useDashboardData(range);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-40 animate-pulse rounded-xl bg-surface-subtle" />
        <div className="h-32 animate-pulse rounded-2xl bg-surface-subtle" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text">Dashboard</h1>
          <p className="text-sm text-text-muted">
            Spending insights across completed splits.
          </p>
        </div>

        <div
          role="group"
          aria-label="Date range filter"
          className="flex flex-wrap gap-1.5 rounded-xl border border-border bg-surface p-1"
        >
          {DATE_RANGES.map((opt) => (
            <button
              key={opt.id}
              type="button"
              aria-pressed={range === opt.id}
              onClick={() => setRange(opt.id)}
              className={[
                'min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm',
                range === opt.id
                  ? 'bg-accent text-accent-fg'
                  : 'text-text-muted hover:bg-surface-subtle hover:text-text',
              ].join(' ')}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {data.summary.splitCount === 0 ? (
        <EmptyState
          icon={<BarChart3 className="h-6 w-6" />}
          title="No completed splits in this period"
          description="Complete a split or select a wider date range to see charts and totals."
        />
      ) : (
        <div className="space-y-5">
          <SummaryCards
            summary={data.summary}
            currencyCode={settings.currencyCode}
            currencySymbol={settings.currencySymbol}
          />

          <div className="grid gap-4 lg:grid-cols-2">
            <SpendPerPersonChart
              data={data.spendPerPerson}
              currencyCode={settings.currencyCode}
              currencySymbol={settings.currencySymbol}
            />
            <PersonalVsCommonChart
              data={data.personalVsCommon}
              currencyCode={settings.currencyCode}
              currencySymbol={settings.currencySymbol}
            />
            <MonthlyTrendChart
              data={data.monthlyTrend}
              currencyCode={settings.currencyCode}
              currencySymbol={settings.currencySymbol}
            />
            <TopItemsChart
              data={data.topItems}
              currencyCode={settings.currencyCode}
              currencySymbol={settings.currencySymbol}
            />
          </div>

          <BalancesChart
            data={data.balances}
            currencyCode={settings.currencyCode}
            currencySymbol={settings.currencySymbol}
          />
        </div>
      )}
    </div>
  );
}
