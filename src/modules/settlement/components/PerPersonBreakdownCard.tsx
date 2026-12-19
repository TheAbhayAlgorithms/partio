import type { Person } from '@/core/db';
import type { PersonShare } from '@/core/engine';
import { PersonAvatar } from '@/modules/people';
import { Badge, Card } from '@/shared/ui';
import { formatCurrency } from '@/shared/utils';

interface PerPersonBreakdownCardProps {
  perPerson: PersonShare[];
  peopleById: Map<string, Person>;
  currencyCode: string;
  currencySymbol: string;
}

export function PerPersonBreakdownCard({
  perPerson,
  peopleById,
  currencyCode,
  currencySymbol,
}: PerPersonBreakdownCardProps) {
  return (
    <Card className="space-y-3">
      <h2 className="text-base font-semibold text-text">Per-person breakdown</h2>

      <div className="space-y-2.5">
        {perPerson.map((share) => {
          const person = peopleById.get(share.personId);
          const name = person?.name ?? 'Unknown';
          const balanceVariant =
            share.balance > 0
              ? 'success'
              : share.balance < 0
                ? 'danger'
                : 'neutral';
          const balanceLabel =
            share.balance > 0
              ? `Gets ${formatCurrency(share.balance, currencyCode, currencySymbol)}`
              : share.balance < 0
                ? `Owes ${formatCurrency(Math.abs(share.balance), currencyCode, currencySymbol)}`
                : 'Settled';

          return (
            <div
              key={share.personId}
              className="rounded-xl border border-border bg-surface-subtle p-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  {person && <PersonAvatar person={person} size="sm" />}
                  <span className="font-semibold text-text">
                    {name}
                    {person?.isMe ? ' (Me)' : ''}
                  </span>
                </div>
                <Badge variant={balanceVariant} className="tabular-nums">
                  {balanceLabel}
                </Badge>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
                <div>
                  <span className="block text-text-muted">Personal</span>
                  <span className="font-medium tabular-nums text-text">
                    {formatCurrency(share.personalTotal, currencyCode, currencySymbol)}
                  </span>
                </div>
                <div>
                  <span className="block text-text-muted">Common share</span>
                  <span className="font-medium tabular-nums text-text">
                    {formatCurrency(share.commonShare, currencyCode, currencySymbol)}
                  </span>
                </div>
                <div>
                  <span className="block text-text-muted">Total share</span>
                  <span className="font-semibold tabular-nums text-text">
                    {formatCurrency(share.grandShare, currencyCode, currencySymbol)}
                  </span>
                </div>
                <div>
                  <span className="block text-text-muted">Paid</span>
                  <span className="font-medium tabular-nums text-text">
                    {formatCurrency(share.amountPaid, currencyCode, currencySymbol)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
