import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card } from '@/shared/ui';
import { formatCurrency } from '@/shared/utils';

interface MonthlyTrendChartProps {
  data: Array<{ month: string; amount: number }>;
  currencyCode: string;
  currencySymbol: string;
}

export function MonthlyTrendChart({
  data,
  currencyCode,
  currencySymbol,
}: MonthlyTrendChartProps) {
  return (
    <Card className="space-y-3">
      <h2 className="text-base font-semibold text-text">Monthly trend</h2>
      {data.length === 0 ? (
        <p className="py-10 text-center text-sm text-text-muted">No monthly data yet.</p>
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 12, left: 4, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="month" stroke="var(--color-text-muted)" fontSize={12} />
              <YAxis
                stroke="var(--color-text-muted)"
                fontSize={12}
                tickFormatter={(v) => `${currencySymbol}${Math.round(Number(v) / 100)}`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--color-surface-elevated)',
                  borderColor: 'var(--color-border)',
                  borderRadius: '12px',
                  color: 'var(--color-text)',
                }}
                formatter={(value) => [
                  formatCurrency(Number(value), currencyCode, currencySymbol),
                  'Spent',
                ]}
              />
              <Area
                type="monotone"
                dataKey="amount"
                stroke="var(--color-accent)"
                fill="var(--color-accent-subtle)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}
