import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card } from '@/shared/ui';
import { formatCurrency } from '@/shared/utils';

interface SpendPerPersonChartProps {
  data: Array<{ name: string; amount: number }>;
  currencyCode: string;
  currencySymbol: string;
}

export function SpendPerPersonChart({
  data,
  currencyCode,
  currencySymbol,
}: SpendPerPersonChartProps) {
  return (
    <Card className="space-y-3">
      <h2 className="text-base font-semibold text-text">Spend per person</h2>
      {data.length === 0 ? (
        <p className="py-10 text-center text-sm text-text-muted">No data in range.</p>
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 12, left: 4, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="name" stroke="var(--color-text-muted)" fontSize={12} />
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
                  'Share',
                ]}
              />
              <Bar dataKey="amount" fill="var(--color-accent)" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}
