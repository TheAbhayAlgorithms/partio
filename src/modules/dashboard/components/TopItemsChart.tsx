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

interface TopItemsChartProps {
  data: Array<{ name: string; amount: number }>;
  currencyCode: string;
  currencySymbol: string;
}

export function TopItemsChart({
  data,
  currencyCode,
  currencySymbol,
}: TopItemsChartProps) {
  return (
    <Card className="space-y-3">
      <h2 className="text-base font-semibold text-text">Top items / categories</h2>
      {data.length === 0 ? (
        <p className="py-10 text-center text-sm text-text-muted">No items in range.</p>
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              layout="vertical"
              margin={{ top: 4, right: 16, left: 12, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis
                type="number"
                stroke="var(--color-text-muted)"
                fontSize={12}
                tickFormatter={(v) => `${currencySymbol}${Math.round(Number(v) / 100)}`}
              />
              <YAxis
                type="category"
                dataKey="name"
                width={90}
                stroke="var(--color-text-muted)"
                fontSize={12}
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
                  'Total',
                ]}
              />
              <Bar dataKey="amount" fill="#3B82F6" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}
