import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card } from '@/shared/ui';
import { formatCurrency } from '@/shared/utils';

interface BalancesChartProps {
  data: Array<{ name: string; balance: number }>;
  currencyCode: string;
  currencySymbol: string;
}

export function BalancesChart({
  data,
  currencyCode,
  currencySymbol,
}: BalancesChartProps) {
  return (
    <Card className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-text">Net balances</h2>
        <span className="text-xs text-text-muted">
          Green: owed money • Red: owes money
        </span>
      </div>
      {data.length === 0 ? (
        <p className="py-10 text-center text-sm text-text-muted">
          All balances are settled.
        </p>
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
              <ReferenceLine y={0} stroke="var(--color-border-strong)" />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--color-surface-elevated)',
                  borderColor: 'var(--color-border)',
                  borderRadius: '12px',
                  color: 'var(--color-text)',
                }}
                formatter={(value) => [
                  formatCurrency(Number(value), currencyCode, currencySymbol),
                  'Net balance',
                ]}
              />
              <Bar dataKey="balance" radius={[6, 6, 0, 0]}>
                {data.map((entry, idx) => (
                  <Cell
                    key={idx}
                    fill={
                      entry.balance >= 0
                        ? 'var(--color-success)'
                        : 'var(--color-danger)'
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}
