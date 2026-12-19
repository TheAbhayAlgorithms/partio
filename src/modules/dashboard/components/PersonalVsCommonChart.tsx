import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { Card } from '@/shared/ui';
import { formatCurrency } from '@/shared/utils';

interface PersonalVsCommonChartProps {
  data: Array<{ name: string; value: number }>;
  currencyCode: string;
  currencySymbol: string;
}

const COLORS = ['#0F766E', '#3B82F6'];

export function PersonalVsCommonChart({
  data,
  currencyCode,
  currencySymbol,
}: PersonalVsCommonChartProps) {
  return (
    <Card className="space-y-3">
      <h2 className="text-base font-semibold text-text">Personal vs common</h2>
      {data.length === 0 ? (
        <p className="py-10 text-center text-sm text-text-muted">No items in range.</p>
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={52}
                outerRadius={82}
                paddingAngle={3}
              >
                {data.map((_, index) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--color-surface-elevated)',
                  borderColor: 'var(--color-border)',
                  borderRadius: '12px',
                  color: 'var(--color-text)',
                }}
                formatter={(value) =>
                  formatCurrency(Number(value), currencyCode, currencySymbol)
                }
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}
